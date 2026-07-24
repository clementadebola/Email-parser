"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styled from "styled-components";
import {
  LayoutDashboard,
  Workflow,
  PlugZap,
  Settings,
} from "lucide-react";

const Wrapper = styled.aside`
  position: fixed;
  left: 0;
  top: 0;

  width: 260px;
  height: 100vh;

  background: white;

  border-right: 1px solid #ececec;

  padding: 30px 20px;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Logo = styled.h2`
  font-size: 26px;
  margin-bottom: 40px;
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Item = styled(Link)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 14px;

  padding: 14px 18px;

  border-radius: 12px;

  text-decoration: none;

  background: ${({ $active }) => ($active ? "#2563EB" : "transparent")};

  color: ${({ $active }) => ($active ? "#fff" : "#374151")};

  transition: 0.25s;

  &:hover {
    background: ${({ $active }) => ($active ? "#2563EB" : "#f3f4f6")};
  }
`;

export default function Sidebar() {
  const pathname = usePathname();

  const menus = [
    {
      name: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Workflows",
      href: "/workflow",
      icon: Workflow,
    },
    {
      name: "Connections",
      href: "/connections",
      icon: PlugZap,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ];

  return (
    <Wrapper>
      <Logo>Dexa</Logo>

      <Nav>
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <Item
              key={menu.href}
              href={menu.href}
              $active={pathname === menu.href}
            >
              <Icon size={19} />
              {menu.name}
            </Item>
          );
        })}
      </Nav>
    </Wrapper>
  );
}