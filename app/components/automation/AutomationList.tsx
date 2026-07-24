"use client";

import EmptyState from "./EmptyState";
import AutomationCard from "./AutomationCard";

import { Automation } from "../../types/automation";

interface Props{

loading:boolean;

automations:Automation[];

refresh:()=>void;

}

export default function AutomationList({

loading,

automations,

refresh

}:Props){

if(loading)
return <>Loading...</>;

if(!automations.length)
return <EmptyState/>;

return(

<>

{automations.map(item=>(

<AutomationCard

key={item.id}

automation={item}

refresh={refresh}

/>

))}

</>

);

}