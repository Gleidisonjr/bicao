// Uma palavra por linha: pt | en | dica pt | dica en
// A dica só vai para o bicão: aponta a direção, sem entregar.
export const WORDS: Record<string, string> = {
  classic: `
Guarda-chuva|Umbrella|sempre some|always goes missing
Espelho|Mirror|olhar|looking
Escada|Ladder|altura|height
Travesseiro|Pillow|noite|night
Relógio|Clock|pressa|hurry
Chave|Key|bolso|pocket
Geladeira|Fridge|cozinha|kitchen
Vela|Candle|escuro|dark
Elevador|Elevator|silêncio constrangedor|awkward silence
Óculos|Glasses|rosto|face
Mochila|Backpack|peso|weight
Tesoura|Scissors|cuidado|careful
Sabonete|Soap|escorrega|slippery
Balão|Balloon|ar|air
Ventilador|Fan|verão|summer
Cadeado|Padlock|segurança|safety
Escova de dentes|Toothbrush|todo dia|every day
Controle remoto|Remote control|sofá|couch
Boné|Cap|sol|sun
Carteira|Wallet|documento|ID
Lanterna|Flashlight|pilha|battery
Cobertor|Blanket|frio|cold
Vassoura|Broom|canto da casa|corner of the house
Aquário|Fish tank|vidro|glass
Semáforo|Traffic light|esperar|waiting
Bússola|Compass|perdido|lost`,
  celebrities: `
Pelé|Pelé|camisa|jersey
Anitta|Anitta|palco|stage
Neymar|Neymar|Santos|Santos
Marta|Marta|recorde|record
Ayrton Senna|Ayrton Senna|domingo|Sunday
Xuxa|Xuxa|infância|childhood
Silvio Santos|Silvio Santos|auditório|studio audience
Fernanda Montenegro|Fernanda Montenegro|teatro|theater
Taylor Swift|Taylor Swift|turnê|tour
Beyoncé|Beyoncé|dança|dancing
Michael Jackson|Michael Jackson|passo|step
Lionel Messi|Lionel Messi|canhoto|left-handed
Cristiano Ronaldo|Cristiano Ronaldo|treino|training
Serena Williams|Serena Williams|quadra|court
Usain Bolt|Usain Bolt|pose|pose
Albert Einstein|Albert Einstein|cabelo|hair
Frida Kahlo|Frida Kahlo|flores|flowers
Charlie Chaplin|Charlie Chaplin|chapéu|hat
Marilyn Monroe|Marilyn Monroe|vestido|dress
Leonardo da Vinci|Leonardo da Vinci|caderno|notebook
Cleópatra|Cleopatra|trono|throne
Santos Dumont|Santos-Dumont|relógio|watch
Shakira|Shakira|quadril|hips
Lady Gaga|Lady Gaga|figurino|costume
Gisele Bündchen|Gisele Bündchen|passarela|runway
Rebeca Andrade|Rebeca Andrade|salto|vault`,
  movies: `
Titanic|Titanic|viagem|voyage
Tubarão|Jaws|praia|beach
Matrix|The Matrix|escolha|choice
Shrek|Shrek|casa no mato|home in the wild
Harry Potter|Harry Potter|escola|school
Star Wars|Star Wars|família|family
Jurassic Park|Jurassic Park|passeio|tour
O Rei Leão|The Lion King|herança|inheritance
Homem-Aranha|Spider-Man|prédio|building
Batman|Batman|noite|night
Procurando Nemo|Finding Nemo|busca|search
Toy Story|Toy Story|quarto|bedroom
Frozen|Frozen|irmãs|sisters
Avatar|Avatar|azul|blue
Rocky|Rocky|escadaria|stairs
E.T.|E.T.|bicicleta|bicycle
Cidade de Deus|City of God|fotografia|photography
O Auto da Compadecida|A Dog's Will|esperteza|cunning
Central do Brasil|Central Station|carta|letter
Forrest Gump|Forrest Gump|banco|bench
De Volta para o Futuro|Back to the Future|carro|car
O Poderoso Chefão|The Godfather|negócios|business
Indiana Jones|Indiana Jones|chapéu|hat
Os Caça-Fantasmas|Ghostbusters|telefone|phone
Pantera Negra|Black Panther|trono|throne
Barbie|Barbie|cor|color`,
  food: `
Coxinha|Coxinha|balcão|counter
Pão de queijo|Cheese bread|café|coffee
Feijoada|Feijoada|sábado|Saturday
Brigadeiro|Brigadeiro|festa|party
Açaí|Açaí|tigela|bowl
Pizza|Pizza|dividir|sharing
Sushi|Sushi|arroz|rice
Hambúrguer|Burger|duas mãos|two hands
Churrasco|Barbecue|domingo|Sunday
Tapioca|Tapioca|frigideira|frying pan
Melancia|Watermelon|semente|seed
Abacaxi|Pineapple|coroa|crown
Pipoca|Popcorn|barulho|noise
Sorvete|Ice cream|derrete|melts
Macarrão|Pasta|molho|sauce
Pastel|Pastel|feira|street market
Queijo|Cheese|fatia|slice
Ovo|Egg|frágil|fragile
Pimenta|Hot pepper|coragem|courage
Chocolate|Chocolate|presente|gift
Panqueca|Pancake|virar|flip
Cachorro-quente|Hot dog|rua|street
Salada|Salad|verde|green
Limão|Lemon|careta|grimace
Mel|Honey|dourado|golden
Bolo de cenoura|Carrot cake|cobertura|frosting`,
  party: `
Karaokê|Karaoke|vergonha|embarrassment
DJ|DJ|fones|headphones
Piñata|Piñata|pancada|hit
Balada|Nightclub|fila|line
Open bar|Open bar|arrependimento|regret
Amigo secreto|Secret Santa|papelzinho|slip of paper
Bolo de aniversário|Birthday cake|pedido|wish
Ressaca|Hangover|manhã seguinte|morning after
Dança das cadeiras|Musical chairs|parar|stopping
Fantasia|Costume|personagem|character
Selfie em grupo|Group selfie|braço|arm
Churrasqueira|Grill|fumaça|smoke
Festa surpresa|Surprise party|segredo|secret
Confete|Confetti|limpeza|cleanup
Globo espelhado|Disco ball|teto|ceiling
Verdade ou desafio|Truth or dare|garrafa|bottle
Brinde|Toast|copo|glass
Pista de dança|Dance floor|chão|floor
Penetra|Party crasher|lista|list
Som alto|Loud music|vizinho|neighbor
Convite|Invitation|data|date
Fogos de artifício|Fireworks|céu|sky
Festa na piscina|Pool party|molhado|wet
Carnaval|Carnival|bloco|parade
Casamento|Wedding|padrinhos|best man
Lembrancinha|Party favor|sacolinha|little bag`,
  sports: `
Futebol|Soccer|rede|net
Vôlei|Volleyball|areia|sand
Basquete|Basketball|altura|height
Natação|Swimming|touca|cap
Judô|Judo|faixa|belt
Capoeira|Capoeira|roda|circle
Surfe|Surfing|espera|waiting
Skate|Skateboarding|joelho|knee
Tênis|Tennis|silêncio|silence
Boxe|Boxing|canto|corner
Xadrez|Chess|relógio|clock
Ginástica|Gymnastics|equilíbrio|balance
Maratona|Marathon|água|water
Ciclismo|Cycling|capacete|helmet
Kart|Go-karting|curva|corner
Golfe|Golf|caminhada|walk
Boliche|Bowling|sapato|shoes
Pênalti|Penalty kick|pressão|pressure
Juiz|Referee|reclamação|complaint
Sinuca|Pool|mesa|table
Escalada|Climbing|corda|rope
Esgrima|Fencing|máscara|mask
Handebol|Handball|mão|hand
Pódio|Podium|três|three
Peteca|Shuttlecock|pena|feather
Arco e flecha|Archery|mira|aim`,
  places: `
Praia|Beach|toalha|towel
Aeroporto|Airport|despedida|goodbye
Hospital|Hospital|corredor|hallway
Biblioteca|Library|cochicho|whisper
Shopping|Mall|escada rolante|escalator
Cinema|Movie theater|escuro|dark
Padaria|Bakery|cedo|early
Zoológico|Zoo|grade|fence
Academia|Gym|espelho|mirror
Escola|School|sinal|bell
Museu|Museum|não encoste|don't touch
Cemitério|Cemetery|flores|flowers
Posto de gasolina|Gas station|estrada|road
Supermercado|Supermarket|lista|list
Estádio|Stadium|grito|shouting
Fazenda|Farm|madrugada|dawn
Metrô|Subway|empurra-empurra|crowded
Circo|Circus|lona|tent
Farmácia|Pharmacy|receita|prescription
Salão de beleza|Hair salon|conversa|chatting
Parque de diversões|Amusement park|fila|line
Deserto|Desert|sede|thirst
Castelo|Castle|torre|tower
Ilha|Island|isolado|isolated
Banheiro público|Public restroom|coragem|courage
Sala de espera|Waiting room|revista velha|old magazine`,
  christmas: `
Papai Noel|Santa Claus|roupa quente|warm clothes
Árvore de Natal|Christmas tree|sala|living room
Panetone|Panettone|caixa|box
Rena|Reindeer|voo|flight
Presépio|Nativity scene|miniatura|miniature
Peru|Turkey|forno|oven
Pisca-pisca|Fairy lights|emaranhado|tangled
Meia na lareira|Christmas stocking|pendurado|hanging
Boneco de neve|Snowman|cenoura|carrot
Rabanada|French toast|canela|cinnamon
Ceia|Christmas dinner|meia-noite|midnight
Trenó|Sleigh|transporte|transport
Estrela|Star|topo|top
Duende|Elf|fábrica|factory
Sino|Bell|som|sound
Guirlanda|Wreath|porta|door
Presente|Gift|laço|bow
Chaminé|Chimney|entrada|entrance
Cartão de Natal|Christmas card|assinatura|signature
Uva-passa|Raisin|polêmica|controversy
Bola de Natal|Christmas ornament|quebra fácil|breaks easily
Coral|Choir|vozes|voices
Biscoito de gengibre|Gingerbread cookie|formato|shape
Férias coletivas|Holiday break|escritório vazio|empty office
Tio do pavê|Uncle with the bad jokes|sobremesa|dessert
Papel de presente|Wrapping paper|rasgar|tearing`,
  games: `
Minecraft|Minecraft|construir|building
Tetris|Tetris|encaixe|fitting
Pac-Man|Pac-Man|labirinto|maze
Super Mario|Super Mario|cano|pipe
Sonic|Sonic|velocidade|speed
League of Legends|League of Legends|equipe|team
Counter-Strike|Counter-Strike|rodada|round
Free Fire|Free Fire|queda|drop
The Sims|The Sims|casa|house
GTA|GTA|cidade|city
Pokémon|Pokémon|coleção|collection
Uno|Uno|amizade em risco|friendship at risk
Banco Imobiliário|Monopoly|aluguel|rent
Truco|Truco|blefe|bluff
Dominó|Dominoes|pontinhos|dots
Quebra-cabeça|Jigsaw puzzle|paciência|patience
Esconde-esconde|Hide and seek|contar|counting
Fliperama|Arcade|ficha|coin
Controle|Controller|briga de irmão|sibling fight
Chefão final|Final boss|tentativas|attempts
Street Fighter|Street Fighter|golpe|move
Fortnite|Fortnite|dancinha|little dance
Zelda|Zelda|espada|sword
Forca|Hangman|letras|letters
Jogo da velha|Tic-tac-toe|empate|draw
Just Dance|Just Dance|suor|sweat`,
  music: `
Violão|Acoustic guitar|roda de amigos|circle of friends
Bateria|Drums|vizinho|neighbor
Piano|Piano|dedos|fingers
Samba|Samba|pé|feet
Funk|Funk|grave|bass
Sertanejo|Country music|saudade|longing
Rock|Rock|volume|volume
Pandeiro|Tambourine|mão|hand
Microfone|Microphone|teste|check
Fone de ouvido|Headphones|fio|wire
Show|Concert|ingresso|ticket
Maestro|Conductor|de costas|back turned
Violino|Violin|ombro|shoulder
Vinil|Vinyl record|chiado|crackle
Refrão|Chorus|repetição|repetition
Ópera|Opera|binóculo|binoculars
Rap|Rap|rima|rhyme
Flauta|Flute|sopro|breath
Forró|Forró|dois|two
Rádio|Radio|carro|car
Playlist|Playlist|ordem|order
Serenata|Serenade|janela|window
Sanfona|Accordion|abre e fecha|open and close
Banda|Band|ensaio|rehearsal
Autógrafo|Autograph|caneta|pen
Bis|Encore|quase no fim|almost over`,
  travel: `
Mala|Suitcase|rodinhas|wheels
Passaporte|Passport|carimbo|stamp
Avião|Airplane|janela|window
Hotel|Hotel|toalha dobrada|folded towel
Mapa|Map|dobrar|folding
Camping|Camping|mosquito|mosquito
Cruzeiro|Cruise|buffet|buffet
Protetor solar|Sunscreen|costas|back
Souvenir|Souvenir|geladeira|fridge
Mochilão|Backpacking trip|economia|saving money
Fuso horário|Time zone|sono|sleep
Torre Eiffel|Eiffel Tower|foto clichê|cliché photo
Cristo Redentor|Christ the Redeemer|braços|arms
Pirâmides do Egito|Pyramids of Egypt|mistério|mystery
Cataratas do Iguaçu|Iguazu Falls|capa de chuva|raincoat
Muralha da China|Great Wall of China|comprido|long
Veneza|Venice|sem carro|no cars
Disney|Disney|orelhas|ears
Trem|Train|trilho|rail
Guia turístico|Tour guide|bandeirinha|little flag
Hostel|Hostel|beliche|bunk bed
Pedágio|Toll|moedas|coins
Bagagem extraviada|Lost luggage|esteira|conveyor belt
Trilha|Hiking trail|bota|boots
Mergulho|Scuba diving|bolhas|bubbles
Pantanal|Pantanal|binóculo|binoculars`,
  work: `
Reunião|Meeting|podia ser e-mail|could've been an email
Chefe|Boss|porta fechada|closed door
Planilha|Spreadsheet|colunas|columns
Café|Coffee|pausa|break
Home office|Working from home|pijama|pajamas
Crachá|Badge|pescoço|neck
Entrevista de emprego|Job interview|mãos suadas|sweaty hands
Salário|Salary|quinto dia|payday
Férias|Vacation|contagem regressiva|countdown
Hora extra|Overtime|noite|night
Impressora|Printer|raiva|anger
Estagiário|Intern|primeiro|first
Demissão|Resignation|caixa|box
Currículo|Résumé|uma página|one page
Senha|Password|esquecer|forgetting
Bombeiro|Firefighter|sirene|siren
Professor|Teacher|quadro|board
Médico|Doctor|letra|handwriting
Astronauta|Astronaut|flutuar|floating
Garçom|Waiter|bandeja|tray
Motorista de aplicativo|Rideshare driver|estrelas|stars
Dentista|Dentist|cadeira|chair
Pedreiro|Bricklayer|prazo|deadline
Detetive|Detective|pista|clue
Sexta-feira|Friday|alívio|relief
Happy hour|Happy hour|colegas|coworkers`,
};
