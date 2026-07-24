import { db } from "../lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";
import { fetchLatestEmails, getEmail, getHeader, getPlainText } from "../lib/gmail";
import { classifyEmail, extractData } from "../lib/groq";
import { appendRow, buildRow } from "../lib/sheets";

// ---------- Types ----------

interface AutomationField {
  id: string;
  label: string;
}

interface Automation {
  uid: string;
  name: string;
  description?: string;
  source: string;
  destination: string;
  spreadsheetId?: string;
  sheetId?: string;
  sheetName?: string;
  worksheet?: string;
  fields: AutomationField[];
  confidenceThreshold: number;
  enabled: boolean;
}

export interface SyncResult {
  processed: number;
  review: number;
  skipped: number;
  errors: string[];
}

// ---------- Main entry point ----------

export async function syncPipeline(
  uid: string,
  automationId: string
): Promise<SyncResult> {
  const result: SyncResult = { processed: 0, review: 0, skipped: 0, errors: [] };

  // 1. Load user
  const userSnap = await db.collection("users").doc(uid).get();
  if (!userSnap.exists) throw new Error("User not found");
  const user = userSnap.data()!;

  if (!user.emailConnected || !user.sheetsConnected) {
    throw new Error("Gmail or Google Sheets not connected");
  }

  // 2. Load automation
  const automationSnap = await db.collection("automations").doc(automationId).get();
  if (!automationSnap.exists) throw new Error("Automation not found");
  const automation = automationSnap.data() as Automation;

  if (automation.uid !== uid) {
    throw new Error("Automation does not belong to this user");
  }
  if (!automation.enabled) {
    throw new Error("Automation is disabled");
  }

  const gmailRefreshToken: string = user.gmail_refresh_token;
  const sheetsRefreshToken: string = user.sheets_refresh_token;

  // Resolves property mismatch between DB and execution code
  const spreadsheetId = automation.spreadsheetId || automation.sheetId;
  const sheetName = automation.sheetName || automation.worksheet || "Sheet1";

  if (!spreadsheetId) {
    throw new Error("Missing required parameters: spreadsheetId / sheetId in automation");
  }

  // 3. Fetch latest emails
  const messages = await fetchLatestEmails(gmailRefreshToken, 20);
  console.log(`[Pipeline] Fetched ${messages.length} inbox messages for user ${uid}`);

  for (const msg of messages) {
    const emailId = msg.id!;

    try {
      // 4. Skip already-processed emails
      const alreadyProcessed = await isProcessed(uid, emailId);
      if (alreadyProcessed) {
        console.log(`[Pipeline] Skipping email ${emailId} - already processed`);
        result.skipped++;
        continue;
      }

      // 5. Read the email
      const email = await getEmail(gmailRefreshToken, emailId);
      const subject = getHeader(email, "Subject");
      const from = getHeader(email, "From");
      const body = getPlainText(email.payload);

      console.log(`[Pipeline] Analyzing email ${emailId} | Subject: "${subject}"`);

      // 6. Classify
      const classification = await classifyEmail(body, automation);
      console.log(`[Pipeline] Classification result for ${emailId}:`, classification);

      if (!classification.isMatch) {
        await markProcessed(uid, emailId);
        result.skipped++;
        continue;
      }

      // 7. Extract
      const extracted = await extractData(body, automation);

      // 8. Confidence check
      if (classification.confidence < automation.confidenceThreshold) {
        console.log(`[Pipeline] Low confidence (${classification.confidence} < ${automation.confidenceThreshold}). Queueing for review.`);
        await db.collection("reviewQueue").add({
          uid,
          emailId,
          subject,
          from,
          body,
          parsedData: extracted,
          confidence: classification.confidence,
          status: "pending",
          createdAt: FieldValue.serverTimestamp(),
        });
        await markProcessed(uid, emailId);
        result.review++;
        continue;
      }

      // 9. Write to Sheets
      const row = buildRow(automation.fields, extracted);
      await appendRow(
        sheetsRefreshToken,
        spreadsheetId,
        sheetName,
        row,
        automation.fields
      );

      await markProcessed(uid, emailId);
      result.processed++;
      console.log(`[Pipeline] Successfully appended email ${emailId} to sheet!`);
    } catch (err: any) {
      console.error(`[Pipeline] Error on email ${emailId}:`, err);
      result.errors.push(`Email ${emailId}: ${err.message || String(err)}`);
    }
  }

  // 10. Update stats
  await updateStats(uid, result);

  return result;
}

// ---------- Helpers ----------

async function isProcessed(uid: string, emailId: string): Promise<boolean> {
  const snap = await db
    .collection("processedEmails")
    .where("uid", "==", uid)
    .where("emailId", "==", emailId)
    .limit(1)
    .get();
  return !snap.empty;
}

async function markProcessed(uid: string, emailId: string) {
  await db.collection("processedEmails").add({
    uid,
    emailId,
    processedAt: FieldValue.serverTimestamp(),
  });
}

async function updateStats(uid: string, result: SyncResult) {
  const statsRef = db.collection("stats").doc(uid);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(statsRef);
    const prev = snap.exists
      ? snap.data()!
      : { emailsProcessed: 0, rowsWritten: 0, reviewCount: 0 };

    tx.set(
      statsRef,
      {
        emailsProcessed:
          (prev.emailsProcessed || 0) +
          result.processed +
          result.review +
          result.skipped,
        rowsWritten: (prev.rowsWritten || 0) + result.processed,
        reviewCount: (prev.reviewCount || 0) + result.review,
        lastSync: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  });
}