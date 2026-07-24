"use client";

import { useState, useEffect } from "react";
import styled from "styled-components";
import { FiX, FiPlusCircle, FiFileText, FiPlus, FiTrash2 } from "react-icons/fi";

import { useAuthStore } from "../../store/authStore";
import { generateFieldsFromDescription } from "../../lib/automationFields";
import { AutomationField } from "../../types/automation";

interface Props {
  open: boolean;
  onClose: () => void;
  refresh: () => void;
}

type SheetMode = "create" | "existing";

export default function AutomationModal({ open, onClose, refresh }: Props) {
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [source, setSource] = useState<"gmail" | "zoho">("gmail");
  const [destination, setDestination] = useState<"google-sheets" | "excel">(
    "google-sheets"
  );
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);

  const [sheetMode, setSheetMode] = useState<SheetMode>("create");
  const [newSheetTitle, setNewSheetTitle] = useState("");
  const [sheetId, setSheetId] = useState("");
  const [worksheet, setWorksheet] = useState("");

  // Dynamic extracted fields state
  const [fields, setFields] = useState<AutomationField[]>([]);
  const [customFieldInput, setCustomFieldInput] = useState("");

  // Handle Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // Dynamically update suggested fields when description changes
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newDesc = e.target.value;
    setDescription(newDesc);

    // Auto-generate fields if keywords like "extract ...", "get ...", or comma-separated lists exist
    const extracted = generateFieldsFromDescription(newDesc);
    if (extracted.length > 0) {
      setFields(extracted);
    }
  };

  const addCustomField = () => {
    if (!customFieldInput.trim()) return;
    const cleanId = customFieldInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");

    if (fields.some((f) => f.id === cleanId)) {
      setCustomFieldInput("");
      return;
    }

    setFields([
      ...fields,
      {
        id: cleanId,
        label: customFieldInput.trim(),
        required: false,
      },
    ]);
    setCustomFieldInput("");
  };

  const removeField = (idToRemove: string) => {
    setFields(fields.filter((f) => f.id !== idToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.uid) {
      alert("Still loading your account — please wait a second and try again.");
      return;
    }

    if (destination === "google-sheets") {
      if (sheetMode === "existing" && (!sheetId.trim() || !worksheet.trim())) {
        alert("Please provide the Google Sheet ID and worksheet/tab name.");
        return;
      }
      if (sheetMode === "create" && !newSheetTitle.trim()) {
        alert("Please give the new sheet a name.");
        return;
      }
    }

    setLoading(true);

    try {
      const idToken = await user.getIdToken();

      let finalSheetId = sheetId;
      let finalWorksheet = worksheet;

      if (destination === "google-sheets" && sheetMode === "create") {
        const createRes = await fetch("/api/sheets/create", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ title: newSheetTitle }),
        });

        const contentType = createRes.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const textBody = await createRes.text();
          console.error("Server HTML response:", textBody);
          throw new Error(
            `Server returned non-JSON response (${createRes.status}). Check server logs or route path.`
          );
        }

        const createData = await createRes.json();

        if (!createRes.ok) {
          throw new Error(createData.error || "Failed to create Google Sheet");
        }

        finalSheetId = createData.spreadsheetId;
        finalWorksheet = createData.worksheet;
      }

      const res = await fetch("/api/automations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uid: user.uid,
          name,
          description,
          source,
          destination,
          fields, // Uses dynamic fields instead of hardcoded default fields
          confidenceThreshold,
          sheetId: finalSheetId,
          worksheet: finalWorksheet,
        }),
      });

      const resContentType = res.headers.get("content-type");
      if (!resContentType || !resContentType.includes("application/json")) {
        throw new Error(`Automation route failed (${res.status}). Check server logs.`);
      }

      const resData = await res.json();

      if (!res.ok) {
        throw new Error(resData.error || "Failed to create automation");
      }

      refresh();
      onClose();

      // Reset state
      setName("");
      setDescription("");
      setFields([]);
      setConfidenceThreshold(85);
      setSheetMode("create");
      setNewSheetTitle("");
      setSheetId("");
      setWorksheet("");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to create automation");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Overlay onClick={onClose}>
      <Card onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <Header>
          <Title>New Automation</Title>
          <CloseButton onClick={onClose} aria-label="Close modal">
            <FiX size={20} />
          </CloseButton>
        </Header>

        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vendor Invoices or Job Applications"
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="description">Description & Extraction Rule</Label>
            <Textarea
              id="description"
              value={description}
              onChange={handleDescriptionChange}
              placeholder="e.g. Extract invoice_number, total_amount, vendor_name, and due_date from incoming emails."
            />
          </FormGroup>

          {/* Dynamic Extraction Target Fields */}
          <SectionContainer>
            <LabelHeader>
              <Label>Extracted Target Fields ({fields.length})</Label>
              <Subtext>Auto-detected from description or added manually</Subtext>
            </LabelHeader>

            <FieldsTagsContainer>
              {fields.map((field) => (
                <FieldChip key={field.id}>
                  <span>{field.label}</span>
                  <RemoveChipButton
                    type="button"
                    onClick={() => removeField(field.id)}
                  >
                    <FiTrash2 size={12} />
                  </RemoveChipButton>
                </FieldChip>
              ))}
            </FieldsTagsContainer>

            <AddFieldRow>
              <Input
                type="text"
                placeholder="Add custom field (e.g. tax_amount)"
                value={customFieldInput}
                onChange={(e) => setCustomFieldInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomField();
                  }
                }}
              />
              <AddButton type="button" onClick={addCustomField}>
                <FiPlus size={16} /> Add
              </AddButton>
            </AddFieldRow>
          </SectionContainer>

          <GridTwoColumns>
            <FormGroup>
              <Label htmlFor="source">Source</Label>
              <Select
                id="source"
                value={source}
                onChange={(e) =>
                  setSource(e.target.value as "gmail" | "zoho")
                }
              >
                <option value="gmail">Gmail</option>
                <option value="zoho">Zoho Mail</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="destination">Destination</Label>
              <Select
                id="destination"
                value={destination}
                onChange={(e) =>
                  setDestination(
                    e.target.value as "google-sheets" | "excel"
                  )
                }
              >
                <option value="google-sheets">Google Sheets</option>
                <option value="excel">Excel</option>
              </Select>
            </FormGroup>
          </GridTwoColumns>

          {destination === "google-sheets" && (
            <SectionContainer>
              <FormGroup>
                <Label>Sheet Destination</Label>
                <OptionCardsGroup>
                  <OptionCard
                    type="button"
                    $active={sheetMode === "create"}
                    onClick={() => setSheetMode("create")}
                  >
                    <FiPlusCircle size={18} />
                    <span>New Sheet</span>
                  </OptionCard>
                  <OptionCard
                    type="button"
                    $active={sheetMode === "existing"}
                    onClick={() => setSheetMode("existing")}
                  >
                    <FiFileText size={18} />
                    <span>Existing Sheet</span>
                  </OptionCard>
                </OptionCardsGroup>
              </FormGroup>

              {sheetMode === "create" ? (
                <FormGroup>
                  <Label htmlFor="newSheetTitle">New Sheet Name</Label>
                  <Input
                    id="newSheetTitle"
                    value={newSheetTitle}
                    onChange={(e) => setNewSheetTitle(e.target.value)}
                    placeholder="e.g. Vendor Invoices Log"
                  />
                </FormGroup>
              ) : (
                <GridTwoColumns>
                  <FormGroup>
                    <Label htmlFor="sheetId">Google Sheet ID</Label>
                    <Input
                      id="sheetId"
                      value={sheetId}
                      onChange={(e) => setSheetId(e.target.value)}
                      placeholder="e.g. 1BxiMVs0..."
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="worksheet">Tab Name</Label>
                    <Input
                      id="worksheet"
                      value={worksheet}
                      onChange={(e) => setWorksheet(e.target.value)}
                      placeholder="e.g. Sheet1"
                    />
                  </FormGroup>
                </GridTwoColumns>
              )}
            </SectionContainer>
          )}

          <FormGroup>
            <LabelHeader>
              <Label htmlFor="confidence">Confidence Threshold</Label>
              <Badge>{confidenceThreshold}%</Badge>
            </LabelHeader>
            <Range
              id="confidence"
              type="range"
              min={50}
              max={100}
              value={confidenceThreshold}
              onChange={(e) =>
                setConfidenceThreshold(Number(e.target.value))
              }
            />
          </FormGroup>

          <Footer>
            <CancelButton type="button" onClick={onClose}>
              Cancel
            </CancelButton>
            <CreateButton disabled={loading} type="submit">
              {loading ? "Creating..." : "Create Automation"}
            </CreateButton>
          </Footer>
        </Form>
      </Card>
    </Overlay>
  );
}

