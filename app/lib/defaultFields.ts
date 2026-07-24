import { AutomationField } from "../types/automation";

export const DEFAULT_FIELDS: AutomationField[] = [

{
id:"guest_name",
label:"Guest Name",
required:true
},

{
id:"email",
label:"Email",
required:true
},

{
id:"phone",
label:"Phone",
required:false
},

{
id:"arrival_date",
label:"Arrival Date",
required:true
},

{
id:"departure_date",
label:"Departure Date",
required:true
},

{
id:"guests",
label:"Guests",
required:false
},

{
id:"room_type",
label:"Room Type",
required:false
},

{
id:"notes",
label:"Notes",
required:false
}

];