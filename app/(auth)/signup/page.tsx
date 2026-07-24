"use client";

import styled, { keyframes, createGlobalStyle } from "styled-components";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { useAuthStore } from "../../store/authStore"; // Adjust path to where authStore actually lives

const GlobalStyles = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap');
  body {
    font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0b0d0e;
    color: #f7f5f0;
    margin: 0;
    -webkit-font-smoothing: antialiased;
  }
`;

// ─── Keyframes ────────────────────────────────────────────────────────────────
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const pulseOrb = keyframes`
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50%       { opacity: 0.5; transform: scale(1.05); }
`;

// ─── Layout ───────────────────────────────────────────────────────────────────
const Page = styled.main`
  min-height: 100vh;
  background: #0b0d0e;
  display: grid;
  grid-template-columns: 1fr 1fr;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const LeftPanel = styled.div`
  background: #0e1012;
  border-right: 1px solid #141618;
  padding: 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;

  @media (max-width: 860px) {
    display: none;
  }
`;

const LeftOrb = styled.div`
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,90,31,0.08) 0%, transparent 70%);
  bottom: -100px;
  left: -100px;
  animation: ${pulseOrb} 7s ease-in-out infinite;
  pointer-events: none;
`;

const LeftLogo = styled(Link)`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 22px;
  color: #f7f5f0;
  text-decoration: none;
  letter-spacing: -0.02em;
`;

const LeftContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 40px 0;
`;

const LeftHeading = styled.h2`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 36px;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #f7f5f0;
  margin-bottom: 20px;

  em { font-style: italic; color: #ff5a1f; }
`;

const LeftSub = styled.p`
  font-size: 15px;
  line-height: 1.8;
  color: #6b6b68;
  max-width: 360px;
  margin-bottom: 40px;
`;

const RightPanel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 40px;

  @media (max-width: 480px) {
    padding: 40px 24px;
  }
`;

const FormCard = styled.div`
  width: 100%;
  max-width: 420px;
  animation: ${fadeUp} 0.6s ease both;
`;

const FormHeader = styled.div`
  margin-bottom: 36px;
`;

const MobileLogo = styled(Link)`
  display: none;
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 20px;
  color: #f7f5f0;
  text-decoration: none;
  letter-spacing: -0.02em;
  margin-bottom: 28px;

  @media (max-width: 860px) {
    display: block;
  }
`;

const FormTitle = styled.h1`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: 30px;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #f7f5f0;
  margin-bottom: 8px;
`;

const FormSub = styled.p`
  font-size: 14px;
  color: #6b6b68;
  line-height: 1.6;
`;

// ─── Form elements ────────────────────────────────────────────────────────────
const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FieldWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 500;
  color: #a8a6a0;
`;

const InputWrap = styled.div`
  position: relative;
`;

const InputIcon = styled.div`
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #333638;
  pointer-events: none;
  display: flex;
`;

const Input = styled.input<{ $error?: boolean }>`
  width: 100%;
  height: 44px;
  background: #0e1012;
  border: 1px solid ${p => p.$error ? "#c0392b" : "#1e2122"};
  border-radius: 10px;
  padding: 0 44px 0 42px;
  font-size: 14px;
  color: #f7f5f0;
  font-family: "Inter", sans-serif;
  transition: border-color 0.15s;
  outline: none;

  &::placeholder { color: #404244; }
  &:focus { border-color: ${p => p.$error ? "#c0392b" : "#333638"}; }
`;

const ToggleBtn = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #333638;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  transition: color 0.15s;
  &:hover { color: #6b6b68; }
`;

const FieldError = styled.p`
  font-size: 12px;
  color: #c0392b;
  margin: 0;
`;

const SubmitBtn = styled.button`
  width: 100%;
  height: 44px;
  background: #f7f5f0;
  color: #0b0d0e;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  font-family: "Inter", sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
  transition: background 0.15s;

  &:hover:not(:disabled) { background: #dddad3; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const Spinner = styled.span`
  width: 16px;
  height: 16px;
  border: 2px solid rgba(11,13,14,0.2);
  border-top-color: #0b0d0e;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;

  @keyframes spin { to { transform: rotate(360deg); } }
`;

const GlobalError = styled.div`
  background: rgba(192,57,43,0.08);
  border: 1px solid rgba(192,57,43,0.2);
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 13px;
  color: #e07070;
  line-height: 1.5;
`;

const FormFooter = styled.p`
  font-size: 13px;
  color: #6b6b68;
  text-align: center;
  margin-top: 24px;

  a {
    color: #f7f5f0;
    text-decoration: none;
    font-weight: 500;
    &:hover { text-decoration: underline; }
  }
`;

interface FormState {
  name: string;
  email: string;
  password: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  global?: string;
}

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = "Name is required";
  if (!values.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email";
  if (!values.password) errors.password = "Password is required";
  else if (values.password.length < 8) errors.password = "At least 8 characters";
  return errors;
}

export default function SignupPage() {
  const signUp = useAuthStore((state) => state.signUp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const router = useRouter();

  const [values, setValues] = useState<FormState>({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues(v => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors(er => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    try {
      // derive a unique fallback username based on the email handle prefix
      const derivedUsername = values.email.split("@")[0] + Math.floor(1000 + Math.random() * 9000);
      
      await signUp(values.email, values.password, values.name, derivedUsername);
      router.push("/dashboard");
    } catch (err: any) {
      const msg = err.code === "auth/email-already-in-use"
        ? "An account with this email already exists."
        : "Something went wrong. Please try again.";
      setErrors({ global: msg });
    }
  };

  return (
    <>
      <GlobalStyles />
      <Page>
        <LeftPanel>
          <LeftOrb />
          <LeftLogo href="/">Dexa</LeftLogo>
          <LeftContent>
            <LeftHeading>Your emails,<br /><em>structured.</em></LeftHeading>
            <LeftSub>
              Connect your inbox, define extraction workflows, and watch AI build layout structures automatically.
            </LeftSub>
          </LeftContent>
        </LeftPanel>

        <RightPanel>
          <FormCard>
            <MobileLogo href="/">Dexa</MobileLogo>
            <FormHeader>
              <FormTitle>Create your account</FormTitle>
              <FormSub>Free forever. No credit card required.</FormSub>
            </FormHeader>

            {errors.global && <GlobalError style={{ marginBottom: 20 }}>{errors.global}</GlobalError>}

            <Form onSubmit={handleSubmit} noValidate>
              <FieldWrap>
                <Label htmlFor="name">Full name</Label>
                <InputWrap>
                  <InputIcon><FiUser size={15} /></InputIcon>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Tunde Ibitoye"
                    value={values.name}
                    onChange={set("name")}
                    $error={!!errors.name}
                    disabled={isLoading}
                    autoComplete="name"
                  />
                </InputWrap>
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </FieldWrap>

              <FieldWrap>
                <Label htmlFor="email">Email address</Label>
                <InputWrap>
                  <InputIcon><FiMail size={15} /></InputIcon>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="tunde@company.com"
                    value={values.email}
                    onChange={set("email")}
                    $error={!!errors.email}
                    disabled={isLoading}
                    autoComplete="email"
                  />
                </InputWrap>
                {errors.email && <FieldError>{errors.email}</FieldError>}
              </FieldWrap>

              <FieldWrap>
                <Label htmlFor="password">Password</Label>
                <InputWrap>
                  <InputIcon><FiLock size={15} /></InputIcon>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    value={values.password}
                    onChange={set("password")}
                    $error={!!errors.password}
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  <ToggleBtn type="button" onClick={() => setShowPassword(s => !s)} tabIndex={-1}>
                    {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </ToggleBtn>
                </InputWrap>
                {errors.password && <FieldError>{errors.password}</FieldError>}
              </FieldWrap>

              <SubmitBtn type="submit" disabled={isLoading}>
                {isLoading ? <Spinner /> : <>Create account <FiArrowRight size={15} /></>}
              </SubmitBtn>
            </Form>

            <FormFooter>
              Already have an account? <Link href="/login">Log in</Link>
            </FormFooter>
          </FormCard>
        </RightPanel>
      </Page>
    </>
  );
}