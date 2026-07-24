"use client";

import styled, { css } from "styled-components";
import Link from "next/link";

type Variant = "primary" | "secondary";

interface ButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
}

const StyledButton = styled(Link)<{ $variant: Variant }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 14px 24px;

  border-radius: 12px;

  font-size: 15px;
  font-weight: 600;

  text-decoration: none;

  transition: .25s ease;

  ${({ $variant }) =>
    $variant === "primary"
      ? css`
          background: #2563eb;
          color: white;

          &:hover {
            background: #1d4ed8;
          }
        `
      : css`
          background: white;
          color: #111827;
          border: 1px solid #d1d5db;

          &:hover {
            background: #f8fafc;
          }
        `}
`;

export default function Button({
  href,
  children,
  variant = "primary",
}: ButtonProps) {
  return (
    <StyledButton href={href} $variant={variant}>
      {children}
    </StyledButton>
  );
}