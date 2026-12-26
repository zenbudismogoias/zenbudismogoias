// Institutional content. Add only dates, hours and locations confirmed by the Sangha.
export const community = {
  introduction: "A história do Instituto Zen-Budista de Goiás (IZG) começou com um pequeno grupo de praticantes em Goiânia, que se reunia para meditar, estudar os ensinamentos do Buddha e cultivar a prática do Zen Budismo. Há registros de atividades da comunidade desde 2011 e de encontros semanais no Jardim Goiás em 2012.\n\nNos primeiros anos, as práticas aconteciam em espaços cedidos à Sangha. Com a dedicação dos praticantes e a orientação de diferentes monges, entre eles Genshō e Kōmyō, a comunidade foi ampliando suas atividades, realizando palestras, encontros de estudo, zazenkais (retiros de um dia) e sesshins (retiros de prática intensiva). Em 2014, já há registros de um sesshin realizado em Goiânia.\n\nFoi nesse ambiente de prática coletiva que o Monge Andō iniciou sua trajetória no Zen Budismo. Ao longo dos anos, aprofundou sua prática e seu compromisso com a comunidade, recebendo sua ordenação monástica em 2021. Hoje, é o monge responsável pela orientação da Sangha.",
  milestone: "Em 2024, a comunidade avançou em sua organização institucional com a constituição do Instituto Zen-Budista de Goiás. Outro marco importante ocorreu entre 3 e 5 de abril de 2026, durante o Gotan Sesshin, em Hidrolândia, quando recebeu o nome Yūkō-Ji, concedido por Seino Sōkan (清野暢邦), Superintendente Geral da Missão do Budismo Soto Zen na América do Sul e abade do Templo Busshinji.",
  invitation: "Atualmente, o IZG mantém um espaço dedicado à prática do zazen, ao estudo do Dharma e à vida em comunidade, aberto a todos que desejam conhecer e vivenciar o caminho do Zen.",
  schedule: [
    {day: "Quarta-feira", title: "Zazen de grande determinação", sessions: [{time:"19h00",activity:"Recepção"},{time:"19h30",activity:"Zazen"}], detail:"40 min de zazen · 10 min de kinhin · 40 min de zazen"},
    {day: "Sábado", title: "Prática da manhã", sessions: [{time:"06h40",activity:"Recepção"},{time:"07h00",activity:"Zazen"},{time:"07h40",activity:"Leitura e partilha"}]},
    {day: "Sábado", title: "Prática para iniciantes", sessions: [{time:"15h00",activity:"Instruções"},{time:"16h00",activity:"Zazen"}], beginner:true},
  ] as {day: string; title:string; sessions:{time:string;activity:string}[]; detail?:string; beginner?:boolean}[],
  address: "Rua 56, Chácara 04, em frente ao CRECI – Jardim Goiás, Goiânia – GO, CEP 74810-240",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Rua 56, Chácara 04, Jardim Goiás, Goiânia, Goiás, 74810-240, Brasil"),
  photos: [] as {src: string; alt: string; caption?: string; width: number; height: number}[],
};
