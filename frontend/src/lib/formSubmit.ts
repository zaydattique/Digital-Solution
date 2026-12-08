import "server-only";
export function resolveFormSubmitRecipient(site:Record<string,string>){const value=process.env.FORMSUBMIT_RECIPIENT?.trim()||site["contact.formSubmitRecipient"]?.trim()||"";return /^(?:[a-f0-9]{32}|[^\s@/]+@[^\s@/]+\.[^\s@/]+)$/i.test(value)?value:"";}
