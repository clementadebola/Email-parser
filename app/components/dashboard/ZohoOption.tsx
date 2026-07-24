"use client";

import React from "react";
import styled from "styled-components";
import { SiZoho } from "react-icons/si";

const ProviderButton = styled.button`
  width: 100%; display: flex; align-items: center; gap: 16px; padding: 16px;
  background: #141618; border: 1px solid #1e2122; border-radius: 12px;
  cursor: pointer; text-align: left; transition: all 0.2s; margin-bottom: 12px;
  &:hover { background: #1c1e22; border-color: #333638; }
  .details { display: flex; flex-direction: column; }
  .name { font-size: 14px; font-weight: 500; color: #f7f5f0; }
  .meta { font-size: 12px; color: #6b6b68; margin-top: 2px; }
`;

export default function ZohoOption() {
  const handleZohoRedirect = () => {
    // Triggers Zoho's professional OAuth dynamic sign-in handshake
    window.location.href = "/api/auth/zoho";
  };

  return (
    <ProviderButton onClick={handleZohoRedirect}>
      <SiZoho size={24} color="#E21836" />
      <div className="details">
        <span className="name">Zoho Mail Account</span>
        <span className="meta">Connect cleanly via official Zoho secure sync</span>
      </div>
    </ProviderButton>
  );
}