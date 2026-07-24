"use client";

import styled from "styled-components";
import { FiArrowUpRight, FiClock, FiAlertCircle } from "react-icons/fi";

const StatSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-top: 32px;
`;

const MiniCard = styled.div`
  background: #0e1012;
  border: 1px solid #141618;
  border-radius: 12px;
  padding: 20px;
`;

const LabelWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #6b6b68;
  margin-bottom: 8px;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 600;
  color: #f7f5f0;
  letter-spacing: -0.02em;
`;

export function AnalyticsRow({ received = 0, pushed = 0, pending = 0 }) {
  return (
    <StatSection>
      <MiniCard>
        <LabelWrap><FiClock color="#6b6b68" /> Inbound Mails Read</LabelWrap>
        <StatValue>{received}</StatValue>
      </MiniCard>
      <MiniCard>
        <LabelWrap><FiArrowUpRight color="#2ecc71" /> Pushed to Sheets (Groq AI)</LabelWrap>
        <StatValue>{pushed}</StatValue>
      </MiniCard>
      <MiniCard>
        <LabelWrap><FiAlertCircle color={pending > 0 ? "#e07070" : "#6b6b68"} /> Requires Review</LabelWrap>
        <StatValue style={{ color: pending > 0 ? "#e07070" : "#f7f5f0" }}>{pending}</StatValue>
      </MiniCard>
    </StatSection>
  );
}