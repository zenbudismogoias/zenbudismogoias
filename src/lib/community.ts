// Institutional content. Add only dates, hours and locations confirmed by the Sangha.
export const community = {
  introduction: "O Instituto Zen-Budista de Goiás (IZG) reúne pessoas dedicadas à prática do Soto Zen em Goiânia, cultivando a prática coletiva e a vida em Sangha.",
  milestone: "Durante o sesshin de 2025, recebemos de Sokan Roshi o nome Templo Yūkō-Ji, um marco na trajetória da nossa comunidade e na continuidade da prática Zen-Budista em Goiás.",
  invitation: "O templo é aberto ao público. Todas as pessoas são bem-vindas para conhecer e participar da prática, independentemente de sua possibilidade de contribuir financeiramente.",
  schedule: [
    {day: "Quarta-feira", title: "Zazen de grande determinação", sessions: [{time:"19h00",activity:"Recepção"},{time:"19h30",activity:"Zazen"}], detail:"40 min de zazen · 10 min de kinhin · 40 min de zazen"},
    {day: "Sábado", title: "Prática da manhã", sessions: [{time:"06h40",activity:"Recepção"},{time:"07h00",activity:"Zazen"},{time:"07h40",activity:"Leitura e partilha"}]},
    {day: "Sábado", title: "Prática para iniciantes", sessions: [{time:"15h00",activity:"Instruções"},{time:"16h00",activity:"Zazen"}], beginner:true},
  ] as {day: string; title:string; sessions:{time:string;activity:string}[]; detail?:string; beginner?:boolean}[],
  address: "Rua 56, Chácara 04 – Jardim Goiás, Goiânia – GO",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Rua 56, Chácara 04, Jardim Goiás, Goiânia, Goiás, Brasil"),
  photos: [] as {src: string; alt: string; caption?: string; width: number; height: number}[],
};
