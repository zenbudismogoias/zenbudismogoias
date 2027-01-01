// Auth timestamps come from the signed Supabase token, not the browser.
export const ADMIN_SESSION_SECONDS=12*60*60;
export const PAYMENT_REAUTH_SECONDS=5*60;
export function recentTotp(methods:unknown,maxAge:number,now=Math.floor(Date.now()/1000)){
 return Array.isArray(methods)&&methods.some(m=>m&&typeof m==='object'&&(m.method==='totp'||m.method==='mfa/totp')&&typeof m.timestamp==='number'&&Number.isFinite(m.timestamp)&&m.timestamp<=now+30&&m.timestamp>=now-maxAge);
}
export function validOtp(value:unknown):value is string{return typeof value==='string'&&/^\d{6}$/.test(value);}
