"use client";
import styled from "styled-components";

const ProviderButton = styled.button`
  width: 100%; display: flex; align-items: center; gap: 16px; padding: 16px;
  background: #141618; border: 1px solid #1e2122; border-radius: 12px;
  cursor: pointer; text-align: left; transition: all 0.2s; margin-bottom: 12px;
  &:hover { background: #1c1e22; border-color: #333638; }
  .details { display: flex; flex-direction: column; }
  .name { font-size: 14px; font-weight: 500; color: #f7f5f0; }
  .meta { font-size: 12px; color: #6b6b68; margin-top: 2px; }
`;

export default function ExcelOption() {
  return (
    <ProviderButton onClick={() => window.location.href = "/api/auth/excel"}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14.25 2H6A2 2 0 0 0 4 4v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.75L14.25 2z" fill="#107C41"/>
        <path d="M14 2v6h6L14 2z" fill="#fff" opacity="0.3"/>
        <path d="M9.5 11l1.5 2.25L12.5 11h1.8l-2.4 3.5 2.5 4h-1.8l-1.6-2.5-1.6 2.5H7.6l2.5-4-2.4-3.5h1.8z" fill="#fff"/>
      </svg>
      <div className="details">
        <span className="name">Microsoft Excel Online</span>
        <span className="meta">Connect via Office 365 OneDrive / SharePoint</span>
      </div>
    </ProviderButton>
  );
}