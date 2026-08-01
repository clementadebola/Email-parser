"use client";

import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useAuthStore } from "../../store/authStore";
import { FiUser, FiLayers, FiShield, FiSave, FiAlertCircle, FiRefreshCw } from "react-icons/fi";

export default function ProfileSettingsPage() {
  const {
  profile,
  user,
  updateProfileDetails,
  isInitialized,
  initialize,
} = useAuthStore();
  
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  useEffect(() => {
    const unsubscribe = initialize();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [initialize]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.displayName || "");
      setUsername(profile.username || "");
    }
  }, [profile]);

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setSuccessMsg("");
    try {
      await updateProfileDetails(fullName, username);
      setSuccessMsg("Account metadata parameters rewritten successfully.");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  // ✅ SELF-HEALING ROUTINE: Reconstructs the database entry if missing
 const handleCreateMissingProfile = async () => {
  if (!user) return;

  setIsCreatingProfile(true);

  try {
    const { db } = await import("../../lib/firebase");
    const { doc, setDoc } = await import("firebase/firestore");

    const fallbackProfile = {
      uid: user.uid,
      displayName: user.displayName || "Active Operator",
      email: user.email || "",
      username: (user.displayName || "user")
        .toLowerCase()
        .replace(/\s+/g, ""),
      createdAt: new Date().toISOString(),
      emailConnected: false,
      sheetsConnected: false,
      metrics: {
        receivedCount: 0,
        pushedCount: 0,
        pendingReviewCount: 0,
      },
    };

    await setDoc(doc(db!, "users", user.uid), fallbackProfile);

    // Give Firestore a brief moment.
    // The onSnapshot() listener in authStore will
    // automatically populate profile.
    await new Promise((resolve) => setTimeout(resolve, 500));
  } catch (err) {
    console.error("Profile auto-generation failed:", err);
    alert(
      "Failed to initialize database slot. Double check your Firestore Rules."
    );
  } finally {
    setIsCreatingProfile(false);
  }
};

  if (!isInitialized) {
    return <LoadingText>Hydrating Profile Registry...</LoadingText>;
  }

  if (!user) {
    return (
      <Container>
        <ErrorNotice>
          <FiAlertCircle size={16} />
          <span>No active workspace session found. Please access the login gate.</span>
        </ErrorNotice>
      </Container>
    );
  }

  // ✅ NEW: Dynamic recovery view instead of a dead-end error message
  if (!profile) {
    return (
      <Container>
        <MissingProfileCard>
          <FiAlertCircle size={32} color="#e07070" />
          <MissingTitle>Workspace Node Uninitialized</MissingTitle>
          <MissingText>
            Your authentication token is valid, but no matching profile document exists in your Firestore database registry under <code style={{color: '#f7f5f0'}}>/users/{user.uid}</code>.
          </MissingText>
          <RepairBtn onClick={handleCreateMissingProfile} disabled={isCreatingProfile}>
            <FiRefreshCw size={14} className={isCreatingProfile ? "spin" : ""} />
            {isCreatingProfile ? "Provisioning Registry Node..." : "Initialize Profile Document Slot"}
          </RepairBtn>
        </MissingProfileCard>
      </Container>
    );
  }

  return (
    <Container>
      <div>
        <Title>Account Core</Title>
        <Subtitle>Manage your administrative configurations and system telemetry links.</Subtitle>
      </div>

      <FormGrid onSubmit={handleUpdateAccount}>
        {/* LEFT COLUMN: PRIMARY DETAILS */}
        <SettingsCard>
          <CardHeading><FiUser size={16} /> Identity Scope</CardHeading>
          
          <FormGroup>
            <label>Full Administrative Name</label>
            <input 
              type="text" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)} 
              required 
              placeholder="Enter full name"
            />
          </FormGroup>

          <FormGroup>
            <label>Username Handle</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
              placeholder="Enter username"
            />
          </FormGroup>

          <FormGroup>
            <label>Registered Authentication Email</label>
            <input 
              type="email" 
              value={profile.email || ""} 
              disabled 
              style={{ opacity: 0.4, cursor: "not-allowed" }} 
            />
          </FormGroup>

          {successMsg && <SuccessNotice>{successMsg}</SuccessNotice>}

          <SubmitBtn type="submit" disabled={isUpdating}>
            <FiSave size={14} /> {isUpdating ? "Committing changes..." : "Save Identity Parameters"}
          </SubmitBtn>
        </SettingsCard>

        {/* RIGHT COLUMN: SYSTEM METADATA INTEGRATION AUDITING */}
        <SidebarDetailsColumn>
          <SettingsCard>
            <CardHeading><FiLayers size={16} /> Automation Telemetry</CardHeading>
            <MetaRow>
              <span className="key">Account ID</span>
              <span className="value code">{profile.uid ? `${profile.uid.slice(0, 12)}...` : "N/A"}</span>
            </MetaRow>
            <MetaRow>
              <span className="key">Zoho Connection</span>
              <span className={`value badge ${profile.emailConnected ? "active" : ""}`}>
                {profile.emailConnected ? "Linked" : "Disconnected"}
              </span>
            </MetaRow>
            <MetaRow>
              <span className="key">Google Workspace</span>
              <span className={`value badge ${profile.sheetsConnected ? "active" : ""}`}>
                {profile.sheetsConnected ? "Linked" : "Disconnected"}
              </span>
            </MetaRow>
          </SettingsCard>

          <SettingsCard>
            <CardHeading><FiShield size={16} /> Cloud Node Security</CardHeading>
            <SecurityText>
              All application tokens, Google Sheets access tokens, and Zoho application connections are fully encrypted at rest inside Firebase infrastructure slots using isolated AES-256 block schemes.
            </SecurityText>
          </SettingsCard>
        </SidebarDetailsColumn>
      </FormGrid>
    </Container>
  );
}

