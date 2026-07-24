"use client";

import styled from "styled-components";
import { FiX } from "react-icons/fi";

import GoogleOption from "./GoogleOption";
import ZohoOption from "./ZohoOption";
import GoogleSheetsOption from "./GoogleSheetsOption";
import ExcelOption from "./ExcelOption";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(5, 6, 7, 0.8);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
`;

const ModalCard = styled.div`
  background: #0e1012;
  border: 1px solid #141618;
  border-radius: 16px;
  width: 100%;
  max-width: 440px;
  padding: 32px;
  position: relative;
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 24px;
  right: 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #404244;

  &:hover {
    color: #fff;
  }
`;

const Title = styled.h2`
  color: white;
`;

const Description = styled.p`
  color: #888;
`;

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleConnect: () => void;
}

interface SheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleSheetsConnect: () => void;
}

export function ZohoConnectModal({
  isOpen,
  onClose,
  onGoogleConnect,
}: EmailModalProps) {
  if (!isOpen) return null;

  return (
    <Overlay onClick={onClose}>
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <CloseBtn onClick={onClose}>
          <FiX />
        </CloseBtn>

        <Title>Connect Mailbox</Title>

        <Description>
          Choose your email provider.
        </Description>

        <div style={{ marginTop: 20 }}>
          <GoogleOption onClick={onGoogleConnect} />

          <ZohoOption />
        </div>
      </ModalCard>
    </Overlay>
  );
}

export function SheetsConnectModal({
  isOpen,
  onClose,
  onGoogleSheetsConnect,
}: SheetsModalProps) {
  if (!isOpen) return null;

  return (
    <Overlay onClick={onClose}>
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <CloseBtn onClick={onClose}>
          <FiX />
        </CloseBtn>

        <Title>Connect Spreadsheet</Title>

        <Description>
          Choose your spreadsheet provider.
        </Description>

        <div style={{ marginTop: 20 }}>
          <GoogleSheetsOption
            onClick={onGoogleSheetsConnect}
          />

          <ExcelOption />
        </div>
      </ModalCard>
    </Overlay>
  );
}