export const GROUP_STAGES=["forming","filled","accepted","documents","ready","closed","cancelled"] as const;
export const RTL_LANGS=new Set(["ar","ur","fa"]);
export const direction=(l:string)=>RTL_LANGS.has(l)?"rtl":"ltr";
export const estimateLabel=(bn:boolean)=>bn?"আনুমানিক হিসাব":"Estimate";
export const demoLabel=(bn:boolean)=>bn?"ডেমো তথ্য":"Demo data";
export const offlineState=(online:boolean,cached:boolean)=>online?"live":cached?"cached":"offline";
export const imageVariant=(w:number)=>w<=160?128:w<=640?512:1024;
export const vaultReminder=(d:number)=>d<0?"expired":d<=7?"due_7":d<=30?"due_30":"ok";
