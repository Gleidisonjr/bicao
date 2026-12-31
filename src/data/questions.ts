// tipo | pergunta real pt | en | pergunta do bicão pt | en
// t = resposta livre, s = nota de 1 a 10, e = responder com 3 emojis
export const QUESTIONS: Record<string, string> = {
  classic: `
t|O que você salvaria primeiro num incêndio em casa?|What would you save first in a house fire?|O que você levaria para uma ilha deserta?|What would you take to a desert island?
t|Que objeto você mais perde?|What object do you lose the most?|Que objeto você mais empresta?|What object do you lend the most?
t|Quanto tempo você leva para se arrumar?|How long do you take to get ready?|Quanto tempo você aguenta sem celular?|How long can you go without your phone?
t|O que tem sempre na sua geladeira?|What's always in your fridge?|O que você sempre compra no mercado sem precisar?|What do you always buy without needing it?
t|Qual cor você pintaria seu quarto?|What color would you paint your bedroom?|Qual cor você nunca usaria numa roupa?|What color would you never wear?
s|O quanto você é organizado?|How tidy are you?|O quanto você é pontual?|How punctual are you?
s|O quanto você tem medo de barata?|How afraid of cockroaches are you?|O quanto você tem medo de altura?|How afraid of heights are you?
s|O quanto você gosta de acordar cedo?|How much do you like waking up early?|O quanto você gosta de limpar a casa?|How much do you like cleaning the house?
e|Sua segunda-feira|Your Monday|Seu domingo à noite|Your Sunday night
e|Seu quarto agora|Your bedroom right now|Sua bolsa ou mochila|Your bag or backpack`,
  celebrities: `
t|Com que famoso você jantaria?|Which celebrity would you have dinner with?|Que famoso você queria como vizinho?|Which celebrity would you want as a neighbor?
t|Que famoso faria o seu papel num filme?|Which celebrity would play you in a movie?|Que famoso você acha engraçado?|Which celebrity do you find funny?
t|Que famoso seria um bom professor?|Which celebrity would be a good teacher?|Que famoso seria um bom presidente do condomínio?|Which celebrity would run your building well?
t|O que você faria se fosse famoso por um dia?|What would you do if you were famous for a day?|O que você faria se ganhasse na loteria?|What would you do if you won the lottery?
t|Pelo que você gostaria de ficar famoso?|What would you like to be famous for?|Qual o seu talento inútil?|What's your useless talent?
s|O quanto você queria ser famoso?|How much would you like to be famous?|O quanto você gosta de aparecer em foto?|How much do you like being in photos?
s|O quanto você segue fofoca de famoso?|How much do you follow celebrity gossip?|O quanto você olha a vida dos outros nas redes?|How much do you check on people on social media?
s|Quão nervoso você ficaria ao encontrar seu ídolo?|How nervous would you be meeting your idol?|Quão nervoso você fica falando em público?|How nervous do you get speaking in public?
e|Um tapete vermelho|A red carpet|Uma formatura|A graduation
e|A vida de um influenciador|An influencer's life|Suas férias dos sonhos|Your dream vacation`,
  movies: `
t|Que filme você já viu mais de três vezes?|What movie have you seen more than three times?|Que filme todo mundo ama e você não?|What movie does everyone love but you?
t|Em que filme você queria morar?|Which movie would you like to live in?|De que filme você não sairia vivo?|Which movie wouldn't you survive?
t|Que filme te fez chorar?|What movie made you cry?|Que filme te fez dormir?|What movie made you fall asleep?
t|O que não pode faltar numa sessão de cinema?|What's a must for movie night?|O que mais te irrita no cinema?|What annoys you most at the movies?
t|Que vilão você entende?|Which villain do you relate to?|Que herói você acha chato?|Which hero do you find boring?
s|O quanto você aguenta filme de terror?|How well do you handle horror movies?|O quanto você gosta de comédia romântica?|How much do you like romantic comedies?
s|O quanto spoiler te incomoda?|How much do spoilers bother you?|O quanto filme dublado te incomoda?|How much do dubbed movies bother you?
s|O quanto você chora vendo filme?|How much do you cry at movies?|O quanto você fala durante o filme?|How much do you talk during movies?
e|Seu filme favorito|Your favorite movie|O último filme que você viu|The last movie you watched
e|Um filme de terror|A horror movie|Um filme de suspense|A thriller`,
  food: `
t|Qual seria sua última refeição?|What would your last meal be?|O que você come quando está triste?|What do you eat when you're sad?
t|Que comida você odeia?|What food do you hate?|Que comida você odiava quando criança?|What food did you hate as a kid?
t|O que você sabe cozinhar bem?|What do you cook well?|O que você pede sempre no delivery?|What do you always order in?
t|Que sabor de pizza você pede?|What pizza topping do you order?|Que sabor de pizza deveria ser proibido?|What pizza topping should be banned?
t|O que você come escondido?|What do you eat in secret?|O que você come direto da panela?|What do you eat straight from the pot?
s|O quanto você aguenta pimenta?|How well do you handle spicy food?|O quanto você cozinha bem?|How well do you cook?
s|O quanto você ama café?|How much do you love coffee?|O quanto você ama chocolate?|How much do you love chocolate?
s|O quanto você divide sua comida?|How willing are you to share your food?|O quanto você gosta de experimentar comida nova?|How much do you like trying new food?
e|Seu café da manhã|Your breakfast|Seu lanche da madrugada|Your midnight snack
e|Um churrasco perfeito|A perfect barbecue|Um piquenique|A picnic`,
  party: `
t|Que música te faz levantar para dançar?|What song gets you on the dance floor?|Que música você canta no chuveiro?|What song do you sing in the shower?
t|A que horas você costuma ir embora da festa?|What time do you usually leave a party?|A que horas você dorme no fim de semana?|What time do you go to bed on weekends?
t|O que você leva para a festa dos outros?|What do you bring to someone's party?|O que você dá de presente quando esquece o aniversário?|What do you give when you forget a birthday?
t|Qual desculpa você usa para não ir?|What's your excuse for not going?|Qual desculpa você usa quando se atrasa?|What's your excuse for being late?
t|O que estraga uma festa?|What ruins a party?|O que estraga um encontro?|What ruins a date?
s|O quanto você dança bem?|How well do you dance?|O quanto você canta bem?|How well do you sing?
s|O quanto você é o último a ir embora?|How likely are you to be the last to leave?|O quanto você puxa conversa com estranhos?|How likely are you to chat with strangers?
s|Quanta vergonha você sente no karaokê?|How embarrassed are you at karaoke?|Quanta vergonha você sente no parabéns?|How embarrassed are you when people sing you happy birthday?
e|A melhor festa da sua vida|The best party of your life|Um casamento|A wedding
e|O dia seguinte da festa|The day after the party|Uma segunda de manhã|A Monday morning`,
  sports: `
t|Que esporte você joga mal?|What sport are you bad at?|Que esporte você acha chato de assistir?|What sport do you find boring to watch?
t|Que esporte você queria aprender?|What sport would you like to learn?|Que esporte você acha mais perigoso?|What sport do you think is most dangerous?
t|Quantos minutos você aguenta correr?|How many minutes can you run?|Quantos minutos você leva no banho?|How many minutes do you spend in the shower?
t|O que você come depois de treinar?|What do you eat after a workout?|O que você come vendo jogo?|What do you eat while watching a game?
t|Qual sua desculpa para não treinar?|What's your excuse for skipping the gym?|Qual sua desculpa quando perde um jogo?|What's your excuse when you lose a game?
s|O quanto você é competitivo?|How competitive are you?|O quanto você é bom perdedor?|How good a loser are you?
s|O quanto você está em forma?|How fit are you?|O quanto você era bom na educação física?|How good were you at PE?
s|O quanto você gosta de futebol?|How much do you like soccer?|O quanto você gosta de academia?|How much do you like the gym?
e|Final de campeonato|A championship final|Dia de academia|Gym day
e|Você depois de correr 1 km|You after running 1 km|Você depois de subir cinco andares|You after climbing five floors`,
  places: `
t|Onde você moraria se pudesse escolher?|Where would you live if you could choose?|Onde você passaria só um fim de semana?|Where would you spend just a weekend?
t|Que lugar te dá sono?|What place makes you sleepy?|Que lugar te dá paz?|What place gives you peace?
t|Onde você nunca iria à noite?|Where would you never go at night?|Onde você nunca iria sozinho?|Where would you never go alone?
t|Onde você se esconderia?|Where would you hide?|Onde você levaria alguém num primeiro encontro?|Where would you take someone on a first date?
t|Em que loja você gasta mais?|Which store do you spend the most in?|Em que loja você entra só para olhar?|Which store do you just browse in?
s|O quanto você gosta de praia?|How much do you like the beach?|O quanto você gosta de mato?|How much do you like the countryside?
s|O quanto você se perde sem GPS?|How lost do you get without GPS?|O quanto você odeia trânsito?|How much do you hate traffic?
s|O quanto você gosta da sua cidade?|How much do you like your city?|O quanto você gosta da sua rua?|How much do you like your street?
e|A sua cidade|Your city|A cidade onde você queria morar|The city you'd like to live in
e|Uma sala de espera|A waiting room|Uma fila de banco|A line at the bank`,
  christmas: `
t|Qual o melhor prato da ceia?|What's the best dish at Christmas dinner?|Qual prato da ceia sempre sobra?|What Christmas dish is always left over?
t|Qual o pior presente que você já ganhou?|What's the worst gift you've ever gotten?|Qual presente você já passou adiante?|What gift have you regifted?
t|O que você pediria ao Papai Noel hoje?|What would you ask Santa for today?|O que você pediu ao Papai Noel quando criança?|What did you ask Santa for as a kid?
t|Que parente faz a festa render?|Which relative makes the party?|Que parente faz a pergunta que ninguém quer?|Which relative asks the awkward questions?
t|A que horas você abre os presentes?|What time do you open gifts?|A que horas você começa a comer na ceia?|What time do you start eating on Christmas Eve?
s|O quanto você gosta de Natal?|How much do you like Christmas?|O quanto você gosta de Ano-Novo?|How much do you like New Year's?
s|O quanto você gosta de uva-passa?|How much do you like raisins?|O quanto você gosta de panetone?|How much do you like panettone?
s|O quanto você se comportou este ano?|How well did you behave this year?|O quanto você economizou este ano?|How much did you save this year?
e|A ceia da sua família|Your family's Christmas dinner|O Ano-Novo da sua família|Your family's New Year's Eve
e|O Papai Noel de férias|Santa on vacation|Seu janeiro|Your January`,
  games: `
t|Que jogo já te fez virar a noite?|What game kept you up all night?|Que jogo já te fez passar raiva?|What game made you rage?
t|Que jogo você ganharia de todo mundo aqui?|What game would you beat everyone here at?|Que jogo você roubaria para ganhar?|What game would you cheat at to win?
t|Qual seu apelido em jogo?|What's your gamer tag?|Qual nome você daria a um cachorro?|What would you name a dog?
t|Que personagem de jogo você seria?|Which game character would you be?|Que personagem de jogo te dá medo?|Which game character scares you?
t|Quantas horas você já jogou sem parar?|How many hours have you played nonstop?|Quantas horas você dorme por noite?|How many hours do you sleep a night?
s|O quanto você joga bem?|How good are you at games?|O quanto você reclama quando perde?|How much do you complain when you lose?
s|O quanto você gosta de jogo de tabuleiro?|How much do you like board games?|O quanto você gosta de jogo de cartas?|How much do you like card games?
s|O quanto você culpa o lag?|How much do you blame the lag?|O quanto você culpa o time?|How much do you blame your team?
e|Você perdendo uma partida|You losing a match|Você preso no trânsito|You stuck in traffic
e|Seu jogo favorito|Your favorite game|O último jogo que você jogou|The last game you played`,
  music: `
t|Que música você colocaria no seu casamento?|What song would you play at your wedding?|Que música você colocaria no despertador?|What song would you set as your alarm?
t|Que artista você veria ao vivo?|Which artist would you see live?|Que artista seus pais ouvem?|Which artist do your parents listen to?
t|Que instrumento você queria tocar?|What instrument would you like to play?|Que instrumento é o mais irritante?|What's the most annoying instrument?
t|Que música você tem vergonha de gostar?|What song are you embarrassed to like?|Que música você não aguenta mais ouvir?|What song can't you stand anymore?
t|Qual seria o nome da sua banda?|What would your band be called?|Qual seria o nome do seu bar?|What would your bar be called?
s|O quanto você canta bem?|How well do you sing?|O quanto você assobia bem?|How well do you whistle?
s|O quanto você gosta de sertanejo?|How much do you like country music?|O quanto você gosta de funk?|How much do you like funk?
s|Quão alto você ouve música?|How loud do you play music?|Quão alto você fala?|How loud do you talk?
e|Sua música favorita|Your favorite song|A música da sua adolescência|The song of your teens
e|Um show lotado|A packed concert|Um metrô lotado|A packed subway`,
  travel: `
t|Qual sua próxima viagem dos sonhos?|What's your next dream trip?|Qual lugar turístico é superestimado?|What tourist spot is overrated?
t|O que você sempre esquece na mala?|What do you always forget to pack?|O que você leva na mala e nunca usa?|What do you pack and never use?
t|Com quem daqui você viajaria?|Who here would you travel with?|Com quem daqui você dividiria apartamento?|Who here would you share an apartment with?
t|O que você come na estrada?|What do you eat on the road?|O que você come no cinema?|What do you eat at the movies?
t|Quantos dias de viagem você aguenta?|How many days of travel can you take?|Quantos dias você fica sem lavar roupa?|How many days do you go without doing laundry?
s|O quanto você tem medo de avião?|How afraid of flying are you?|O quanto você tem medo do mar?|How afraid of the sea are you?
s|O quanto você planeja a viagem?|How much do you plan your trips?|O quanto você planeja seu mês?|How much do you plan your month?
s|O quanto você toparia acampar?|How up for camping are you?|O quanto você toparia um cruzeiro?|How up for a cruise are you?
e|Sua mala pronta|Your packed suitcase|Sua última viagem|Your last trip
e|Um voo atrasado|A delayed flight|Um engarrafamento|A traffic jam`,
  work: `
t|Que profissão você queria quando criança?|What job did you want as a kid?|Que profissão você nunca teria?|What job would you never do?
t|O que mais te irrita no trabalho ou na escola?|What annoys you most at work or school?|O que mais te irrita em casa?|What annoys you most at home?
t|O que você faz quando a reunião é chata?|What do you do in boring meetings?|O que você faz quando a internet cai?|What do you do when the internet goes down?
t|Qual o salário ideal para você?|What's your ideal salary?|Quanto custa o carro dos seus sonhos?|How much does your dream car cost?
t|O que você faria se não precisasse trabalhar?|What would you do if you didn't have to work?|O que você faria num feriado de chuva?|What would you do on a rainy holiday?
s|O quanto você deixa para a última hora?|How much do you procrastinate?|O quanto você responde mensagem rápido?|How fast do you reply to messages?
s|O quanto você seria um bom chefe?|How good a boss would you be?|O quanto você seria um bom professor?|How good a teacher would you be?
s|O quanto você gosta do seu trabalho ou estudo?|How much do you like your job or studies?|O quanto você gosta de segunda-feira?|How much do you like Mondays?
e|Sexta-feira às seis da tarde|Friday at 6 pm|Sábado de manhã|Saturday morning
e|Seu chefe ou professor|Your boss or teacher|Seu vizinho|Your neighbor`,
};
