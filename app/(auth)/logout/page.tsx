'use client';

import React from 'react';
import styled from 'styled-components';
import { ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const Colors = {
  textPrimary: '#1c1c1e',
  textSecondary: '#6b7280',
  white: '#ffffff',
  error: '#ff3b30',
  background: '#f2f2f7',
};

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LogoutModal({
  isOpen,
  onClose,
}: LogoutModalProps) {
  const logout = useAuthStore((state) => state.logout);

  if (!isOpen) return null;

  const handleConfirmLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      onClose();
    }
  };

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <ShieldAlert
          size={40}
          color={Colors.error}
          style={{ alignSelf: 'center' }}
        />

        <ModalTitle>Confirm Sign Out</ModalTitle>

        <ModalSubtitle>
          Are you sure you want to sign out? You will need to sign in again to
          access your email parser dashboard and integrations.
        </ModalSubtitle>

        <ActionGroup>
          <ModalButton $primary={false} onClick={onClose}>
            Cancel
          </ModalButton>

          <ModalButton $primary onClick={handleConfirmLogout}>
            Sign Out
          </ModalButton>
        </ActionGroup>
      </ModalCard>
    </ModalBackdrop>
  );
}

const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 999;
`;

const ModalCard = styled.div`
  background: ${Colors.white};
  border-radius: 24px;
  width: 100%;
  max-width: 380px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

  animation: modalPop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

  @keyframes modalPop {
    from {
      transform: scale(0.95);
      opacity: 0;
    }

    to {
      transform: scale(1);
      opacity: 1;
    }
  }
`;

const ModalTitle = styled.h4`
  margin: 0;
  text-align: center;
  font-size: 18px;
  font-weight: 700;
  color: ${Colors.textPrimary};
`;

const ModalSubtitle = styled.p`
  margin: 0;
  text-align: center;
  font-size: 14px;
  line-height: 1.5;
  color: ${Colors.textSecondary};
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 8px;
`;

const ModalButton = styled.button<{ $primary: boolean }>`
  flex: 1;
  height: 44px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: opacity 0.2s;

  background: ${({ $primary }) =>
    $primary ? Colors.error : Colors.background};

  color: ${({ $primary }) =>
    $primary ? Colors.white : Colors.textPrimary};

  &:hover {
    opacity: 0.9;
  }
`;