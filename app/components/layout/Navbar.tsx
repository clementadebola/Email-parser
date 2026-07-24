"use client";

import styled from "styled-components";

const Wrapper = styled.nav`
  width: 100%;

  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 28px 60px;
`;

const Logo = styled.h2`
  color: #111827;

  font-size: 22px;

  font-weight: 700;
`;

export default function Navbar() {
  return (
    <Wrapper>

      <Logo>Dexa</Logo>

    </Wrapper>
  );
}