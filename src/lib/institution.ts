import "server-only";
export const institution = {
  email: process.env.IZG_CONTACT_EMAIL || "zenbudismogoiania@gmail.com",
  phone: process.env.IZG_WHATSAPP_NUMBER || "5562996142536",
  pix: process.env.IZG_PIX_CNPJ || "",
  pixCopyPaste: process.env.IZG_PIX_COPY_PASTE?.trim() || "",
  pixQrImage: /^\/[a-zA-Z0-9/_-]+\.(?:png|webp|jpg|jpeg)$/.test(process.env.IZG_PIX_QR_IMAGE || "") ? process.env.IZG_PIX_QR_IMAGE! : "",
  bank: process.env.IZG_BANK_NAME || "",
  agency: process.env.IZG_BANK_AGENCY || "",
  account: process.env.IZG_BANK_ACCOUNT || "",
};
export function whatsappLink(message: string) {
  if (!/^55\d{11}$/.test(institution.phone)) return null;
  return "https://wa.me/" + institution.phone + "?text=" + encodeURIComponent(message);
}
export function contactLink(subject: string) {
  return whatsappLink(subject) || (institution.email ? "mailto:" + institution.email + "?subject=" + encodeURIComponent(subject) : null);
}
export function displayedPhone() {
  const match=institution.phone.match(/^55(\d{2})(\d{5})(\d{4})$/);
  return match ? "(" + match[1] + ") " + match[2] + "-" + match[3] : "";
}
