import { execFileSync } from "node:child_process";
const paths=new Set(execFileSync("git",["ls-files","-z"],{encoding:"utf8"}).split("\0").filter(Boolean));
const prohibited=[...paths].filter(path=>/(^|\/)(havocx-content-backup[^/]*\.json|havocx-enquiries[^/]*\.csv)$|\.(dump|backup|sql\.gz)$/i.test(path)||/(^|\/)(\.env[^/]*|\.dev\.vars[^/]*|secrets\.local\.[^/]*)$|\.(pem|key|p12|pfx|jks|keystore)$/i.test(path));
if(prohibited.length){console.error("Prohibited tracked secret file paths:",prohibited);process.exit(1);}
console.log("No tracked environment or private key files.");
