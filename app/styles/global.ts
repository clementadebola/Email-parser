"use client";

import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`

*{
margin:0;
padding:0;
box-sizing:border-box;
}

html{

scroll-behavior:smooth;

}

body{

font-family:Arial,sans-serif;

background:#F5F7FB;

color:#111827;

}

button{

font-family:inherit;

cursor:pointer;

}

input{

font-family:inherit;

}

`;

export default GlobalStyle;