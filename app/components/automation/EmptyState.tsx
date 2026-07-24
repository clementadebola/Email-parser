"use client";

import styled from "styled-components";

export default function EmptyState(){

return(

<Container>

<h2>No Automations Yet</h2>

<p>

Create your first AI automation.

</p>

</Container>

);

}

const Container=styled.div`

padding:80px;

border:1px dashed #444;

border-radius:20px;

text-align:center;

color:#777;

`;