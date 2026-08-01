"use client";

import styled from "styled-components";
import { FiMail, FiCheckCircle, FiArrowUpRight, FiSettings } from "react-icons/fi";
import { SiGooglesheets, SiZoho } from "react-icons/si";
import { FcGoogle } from "react-icons/fc";
import ExcelIcon from '../icons/ExcelIcon'

const Card = styled.div`
  background: #0e1012;
  border: 1px solid #141618;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: border-color 0.2s ease;
  min-height: 240px;
  &:hover {
    border-color: #1e2122;
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
`;

const IconWrapper = styled.div<{ $connected?: boolean }>`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: ${p => p.$connected ? "rgba(46, 204, 113, 0.05)" : "#141618"};
  border: 1px solid ${p => p.$connected ? "rgba(46, 204, 113, 0.15)" : "#1e2122"};
  color: ${p => p.$connected ? "#2ecc71" : "#f7f5f0"};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ActionBtn = styled.button<{ $secondary?: boolean }>`
  background: ${p => p.$secondary ? "transparent" : "#f7f5f0"};
  color: ${p => p.$secondary ? "#a8a6a0" : "#0b0d0e"};
  border: ${p => p.$secondary ? "1px solid #1e2122" : "none"};
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;
  &:hover {
    background: ${p => p.$secondary ? "#141618" : "#dddad3"} !important;
    border-color: ${p => p.$secondary ? "#333638" : "none"};
    color: ${p => p.$secondary ? "#f7f5f0" : "#0b0d0e"};
  }
`;

const CardTitle = styled.h3`
  font-size: 15px;
  font-weight: 500;
  color: #f7f5f0;
  margin: 0 0 6px 0;
`;

const CardText = styled.p`
  font-size: 13px;
  color: #6b6b68;
  line-height: 1.5;
  margin: 0 0 20px 0;
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: auto;
`;

const StatItem = styled.div`
  background: #141618;
  padding: 12px;
  border-radius: 8px;
  .label {
    font-size: 11px;
    color: #404244;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .value {
    font-size: 16px;
    font-weight: 600;
    color: #f7f5f0;
    margin-top: 4px;
  }
`;

interface ConnectionProps {
  type: "email" | "sheets";
  isConnected: boolean;
  provider?: "google" | "zoho" | "microsoft" | null;
  onConnect: () => void;
  stats?: { main: string; side: string };
}

export function ConnectionCard({ type, isConnected, provider, onConnect, stats }: ConnectionProps) {
  const isEmail = type === "email";

  // Dynamic icon resolution based on connection state and active provider choice
  const renderIcon = () => {
    if (!isConnected) {
      return isEmail ? <FiMail size={18} /> : <SiGooglesheets size={18} />;
    }
    if (provider === "google" && isEmail) return <FcGoogle size={20} />;
    if (provider === "google" && !isEmail) return <SiGooglesheets size={18} color="#27a768" />;
    if (provider === "zoho") return <SiZoho size={22} color="#E21836" />;
    if (provider === "microsoft")
  return <ExcelIcon size={20} />;
    return isEmail ? <FiMail size={18} /> : <SiGooglesheets size={18} />;
  };

  if (isConnected) {
    return (
      <Card>
        <div>
          <CardHeader>
            <IconWrapper $connected>
              {renderIcon()}
            </IconWrapper>
            <ActionBtn $secondary onClick={onConnect}>
              <FiSettings size={12} /> Manage
            </ActionBtn>
          </CardHeader>
          <CardTitle>
            {isEmail 
              ? `${provider === "zoho" ? "Zoho" : "Google"} Mail Stream Active` 
              : `${provider === "microsoft" ? "Excel" : "Google Sheets"} Sync Enabled`}
          </CardTitle>
          <CardText>
            {isEmail 
              ? "Actively checking incoming form payload data structures via secure pipeline links." 
              : "Streaming processed rows natively into designated cloud spreadsheet ranges."}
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
        <IconWrapper>
          {renderIcon()}
        </IconWrapper>
      </CardHeader>
      <CardTitle>{isEmail ? "Connect your Mailbox" : "Link Ledger Workspace"}</CardTitle>
      <CardText>
        {isEmail 
          ? "Authorize zero-password secure OAuth links to monitor structural records incoming from your pipeline." 
          : "Connect target sheets or workbook configurations where automation objects will stream down data."}
      </CardText>
      <ActionBtn style={{ marginTop: 'auto', width: 'max-content' }} onClick={onConnect}>
        Connect {isEmail ? "Inbox" : "Spreadsheet"} <FiArrowUpRight size={14} />
      </ActionBtn>
    </Card>
  );
}