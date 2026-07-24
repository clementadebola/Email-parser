'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import styled from 'styled-components';
import { LayoutDashboard, User, LogOut, Menu, X } from 'lucide-react';

// Firebase Engine Auth Handshakes
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase'; 
import { useAuthStore } from '../store/authStore';
import { IoAnalyticsSharp } from 'react-icons/io5';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [isVerifying, setIsVerifying] = useState(true);
  
  // Responsive sidebar states
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopExpanded, setIsDesktopExpanded] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profileSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (profileSnap.exists()) {
            const rawData = profileSnap.data();
            
            useAuthStore.setState({ 
              user: firebaseUser,
              profile: {
                uid: rawData.uid ?? firebaseUser.uid,
                displayName: rawData.displayName ?? '',
                email: rawData.email ?? firebaseUser.email ?? '',
                username: rawData.username ?? '',
                emailConnected: rawData.emailConnected ?? false,
                sheetsConnected: rawData.sheetsConnected ?? false,
                metrics: rawData.metrics ?? { receivedCount: 0, pushedCount: 0, pendingReviewCount: 0 },
                ...rawData
              } 
            });
          } else {
            useAuthStore.setState({ user: firebaseUser });
          }
        } catch (error) {
          console.error("Failed background layout profiles matching sync:", error);
          useAuthStore.setState({ user: firebaseUser });
        }
      } else {
        useAuthStore.setState({ user: null, profile: null });
        router.replace('/login');
      }
      setIsVerifying(false);
    });

    return () => unsubscribe();
  }, [router]);

  // Close mobile menu automatically when routes change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  if (isVerifying) {
    return <VerificationLoaderOverlay>Restoring configuration profile tokens...</VerificationLoaderOverlay>;
  }

  return (
    <LayoutContainer>
      {/* 📱 MOBILE HEADER */}
      <MobileHeader>
        <AppTitleMobile href="/dashboard">Dexa</AppTitleMobile>
        <button className="menu-btn" onClick={() => setIsMobileMenuOpen(true)}>
          <Menu size={20} color="#f7f5f0" />
        </button>
      </MobileHeader>

      {/* 🌑 MOBILE OVERLAY BACKDROP WITH BLUR */}
      <MobileBackdrop 
        $isOpen={isMobileMenuOpen} 
        onClick={() => setIsMobileMenuOpen(false)} 
      />

      {/* 🖥️ RESPONSIVE INTEGRATED SIDEBAR ENGINE */}
      <Sidebar $isMobileOpen={isMobileMenuOpen} $isDesktopExpanded={isDesktopExpanded}>
        <NavGroup>
          <SidebarHeader>
            <DesktopHamburger onClick={() => setIsDesktopExpanded(!isDesktopExpanded)}>
              <Menu size={20} color="#6b6b68" />
            </DesktopHamburger>

            <AppTitleBlock $isExpanded={isDesktopExpanded} href="/dashboard">
              <span className="title-text">Dexa</span>
            </AppTitleBlock>

            <MobileCloseBtn onClick={() => setIsMobileMenuOpen(false)}>
              <X size={20} color="#6b6b68" />
            </MobileCloseBtn>
          </SidebarHeader>
          
          <NavLink href="/dashboard" $active={pathname === '/dashboard'} $isExpanded={isDesktopExpanded}>
            <div className="icon-wrap"><LayoutDashboard size={18} /></div>
            <span className="link-text">Overview</span>
          </NavLink>
          
          <NavLink href="/dashboard/profile" $active={pathname === '/dashboard/profile'} $isExpanded={isDesktopExpanded}>
            <div className="icon-wrap"><User size={18} /></div>
            <span className="link-text">Profile</span>
          </NavLink>

          <NavLink href="/automation" $active={pathname === '/automation'} $isExpanded={isDesktopExpanded}>
            <div className="icon-wrap"><IoAnalyticsSharp size={18} /></div>
            <span className="link-text">Automation</span>
          </NavLink>


        </NavGroup>

        <BottomGroup>
          <NavButtonTrigger type="button" onClick={() => useAuthStore.getState().logout()} $isExpanded={isDesktopExpanded}>
            <div className="icon-wrap"><LogOut size={18} /></div>
            <span className="link-text">Sign Out</span>
          </NavButtonTrigger>
        </BottomGroup>
      </Sidebar>

      {/* 🚀 CENTRAL SCREEN PORTAL CONTAINER */}
      <MainContent>
        {children}
      </MainContent>
    </LayoutContainer>
  );
}

// ─── STYLED DESIGN TOKENS ───────────────────────────────────────────────────

const LayoutContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #0b0d0e;
  overflow: hidden;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const MobileHeader = styled.div`
  display: none;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  background-color: #0e1012;
  padding: 0 24px;
  border-bottom: 1px solid #141618;
  z-index: 40;

  .menu-btn {
    background: transparent;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 4px;
  }

  @media (max-width: 768px) {
    display: flex;
  }
`;

