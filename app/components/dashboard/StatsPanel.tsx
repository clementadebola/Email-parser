"use client";

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { FiMail, FiUpload, FiClock, FiLoader } from "react-icons/fi";

// Add this at the top, matching whatever Cards.tsx already exports/uses
type ConnectionProvider = "gmail" | "zoho" | "google-sheets" | "excel" | null;

interface StatsData {
  displayName: string;
  email: string;
  username: string;
  emailConnected: boolean;
  sheetsConnected: boolean;
  connectedEmailProvider: ConnectionProvider;   // was: string | null
  connectedSheetsProvider: ConnectionProvider;  // was: string | null
  metrics: {
    receivedCount: number;
    pushedCount: number;
    pendingReviewCount: number;
  };
}

interface StatsPanelProps {
  uid: string;
  refreshKey?: number; // bump this from the parent to force a refetch (e.g. after OAuth redirect)
  onData?: (data: StatsData) => void; // lets the parent read connection flags too, avoiding a second fetch
}

export function StatsPanel({ uid, refreshKey, onData }: StatsPanelProps) {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;

    const fetchStats = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/user/profile?uid=${uid}`);
        if (!res.ok) throw new Error("Failed to load account stats.");
        const json = await res.json();
        if (!cancelled) {
          setData(json);
          onData?.(json);
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || "Failed to load stats.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchStats();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, refreshKey]);

  if (loading) {
    return (
      <StatsGrid>
        <LoadingState>
          <FiLoader className="spin" size={16} /> Loading account stats...
        </LoadingState>
      </StatsGrid>
    );
  }

  if (error) {
    return <ErrorState>{error}</ErrorState>;
  }

  if (!data) return null;

  return (
    <StatsGrid>
      <StatCard>
        <StatIcon><FiMail size={18} /></StatIcon>
        <StatValue>{data.metrics.receivedCount}</StatValue>
        <StatLabel>Emails received</StatLabel>
      </StatCard>
      <StatCard>
        <StatIcon><FiUpload size={18} /></StatIcon>
        <StatValue>{data.metrics.pushedCount}</StatValue>
        <StatLabel>Rows pushed to sheet</StatLabel>
      </StatCard>
      <StatCard>
        <StatIcon><FiClock size={18} /></StatIcon>
        <StatValue>{data.metrics.pendingReviewCount}</StatValue>
        <StatLabel>Pending review</StatLabel>
      </StatCard>
    </StatsGrid>
  );
}

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
`;

const StatCard = styled.div`
  background-color: #141618;
  border: 1px solid #242628;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const StatIcon = styled.div`
  color: #6b6b68;
  margin-bottom: 4px;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 500;
  color: #f7f5f0;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #6b6b68;
`;

const LoadingState = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b6b68;
  font-size: 13px;
  grid-column: 1 / -1;
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;

const ErrorState = styled.div`
  color: #e74c3c;
  font-size: 13px;
`;