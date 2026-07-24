import { google } from "googleapis";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`
);

export async function getSheetsClient(refreshToken: string) {
  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  const { credentials } = await oauth2Client.refreshAccessToken();

  oauth2Client.setCredentials({
    access_token: credentials.access_token!,
  });

  return google.sheets({
    version: "v4",
    auth: oauth2Client,
  });
}

export async function appendRow(
  refreshToken: string,
  spreadsheetId: string,
  sheetName: string,
  values: any[],
  fields?: any[] // Optional: pass automation.fields to auto-write headers
) {
  const sheets = await getSheetsClient(refreshToken);

  // 1. Read first row to see if headers exist
  try {
    const checkRes = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A1:Z1`,
    });

    const hasHeaders = checkRes.data.values && checkRes.data.values.length > 0;

    // 2. If row 1 is empty AND fields array is provided, write header labels first
    if (!hasHeaders && fields && fields.length > 0) {
      const headerRow = fields.map((f) => f.label || f.id);
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [headerRow],
        },
      });
    }
  } catch (err) {
    console.warn("[Sheets] Header check failed, proceeding with direct append...", err);
  }

  // 3. Append the actual data row
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:Z`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [values],
    },
  });
}

export function buildRow(
  fields: any[],
  extractedData: Record<string, any>
) {
  return fields.map((field) => {
    const fieldKey = field.id || field.label;
    const labelKey = field.label;

    // Try matching extracted key by ID, then Label, then fallback to empty string
    let val = extractedData[fieldKey] ?? extractedData[labelKey] ?? "";

    if (typeof val === "object" && val !== null) {
      val = JSON.stringify(val);
    }

    const strVal = String(val).trim();

    // Prevent dummy LLM template responses like [Your Name] or student@example.com
    if (strVal.includes("[") && strVal.includes("]")) return "";
    if (strVal.toLowerCase().includes("example.com")) return "";

    return strVal;
  });
}

export async function createSpreadsheet(
  refreshToken: string,
  title: string
) {
  const sheets = await getSheetsClient(refreshToken);

  const res = await sheets.spreadsheets.create({
    requestBody: {
      properties: { title },
      sheets: [{ properties: { title: "Sheet1" } }],
    },
  });

  return {
    spreadsheetId: res.data.spreadsheetId!,
    worksheet: "Sheet1",
    url: res.data.spreadsheetUrl!,
  };
}