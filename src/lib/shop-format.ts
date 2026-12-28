export const brl=(cents:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
export const orderStatus=(status:string)=>({creating:"Preparando checkout",pending:"Aguardando pagamento",paid:"Pagamento confirmado",cancelled:"Cancelado",review:"Requer conferência"}[status]||status);