const AppTitleMobile = styled(Link)`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 20px;
  color: #f7f5f0;
  text-decoration: none;
  letter-spacing: -0.02em;
`;

const MobileBackdrop = styled.div<{ $isOpen: boolean }>`
  display: none;
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 1400;
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
  pointer-events: ${({ $isOpen }) => ($isOpen ? 'all' : 'none')};
  transition: opacity 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (max-width: 768px) {
    display: block;
  }
`;

const Sidebar = styled.aside<{ $isMobileOpen: boolean; $isDesktopExpanded: boolean }>`
  background-color: #0e1012;
  border-right: 1px solid #141618;
  color: #f7f5f0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100vh;
  padding: 32px 12px;
  transition: width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  z-index: 1500;
  flex-shrink: 0;
  
  width: ${({ $isDesktopExpanded }) => ($isDesktopExpanded ? '240px' : '72px')};

  @media (max-width: 768px) {
    position: fixed;
    top: 0;
    left: 0;
    width: 260px;
    height: 100vh;
    transform: ${({ $isMobileOpen }) => ($isMobileOpen ? 'translateX(0)' : 'translateX(-100%)')};
    padding: 32px 16px;
    box-shadow: ${({ $isMobileOpen }) => ($isMobileOpen ? '12px 0 40px rgba(0,0,0,0.5)' : 'none')};
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 40px;
  height: 32px;
  overflow: hidden;
  padding: 0 6px;

  @media (max-width: 768px) {
    justify-content: space-between;
    padding: 0 4px;
  }
`;

const DesktopHamburger = styled.button`
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
  transition: background 0.15s;

  &:hover { background: #141618; }

  @media (max-width: 768px) {
    display: none;
  }
`;

const AppTitleBlock = styled(Link)<{ $isExpanded: boolean }>`
  display: flex;
  align-items: center;
  text-decoration: none;
  
  .title-text {
    font-family: "Instrument Serif", Georgia, serif;
    font-size: 22px;
    color: #f7f5f0;
    letter-spacing: -0.01em;
    white-space: nowrap;
    opacity: ${({ $isExpanded }) => ($isExpanded ? 1 : 0)};
    width: ${({ $isExpanded }) => ($isExpanded ? 'auto' : '0px')};
    margin-left: ${({ $isExpanded }) => ($isExpanded ? '12px' : '0px')};
    transition: opacity 0.2s ease, margin-left 0.2s ease;
    overflow: hidden;

    @media (max-width: 768px) {
      opacity: 1;
      width: auto;
      margin-left: 0;
    }
  }
`;

const NavGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const BottomGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: max(12px, env(safe-area-inset-bottom));
`;

const MobileCloseBtn = styled.button`
  display: none;
  background: transparent;
  border: none;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  padding: 4px;

  @media (max-width: 768px) {
    display: flex;
  }
`;

const NavLink = styled(Link)<{ $active: boolean; $isExpanded: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  color: ${({ $active }) => ($active ? '#f7f5f0' : '#6b6b68')};
  background-color: ${({ $active }) => ($active ? '#141618' : 'transparent')};
  text-decoration: none;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.15s ease;
  overflow: hidden;

  &:hover {
    background-color: #141618;
    color: #f7f5f0;
  }

  .icon-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 24px;
  }

  .link-text {
    white-space: nowrap;
    opacity: ${({ $isExpanded }) => ($isExpanded ? 1 : 0)};
    transition: opacity 0.15s ease;

    @media (max-width: 768px) {
      opacity: 1;
    }
  }
`;

const NavButtonTrigger = styled.button<{ $isExpanded: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  color: #e07070;
  background: transparent;
  border: none;
  width: 100%;
  cursor: pointer;
  font-family: inherit;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.15s ease;
  overflow: hidden;

  &:hover {
    background-color: rgba(192, 57, 43, 0.05);
  }

  .icon-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 24px;
  }

  .link-text {
    white-space: nowrap;
    opacity: ${({ $isExpanded }) => ($isExpanded ? 1 : 0)};
    transition: opacity 0.15s ease;

    @media (max-width: 768px) {
      opacity: 1;
    }
  }
`;

const MainContent = styled.main`
  flex: 1;
  overflow-y: auto;
  position: relative;
  width: 100%;
  height: 100%;
  padding: 48px;

  @media (max-width: 768px) {
    padding: 32px 24px;
  }
`;

const VerificationLoaderOverlay = styled.div`
  width: 100vw;
  height: 100vh;
  background-color: #0b0d0e;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #6b6b68;
  font-family: -apple-system, BlinkMacSystemFont, sans-serif;
`;