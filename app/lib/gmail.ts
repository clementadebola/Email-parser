import { google } from "googleapis";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`
);

export async function refreshAccessToken(refreshToken: string) {
  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  const { credentials } = await oauth2Client.refreshAccessToken();

  return credentials.access_token!;
}

export async function getGmail(refreshToken: string) {
  const accessToken = await refreshAccessToken(refreshToken);

  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return google.gmail({
    version: "v1",
    auth: oauth2Client,
  });
}
export async function fetchLatestEmails(
  refreshToken: string,
  maxResults = 20
) {
  const gmail = await getGmail(refreshToken);

  const res = await gmail.users.messages.list({
    userId: "me",
    maxResults,
    q: "is:inbox",
  });

  return res.data.messages || [];
}
export async function getEmail(
  refreshToken: string,
  messageId: string
) {
  const gmail = await getGmail(refreshToken);

  const res = await gmail.users.messages.get({
    userId: "me",
    id: messageId,
    format: "full",
  });

  return res.data;
}
export function getHeader(
  email: any,
  name: string
) {
  return (
    email.payload.headers.find(
      (h: any) => h.name === name
    )?.value || ""
  );
}

export function getPlainText(
  payload: any
): string {
  if (!payload) return "";

  if (payload.body?.data) {
    return Buffer.from(
      payload.body.data,
      "base64"
    ).toString();
  }

  if (!payload.parts) return "";

  for (const part of payload.parts) {
    if (
      part.mimeType === "text/plain" &&
      part.body?.data
    ) {
      return Buffer.from(
        part.body.data,
        "base64"
      ).toString();
    }
  }

  return "";
}