import { AutomationField } from "../types/automation";

/**
 * Default fallback fields (kept empty so it's flexible for any user type)
 */
export const DEFAULT_FIELDS: AutomationField[] = [];

/**
 * Dynamically generates extraction fields based on the user's workflow description.
 */
export function generateFieldsFromDescription(description: string): AutomationField[] {
  if (!description || !description.trim()) return [];

  const dynamicFields: AutomationField[] = [];

  // FIXED: Changed /ic to /i (case-insensitive flag only)
  const matches = description.match(/(?:extract|get|capture|pull|find|fetch)\s+([^.]+)/i);

  if (matches && matches[1]) {
    const extractedKeywords = matches[1]
      .split(/,|and|\n/)
      .map((k) => k.trim())
      .filter(Boolean);

    extractedKeywords.forEach((keyword) => {
      // Clean field ID into snake_case
      const fieldId = keyword
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

      if (fieldId) {
        dynamicFields.push({
          id: fieldId,
          label: keyword.charAt(0).toUpperCase() + keyword.slice(1),
          required: false,
        });
      }
    });
  }

  return dynamicFields;
}