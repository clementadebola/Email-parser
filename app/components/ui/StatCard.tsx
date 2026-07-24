"use client";

import styled from "styled-components";

const Box = styled.div`
background:white;

padding:28px;

border-radius:18px;

box-shadow:0 12px 35px rgba(0,0,0,.06);
`;

const Label=styled.p`

color:#6B7280;

margin-bottom:15px;

`;

const Number=styled.h2`

font-size:34px;

`;

interface Props{

title:string;

value:string;

}

export default function StatCard({

title,

value

}:Props){

return(

<Box>

<Label>

{title}

</Label>

<Number>

{value}

</Number>

</Box>

)

}