// Styled Components

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
  padding: 16px;
  animation: fadeIn 0.2s ease-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

const Card = styled.div`
  width: 100%;
  max-width: 560px;
  max-height: calc(100vh - 32px);
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5),
    0 8px 10px -6px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideUp 0.2s ease-out;

  @keyframes slideUp {
    from {
      transform: translateY(12px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

const Title = styled.h2`
  color: #f8fafc;
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: #94a3b8;
  padding: 6px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;

  &:hover {
    color: #f8fafc;
    background: rgba(255, 255, 255, 0.08);
  }
`;

const Form = styled.form`
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const GridTwoColumns = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media (min-width: 500px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const SectionContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.12);
  border-radius: 12px;
`;

const OptionCardsGroup = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
`;

const OptionCard = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid
    ${(props) =>
      props.$active ? "#3b82f6" : "rgba(255, 255, 255, 0.1)"};
  background: ${(props) =>
    props.$active ? "rgba(59, 130, 246, 0.15)" : "#1e293b"};
  color: ${(props) => (props.$active ? "#60a5fa" : "#94a3b8")};

  &:hover {
    border-color: ${(props) => (props.$active ? "#3b82f6" : "rgba(255, 255, 255, 0.2)")};
    color: ${(props) => (props.$active ? "#60a5fa" : "#f8fafc")};
  }
