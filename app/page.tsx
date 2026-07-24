"use client";

import styled, { keyframes } from "styled-components";
import Link from "next/link";
import { FiMail, FiArrowRight, FiZap, FiLayers, FiSliders } from "react-icons/fi";
import { useState, useEffect } from "react";


const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`;


const shimmer = keyframes`
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

// ─── Page shell ──────────────────────────────────────────────────────────────

const Page = styled.main`
  min-height: 100vh;
  background: #0b0d0e;
  color: #f7f5f0;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  overflow-x: hidden;
`;

// ─── Navbar ──────────────────────────────────────────────────────────────────

const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5%;
  height: 64px;
  border-bottom: 1px solid #1f2122;
  position: sticky;
  top: 0;
  background: rgba(11, 13, 14, 0.9);
  backdrop-filter: blur(12px);
  z-index: 50;
`;

const Logo = styled(Link)`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 22px;
  color: #f7f5f0;
  text-decoration: none;
  letter-spacing: -0.02em;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const NavLink = styled(Link)`
  font-size: 14px;
  color: #9a9894;
  text-decoration: none;
  padding: 7px 14px;
  border-radius: 8px;
  transition: color 0.15s;
  &:hover { color: #f7f5f0; }
`;

const NavCta = styled(Link)`
  font-size: 14px;
  font-weight: 500;
  color: #0b0d0e;
  background: #f7f5f0;
  text-decoration: none;
  padding: 7px 18px;
  border-radius: 8px;
  transition: background 0.15s;
  &:hover { background: #e8e4dc; }
`;

// ─── Hero ─────────────────────────────────────────────────────────────────────

const HeroSection = styled.section`
  width: min(1140px, 92%);
  margin: auto;
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  align-items: center;
  gap: 64px;
  min-height: calc(100vh - 64px);
  padding: 80px 0;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    text-align: center;
    padding: 64px 0 80px;
    gap: 48px;
  }
`;

const HeroLeft = styled.div`
  animation: ${fadeUp} 0.6s ease both;
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  background: #1a1c1d;
  border: 1px solid #2c2f30;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: #9a9894;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-bottom: 28px;
`;

const Heading = styled.h1`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: clamp(42px, 5.5vw, 68px);
  line-height: 1.05;
  letter-spacing: -0.02em;
  color: #f7f5f0;
  margin-bottom: 24px;

  em {
    font-style: italic;
    color: #ff5a1f;
  }
`;

const SubText = styled.p`
  font-size: 17px;
  line-height: 1.8;
  color: #9a9894;
  max-width: 480px;
  margin-bottom: 40px;

  @media (max-width: 860px) {
    margin-left: auto;
    margin-right: auto;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 860px) {
    justify-content: center;
  }
`;

const PrimaryBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #0b0d0e;
  background: #f7f5f0;
  text-decoration: none;
  padding: 0 22px;
  height: 44px;
  border-radius: 8px;
  transition: background 0.15s, gap 0.2s;
  &:hover { background: #e8e4dc; gap: 12px; }
`;

const SecondaryBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #9a9894;
  background: transparent;
  border: 1px solid #2c2f30;
  text-decoration: none;
  padding: 0 22px;
  height: 44px;
  border-radius: 8px;
  transition: color 0.15s, border-color 0.15s;
  &:hover { color: #f7f5f0; border-color: #4a4d4e; }
`;

// ─── Live demo panel ──────────────────────────────────────────────────────────

const DemoPanel = styled.div`
  animation: ${fadeUp} 0.6s 0.2s ease both;
`;

const DemoCard = styled.div`
  background: #13151a;
  border: 1px solid #1f2326;
  border-radius: 16px;
  overflow: hidden;
`;

const DemoBar = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  border-bottom: 1px solid #1f2326;
  background: #0f1113;
`;

const DotGroup = styled.div`
  display: flex;
  gap: 5px;
`;

const Dot = styled.span<{ $color: string }>`
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: ${(p) => p.$color};
`;

const DemoBarTitle = styled.span`
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: #4a4d4e;
  margin-left: 4px;
`;

const DemoBody = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: start;
  gap: 0;
`;

const EmailPane = styled.div`
  padding: 20px;
  border-right: 1px solid #1f2326;
`;

const PaneLabel = styled.div`
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  color: #4a4d4e;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 12px;
`;

const EmailText = styled.pre`
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  line-height: 1.75;
  color: #a8a6a0;
  white-space: pre-wrap;
  margin: 0;
`;

const ArrowCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 12px;
  gap: 6px;
`;

const StatusDot = styled.span<{ $active: boolean }>`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${(p) => (p.$active ? "#ff5a1f" : "#2c2f30")};
  transition: background 0.3s;
`;

const StatusLabel = styled.span`
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  color: #4a4d4e;
  writing-mode: vertical-lr;
  text-orientation: mixed;
  letter-spacing: 0.06em;
`;

const RowPane = styled.div`
  padding: 20px;
`;

const FieldRow = styled.div<{ $delay?: number }>`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  padding: 5px 0;
  border-bottom: 1px solid #1a1c1d;
  opacity: 0;
  animation: ${fadeUp} 0.3s ease forwards;
  animation-delay: ${(p) => (p.$delay ?? 0)}ms;

  &:last-child { border-bottom: none; }
`;

const FieldKey = styled.span`
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: #4a4d4e;
  flex-shrink: 0;
`;

const FieldVal = styled.span`
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: #e8e6e0;
  text-align: right;
`;

const SkeletonRow = styled.div`
  height: 12px;
  border-radius: 4px;
  background: linear-gradient(90deg, #1a1c1d 25%, #232627 50%, #1a1c1d 75%);
  background-size: 400px 100%;
  animation: ${shimmer} 1.4s infinite;
  margin-bottom: 10px;
`;

const WorkflowChip = styled.span`
  display: inline-block;
  padding: 2px 8px;
  background: rgba(255, 90, 31, 0.12);
  border: 1px solid rgba(255, 90, 31, 0.3);
  border-radius: 999px;
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  color: #ff5a1f;
  margin-bottom: 12px;
`;

const EMAIL_TEXT = `From: lola.adeyemi@gmail.com
Subject: Brunch this Sunday

Hi, could we get a table
for Sunday the 14th? It'll
be 4 adults and 2 kids,
around 11:30am. Outdoor
section if possible.

Thanks, Lola`;

const FIELDS = [
  { key: "workflow",  val: "Brunch"      },
  { key: "date",      val: "2025-07-14"  },
  { key: "time",      val: "11:30 AM"    },
  { key: "adults",    val: "4"           },
  { key: "children",  val: "2"           },
  { key: "notes",     val: "Outdoor sec…"},
];

function LiveDemo() {
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 1000);
    const t2 = setTimeout(() => setStage(2), 2400);
    const t3 = setTimeout(() => setStage(0), 6000);
    const loop = setInterval(() => {
      setStage(0);
      setTimeout(() => setStage(1), 1000);
      setTimeout(() => setStage(2), 2400);
    }, 7200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearInterval(loop); };
  }, []);

  return (
    <DemoCard>
      <DemoBar>
        <DotGroup>
          <Dot $color="#ff5f57" />
          <Dot $color="#febc2e" />
          <Dot $color="#28c840" />
        </DotGroup>
        <DemoBarTitle>dexa — live parse</DemoBarTitle>
      </DemoBar>
      <DemoBody>
        <EmailPane>
          <PaneLabel>raw email</PaneLabel>
          <EmailText>{EMAIL_TEXT}</EmailText>
        </EmailPane>

        <ArrowCol>
          <StatusDot $active={stage >= 1} />
          <StatusLabel>
            {stage === 0 ? "waiting" : stage === 1 ? "classfy" : "extract"}
          </StatusLabel>
          <StatusDot $active={stage >= 2} />
        </ArrowCol>

        <RowPane>
          <PaneLabel>structured output</PaneLabel>
          {stage < 2 ? (
            <>
              <SkeletonRow style={{ width: "65%" }} />
              <SkeletonRow style={{ width: "80%" }} />
              <SkeletonRow style={{ width: "50%" }} />
              <SkeletonRow style={{ width: "70%" }} />
            </>
          ) : (
            <>
              <WorkflowChip>Brunch</WorkflowChip>
              {FIELDS.slice(1).map((f, i) => (
                <FieldRow key={f.key} $delay={i * 80}>
                  <FieldKey>{f.key}</FieldKey>
                  <FieldVal>{f.val}</FieldVal>
                </FieldRow>
              ))}
            </>
          )}
        </RowPane>
      </DemoBody>
    </DemoCard>
  );
}

// ─── Features strip ───────────────────────────────────────────────────────────

const FeaturesSection = styled.section`
  border-top: 1px solid #1f2122;
  padding: 96px 5%;
`;

const FeatureGrid = styled.div`
  width: min(1140px, 100%);
  margin: auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const FeatureCell = styled.div`
  padding: 40px 36px;
  border: 1px solid #1f2122;

  &:first-child { border-radius: 16px 0 0 16px; }
  &:last-child  { border-radius: 0 16px 16px 0; }

  @media (max-width: 720px) {
    &:first-child { border-radius: 16px 16px 0 0; }
    &:last-child  { border-radius: 0 0 16px 16px; }
  }
`;

const FeatureIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #1a1c1d;
  border: 1px solid #2c2f30;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff5a1f;
  margin-bottom: 20px;
`;

const FeatureTitle = styled.h3`
  font-size: 15px;
  font-weight: 600;
  color: #f7f5f0;
  margin-bottom: 10px;
`;

const FeatureText = styled.p`
  font-size: 14px;
  line-height: 1.75;
  color: #6b6b68;
`;

const FEATURES = [
  {
    icon: FiZap,
    title: "Two-stage AI classification",
    text: "Groq first identifies which workflow an email belongs to, then extracts only the fields that workflow needs. No wasted tokens, no mismatched columns.",
  },
  {
    icon: FiLayers,
    title: "Workflows you define",
    text: "Create a Brunch workflow, a Wedding workflow, a Conference workflow. Each has its own fields, its own Sheet tab, and its own extraction prompt.",
  },
  {
    icon: FiSliders,
    title: "No code required",
    text: "Add a new workflow from the dashboard in under a minute. Your team adapts the parser without touching a single file.",
  },
];

// ─── How it works ─────────────────────────────────────────────────────────────

const HowSection = styled.section`
  border-top: 1px solid #1f2122;
  padding: 96px 5%;
`;

const SectionEyebrow = styled.p`
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #ff5a1f;
  margin-bottom: 16px;
`;

const SectionTitle = styled.h2`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: clamp(30px, 4vw, 44px);
  line-height: 1.1;
  color: #f7f5f0;
  max-width: 520px;
  margin-bottom: 60px;
`;

const StepsGrid = styled.div`
  width: min(1140px, 100%);
  margin: auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  position: relative;

  &::before {
    content: "";
    position: absolute;
    top: 20px;
    left: calc(12.5% + 20px);
    right: calc(12.5% + 20px);
    height: 1px;
    background: linear-gradient(90deg, #ff5a1f, #2c2f30);
  }

  @media (max-width: 720px) {
    grid-template-columns: 1fr 1fr;
    &::before { display: none; }
  }
`;

const Step = styled.div`
  padding: 0 24px 0 0;
  padding-top: 52px;
  position: relative;
`;

const StepNum = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #1a1c1d;
  border: 1px solid #2c2f30;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: #ff5a1f;
`;

const StepTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: #f7f5f0;
  margin-bottom: 8px;
`;

const StepText = styled.p`
  font-size: 13px;
  line-height: 1.7;
  color: #6b6b68;
`;

const STEPS = [
  { n: "01", title: "Connect inbox", text: "OAuth your Gmail or Zoho account in one click. Dexa only reads." },
  { n: "02", title: "Define workflows", text: "Name the workflow, list the fields you want, pick a Sheet tab." },
  { n: "03", title: "AI classifies", text: "Each email is matched to the right workflow by Groq with a confidence score." },
  { n: "04", title: "Sheet fills itself", text: "Matched fields land in the correct columns. No copy-paste, ever." },
];

// ─── Bottom CTA ───────────────────────────────────────────────────────────────

const CtaSection = styled.section`
  border-top: 1px solid #1f2122;
  padding: 120px 5%;
  text-align: center;
`;

const CtaTitle = styled.h2`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: clamp(32px, 4.5vw, 52px);
  line-height: 1.1;
  color: #f7f5f0;
  max-width: 580px;
  margin: 0 auto 20px;
`;

const CtaSub = styled.p`
  font-size: 16px;
  color: #6b6b68;
  max-width: 400px;
  margin: 0 auto 40px;
  line-height: 1.7;
`;

// ─── Footer ───────────────────────────────────────────────────────────────────

const Footer = styled.footer`
  border-top: 1px solid #1f2122;
  padding: 28px 5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const FooterLogo = styled(Link)`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 18px;
  color: #f7f5f0;
  text-decoration: none;
  opacity: 0.6;
`;

const FooterNote = styled.p`
  font-size: 12px;
  color: #4a4d4e;
`;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <Page>
      {/* Nav */}
      <Nav>
        <Logo href="/">Dexa</Logo>
        <NavLinks>
          <NavLink href="#how">How it works</NavLink>
          <NavLink href="/login">Log in</NavLink>
          <NavCta href="/signup">Get started</NavCta>
        </NavLinks>
      </Nav>

      {/* Hero */}
      <HeroSection>
        <HeroLeft>
          <Eyebrow>
            <FiMail size={14} />
            AI email workflows
          </Eyebrow>
          <Heading>
            Your inbox shouldn&apos;t need{" "}
            <em>manual work</em> to become a spreadsheet.
          </Heading>
          <SubText>
            Connect Gmail or Zoho, define your workflows — Brunch, Reservation,
            Wedding, whatever you need — and let AI classify and extract the right
            fields into the right Google Sheet automatically.
          </SubText>
          <Actions>
            <PrimaryBtn href="/signup">
              Start free <FiArrowRight size={15} />
            </PrimaryBtn>
            <SecondaryBtn href="#how">
              See how it works
            </SecondaryBtn>
          </Actions>
        </HeroLeft>

        <DemoPanel>
          <LiveDemo />
        </DemoPanel>
      </HeroSection>

      {/* Features */}
      <FeaturesSection>
        <FeatureGrid>
          {FEATURES.map((f) => (
            <FeatureCell key={f.title}>
              <FeatureIcon>
                <f.icon size={18} />
              </FeatureIcon>
              <FeatureTitle>{f.title}</FeatureTitle>
              <FeatureText>{f.text}</FeatureText>
            </FeatureCell>
          ))}
        </FeatureGrid>
      </FeaturesSection>

      {/* How it works */}
      <HowSection id="how">
        <div style={{ width: "min(1140px, 100%)", margin: "auto" }}>
          <SectionEyebrow>How it works</SectionEyebrow>
          <SectionTitle>
            From unstructured email to structured rows in four steps.
          </SectionTitle>
          <StepsGrid>
            {STEPS.map((s) => (
              <Step key={s.n}>
                <StepNum>{s.n}</StepNum>
                <StepTitle>{s.title}</StepTitle>
                <StepText>{s.text}</StepText>
              </Step>
            ))}
          </StepsGrid>
        </div>
      </HowSection>

      {/* Bottom CTA */}
      <CtaSection>
        <CtaTitle>Ready to stop copying from email?</CtaTitle>
        <CtaSub>
          Set up in under 10 minutes. No credit card required on the free plan.
        </CtaSub>
        <PrimaryBtn href="/signup" style={{ fontSize: 15, height: 48, padding: "0 28px", display: "inline-flex" }}>
          Create your account <FiArrowRight size={16} />
        </PrimaryBtn>
      </CtaSection>

      {/* Footer */}
      <Footer>
        <FooterLogo href="/">Dexa</FooterLogo>
        <FooterNote>Built for teams tired of manual data entry.</FooterNote>
      </Footer>
    </Page>
  );
}