// ─── STYLED COMPONENT SYSTEM UI TOKENS ───────────────────────────────────────

const Container = styled.div` display: flex; flex-direction: column; gap: 24px; `;
const Title = styled.h1` font-family: "Instrument Serif", Georgia, serif; font-size: 32px; font-weight: 400; color: #f7f5f0; margin: 0 0 4px 0; `;
const Subtitle = styled.p` font-size: 14px; color: #6b6b68; margin: 0; `;
const LoadingText = styled.div` color: #6b6b68; font-size: 14px; font-family: monospace; padding: 40px; text-align: center; `;
const FormGrid = styled.form` display: grid; grid-template-columns: 1.6fr 1fr; gap: 24px; @media (max-width: 860px) { grid-template-columns: 1fr; } `;
const SettingsCard = styled.div` background: #0e1012; border: 1px solid #141618; border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 18px; height: max-content; `;
const CardHeading = styled.h3` font-size: 14px; font-weight: 600; color: #f7f5f0; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #141618; margin: 0; `;
const FormGroup = styled.div` display: flex; flex-direction: column; gap: 6px; label { font-size: 12px; color: #6b6b68; } input { background: #141618; border: 1px solid #1e2122; border-radius: 8px; height: 40px; padding: 0 12px; color: #f7f5f0; font-size: 14px; outline: none; &:focus { border-color: #333638; } } `;
const SidebarDetailsColumn = styled.div` display: flex; flex-direction: column; gap: 24px; `;
const MetaRow = styled.div` display: flex; justify-content: space-between; align-items: center; font-size: 13px; .key { color: #6b6b68; } .value { color: #f7f5f0; } .code { font-family: monospace; font-size: 12px; background: #141618; padding: 2px 6px; border-radius: 4px; } .badge { font-size: 11px; font-weight: 600; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: rgba(240, 80, 80, 0.1); color: #e07070; } .badge.active { background: rgba(46, 204, 113, 0.1); color: #2ecc71; } `;
const SecurityText = styled.p` font-size: 13px; color: #6b6b68; line-height: 1.6; margin: 0; `;
const SubmitBtn = styled.button` background: #f7f5f0; color: #0b0d0e; border: none; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 8px; width: max-content; margin-top: 6px; &:disabled { opacity: 0.5; } `;
const SuccessNotice = styled.div` font-size: 12px; color: #2ecc71; background: rgba(46, 204, 113, 0.05); border: 1px solid rgba(46, 204, 113, 0.15); padding: 10px; border-radius: 6px; `;
const ErrorNotice = styled.div` display: flex; align-items: center; gap: 8px; font-size: 13px; color: #e07070; background: rgba(224, 112, 112, 0.05); border: 1px solid rgba(224, 112, 112, 0.15); padding: 16px; border-radius: 8px; `;

const MissingProfileCard = styled.div`
  background: #0e1012; border: 1px solid #141618; border-radius: 12px; padding: 40px 24px;
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; max-width: 500px; margin: 40px auto 0 auto;
`;
const MissingTitle = styled.h3` font-size: 20px; font-weight: 500; color: #f7f5f0; margin: 0; `;
const MissingText = styled.p` font-size: 14px; color: #6b6b68; line-height: 1.6; margin: 0; code { font-family: monospace; background: #141618; padding: 2px 6px; border-radius: 4px; } `;
const RepairBtn = styled.button`
  background: #f7f5f0; color: #0b0d0e; border: none; padding: 12px 20px; border-radius: 8px;
  font-size: 13px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 8px; margin-top: 8px;
  &:disabled { opacity: 0.6; cursor: not-allowed; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { 100% { transform: rotate(360deg); } }
`;