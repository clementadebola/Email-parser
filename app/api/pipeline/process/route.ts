import { NextResponse } from "next/server";
import { ImapFlow } from "imapflow";
import { google } from "googleapis";
import Groq from "groq-sdk";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "../../../lib/firebase";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  let imapClient: ImapFlow | null = null;
  
  try {
    const { uid } = await req.json();
    if (!uid) return NextResponse.json({ error: "Missing Target User Identifier." }, { status: 400 });

    // 1. Fetch live user sync tokens and custom rules from Firestore
    const userDoc = await getDoc(doc(db, "users", uid));
    if (!userDoc.exists()) return NextResponse.json({ error: "User Profile not found." }, { status: 404 });
    
    const profile = userDoc.data();
    if (!profile.emailConnected || !profile.sheetsConnected || !profile.spreadsheetId) {
      return NextResponse.json({ error: "Pipeline integrations are not fully configured." }, { status: 400 });
    }

    const emailAddress = profile.zohoEmail || "";
    const appPassword = profile.secureAppPassword || "";

    if (!emailAddress || !appPassword) {
      return NextResponse.json({ error: "Email credentials parameters are incomplete." }, { status: 400 });
    }

    // ✅ DYNAMIC DETECTION ROUTINE: Chooses host based on the email domain
    let imapHost = "imap.zoho.com"; // Default fallback configuration
    if (emailAddress.toLowerCase().endsWith("@gmail.com")) {
      imapHost = "imap.gmail.com";
    }

    const clientExtractionRules = profile.customExtractionRules || "Extract name, email address, date, and a brief message summary.";

    // 2. Connect using the dynamically selected IMAP target host
    imapClient = new ImapFlow({
      host: imapHost,
      port: 993,
      secure: true,
      auth: { user: emailAddress, pass: appPassword },
      logger: false
    });

    await imapClient.connect();
    let lock = await imapClient.getMailboxLock("INBOX");
    
    const emailsToProcess: { seqId: number; body: string }[] = [];

    try {
      const searchResult = await imapClient.search({ seen: false });
      const unreadSequenceIds = Array.isArray(searchResult) ? searchResult : [];

      // Loop 1: Fast Ingestion Pipeline (Pull raw data chunks into memory)
      for (const seqId of unreadSequenceIds) {
        let source = await imapClient.fetchOne(seqId, { source: true });
        if (!source || !source.source) continue;
        
        emailsToProcess.push({
          seqId,
          body: source.source.toString("utf-8").slice(0, 4000) // Truncate to optimize context window tokens
        });
      }

      // If no new unread emails found, close cleanly and exit
      if (emailsToProcess.length === 0) {
        await imapClient.logout();
        return NextResponse.json({ success: true, message: "Pipeline idle. No new unread items.", processed: 0 });
      }

      // 3. CREDIT SAVER: Package ALL emails into a single array string block for a single Groq request
      const formattedEmailBatch = emailsToProcess
        .map((email, index) => `[Index ID: ${index}]\n${email.body}`)
        .join("\n\n---\n\n");

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a data parsing engine. You will be given a batch of emails separated by '---'. 
            For each individual email, extract fields based on these custom instructions: "${clientExtractionRules}".
            Your output must be a strict JSON object containing a top-level array named "rows". 
            Each item in the array must look exactly like this sample match structure: 
            ["value for field 1", "value for field 2", "value for field 3", "value for field 4"].
            Order the array items exactly as the user requested fields. Return nothing but raw JSON.`
          },
          {
            role: "user",
            content: formattedEmailBatch
          }
        ],
        model: "llama-3.1-70b-versatile",
        response_format: { type: "json_object" }
      });

      const parsedJSON = JSON.parse(chatCompletion.choices[0].message.content || '{"rows": []}');
      const extractedRows: string[][] = parsedJSON.rows || [];

      // 4. BATCH UPDATE: Write rows directly into Google Sheets in one call
      if (extractedRows.length > 0) {
        const googleAuth = new google.auth.JWT({
          email: process.env.GOOGLE_CLIENT_EMAIL,
          key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
          scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        });

        const sheets = google.sheets({ version: "v4", auth: googleAuth });
        
        await sheets.spreadsheets.values.append({
          spreadsheetId: profile.spreadsheetId,
          range: "Sheet1!A:Z",
          valueInputOption: "USER_ENTERED",
          requestBody: {
            values: extractedRows
          }
        });

        // Mark all successfully processed emails as read inside the inbox
        for (const email of emailsToProcess) {
          await imapClient.messageFlagsAdd(email.seqId, ["\\Seen"]);
        }
      }

      // 5. Update live global counters inside Firestore in one batch transaction
      const totalProcessed = emailsToProcess.length;
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        "metrics.receivedCount": increment(totalProcessed),
        "metrics.pushedCount": increment(totalProcessed)
      });

      await imapClient.logout();
      return NextResponse.json({ success: true, processed: totalProcessed });

    } finally {
      lock.release();
    }

  } catch (error: any) {
    console.error("Pipeline Runtime Execution Failure:", error);
    if (imapClient) {
      try { await imapClient.logout(); } catch (e) {}
    }
    return NextResponse.json({ error: error.message || "Pipeline execution failure." }, { status: 500 });
  }
}