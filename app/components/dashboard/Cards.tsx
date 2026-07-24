"use client";

import styled from "styled-components";
import { FiMail, FiCheckCircle, FiArrowUpRight, FiSettings } from "react-icons/fi";
import { SiGooglesheets, SiZoho } from "react-icons/si";
import { FcGoogle } from "react-icons/fc";

const Card = styled.div`
  background: #0e1012; border: 1px solid #141618; border-radius: 12px; padding: 24px;
  display: flex; flex-direction: column; justify-content: space-between;
  transition: border-color 0.2s ease; min-height: 240px;
  &:hover { border-color: #1e2122; }
`;

const CardHeader = styled.div` display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; `;

const IconWrapper = styled.div<{ $connected?: boolean }>`
  width: 40px; height: 40px; border-radius: 10px;
  background: ${p => p.$connected ? "rgba(46, 204, 113, 0.05)" : "#141618"};
  border: 1px solid ${p => p.$connected ? "rgba(46, 204, 113, 0.15)" : "#1e2122"};
  color: ${p => p.$connected ? "#2ecc71" : "#f7f5f0"};
  display: flex; align-items: center; justify-content: center;
`;

const ActionBtn = styled.button<{ $secondary?: boolean }>`
  background: ${p => p.$secondary ? "transparent" : "#f7f5f0"};
  color: ${p => p.$secondary ? "#a8a6a0" : "#0b0d0e"};
  border: ${p => p.$secondary ? "1px solid #1e2122" : "none"};
  padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer;
  display: flex; align-items: center; gap: 6px; transition: all 0.15s;
  &:hover {
    background: ${p => p.$secondary ? "#141618" : "#dddad3"} !important;
    border-color: ${p => p.$secondary ? "#333638" : "none"};
    color: ${p => p.$secondary ? "#f7f5f0" : "#0b0d0e"};
  }
`;

const CardTitle = styled.h3` font-size: 15px; font-weight: 500; color: #f7f5f0; margin: 0 0 6px 0; `;
const CardText = styled.p` font-size: 13px; color: #6b6b68; line-height: 1.5; margin: 0 0 20px 0; `;
const StatGrid = styled.div` display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: auto; `;

const StatItem = styled.div`
  background: #141618; padding: 12px; border-radius: 8px;
  .label { font-size: 11px; color: #404244; text-transform: uppercase; letter-spacing: 0.05em; }
  .value { font-size: 16px; font-weight: 600; color: #f7f5f0; margin-top: 4px; }
`;

interface ConnectionProps {
  type: "email" | "sheets";
  isConnected: boolean;
  connectedProvider?: "gmail" | "zoho" | "google-sheets" | "excel" | null;
  onConnect: () => void;
  stats?: { main: string; side: string };
}

export function ConnectionCard({ type, isConnected, connectedProvider, onConnect, stats }: ConnectionProps) {
  const isEmail = type === "email";

  const renderIcon = () => {
    if (!isConnected) return isEmail ? <FiMail size={18} /> : <SiGooglesheets size={18} />;
    if (connectedProvider === "gmail") return <FcGoogle size={20} />;
    if (connectedProvider === "zoho") return <SiZoho size={20} color="#E21836" />;
    if (connectedProvider === "excel") {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14.25 2H6A2 2 0 0 0 4 4v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.75L14.25 2z" fill="#107C41"/>
          <path d="M14 2v6h6L14 2z" fill="#fff" opacity="0.3"/>
          <path d="M9.5 11l1.5 2.25L12.5 11h1.8l-2.4 3.5 2.5 4h-1.8l-1.6-2.5-1.6 2.5H7.6l2.5-4-2.4-3.5h1.8z" fill="#fff"/>
        </svg>
      );
    }
    return <SiGooglesheets size={18} color="#0f9d58" />;
  };

  const getConnectedTitle = () => {
    if (connectedProvider === "gmail") return "Gmail Account Synced";
    if (connectedProvider === "zoho") return "Zoho Mail Active";
    if (connectedProvider === "excel") return "Excel Sheets Linked";
    return "Google Sheets Stream Active";
  };

  if (isConnected) {
    return (
      <Card>
        <div>
          <CardHeader>
            <IconWrapper $connected>{renderIcon()}</IconWrapper>
            <ActionBtn $secondary onClick={onConnect}><FiSettings size={12} /> Manage</ActionBtn>
          </CardHeader>
          <CardTitle>{getConnectedTitle()}</CardTitle>
          <CardText>
            {isEmail ? "Actively processing incoming transactional webhook streams." : "Streaming processed data arrays natively into workspace slots."}
          </CardText>
        </div>
        <StatGrid>
          <StatItem>
            <div className="label">{isEmail ? "Emails Parsed" : "Rows Appended"}</div>
            <div className="value">{stats?.main || "0"}</div>
          </StatItem>
          <StatItem>
            <div className="label">System Pipeline</div>
            <div className="value" style={{ color: "#2ecc71", display: "flex", alignItems: "center", gap: "4px", fontSize: "13px" }}>
              <FiCheckCircle size={13} /> Linked
            </div>
          </StatItem>
        </StatGrid>
      </Card>
    );
  }

  return (
    <Card style={{ justifyContent: 'flex-start' }}>
      <CardHeader>
        <IconWrapper>{renderIcon()}</IconWrapper>
      </CardHeader>
      <CardTitle>{isEmail ? "Connect your Mailbox" : "Link Ledger Systems"}</CardTitle>
      <CardText>
        {isEmail 
          ? "Authorize real-time pipeline listeners to monitor structural documents natively via secure OAuth." 
          : "Select target spreadsheets where automation blocks will cleanly stream data structures."}
      </CardText>
      <ActionBtn style={{ marginTop: 'auto', width: 'max-content' }} onClick={onConnect}>
        Connect {isEmail ? "Inbox" : "Sheets"} <FiArrowUpRight size={14} />
      </ActionBtn>
    </Card>
  );
}