`;

const Label = styled.label`
  color: #cbd5e1;
  font-size: 0.875rem;
  font-weight: 500;
`;

const Subtext = styled.span`
  color: #64748b;
  font-size: 0.75rem;
`;

const LabelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Badge = styled.span`
  background: rgba(37, 99, 235, 0.2);
  color: #60a5fa;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
`;

const FieldsTagsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
`;

const FieldChip = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 4px 10px;
  border-radius: 16px;
  font-size: 0.8125rem;
  color: #38bdf8;
`;

const RemoveChipButton = styled.button`
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px;
  border-radius: 50%;

  &:hover {
    color: #ef4444;
  }
`;

const AddFieldRow = styled.div`
  display: flex;
  gap: 8px;
`;

const AddButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 8px 14px;
  background: #334155;
  color: #f8fafc;
  border: none;
  border-radius: 8px;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: #475569;
  }
`;

const inputStyles = `
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: #1e293b;
  color: #f8fafc;
  font-size: 0.9375rem;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: #64748b;
  }

  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
  }
`;

const Input = styled.input`
  ${inputStyles}
`;

const Textarea = styled.textarea`
  ${inputStyles}
  height: 72px;
  resize: vertical;
  line-height: 1.4;
`;

const Select = styled.select`
  ${inputStyles}
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%20%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  padding-right: 36px;
`;

const Range = styled.input`
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #334155;
  outline: none;
  accent-color: #2563eb;
  cursor: pointer;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
`;

const CancelButton = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  color: #94a3b8;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    color: #f8fafc;
    background: rgba(255, 255, 255, 0.05);
  }
`;

const CreateButton = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: white;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);

  &:hover:not(:disabled) {
    background: #1d4ed8;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;