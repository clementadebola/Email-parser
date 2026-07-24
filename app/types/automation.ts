export type SourceProvider = "gmail" | "zoho";

export type DestinationProvider =
  | "google-sheets"
  | "excel";

export interface AutomationField {
  id: string;
  label: string;
  required: boolean;
}

export interface Automation {

  id: string;

  uid: string;

  name: string;

  description: string;

  enabled: boolean;

  source: SourceProvider;

  destination: DestinationProvider;

  fields: AutomationField[];

  confidenceThreshold: number;

  sheetId?: string;

  worksheet?: string;

  createdAt: string;

  updatedAt: string;
}