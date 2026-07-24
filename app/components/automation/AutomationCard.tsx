"use client";

import { useState } from "react";
import styled from "styled-components";
import { FiTrash2, FiMail, FiGrid, FiLayers } from "react-icons/fi";
import { Automation } from "../../types/automation";

interface Props {
  automation: Automation;
  refresh: () => void;
}

export default function AutomationCard({ automation, refresh }: Props) {
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const toggle = async () => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      await fetch(`/api/automations/${automation.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          enabled: !automation.enabled,
        }),
      });
      refresh();
    } catch (error) {
      console.error("Failed to toggle automation:", error);
    } finally {
      setIsToggling(false);
    }
  };

  const remove = async () => {
    if (!confirm("Are you sure you want to delete this automation?")) return;
    setIsDeleting(true);
    try {
      await fetch(`/api/automations/${automation.id}`, {
        method: "DELETE",
      });
      refresh();
    } catch (error) {
      console.error("Failed to delete automation:", error);
      setIsDeleting(false);
    }
  };

  return (
    <Card $enabled={automation.enabled}>
      <MainInfo>
        <HeaderRow>
          <Title>{automation.name}</Title>
          <StatusBadge $enabled={automation.enabled}>
            {automation.enabled ? "Active" : "Paused"}
          </StatusBadge>
        </HeaderRow>

        {automation.description && (
          <Description>{automation.description}</Description>
        )}

        <MetaRow>
          <Badge $type={automation.source}>
            <FiMail size={13} />
            <span>{automation.source}</span>
          </Badge>

          <ArrowIcon>→</ArrowIcon>

          <Badge $type={automation.destination}>
            <FiGrid size={13} />
            <span>{automation.destination}</span>
          </Badge>

          {automation.confidenceThreshold && (
            <ConfidenceTag>
              <FiLayers size={13} />
              <span>{automation.confidenceThreshold}% confidence</span>
            </ConfidenceTag>
          )}
        </MetaRow>
      </MainInfo>

      <ActionsContainer>
        <ToggleWrapper onClick={toggle} disabled={isToggling}>
          <ToggleSwitch $enabled={automation.enabled}>
            <ToggleThumb $enabled={automation.enabled} />
          </ToggleSwitch>
        </ToggleWrapper>

        <DeleteButton onClick={remove} disabled={isDeleting} title="Delete automation">
          <FiTrash2 size={16} />
        </DeleteButton>
      </ActionsContainer>
    </Card>
  );
}

// Styled Components

const Card = styled.div<{ $enabled: boolean }>`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  background: #0f172a;
  border: 1px solid
    ${(props) =>
      props.$enabled ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.05)"};
  border-radius: 16px;
  transition: all 0.2s ease;
  opacity: ${(props) => (props.$enabled ? "1" : "0.75")};

  &:hover {
    border-color: rgba(255, 255, 255, 0.2);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
    opacity: 1;
  }

  @media (min-width: 640px) {
    flex-direction: row;
    align-items: center;
  }
`;

const MainInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Title = styled.h3`
  color: #f8fafc;
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
  letter-spacing: -0.01em;
`;

const StatusBadge = styled.span<{ $enabled: boolean }>`
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  background: ${(props) =>
    props.$enabled ? "rgba(34, 197, 94, 0.15)" : "rgba(148, 163, 184, 0.12)"};
  color: ${(props) => (props.$enabled ? "#4ade80" : "#94a3b8")};
  border: 1px solid
    ${(props) =>
      props.$enabled ? "rgba(34, 197, 94, 0.25)" : "rgba(148, 163, 184, 0.2)"};
`;

const Description = styled.p`
  color: #94a3b8;
  font-size: 0.875rem;
  margin: 0;
  line-height: 1.4;
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 6px;
`;

const Badge = styled.div<{ $type?: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  color: #cbd5e1;
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: capitalize;
`;

const ArrowIcon = styled.span`
  color: #64748b;
  font-size: 0.875rem;
`;

const ConfidenceTag = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: rgba(37, 99, 235, 0.1);
  border: 1px solid rgba(37, 99, 235, 0.2);
  border-radius: 8px;
  color: #60a5fa;
  font-size: 0.8125rem;
  font-weight: 500;
`;

const ActionsContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);

  @media (min-width: 640px) {
    padding-top: 0;
    border-top: none;
  }
`;

const ToggleWrapper = styled.button`
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  outline: none;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ToggleSwitch = styled.div<{ $enabled: boolean }>`
  width: 44px;
  height: 24px;
  background-color: ${(props) => (props.$enabled ? "#2563eb" : "#334155")};
  border-radius: 12px;
  padding: 2px;
  transition: background-color 0.2s ease;
  position: relative;
`;

const ToggleThumb = styled.div<{ $enabled: boolean }>`
  width: 20px;
  height: 20px;
  background-color: #ffffff;
  border-radius: 50%;
  transition: transform 0.2s ease;
  transform: translateX(${(props) => (props.$enabled ? "20px" : "0px")});
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
`;

const DeleteButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover:not(:disabled) {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.2);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;