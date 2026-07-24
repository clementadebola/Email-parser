"use client";

import { useEffect, useState, useCallback } from "react";
import styled from "styled-components";
import { FiPlus, FiArrowLeft } from "react-icons/fi";
import Link from "next/link";
import { useAuthStore } from "../store/authStore";

import AutomationList from "../components/automation/AutomationList";
import AutomationModal from "../components/automation/AutomationModal";

import { Automation } from "../types/automation";

export default function AutomationsPage() {
  const { user, isInitialized } = useAuthStore();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const loadAutomations = useCallback(async () => {
    if (!user?.uid) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/automations?uid=${user.uid}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch automations");
      setAutomations(data);
    } catch (error) {
      console.error("Error loading automations:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (!isInitialized) return;
    loadAutomations();
  }, [loadAutomations, isInitialized]);

  if (!isInitialized) {
    return <LoadingState>Loading...</LoadingState>;
  }

  if (!user?.uid) {
    return <LoadingState>Please sign in to manage automations.</LoadingState>;
  }

  return (
    <Container>
      <Header>
        <TitleGroup>
          <Title>Automations</Title>
          <Subtitle>Build and manage your intelligent workflows</Subtitle>
        </TitleGroup>

        <ButtonGroup>
          <BackButton href="/dashboard">
            <FiArrowLeft size={16} />
            <span>Dashboard</span>
          </BackButton>

          <CreateButton onClick={() => setOpen(true)}>
            <FiPlus size={18} />
            <span>New Automation</span>
          </CreateButton>
        </ButtonGroup>
      </Header>

      <AutomationList
        loading={loading}
        automations={automations}
        refresh={loadAutomations}
      />

      <AutomationModal
        open={open}
        onClose={() => setOpen(false)}
        refresh={loadAutomations}
      />
    </Container>
  );
}

// Styled Components

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 32px;

  @media (min-width: 768px) {
    padding: 40px 32px;
  }
`;

const Header = styled.header`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);

  @media (min-width: 640px) {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Title = styled.h1`
  color: #f8fafc;
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0;

  @media (min-width: 768px) {
    font-size: 2.25rem;
  }
`;

const Subtitle = styled.p`
  color: #94a3b8;
  font-size: 0.95rem;
  margin: 0;
  line-height: 1.4;

  @media (min-width: 768px) {
    font-size: 1rem;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;

  @media (min-width: 640px) {
    width: auto;
  }
`;

const BackButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  background-color: #1e293b;
  color: #94a3b8;
  font-size: 0.9375rem;
  font-weight: 500;
  border: 1px solid #334155;
  border-radius: 10px;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    color: #f8fafc;
    background-color: #334155;
    border-color: #475569;
  }

  &:focus-visible {
    outline: 2px solid #60a5fa;
    outline-offset: 2px;
  }
`;

const CreateButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  padding: 10px 18px;
  background-color: #2563eb;
  color: #ffffff;
  font-size: 0.9375rem;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);

  &:hover {
    background-color: #1d4ed8;
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(37, 99, 235, 0.35);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }

  &:focus-visible {
    outline: 2px solid #60a5fa;
    outline-offset: 2px;
  }

  @media (min-width: 640px) {
    flex: initial;
    width: auto;
  }
`;

const LoadingState = styled.p`
  color: #94a3b8;
  padding: 40px 0;
  text-align: center;
`;