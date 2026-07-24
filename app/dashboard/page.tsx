"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import styled from "styled-components";
import { useAuthStore } from "../store/authStore";
import { FiRefreshCw, FiCheckCircle, FiAlertCircle, FiPlusCircle } from "react-icons/fi";
import { ConnectionCard } from "../components/dashboard/Cards";
import { ZohoConnectModal, SheetsConnectModal } from "../components/dashboard/Modals";
import { StatsPanel } from "../components/dashboard/StatsPanel";

// ✅ Same literal union Cards.tsx and StatsPanel.tsx use — single source of truth
type ConnectionProvider = "gmail" | "zoho" | "google-sheets" | "excel" | null;

export default function OverviewDashboardPage() {
  return (
    <Suspense fallback={null}>
      <OverviewDashboard />
    </Suspense>
  );
}

function OverviewDashboard() {
  const { user } = useAuthStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState("");
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);

  const [emailConnected, setEmailConnected] = useState(false);
  const [sheetsConnected, setSheetsConnected] = useState(false);
  // ✅ was useState<string | null> — now matches ConnectionCard's expected prop type
  const [connectedEmailProvider, setConnectedEmailProvider] = useState<ConnectionProvider>(null);
  const [connectedSheetsProvider, setConnectedSheetsProvider] = useState<ConnectionProvider>(null);

  const bothPipelinesConnected = emailConnected && sheetsConnected;

  useEffect(() => {
    const sync = searchParams.get("sync");
    if (!sync) return;

    if (sync === "success") {
      const service = searchParams.get("service");
      setFeedbackIsError(false);
      setSyncFeedback(
        service === "email"
          ? "Gmail connected successfully!"
          : service === "sheets"
          ? "Google Sheets connected successfully!"
          : service === "both"
          ? "Gmail and Google Sheets connected successfully!"
          : "Connected successfully!"
      );
      setRefreshKey((k) => k + 1);
    } else if (sync === "failed") {
      const msg = searchParams.get("msg");
      setFeedbackIsError(true);
      setSyncFeedback(msg ? decodeURIComponent(msg) : "Connection failed. Please try again.");
    }

    router.replace("/dashboard");
    const timer = setTimeout(() => setSyncFeedback(""), 5000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleManualSync = async () => {
    if (!user?.uid) return;
    setIsSyncing(true);
    setFeedbackIsError(false);
    setSyncFeedback("Synchronizing connected data channels...");

    try {
      // 1. Get the Firebase ID token for this session, to authenticate the
      // API route (it verifies this server-side with firebase-admin/auth).
      // ASSUMPTION: `user` from useAuthStore is the Firebase Auth User object
      // (i.e. it has .getIdToken()). If your store instead keeps a plain
      // profile object, you'll need to pull the token from the Firebase
      // Auth client user separately, e.g. `getAuth().currentUser?.getIdToken()`.
      const idToken = await user.getIdToken();

      // 2. Pick an automation to run.
      // MVP: Automation is currently a single simple form, not a picker —
      // so just grab the user's first enabled automation. Once multiple
      // automations exist, replace this with an explicit selection in the UI.
      // This goes through a server route (admin SDK) rather than querying
      // Firestore directly from the client, so it doesn't need its own
      // security rules on the `automations` collection.
      const automationRes = await fetch("/api/automations/primary", {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const automationData = await automationRes.json();

      if (!automationRes.ok) {
        throw new Error(automationData.error || "Failed to look up automation.");
      }

      if (!automationData.automationId) {
        setFeedbackIsError(true);
        setSyncFeedback("No enabled automation found. Create one first.");
        return;
      }

      const automationId = automationData.automationId;

      // 3. Call the real pipeline endpoint.
      const response = await fetch("/api/pipeline/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ automationId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to complete pipeline sync.");
      }

      const { processed, review, errors } = result as {
        processed: number;
        review: number;
        skipped: number;
        errors: string[];
      };

      if (processed === 0 && review === 0) {
        setSyncFeedback("Pipeline engines up to date. No new records found.");
      } else {
        setSyncFeedback(
          `Processed ${processed} new record${processed === 1 ? "" : "s"}` +
            (review > 0 ? `, ${review} sent to review` : "") +
            "."
        );
      }

      if (errors?.length) {
        // Per-email errors don't fail the whole sync — surfaced here for
        // debugging. Consider showing a count to the user once you have a
        // dedicated errors/log UI.
        console.warn("Sync completed with per-email errors:", errors);
      }

      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setFeedbackIsError(true);
      setSyncFeedback(err.message || "Failed to complete pipeline sync.");
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncFeedback(""), 4000);
    }
  };

  const handleSaveEmail = async (data: any) => {
    const response = await fetch("/api/automations/connect-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: user?.uid, ...data }),
    });
    if (!response.ok) throw new Error("Failed to save email credentials.");
    setIsEmailModalOpen(false);
    setRefreshKey((k) => k + 1);
  };

  const handleSaveSheets = async (data: any) => {
    const response = await fetch("/api/automations/connect-sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: user?.uid, ...data }),
    });
    if (!response.ok) throw new Error("Failed to link spreadsheet pipeline.");
    setIsSheetsModalOpen(false);
    setRefreshKey((k) => k + 1);
  };

  const connectViaGoogle = (service: "email" | "sheets") => {
  if (!user?.uid) {
    console.error("No authenticated user.");
    return;
  }

  const url = `/api/auth/google?uid=${encodeURIComponent(
    user.uid
  )}&service=${service}`;

  console.log("Redirecting to:", url);

  window.location.href = url;
};

  if (!user?.uid) return null;

  return (
    <Container>
      <HeaderSection>
        <div>
          <Title>Dashboard Overview</Title>
          <Subtitle>Monitor your automated workflows and pipeline throughput.</Subtitle>
        </div>

        {bothPipelinesConnected && (
          <SyncButton onClick={handleManualSync} disabled={isSyncing}>
            <FiRefreshCw className={isSyncing ? "spin" : ""} size={16} />
            {isSyncing ? "Syncing Pipelines..." : "Sync Now"}
          </SyncButton>
        )}
      </HeaderSection>

      {syncFeedback && (
        <FeedbackBanner $error={feedbackIsError}>
          {feedbackIsError ? <FiAlertCircle size={14} /> : <FiCheckCircle size={14} />}
          {syncFeedback}
        </FeedbackBanner>
      )}

      <StatsPanel
        uid={user.uid}
        refreshKey={refreshKey}
        onData={(data) => {
          setEmailConnected(data.emailConnected);
          setSheetsConnected(data.sheetsConnected);
          setConnectedEmailProvider(data.connectedEmailProvider);
          setConnectedSheetsProvider(data.connectedSheetsProvider);
        }}
      />

      <CardsLayoutContainer>
        <ConnectionCard
          type="email"
          isConnected={emailConnected}
          connectedProvider={connectedEmailProvider}
          onConnect={() => setIsEmailModalOpen(true)}
          stats={{ main: "", side: "Active" }}
        />
        <ConnectionCard
          type="sheets"
          isConnected={sheetsConnected}
          connectedProvider={connectedSheetsProvider}
          onConnect={() => setIsSheetsModalOpen(true)}
          stats={{ main: "", side: "Active" }}
        />
      </CardsLayoutContainer>

      {!bothPipelinesConnected && (emailConnected || sheetsConnected) && (
        <RemainingCard onClick={() => connectViaGoogle(emailConnected ? "sheets" : "email")}>
          <FiPlusCircle size={18} />
          <div>
            <RemainingTitle>Connect {emailConnected ? "Google Sheets" : "Gmail"}</RemainingTitle>
            <RemainingSubtitle>Finish setup to enable full pipeline sync</RemainingSubtitle>
          </div>
        </RemainingCard>
      )}

      <ZohoConnectModal
  isOpen={isEmailModalOpen}
  onClose={() => setIsEmailModalOpen(false)}
  onGoogleConnect={() => connectViaGoogle("email")}
/>

<SheetsConnectModal
  isOpen={isSheetsModalOpen}
  onClose={() => setIsSheetsModalOpen(false)}
  onGoogleSheetsConnect={() =>
    connectViaGoogle("sheets")
  }
/>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const CardsLayoutContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 24px;
`;

const HeaderSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
`;

const Title = styled.h1`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 32px;
  font-weight: 400;
  color: #f7f5f0;
  margin: 0 0 4px 0;
`;

const Subtitle = styled.p`
  font-size: 14px;
  color: #6b6b68;
  margin: 0;
`;

const SyncButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #141618;
  border: 1px solid #242628;
  color: #f7f5f0;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover:not(:disabled) {
    background-color: #1c1e20;
    border-color: #343638;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .spin {
    animation: rotation 1.5s infinite linear;
  }
  @keyframes rotation {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const FeedbackBanner = styled.div<{ $error?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: ${({ $error }) => ($error ? "rgba(231, 76, 60, 0.1)" : "rgba(46, 204, 113, 0.1)")};
  border: 1px solid ${({ $error }) => ($error ? "rgba(231, 76, 60, 0.2)" : "rgba(46, 204, 113, 0.2)")};
  color: ${({ $error }) => ($error ? "#e74c3c" : "#2ecc71")};
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
`;

const RemainingCard = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  background-color: #141618;
  border: 1px dashed #343638;
  color: #9a9a96;
  padding: 14px 18px;
  border-radius: 10px;
  cursor: pointer;
  max-width: 340px;
  transition: all 0.2s ease;
  &:hover {
    border-color: #f7f5f0;
    color: #f7f5f0;
    background-color: #1c1e20;
  }
`;

const RemainingTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: inherit;
`;

const RemainingSubtitle = styled.div`
  font-size: 12px;
  color: #6b6b68;
`;