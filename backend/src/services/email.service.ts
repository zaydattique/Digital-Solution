import { Resend } from "resend";
import { spawn } from "node:child_process";
import { getEnv } from "../config/env.js";
import type { ContactRequest } from "../schemas/contact.schema.js";
import { renderContactEmail } from "../templates/contact-email.js";

export interface EmailService {
  sendContactNotification(payload: ContactRequest): Promise<void>;
  sendAcknowledgement?(payload: ContactRequest): Promise<void>;
}
export function buildSmtpMessage(from:string,to:string,subject:string,html:string,replyTo?:string){
  for(const address of [from,to,...(replyTo?[replyTo]:[])])if(!/^[^\s<>@,;:\r\n]+@[^\s<>@,;:\r\n]+\.[^\s<>@,;:\r\n]+$/.test(address)||address.length>254)throw new Error("Invalid mailbox header");
  const encoded=Buffer.from(subject,"utf8").toString("base64");
  const body=Buffer.from(html,"utf8").toString("base64").match(/.{1,76}/g)?.join("\r\n")??"";
  return ["From: HavocX Agency <"+from+">","To: "+to,...(replyTo?["Reply-To: "+replyTo]:[]),"Subject: =?UTF-8?B?"+encoded+"?=","Date: "+new Date().toUTCString(),"MIME-Version: 1.0","Content-Type: text/html; charset=UTF-8","Content-Transfer-Encoding: base64","",body,""].join("\r\n");
}
async function sendViaMsmtp(message:string){await new Promise<void>((resolve,reject)=>{
  const child=spawn("/usr/bin/msmtp",["--account=default","--read-recipients"],{stdio:["pipe","ignore","ignore"],timeout:7000,killSignal:"SIGKILL"});
  child.on("error",()=>reject(new Error("SMTP transport unavailable")));
  child.on("close",code=>code===0?resolve():reject(new Error("SMTP delivery rejected")));
  child.stdin.on("error",()=>reject(new Error("SMTP input failed")));
  child.stdin.end(message);
});}
export class ResendEmailService implements EmailService {
  private client: Resend|undefined;
  private async send(to:string,subject:string,html:string,replyTo?:string){
    const env=getEnv();
    if(env.EMAIL_TRANSPORT==="msmtp"){await sendViaMsmtp(buildSmtpMessage(env.EMAIL_FROM,to,subject,html,replyTo));return;}
    this.client??=new Resend(env.RESEND_API_KEY);
    const {error}=await this.client.emails.send({from:env.EMAIL_FROM,to:[to],subject,html,...(replyTo?{replyTo}:{})});
    if(error)throw new Error("Notification provider rejected the email");
  }
  async sendContactNotification(payload:ContactRequest){await this.send(getEnv().ADMIN_EMAIL,"New HavocX project enquiry",renderContactEmail(payload),payload.email);}
  async sendAcknowledgement(payload:ContactRequest){await this.send(payload.email,"Your HavocX project enquiry","<p>Thank you for contacting HavocX Agency. We have received your project enquiry and our team will review your requirements.</p><p>HavocX Agency<br>Built to work. Engineered to last.</p>",getEnv().ADMIN_EMAIL);}
}
export const emailService=new ResendEmailService();
