"use client";

import styled from "styled-components";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiGrid, FiActivity, FiSettings, FiLogOut } from "react-icons/fi";
import { useAuthStore } from "../../store/authStore";

const Aside = styled.aside`
  background: #0e1012;
  border-right: 1px solid #141618;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 32px 24px;
  height: 100vh;
  position: sticky;
  top: 0;

  @media (max-width: 768px) {
    display: none; // Built for programmatic app shell responsive strategies later
  }
`;

const Logo = styled(Link)`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 24px;
  color: #f7f5f0;
  text-decoration: none;
  letter-spacing: -0.02em;
  margin-bottom: 48px;
  display: block;
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
`;

const NavLink = styled(Link)<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: ${p => p.$active ? "#f7f5f0" : "#6b6b68"};
  background: ${p => p.$active ? "#141618" : "transparent"};
  text-decoration: none;
  transition: all 0.15s;

  &:hover {
    color: #f7f5f0;
    background: #141618;
  }
`;

const LogoutBtn = styled.button`
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  color: #6b6b68;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  width: 100%;
  border-radius: 8px;
  transition: all 0.15s;

  &:hover {
    color: #e07070;
    background: rgba(192, 57, 43, 0.05);
  }
`;

export default function Sidebar() {
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);

  return (
    <Aside>
      <div>
        <Logo href="/dashboard">Dexa</Logo>
        <Nav>
          <NavLink href="/dashboard" $active={pathname === "/dashboard"}>
            <FiGrid size={16} /> Overview
          </NavLink>
          <NavLink href="/dashboard/activity" $active={pathname === "/dashboard/activity"}>
            <FiActivity size={16} /> Activity
          </NavLink>
          <NavLink href="/dashboard/settings" $active={pathname === "/dashboard/settings"}>
            <FiSettings size={16} /> Settings
          </NavLink>
        </Nav>
      </div>
      <LogoutBtn onClick={() => logout()}>
        <FiLogOut size={16} /> Log Out
      </LogoutBtn>
    </Aside>
  );
}