import Groq from "groq-sdk";

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function classifyEmail(body: string, automation: any) {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
    response_format: {
      type: "json_object",
    },
    messages: [
      {
        role: "system",
        content: `
You are an AI email classifier.

Determine if the incoming email matches the intent described below.

Workflow Name: ${automation.name}
Description: ${automation.description || "Job application or internship request"}

Return JSON ONLY with exact format:
{
  "isMatch": true or false,
  "confidence": number from 0 to 100
}
`,
      },
      {
        role: "user",
        content: body,
      },
    ],
  });

  return JSON.parse(completion.choices[0].message.content!);
}

export async function extractData(body: string, automation: any) {
  // Format required schema as a clear key-description list
  const fieldList = automation.fields
    .map((f: any) => `"${f.id || f.label}": description/value for ${f.label}`)
    .join("\n");

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
    response_format: {
      type: "json_object",
    },
    messages: [
      {
        role: "system",
        content: `
You are an expert data extraction model.
Extract values from the email content corresponding strictly to these JSON keys:

${fieldList}

CRITICAL RULES:
1. Return ONLY a valid JSON object matching the requested keys above.
2. Extract actual details directly from the email body.
3. DO NOT invent placeholder values like "[Your Name]", "student@example.com", "John Doe", or generic template text.
4. If a field is not found in the email, set its value to "".
`,
      },
      {
        role: "user",
        content: body,
      },
    ],
  });

  return JSON.parse(completion.choices[0].message.content!);
}