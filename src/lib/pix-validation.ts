// Accept only static, open-value Pix payloads for the institutional CNPJ.
function tlv(input:string):Map<string,string>|null {
 const fields=new Map<string,string>();let offset=0;
 while(offset<input.length){
  const key=input.slice(offset,offset+2),len=input.slice(offset+2,offset+4);
  if(!/^\d{2}$/.test(key)||!/^\d{2}$/.test(len)||fields.has(key))return null;
  const size=Number(len);offset+=4;
  if(offset+size>input.length)return null;
  fields.set(key,input.slice(offset,offset+size));offset+=size;
 }
 return fields;
}
export function pixCrc(input:string){let crc=0xffff;for(const byte of new TextEncoder().encode(input)){crc^=byte<<8;for(let i=0;i<8;i++)crc=(crc&0x8000)?((crc<<1)^0x1021)&0xffff:(crc<<1)&0xffff;}return crc.toString(16).toUpperCase().padStart(4,"0")}
export function validInstitutionPix(payload:string){
 if(!/^[\x20-\x7e]+$/.test(payload)||!payload.endsWith(pixCrc(payload.slice(0,-4)))||payload.slice(-8,-4)!=="6304")return false;
 const fields=tlv(payload);if(!fields||fields.get("00")!=="01"||fields.get("53")!=="986"||fields.get("58")!=="BR"||fields.has("54")||fields.get("01")==="12")return false;
 const accounts=[...fields].filter(([key])=>Number(key)>=26&&Number(key)<=51);
 return accounts.length===1&&accounts.some(([,value])=>{const account=tlv(value);return account?.get("00")?.toLowerCase()==="br.gov.bcb.pix"&&account.get("01")==="58516756000178"&&!account.has("25")});
}
