import officialClubsJson from './officialClubs.json';
import officialSquadsJson from './officialSquads.json';
import {
  Club,
  CountryCode,
  CountryInfo,
  PlayerPosition,
  RealPlayer,
} from '../../types/game';

interface RawOfficialSquadPlayer {
  n: string;
  p: PlayerPosition;
  a: number;
  s: number;
  st: boolean;
  f?: string;
  h?: string;
}

const OFFICIAL_SQUADS = officialSquadsJson as Record<
  string,
  RawOfficialSquadPlayer[]
>;

export const COUNTRIES: CountryInfo[] = [
  {
    code: 'br',
    name: 'Brasil',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/bra.png',
    leagueName: 'Brasileirão Série A',
    secondDivisionName: 'Brasileirão Série B',
    cupName: 'Copa do Brasil',
    continentalName: 'CONMEBOL Libertadores',
    currencySymbol: 'R$',
  },
  {
    code: 'ar',
    name: 'Argentina',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/arg.png',
    leagueName: 'Liga Profesional Argentina',
    secondDivisionName: 'Primera Nacional (Série B)',
    cupName: 'Copa Argentina',
    continentalName: 'CONMEBOL Libertadores',
    currencySymbol: 'R$',
  },
  {
    code: 'uy',
    name: 'Uruguai',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/uru.png',
    leagueName: 'Primera División Uruguai',
    secondDivisionName: 'Segunda División',
    cupName: 'Copa AUF Uruguay',
    continentalName: 'CONMEBOL Libertadores',
    currencySymbol: 'R$',
  },
  {
    code: 'co',
    name: 'Colômbia',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/col.png',
    leagueName: 'Liga BetPlay Dimayor',
    secondDivisionName: 'Torneo BetPlay (Série B)',
    cupName: 'Copa Colombia',
    continentalName: 'CONMEBOL Libertadores',
    currencySymbol: 'R$',
  },
  {
    code: 'cl',
    name: 'Chile',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/chi.png',
    leagueName: 'Campeonato Chileno',
    secondDivisionName: 'Primera B Chile',
    cupName: 'Copa Chile',
    continentalName: 'CONMEBOL Libertadores',
    currencySymbol: 'R$',
  },
  {
    code: 'en',
    name: 'Inglaterra',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/eng.png',
    leagueName: 'Premier League',
    secondDivisionName: 'EFL Championship (2ª Div)',
    cupName: 'FA Cup',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'es',
    name: 'Espanha',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/esp.png',
    leagueName: 'LaLiga EA Sports',
    secondDivisionName: 'LaLiga Hypermotion (2ª Div)',
    cupName: 'Copa del Rey',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'it',
    name: 'Itália',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/ita.png',
    leagueName: 'Serie A TIM',
    secondDivisionName: 'Serie BKT (2ª Div)',
    cupName: 'Coppa Italia',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'de',
    name: 'Alemanha',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/ger.png',
    leagueName: 'Bundesliga',
    secondDivisionName: '2. Bundesliga (2ª Div)',
    cupName: 'DFB-Pokal',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'fr',
    name: 'França',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/fra.png',
    leagueName: 'Ligue 1 McDonald’s',
    secondDivisionName: 'Ligue 2 BKT (2ª Div)',
    cupName: 'Coupe de France',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'pt',
    name: 'Portugal',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/por.png',
    leagueName: 'Liga Portugal Betclic',
    secondDivisionName: 'Liga Portugal 2',
    cupName: 'Taça de Portugal',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'nl',
    name: 'Holanda',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/ned.png',
    leagueName: 'Eredivisie',
    secondDivisionName: 'Eerste Divisie',
    cupName: 'KNVB Cup',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'mx',
    name: 'México',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/mex.png',
    leagueName: 'Liga MX',
    secondDivisionName: 'Liga de Expansión MX',
    cupName: 'Copa MX',
    continentalName: 'CONCACAF Champions Cup',
    currencySymbol: 'R$',
  },
  {
    code: 'us',
    name: 'Estados Unidos',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/usa.png',
    leagueName: 'Major League Soccer (MLS)',
    secondDivisionName: 'USL Championship',
    cupName: 'U.S. Open Cup',
    continentalName: 'CONCACAF Champions Cup',
    currencySymbol: 'R$',
  },
  {
    code: 'tr',
    name: 'Turquia',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/tur.png',
    leagueName: 'Süper Lig',
    secondDivisionName: 'TFF 1. Lig',
    cupName: 'Turkish Cup',
    continentalName: 'UEFA Champions League',
    currencySymbol: 'R$',
  },
  {
    code: 'jp',
    name: 'Japão',
    flagUrl: 'https://a.espncdn.com/i/teamlogos/countries/500/jpn.png',
    leagueName: 'J1 League',
    secondDivisionName: 'J2 League',
    cupName: 'Emperor’s Cup',
    continentalName: 'AFC Champions League Elite',
    currencySymbol: 'R$',
  },
];

export const CLUBS: Club[] = officialClubsJson as Club[];

const liveSquadCache: Record<string, RealPlayer[]> = {};

export function setCachedLiveSquad(clubId: string, players: RealPlayer[]) {
  liveSquadCache[clubId] = players;
}

export function getCachedLiveSquad(clubId: string): RealPlayer[] | null {
  return liveSquadCache[clubId] || null;
}

// Nomes reais de elencos dos clubes mais famosos + pools de jogadores reais por país (Zero nomes genéricos como "Ponta Esquerda (BOT)"!)
const CLUB_SPECIFIC_REAL_PLAYERS: Record<string, string[]> = {
  Botafogo: [
    'John Victor',
    'Alexander Barboza',
    'Bastos',
    'Vitinho',
    'Alex Telles',
    'Gregore',
    'Marlon Freitas',
    'Thiago Almada',
    'Luiz Henrique',
    'Jefferson Savarino',
    'Igor Jesus',
    'Gatito Fernández',
    'Adryelson',
    'Cuiabano',
    'Tchê Tchê',
    'Tiquinho Soares',
  ],
  Flamengo: [
    'Agustín Rossi',
    'Léo Ortiz',
    'Léo Pereira',
    'Wesley',
    'Alex Sandro',
    'Erick Pulgar',
    'Gerson',
    'De Arrascaeta',
    'Gonzalo Plata',
    'Bruno Henrique',
    'Pedro',
    'Matheus Cunha',
    'Fabrício Bruno',
    'Ayrton Lucas',
    'De La Cruz',
    'Michael',
  ],
  Palmeiras: [
    'Weverton',
    'Gustavo Gómez',
    'Murilo',
    'Agustín Giay',
    'Joaquín Piquerez',
    'Aníbal Moreno',
    'Richard Ríos',
    'Raphael Veiga',
    'Estêvão',
    'Felipe Anderson',
    'Flaco López',
    'Marcelo Lomba',
    'Vitor Reis',
    'Marcos Rocha',
    'Maurício',
    'Paulinho',
  ],
  Corinthians: [
    'Hugo Souza',
    'André Ramalho',
    'Gustavo Henrique',
    'Matheuzinho',
    'Matheus Bidu',
    'Raniele',
    'André Carrillo',
    'Rodrigo Garro',
    'Memphis Depay',
    'Talles Magno',
    'Yuri Alberto',
    'Matheus Donelli',
    'Félix Torres',
    'Breno Bidon',
    'Igor Coronado',
    'Ángel Romero',
  ],
  'São Paulo': [
    'Rafael',
    'Arboleda',
    'Alan Franco',
    'Igor Vinícius',
    'Enzo Díaz',
    'Luiz Gustavo',
    'Alisson',
    'Oscar',
    'Lucas Moura',
    'Ferreirinha',
    'Jonathan Calleri',
    'Jandrei',
    'Sabino',
    'Pablo Maia',
    'Luciano',
    'André Silva',
  ],
  Vasco: [
    'Léo Jardim',
    'João Victor',
    'Lucas Freitas',
    'Paulo Henrique',
    'Lucas Piton',
    'Hugo Moura',
    'Mateus Carvalho',
    'Philippe Coutinho',
    'Adson',
    'David',
    'Pablo Vegetti',
    'Daniel Fuzato',
    'Puma Rodríguez',
    'Jair',
    'Dimitri Payet',
    'Rayan',
  ],
  Santos: [
    'Gabriel Brazão',
    'Gil',
    'Luan Peres',
    'JP Chermont',
    'Escobar',
    'João Schmidt',
    'Diego Pituca',
    'Neymar Jr.',
    'Guilherme',
    'Soteldo',
    'Tiquinho Soares',
    'João Paulo',
    'Zé Ivaldo',
    'Tomás Rincón',
    'Thaciano',
    'Luca Meirelles',
  ],
  Cruzeiro: [
    'Cássio',
    'João Marcelo',
    'Fabrício Bruno',
    'William',
    'Marlon',
    'Lucas Romero',
    'Matheus Henrique',
    'Matheus Pereira',
    'Dudu',
    'Gabigol',
    'Kaio Jorge',
    'Léo Aragão',
    'Villalba',
    'Walace',
    'Eduardo',
    'Bolasie',
  ],
};

const REAL_PLAYERS_BY_COUNTRY: Record<CountryCode, string[]> = {
  br: [
    'Everson',
    'Junior Alonso',
    'Lyanco',
    'Guilherme Arana',
    'Gustavo Scarpa',
    'Hulk',
    'Deyverson',
    'Alan Patrick',
    'Enner Valencia',
    'Rafael Borré',
    'Sergio Rochet',
    'Vitão',
    'Everton Ribeiro',
    'Jean Lucas',
    'Cauly',
    'Lucero',
    'Yago Pikachu',
    'Marinho',
    'Lucas Sasha',
    'Matheusinho',
    'Anselmo Ramon',
    'Léo Gamalho',
    'Nenê',
    'Pedro Rocha',
  ],
  ar: [
    'Franco Armani',
    'Germán Pezzella',
    'Marcos Acuña',
    'Manuel Lanzini',
    'Miguel Borja',
    'Facundo Colidio',
    'Sergio Romero',
    'Marcos Rojo',
    'Luis Advíncula',
    'Edinson Cavani',
    'Miguel Merentiel',
    'Kevin Zenón',
    'Juanfer Quintero',
    'Maravilla Martínez',
    'Claudio Aquino',
    'Braian Romero',
  ],
  en: [
    'Ederson',
    'Rúben Dias',
    'Josko Gvardiol',
    'Rodri',
    'Kevin De Bruyne',
    'Phil Foden',
    'Erling Haaland',
    'Bukayo Saka',
    'Martin Ødegaard',
    'Declan Rice',
    'Mohamed Salah',
    'Virgil van Dijk',
    'Cole Palmer',
    'Enzo Fernández',
    'Bruno Fernandes',
    'Marcus Rashford',
  ],
  es: [
    'Thibaut Courtois',
    'Antonio Rüdiger',
    'Jude Bellingham',
    'Federico Valverde',
    'Vinícius Júnior',
    'Kylian Mbappé',
    'Rodrygo',
    'Lamine Yamal',
    'Pedri',
    'Raphinha',
    'Robert Lewandowski',
    'Antoine Griezmann',
    'Julián Álvarez',
    'Nico Williams',
    'Isco',
    'Iago Aspas',
  ],
  it: [
    'Yann Sommer',
    'Alessandro Bastoni',
    'Nicolò Barella',
    'Hakan Çalhanoğlu',
    'Lautaro Martínez',
    'Marcus Thuram',
    'Mike Maignan',
    'Theo Hernández',
    'Rafael Leão',
    'Christian Pulisic',
    'Dusan Vlahović',
    'Kenan Yıldız',
    'Khvicha Kvaratskhelia',
    'Romelu Lukaku',
    'Paulo Dybala',
    'Moise Kean',
  ],
  de: [
    'Manuel Neuer',
    'Dayot Upamecano',
    'Joshua Kimmich',
    'Jamal Musiala',
    'Michael Olise',
    'Harry Kane',
    'Florian Wirtz',
    'Granit Xhaka',
    'Alejandro Grimaldo',
    'Victor Boniface',
    'Gregor Kobel',
    'Julian Brandt',
    'Serhou Guirassy',
    'Xavi Simons',
    'Loïs Openda',
    'Omar Marmoush',
  ],
  fr: [
    'Gianluigi Donnarumma',
    'Marquinhos',
    'Achraf Hakimi',
    'Vitinha',
    'João Neves',
    'Bradley Barcola',
    'Ousmane Dembélé',
    'Mason Greenwood',
    'Pierre-Emile Højbjerg',
    'Alexandre Lacazette',
    'Rayan Cherki',
    'Jonathan David',
    'Aleksandr Golovin',
    'Denis Zakaria',
    'Folarin Balogun',
    'Takumi Minamino',
  ],
  pt: [
    'Diogo Costa',
    'Alan Varela',
    'Pepê',
    'Samu Omorodion',
    'Viktor Gyökeres',
    'Pedro Gonçalves',
    'Morten Hjulmand',
    'Francisco Trincão',
    'Ángel Di María',
    'Nicolás Otamendi',
    'Orkun Kökçü',
    'Vangelis Pavlidis',
    'Ricardo Horta',
    'Bruma',
    'João Moutinho',
    'kerem Aktürkoğlu',
  ],
  nl: [
    'Luuk de Jong',
    'Joey Veerman',
    'Johan Bakayoko',
    'Brian Brobbey',
    'Jordan Henderson',
    'Steven Berghuis',
    'Santiago Giménez',
    'Quinten Timber',
    'David Hancko',
    'Sem Steijn',
    'Troy Parrott',
    'Jordy Clasie',
    'Malik Tillman',
    'Noa Lang',
    'Ricardo Pepi',
    'Kenneth Taylor',
  ],
  mx: [
    'Luis Malagón',
    'Henry Martín',
    'Álvaro Fidalgo',
    'André-Pierre Gignac',
    'Juan Brunetta',
    'Sergio Canales',
    'Germán Berterame',
    'Lucas Ocampos',
    'César Huerta',
    'Guillermo Martínez',
    'Roberto Alvarado',
    'Alexis Vega',
    'Paulinho',
    'Salomón Rondón',
    'Oussama Idrissi',
    'Giorgos Giakoumakis',
  ],
  us: [
    'Lionel Messi',
    'Luis Suárez',
    'Sergio Busquets',
    'Jordi Alba',
    'Riqui Puig',
    'Marco Reus',
    'Gabriel Pec',
    'Denis Bouanga',
    'Olivier Giroud',
    'Cucho Hernández',
    'Luciano Acosta',
    'Christian Benteke',
    'Hany Mukhtar',
    'Lorenzo Insigne',
    'Federico Bernardeschi',
    'Emil Forsberg',
  ],
  tr: [
    'Fernando Muslera',
    'Davinson Sánchez',
    'Lucas Torreira',
    'Dries Mertens',
    'Victor Osimhen',
    'Mauro Icardi',
    'Dominik Livaković',
    'Fred',
    'Dušan Tadić',
    'Edin Džeko',
    'Youssef En-Nesyri',
    'Ciro Immobile',
    'Rafa Silva',
    'Gedson Fernandes',
    'Sofyan Amrabat',
    'Allan Saint-Maximin',
  ],
  co: [
    'Radamel Falcao',
    'David Ospina',
    'Edwin Cardona',
    'Carlos Bacca',
    'Yimmi Chará',
    'Adrián Ramos',
    'Hugo Rodallega',
    'Dayro Moreno',
    'Leonardo Castro',
    'Álvaro Montero',
    'Duván Vergara',
    'Cristian Barrios',
    'Juan Fernando Caicedo',
    'Andrés Sarmiento',
    'Alfredo Morelos',
    'Teófilo Gutiérrez',
  ],
  cl: [
    'Arturo Vidal',
    'Mauricio Isla',
    'Brayan Cortés',
    'Carlos Palacios',
    'Javier Correa',
    'Charles Aránguiz',
    'Marcelo Díaz',
    'Eduardo Vargas',
    'Fernando Zampedri',
    'Gonzalo Tapia',
    'Esteban Pavez',
    'Vicente Pizarro',
    'Lucas Cepeda',
    'Leandro Fernández',
    'Maximiliano Falcón',
    'Gabriel Castellón',
  ],
  uy: [
    'Leo Fernández',
    'Maxi Silvera',
    'Washington Aguerre',
    'Gastón Ramírez',
    'Sebastián Coates',
    'Nicolás López',
    'Diego Polenta',
    'Luis Mejía',
    'Rubén Bentancourt',
    'Lucas Sanabria',
    'Jaime Báez',
    'Damián García',
    'Abel Hernández',
    ' Camilo Mayada',
    'Guzmán Rodríguez',
    'Bruno Damiani',
  ],
  jp: [
    'Yuya Osako',
    'Yoshinori Muto',
    'Gotoku Sakai',
    'Takashi Usami',
    'Anderson Lopes',
    'Yan Matheus',
    'Élber',
    'Shinji Kagawa',
    'Yuma Suzuki',
    'Gaku Shibasaki',
    'Sho Sasaki',
    'Tolgay Arslan',
    'Léo Ceará',
    'Rafael Elias',
    'Bafétimbi Gomis',
    'Matheus Sávio',
  ],
};

// Treinadores Reais Oficiais de cada Clube com Fotos Reais Oficiais da Wikimedia Commons (Zero fotos genéricas!)
const REAL_COACHES_BY_CLUB: Record<string, { name: string; photo: string }> = {
  // Brasileirão Série A & Série B (Técnicos Oficiais Reais + Foto Real Wikimedia)
  'Athletico-PR': {
    name: 'Odair Hellmann',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Odair_Hellmann_-_2020.png/330px-Odair_Hellmann_-_2020.png',
  },
  'Atlético-MG': {
    name: 'Eduardo Domínguez',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Eduardo_Dom%C3%ADnguez_%2884%29_%28cropped%29.jpg/330px-Eduardo_Dom%C3%ADnguez_%2884%29_%28cropped%29.jpg',
  },
  Bahia: {
    name: 'Rogério Ceni',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Rogerio-Ceni-Sao-Paulo-Juventude-jun-2022_%28cropped%29.jpg/330px-Rogerio-Ceni-Sao-Paulo-Juventude-jun-2022_%28cropped%29.jpg',
  },
  'Botafogo-SP': {
    name: 'Cláudio Tencati',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Guarani_0x2_Botafogo-SP_-_Campeonato_Paulista_-_07-02-2026_01_-_Claudio_Tencati.jpg/330px-Guarani_0x2_Botafogo-SP_-_Campeonato_Paulista_-_07-02-2026_01_-_Claudio_Tencati.jpg',
  },
  Botafogo: {
    name: 'Tite',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/20180610_FIFA_Friendly_Match_Austria_vs._Brazil_Tite_850_0231.jpg/330px-20180610_FIFA_Friendly_Match_Austria_vs._Brazil_Tite_850_0231.jpg',
  },
  Chapecoense: {
    name: 'Vinícius Bergantin',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/ViniciusP1000180.JPG/330px-ViniciusP1000180.JPG',
  },
  Corinthians: {
    name: 'Ramón Díaz',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Ram%C3%B3n_D%C3%ADaz_%2825383125054%29_%282%29_%28cropped%29.jpg/330px-Ram%C3%B3n_D%C3%ADaz_%2825383125054%29_%282%29_%28cropped%29.jpg',
  },
  Coritiba: {
    name: 'Mozart Santos',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Mozart_Santos.jpg/330px-Mozart_Santos.jpg',
  },
  Cruzeiro: {
    name: 'Artur Jorge',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Artur_jorge_06_2023.png/330px-Artur_jorge_06_2023.png',
  },
  Flamengo: {
    name: 'Filipe Luís',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Filipe_Lu%C3%ADs.jpg/330px-Filipe_Lu%C3%ADs.jpg',
  },
  Fluminense: {
    name: 'Mano Menezes',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Sorteio_das_Eliminat%C3%B3rias_-_Copa_2014_%285990481103%29_%28cropped%29.jpg/330px-Sorteio_das_Eliminat%C3%B3rias_-_Copa_2014_%285990481103%29_%28cropped%29.jpg',
  },
  Grêmio: {
    name: 'Renato Gaúcho',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Renato_Portaluppi_-_Gr%C3%AAmio.png/330px-Renato_Portaluppi_-_Gr%C3%AAmio.png',
  },
  Internacional: {
    name: 'Roger Machado',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Roger_Machado.png/330px-Roger_Machado.png',
  },
  Mirassol: {
    name: 'Eduardo Baptista',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Eduardo_Baptista_no_Internacional.jpg/330px-Eduardo_Baptista_no_Internacional.jpg',
  },
  Palmeiras: {
    name: 'Abel Ferreira',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Audi%C3%AAncia_com_Abel_Ferreira%2C_T%C3%A9cnico_do_Palmeiras_%28cropped%29.jpg/330px-Audi%C3%AAncia_com_Abel_Ferreira%2C_T%C3%A9cnico_do_Palmeiras_%28cropped%29.jpg',
  },
  'Red Bull Bragantino': {
    name: 'Vagner Mancini',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Wagner_Mancini.jpg/330px-Wagner_Mancini.jpg',
  },
  Remo: {
    name: 'Thiago Carpini',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Thiago_Carpini_2023.png/330px-Thiago_Carpini_2023.png',
  },
  Santos: {
    name: 'Cuca',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Cuca_2021.jpg/330px-Cuca_2021.jpg',
  },
  'São Paulo': {
    name: 'Dorival Júnior',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Dorival_Junior_com_o_Fluminense_em_05_NOVEMBRO_2013_%28cropped%29.jpg/330px-Dorival_Junior_com_o_Fluminense_em_05_NOVEMBRO_2013_%28cropped%29.jpg',
  },
  Vasco: {
    name: 'Fábio Carille',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/F%C3%A1bio_Carille_2023.png/330px-F%C3%A1bio_Carille_2023.png',
  },
  Vitória: {
    name: 'Thiago Carpini',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Thiago_Carpini_2023.png/330px-Thiago_Carpini_2023.png',
  },
  'América Mineiro': {
    name: 'Umberto Louzer',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Umberto_Louzer.jpg/330px-Umberto_Louzer.jpg',
  },
  Athletic: {
    name: 'Alex de Souza',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Alex_de_Souza_2025.png/330px-Alex_de_Souza_2025.png',
  },
  'Atlético Goianiense': {
    name: 'Fernando Diniz',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Fernando_Diniz_2026_%28cropped%29.png/330px-Fernando_Diniz_2026_%28cropped%29.png',
  },
  Avaí: {
    name: 'Allan Aal',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Allan_Aal_2023.png/330px-Allan_Aal_2023.png',
  },
  CRB: {
    name: 'Umberto Louzer',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Umberto_Louzer.jpg/330px-Umberto_Louzer.jpg',
  },
  Ceará: {
    name: 'Léo Condé',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/L%C3%A9o_Cond%C3%A9.png/330px-L%C3%A9o_Cond%C3%A9.png',
  },
  Criciúma: {
    name: 'Umberto Louzer',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Umberto_Louzer.jpg/330px-Umberto_Louzer.jpg',
  },
  Cuiabá: {
    name: 'Pedro Caixinha',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Pedro_Caixinha_Santos_Laguna_-_2.png/330px-Pedro_Caixinha_Santos_Laguna_-_2.png',
  },
  Fortaleza: {
    name: 'Juan Pablo Vojvoda',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Sulamericana_CUP_2023_Semifinal_-_Corinthians_x_Fortaleza-CE_%2853554974274%29.jpg/330px-Sulamericana_CUP_2023_Semifinal_-_Corinthians_x_Fortaleza-CE_%2853554974274%29.jpg',
  },
  Goiás: {
    name: 'Mozart Santos',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Mozart_Santos.jpg/330px-Mozart_Santos.jpg',
  },
  Juventude: {
    name: 'Maurício Barbieri',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Mauricio_Barbieri_2019.png/330px-Mauricio_Barbieri_2019.png',
  },
  Londrina: {
    name: 'Cláudio Tencati',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Guarani_0x2_Botafogo-SP_-_Campeonato_Paulista_-_07-02-2026_01_-_Claudio_Tencati.jpg/330px-Guarani_0x2_Botafogo-SP_-_Campeonato_Paulista_-_07-02-2026_01_-_Claudio_Tencati.jpg',
  },
  Novorizontino: {
    name: 'Enderson Moreira',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Enderson_Moreira.png/330px-Enderson_Moreira.png',
  },
  Operário: {
    name: 'Allan Aal',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Allan_Aal_2023.png/330px-Allan_Aal_2023.png',
  },
  'Ponte Preta': {
    name: 'Vagner Mancini',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Wagner_Mancini.jpg/330px-Wagner_Mancini.jpg',
  },
  'Vila Nova': {
    name: 'Léo Condé',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/L%C3%A9o_Cond%C3%A9.png/330px-L%C3%A9o_Cond%C3%A9.png',
  },
  Sport: {
    name: 'Enderson Moreira',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Enderson_Moreira.png/330px-Enderson_Moreira.png',
  },
  // Internacional (Europa, Américas, Ásia) com Fotos Reais Wikimedia Commons
  'Real Madrid': {
    name: 'Carlo Ancelotti',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Carlo_Ancelotti_Brazil_V_Morocco_13_June_2026-47.jpg/330px-Carlo_Ancelotti_Brazil_V_Morocco_13_June_2026-47.jpg',
  },
  Barcelona: {
    name: 'Hansi Flick',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/2022_Hansi_Flick_%28cropped%29.jpg/330px-2022_Hansi_Flick_%28cropped%29.jpg',
  },
  'Atlético Madrid': {
    name: 'Diego Simeone',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Diego_Simeone_-_240422_192621-2_%28cropped%29.jpg/330px-25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Diego_Simeone_-_240422_192621-2_%28cropped%29.jpg',
  },
  'Manchester City': {
    name: 'Pep Guardiola',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Josep_Guardiola_2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2797_%28cropped%29.jpg/330px-Josep_Guardiola_2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2797_%28cropped%29.jpg',
  },
  Arsenal: {
    name: 'Mikel Arteta',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Mikel_Arteta_2021_%28cropped%29.png/330px-Mikel_Arteta_2021_%28cropped%29.png',
  },
  Liverpool: {
    name: 'Arne Slot',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Arne_Slot_in_2024.jpg/330px-Arne_Slot_in_2024.jpg',
  },
  Chelsea: {
    name: 'Enzo Maresca',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Enzo_maresca_chelsea_gent_2024.jpg/330px-Enzo_maresca_chelsea_gent_2024.jpg',
  },
  'Manchester United': {
    name: 'Rúben Amorim',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/RubenAmorim4.png/330px-RubenAmorim4.png',
  },
  Tottenham: {
    name: 'Ange Postecoglou',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Ange_Postecoglou_%28cropped%29.jpg/330px-Ange_Postecoglou_%28cropped%29.jpg',
  },
  'Bayern Munich': {
    name: 'Vincent Kompany',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_73.jpg/330px-FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_73.jpg',
  },
  'Bayer Leverkusen': {
    name: 'Xabi Alonso',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Los_Caminos_del_f%C3%BAtbol._Xabi_Alonso_%2839666778464%29_%28cropped%29.jpg/330px-Los_Caminos_del_f%C3%BAtbol._Xabi_Alonso_%2839666778464%29_%28cropped%29.jpg',
  },
  'Borussia Dortmund': {
    name: 'Niko Kovač',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/FC_Salzburg_gegen_GNK_Dinamo_Zagreb_%282024-10-23_Championsleague_Dritte_Runde%29_04.jpg/330px-FC_Salzburg_gegen_GNK_Dinamo_Zagreb_%282024-10-23_Championsleague_Dritte_Runde%29_04.jpg',
  },
  'Paris Saint-Germain': {
    name: 'Luis Enrique',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Luis_enrique.jpg/330px-Luis_enrique.jpg',
  },
  Internazionale: {
    name: 'Simone Inzaghi',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/FC_Salzburg_gegen_Inter_Mailand_%28UEFA_Championsleague_2023-11-08%29_48.jpg/330px-FC_Salzburg_gegen_Inter_Mailand_%28UEFA_Championsleague_2023-11-08%29_48.jpg',
  },
  'AC Milan': {
    name: 'Sérgio Conceição',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/S%C3%A9rgio_Concei%C3%A7%C3%A3o%2C_Ta%C3%A7a_de_Portugal_2023_%28Ag%C3%AAncia_Lusa%29_%28cropped%29.png/330px-S%C3%A9rgio_Concei%C3%A7%C3%A3o%2C_Ta%C3%A7a_de_Portugal_2023_%28Ag%C3%AAncia_Lusa%29_%28cropped%29.png',
  },
  Juventus: {
    name: 'Thiago Motta',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Thiago_Motta_Bologna_2023.jpg/330px-Thiago_Motta_Bologna_2023.jpg',
  },
  Napoli: {
    name: 'Antonio Conte',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/20150616_Antonio_Conte.jpg/330px-20150616_Antonio_Conte.jpg',
  },
  Benfica: {
    name: 'Bruno Lage',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Bruno_Lage_2019.png/330px-Bruno_Lage_2019.png',
  },
  'Sporting CP': {
    name: 'Jorge Jesus',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/2020-02-17_Encontro_com_T%C3%A9cnico_do_Flamengo%2C_Jorge_Jesus_%28cropped%29.jpg/330px-2020-02-17_Encontro_com_T%C3%A9cnico_do_Flamengo%2C_Jorge_Jesus_%28cropped%29.jpg',
  },
  'FC Porto': {
    name: 'Leonardo Jardim',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Leonardo_Jardim_sous_les_couleurs_de_l%27AS_Monaco_en_2017.jpg/330px-Leonardo_Jardim_sous_les_couleurs_de_l%27AS_Monaco_en_2017.jpg',
  },
  'River Plate': {
    name: 'Marcelo Gallardo',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Palestino_-_River_Plate_20190424_32.jpg/330px-Palestino_-_River_Plate_20190424_32.jpg',
  },
  'Boca Juniors': {
    name: 'Fernando Gago',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/4/42/Fernando_Gago_%28Roda_de_premsa%29.jpg',
  },
  'Racing Club': {
    name: 'Gustavo Costas',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Gustavo_costas_capitan.jpg/330px-Gustavo_costas_capitan.jpg',
  },
  América: {
    name: 'Ramón Díaz',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Ram%C3%B3n_D%C3%ADaz_%2825383125054%29_%282%29_%28cropped%29.jpg/330px-Ram%C3%B3n_D%C3%ADaz_%2825383125054%29_%282%29_%28cropped%29.jpg',
  },
  'Inter Miami': {
    name: 'Javier Mascherano',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Javier_Mascherano_NE_Revolution_Inter_Miami_7.9.25-040_%28cropped%29.jpg/330px-Javier_Mascherano_NE_Revolution_Inter_Miami_7.9.25-040_%28cropped%29.jpg',
  },
  Fenerbahce: {
    name: 'José Mourinho',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Jos%C3%A9_Mourinho_20250206_%281%29.jpg/330px-Jos%C3%A9_Mourinho_20250206_%281%29.jpg',
  },
  Galatasaray: {
    name: 'Okan Buruk',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Okan_Buruk_20250511_%28cropped%29.jpg/330px-Okan_Buruk_20250511_%28cropped%29.jpg',
  },
  'Vissel Kobe': {
    name: 'Zico',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Zico_2012_3.jpg/330px-Zico_2012_3.jpg',
  },
  'Kawasaki Frontale': {
    name: 'Luiz Felipe Scolari',
    photo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Felip%C3%A3o_cropped.jpg/330px-Felip%C3%A3o_cropped.jpg',
  },
};

const REGIONAL_COACHES_WITH_REAL_PHOTOS: Record<
  CountryCode,
  Array<{ name: string; photo: string }>
> = {
  br: [
    {
      name: 'Rogério Ceni',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Rogerio-Ceni-Sao-Paulo-Juventude-jun-2022_%28cropped%29.jpg/330px-Rogerio-Ceni-Sao-Paulo-Juventude-jun-2022_%28cropped%29.jpg',
    },
    {
      name: 'Juan Pablo Vojvoda',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Sulamericana_CUP_2023_Semifinal_-_Corinthians_x_Fortaleza-CE_%2853554974274%29.jpg/330px-Sulamericana_CUP_2023_Semifinal_-_Corinthians_x_Fortaleza-CE_%2853554974274%29.jpg',
    },
    {
      name: 'Renato Gaúcho',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Renato_Portaluppi_-_Gr%C3%AAmio.png/330px-Renato_Portaluppi_-_Gr%C3%AAmio.png',
    },
    {
      name: 'Dorival Júnior',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Dorival_Junior_com_o_Fluminense_em_05_NOVEMBRO_2013_%28cropped%29.jpg/330px-Dorival_Junior_com_o_Fluminense_em_05_NOVEMBRO_2013_%28cropped%29.jpg',
    },
    {
      name: 'Cuca',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Cuca_2021.jpg/330px-Cuca_2021.jpg',
    },
    {
      name: 'Odair Hellmann',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Odair_Hellmann_-_2020.png/330px-Odair_Hellmann_-_2020.png',
    },
  ],
  ar: [
    {
      name: 'Marcelo Gallardo',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Palestino_-_River_Plate_20190424_32.jpg/330px-Palestino_-_River_Plate_20190424_32.jpg',
    },
    {
      name: 'Fernando Gago',
      photo:
        'https://upload.wikimedia.org/wikipedia/commons/4/42/Fernando_Gago_%28Roda_de_premsa%29.jpg',
    },
    {
      name: 'Gustavo Costas',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Gustavo_costas_capitan.jpg/330px-Gustavo_costas_capitan.jpg',
    },
    {
      name: 'Eduardo Domínguez',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Eduardo_Dom%C3%ADnguez_%2884%29_%28cropped%29.jpg/330px-Eduardo_Dom%C3%ADnguez_%2884%29_%28cropped%29.jpg',
    },
  ],
  en: [
    {
      name: 'Pep Guardiola',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Josep_Guardiola_2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2797_%28cropped%29.jpg/330px-Josep_Guardiola_2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2797_%28cropped%29.jpg',
    },
    {
      name: 'Mikel Arteta',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Mikel_Arteta_2021_%28cropped%29.png/330px-Mikel_Arteta_2021_%28cropped%29.png',
    },
    {
      name: 'Arne Slot',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Arne_Slot_in_2024.jpg/330px-Arne_Slot_in_2024.jpg',
    },
    {
      name: 'Enzo Maresca',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Enzo_maresca_chelsea_gent_2024.jpg/330px-Enzo_maresca_chelsea_gent_2024.jpg',
    },
  ],
  es: [
    {
      name: 'Carlo Ancelotti',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Carlo_Ancelotti_Brazil_V_Morocco_13_June_2026-47.jpg/330px-Carlo_Ancelotti_Brazil_V_Morocco_13_June_2026-47.jpg',
    },
    {
      name: 'Hansi Flick',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/2022_Hansi_Flick_%28cropped%29.jpg/330px-2022_Hansi_Flick_%28cropped%29.jpg',
    },
    {
      name: 'Diego Simeone',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Diego_Simeone_-_240422_192621-2_%28cropped%29.jpg/330px-25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Diego_Simeone_-_240422_192621-2_%28cropped%29.jpg',
    },
  ],
  it: [
    {
      name: 'Simone Inzaghi',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/FC_Salzburg_gegen_Inter_Mailand_%28UEFA_Championsleague_2023-11-08%29_48.jpg/330px-FC_Salzburg_gegen_Inter_Mailand_%28UEFA_Championsleague_2023-11-08%29_48.jpg',
    },
    {
      name: 'Antonio Conte',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/20150616_Antonio_Conte.jpg/330px-20150616_Antonio_Conte.jpg',
    },
    {
      name: 'Thiago Motta',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Thiago_Motta_Bologna_2023.jpg/330px-Thiago_Motta_Bologna_2023.jpg',
    },
  ],
  de: [
    {
      name: 'Vincent Kompany',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_73.jpg/330px-FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_73.jpg',
    },
    {
      name: 'Xabi Alonso',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Los_Caminos_del_f%C3%BAtbol._Xabi_Alonso_%2839666778464%29_%28cropped%29.jpg/330px-Los_Caminos_del_f%C3%BAtbol._Xabi_Alonso_%2839666778464%29_%28cropped%29.jpg',
    },
    {
      name: 'Niko Kovač',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/FC_Salzburg_gegen_GNK_Dinamo_Zagreb_%282024-10-23_Championsleague_Dritte_Runde%29_04.jpg/330px-FC_Salzburg_gegen_GNK_Dinamo_Zagreb_%282024-10-23_Championsleague_Dritte_Runde%29_04.jpg',
    },
  ],
  fr: [
    {
      name: 'Luis Enrique',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Luis_enrique.jpg/330px-Luis_enrique.jpg',
    },
    {
      name: 'Leonardo Jardim',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Leonardo_Jardim_sous_les_couleurs_de_l%27AS_Monaco_en_2017.jpg/330px-Leonardo_Jardim_sous_les_couleurs_de_l%27AS_Monaco_en_2017.jpg',
    },
  ],
  pt: [
    {
      name: 'Bruno Lage',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Bruno_Lage_2019.png/330px-Bruno_Lage_2019.png',
    },
    {
      name: 'Jorge Jesus',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/2020-02-17_Encontro_com_T%C3%A9cnico_do_Flamengo%2C_Jorge_Jesus_%28cropped%29.jpg/330px-2020-02-17_Encontro_com_T%C3%A9cnico_do_Flamengo%2C_Jorge_Jesus_%28cropped%29.jpg',
    },
    {
      name: 'Sérgio Conceição',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/S%C3%A9rgio_Concei%C3%A7%C3%A3o%2C_Ta%C3%A7a_de_Portugal_2023_%28Ag%C3%AAncia_Lusa%29_%28cropped%29.png/330px-S%C3%A9rgio_Concei%C3%A7%C3%A3o%2C_Ta%C3%A7a_de_Portugal_2023_%28Ag%C3%AAncia_Lusa%29_%28cropped%29.png',
    },
  ],
  nl: [
    {
      name: 'Arne Slot',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Arne_Slot_in_2024.jpg/330px-Arne_Slot_in_2024.jpg',
    },
  ],
  mx: [
    {
      name: 'Ramón Díaz',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Ram%C3%B3n_D%C3%ADaz_%2825383125054%29_%282%29_%28cropped%29.jpg/330px-Ram%C3%B3n_D%C3%ADaz_%2825383125054%29_%282%29_%28cropped%29.jpg',
    },
    {
      name: 'Pedro Caixinha',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Pedro_Caixinha_Santos_Laguna_-_2.png/330px-Pedro_Caixinha_Santos_Laguna_-_2.png',
    },
  ],
  us: [
    {
      name: 'Javier Mascherano',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Javier_Mascherano_NE_Revolution_Inter_Miami_7.9.25-040_%28cropped%29.jpg/330px-Javier_Mascherano_NE_Revolution_Inter_Miami_7.9.25-040_%28cropped%29.jpg',
    },
  ],
  tr: [
    {
      name: 'José Mourinho',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Jos%C3%A9_Mourinho_20250206_%281%29.jpg/330px-Jos%C3%A9_Mourinho_20250206_%281%29.jpg',
    },
    {
      name: 'Okan Buruk',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Okan_Buruk_20250511_%28cropped%29.jpg/330px-Okan_Buruk_20250511_%28cropped%29.jpg',
    },
  ],
  co: [
    {
      name: 'Luis Zubeldía',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Luis_Zubeldia_final_primera_etapa_%28cropped%29.jpg/330px-Luis_Zubeldia_final_primera_etapa_%28cropped%29.jpg',
    },
  ],
  cl: [
    {
      name: 'Gustavo Costas',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Gustavo_costas_capitan.jpg/330px-Gustavo_costas_capitan.jpg',
    },
  ],
  uy: [
    {
      name: 'Marcelo Gallardo',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Palestino_-_River_Plate_20190424_32.jpg/330px-Palestino_-_River_Plate_20190424_32.jpg',
    },
  ],
  jp: [
    {
      name: 'Zico',
      photo:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Zico_2012_3.jpg/330px-Zico_2012_3.jpg',
    },
  ],
};

export function getClubCoachProfile(club: Club): {
  name: string;
  photoUrl: string;
} {
  for (const [key, val] of Object.entries(REAL_COACHES_BY_CLUB)) {
    if (club.name.includes(key)) {
      return { name: val.name, photoUrl: val.photo };
    }
  }
  let hash = 0;
  for (let i = 0; i < club.id.length; i++) {
    hash = (hash * 31 + club.id.charCodeAt(i)) % 70;
  }
  const list =
    REGIONAL_COACHES_WITH_REAL_PHOTOS[club.country] ||
    REGIONAL_COACHES_WITH_REAL_PHOTOS.br;
  const picked = list[hash % list.length];
  return {
    name: picked.name,
    photoUrl: picked.photo,
  };
}

export function getRealPlayersForClub(clubId: string): RealPlayer[] {
  if (liveSquadCache[clubId] && liveSquadCache[clubId].length >= 11) {
    return liveSquadCache[clubId];
  }

  const club = CLUBS.find((c) => c.id === clubId) || CLUBS[0];

  // 1. Elenco Oficial 100% Real do Clube (extraído diretamente da ESPN para todos os 478 clubes)
  const officialRoster = OFFICIAL_SQUADS[club.id];
  if (officialRoster && officialRoster.length >= 11) {
    return officialRoster.map((item, idx) => {
      const ovrOffset = item.st
        ? idx < 4
          ? 2
          : idx < 8
          ? 1
          : 0
        : -2 - (idx % 3);
      return {
        id: `${club.id}-off-${idx + 1}`,
        club_id: club.id,
        name: item.n,
        position: item.p,
        overall: Math.max(58, Math.min(93, club.strength + ovrOffset)),
        age: item.a || 24,
        shirt_number: item.s || idx + 1,
        is_starter: Boolean(item.st),
        nationality_flag: item.f,
        photo_url: item.h,
      };
    });
  }

  let specificNames: string[] | null = null;
  for (const [k, names] of Object.entries(CLUB_SPECIFIC_REAL_PLAYERS)) {
    if (club.name.includes(k)) {
      specificNames = names;
      break;
    }
  }

  const countryPool =
    REAL_PLAYERS_BY_COUNTRY[club.country] || REAL_PLAYERS_BY_COUNTRY.br;

  // Desloca o pool pelo ID do clube para variar os jogadores entre clubes do mesmo país
  let seed = 0;
  for (let i = 0; i < club.id.length; i++) {
    seed = (seed + club.id.charCodeAt(i)) % countryPool.length;
  }

  const pickName = (idx: number) => {
    if (specificNames && specificNames[idx]) return specificNames[idx];
    return countryPool[(seed + idx) % countryPool.length];
  };

  const positions: Array<{
    pos: PlayerPosition;
    offset: number;
    num: number;
    starter: boolean;
  }> = [
    { pos: 'Goleiro', offset: 0, num: 1, starter: true },
    { pos: 'Zagueiro', offset: 1, num: 3, starter: true },
    { pos: 'Zagueiro', offset: 0, num: 4, starter: true },
    { pos: 'Lateral', offset: 0, num: 2, starter: true },
    { pos: 'Lateral', offset: -1, num: 6, starter: true },
    { pos: 'Meio-Campista', offset: 1, num: 5, starter: true },
    { pos: 'Meio-Campista', offset: 2, num: 10, starter: true },
    { pos: 'Meio-Campista', offset: 0, num: 8, starter: true },
    { pos: 'Atacante', offset: 1, num: 7, starter: true },
    { pos: 'Atacante', offset: 1, num: 11, starter: true },
    { pos: 'Atacante', offset: 2, num: 9, starter: true },
    { pos: 'Goleiro', offset: -4, num: 12, starter: false },
    { pos: 'Zagueiro', offset: -2, num: 14, starter: false },
    { pos: 'Lateral', offset: -2, num: 16, starter: false },
    { pos: 'Meio-Campista', offset: -1, num: 18, starter: false },
    { pos: 'Atacante', offset: -1, num: 19, starter: false },
  ];

  return positions.map((p, idx) => ({
    id: `${club.id}-p-${idx + 1}`,
    club_id: club.id,
    name: pickName(idx),
    position: p.pos,
    overall: Math.max(58, Math.min(93, club.strength + p.offset)),
    age: 20 + ((idx * 2) % 12),
    shirt_number: p.num,
    is_starter: p.starter,
  }));
}

/**
 * Gerador Aleatório de Nome e Sobrenome (Masculino e Feminino)
 */
export function generateRandomPlayerIdentity(
  gender: 'male' | 'female',
  country: CountryCode,
  previousFullName?: string
): { firstName: string; lastName: string } {
  const maleFirst: Record<string, string[]> = {
    br: [
      'Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Vinícius', 'Pedro', 'Guilherme', 'Bruno', 'Thiago', 'Caio',
      'Arthur', 'Enzo', 'Murilo', 'Kauã', 'Davi', 'Heitor', 'Bernardo', 'Luan', 'Yuri', 'Rayan',
      'Estêvão', 'Endrick', 'Igor', 'Danilo', 'Gustavo', 'Felipe', 'Henrique', 'Leonardo', 'Diego', 'João',
      'Vitor', 'André', 'Samuel', 'César', 'Renan', 'Breno', 'Erick', 'Otávio', 'Talles', 'Wesley',
    ],
    ar: [
      'Mateo', 'Thiago', 'Bautista', 'Valentino', 'Santiago', 'Lautaro', 'Julián', 'Enzo', 'Facundo', 'Nicolás',
      'Franco', 'Tomás', 'Ignacio', 'Joaquín', 'Benjamín', 'Luciano', 'Nahuel', 'Exequiel', 'Agustín', 'Lisandro',
      'Rodrigo', 'Cristian', 'Leandro', 'Gonzalo', 'Ezequiel', 'Maximiliano', 'Martín', 'Ramiro',
    ],
    pt: [
      'João', 'Diogo', 'Rafael', 'Bruno', 'Bernardo', 'Gonçalo', 'Nuno', 'Rúben', 'Vitinha', 'Pedro',
      'Francisco', 'Tiago', 'Duarte', 'Afonso', 'Martim', 'Rodrigo', 'Tomás', 'Fábio', 'André', 'Matheus',
    ],
    en: [
      'Harry', 'Jack', 'Oliver', 'Jude', 'Cole', 'Marcus', 'Declan', 'Bukayo', 'Mason', 'Liam',
      'Ethan', 'Noah', 'Phil', 'Kobbie', 'Trent', 'Reece', 'Harvey', 'Morgan', 'Callum', 'Jarrod',
      'Anthony', 'Ollie', 'Jordan', 'Luke', 'Ben', 'Charlie', 'Archie', 'Finley',
    ],
    es: [
      'Pablo', 'Alejandro', 'Pedri', 'Álvaro', 'Marco', 'Dani', 'Nico', 'Sergio', 'Ferran', 'Lamine',
      'Gavi', 'Pau', 'Fermín', 'Mikel', 'Rodri', 'Unai', 'Iker', 'Hugo', 'Martín', 'Adrián',
      'Raúl', 'Carlos', 'Javier', 'Marc', 'Óscar', 'David', 'Iñaki', 'Yeremy',
    ],
    it: [
      'Lorenzo', 'Nicolò', 'Federico', 'Alessandro', 'Matteo', 'Gianluca', 'Sandro', 'Davide', 'Andrea', 'Marco',
      'Riccardo', 'Giacomo', 'Samuele', 'Francesco', 'Pietro', 'Edoardo', 'Leonardo', 'Tommaso',
    ],
    fr: [
      'Kylian', 'Antoine', 'Aurélien', 'Eduardo', 'Ousmane', 'Randal', 'Bradley', 'Warren', 'Théo', 'Lucas',
      'Jules', 'William', 'Ibrahima', 'Dayot', 'Hugo', 'Enzo', 'Léo', 'Mathys', 'Désiré', 'Rayan',
    ],
    de: [
      'Jamal', 'Florian', 'Joshua', 'Kai', 'Leroy', 'Julian', 'Nico', 'Leon', 'Maximilian', 'Lukas',
      'Felix', 'Jonas', 'Tim', 'Pascal', 'Robert', 'Karim', 'Aleksandar', 'Tom',
    ],
    jp: [
      'Kaoru', 'Takefusa', 'Daichi', 'Takumi', 'Wataru', 'Ritsu', 'Ao', 'Ayase', 'Keito', 'Hidemasa',
      'Koji', 'Yukinari', 'Hiroki', 'Shuto', 'Koki', 'Reo', 'Kyogo', 'Daizen',
    ],
    default: [
      'Alex', 'Leo', 'Marco', 'Victor', 'Daniel', 'Kevin', 'David', 'André', 'Samuel', 'Diego',
      'Sebastián', 'Emiliano', 'Cristian', 'Fabián', 'Luis', 'Carlos', 'Miguel', 'Adrián', 'Damián', 'Andrés',
      'Nicolás', 'Gabriel', 'Matías', 'Esteban', 'Mauricio', 'Rafael',
    ],
  };

  const femaleFirst: Record<string, string[]> = {
    br: [
      'Marta', 'Debinha', 'Gabi', 'Bia', 'Tamires', 'Ary', 'Duda', 'Kerolin', 'Letícia', 'Camila',
      'Júlia', 'Amanda', 'Ludmila', 'Yasmim', 'Tarciane', 'Lorena', 'Rafaelle', 'Luana', 'Adriana', 'Vitória',
      'Priscila', 'Aline', 'Bruna', 'Isabela', 'Mariana', 'Beatriz', 'Larissa', 'Giovana', 'Heloísa', 'Clara',
    ],
    ar: [
      'Estefanía', 'Yamila', 'Aldana', 'Florencia', 'Sofía', 'Camila', 'Valentina', 'Martina',
      'Milagros', 'Romina', 'Dalila', 'Paulina', 'Agustina', 'Catalina', 'Lucía', 'Micaela',
    ],
    en: [
      'Lauren', 'Chloe', 'Alessia', 'Ella', 'Lucy', 'Millie', 'Georgia', 'Grace',
      'Beth', 'Keira', 'Leah', 'Hannah', 'Mary', 'Maya', 'Jessica', 'Katie',
    ],
    es: [
      'Alexia', 'Aitana', 'Salma', 'Olga', 'Mariona', 'Athenea', 'Alba', 'Claudia',
      'Irene', 'Patri', 'Cata', 'Ona', 'Vicky', 'Lucía', 'Teresa', 'Laia',
    ],
    default: [
      'Sofia', 'Elena', 'Laura', 'Clara', 'Maya', 'Nina', 'Sara', 'Victoria',
      'Valentina', 'Camila', 'Isabella', 'Emma', 'Olivia', 'Mia', 'Chloe', 'Hanna',
    ],
  };

  const lastNames: Record<string, string[]> = {
    br: [
      'Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Ribeiro', 'Teixeira',
      'Moura', 'Cunha', 'Barbosa', 'Cardoso', 'Ferreira', 'Gomes', 'Martins', 'Araújo', 'Rocha', 'Dias',
      'Moreira', 'Nogueira', 'Batista', 'Vieira', 'Mendes', 'Carvalho', 'Freitas', 'Lopes', 'Pinto', 'Ramos',
      'Santana', 'Borges', 'Castro', 'Duarte', 'Farias', 'Machado', 'Peixoto', 'Siqueira', 'Tavares', 'Viana',
    ],
    ar: [
      'Fernández', 'González', 'Martínez', 'Álvarez', 'Romero', 'Sosa', 'Torres', 'Ruiz', 'Acuña', 'Mac Allister',
      'Paredes', 'Palacios', 'Correa', 'Molina', 'Lo Celso', 'Díaz', 'Gómez', 'Benítez', 'Medina', 'Ledesma',
      'Vázquez', 'Peralta', 'Domínguez', 'Herrera', 'Giménez', 'Quiroga', 'Bustos', 'Lanzini',
    ],
    pt: [
      'Silva', 'Fernandes', 'Dias', 'Mendes', 'Neves', 'Ferreira', 'Costa', 'Pereira', 'Ramos', 'Leão',
      'Cancelo', 'Neto', 'Tavares', 'Conceição', 'Teixeira', 'Sousa', 'Nunes', 'Almeida', 'Carvalho', 'Pinto',
    ],
    en: [
      'Palmer', 'Walker', 'Sterling', 'James', 'Foden', 'Kane', 'Rice', 'Shaw', 'Gomez', 'Bellingham',
      'Saka', 'Watkins', 'Bowen', 'Gordon', 'Stones', 'Pickford', 'Gallagher', 'Maddison', 'Rashford', 'Alexander',
      'Henderson', 'Brooks', 'Taylor', 'Clarke', 'Wright', 'Davies', 'Bennett', 'Cooper',
    ],
    es: [
      'Olmo', 'Torres', 'Morata', 'Ramos', 'Ruiz', 'Navas', 'Méndez', 'Williams', 'Merino', 'Pedraza',
      'Oyarzabal', 'Zubimendi', 'Cubarsí', 'Yamal', 'Baena', 'Grimaldo', 'Carvajal', 'Cucurella', 'Laporte', 'Sánchez',
      'Gutiérrez', 'Alonso', 'Moreno', 'Jiménez', 'Vargas', 'Delgado', 'Serrano', 'Blanco',
    ],
    it: [
      'Barella', 'Bastoni', 'Chiesa', 'Dimarco', 'Donnarumma', 'Frattesi', 'Tonali', 'Raspadori', 'Scamacca', 'Pellegrini',
      'Calafiori', 'Mancini', 'Locatelli', 'Zaccagni', 'Bellanova', 'Ricci', 'Conti', 'Rossi', 'Bianchi', 'Moretti',
    ],
    fr: [
      'Mbappé', 'Griezmann', 'Tchouaméni', 'Camavinga', 'Dembélé', 'Barcola', 'Saliba', 'Koundé', 'Hernández', 'Konaté',
      'Thuram', 'Rabiot', 'Maignan', 'Pavard', 'Upamecano', 'Cherki', 'Doué', 'Gusto', 'Moreau', 'Laurent',
    ],
    de: [
      'Musiala', 'Wirtz', 'Kimmich', 'Havertz', 'Sané', 'Brandt', 'Schlotterbeck', 'Goretzka', 'Rüdiger', 'Tah',
      'Füllkrug', 'Raum', 'Henrichs', 'Andrich', 'Gross', 'Müller', 'Wagner', 'Becker', 'Weber', 'Hoffmann',
    ],
    jp: [
      'Mitoma', 'Kubo', 'Kamada', 'Minamino', 'Endo', 'Doan', 'Tanaka', 'Ueda', 'Nakamura', 'Morita',
      'Tomiyasu', 'Itakura', 'Sugawara', 'Ito', 'Maeda', 'Furuhashi', 'Hatate', 'Suzuki', 'Sato', 'Takahashi',
    ],
    default: [
      'Castro', 'Mendes', 'Vargas', 'Rojas', 'Moreno', 'Herrera', 'Suárez', 'Nunes', 'Valverde', 'Díaz',
      'Sánchez', 'Giménez', 'Pulisic', 'Lozano', 'Álvarez', 'Rodríguez', 'Salazar', 'Navarro', 'Ortega', 'Mendoza',
      'Reyes', 'Guerrero', 'Silva', 'Cabrera', 'Flores', 'Paredes',
    ],
  };

  const fList =
    gender === 'female'
      ? femaleFirst[country] || femaleFirst.default
      : maleFirst[country] || maleFirst.default;
  const lList = lastNames[country] || lastNames.default;

  for (let attempt = 0; attempt < 8; attempt++) {
    const firstName = fList[Math.floor(Math.random() * fList.length)];
    const lastName = lList[Math.floor(Math.random() * lList.length)];
    const full = `${firstName} ${lastName}`.toLowerCase();
    if (!previousFullName || full !== previousFullName.toLowerCase()) {
      return { firstName, lastName };
    }
  }

  return {
    firstName: fList[Math.floor(Math.random() * fList.length)],
    lastName: lList[Math.floor(Math.random() * lList.length)],
  };
}

export function drawInitialClubsForCountry(country: CountryCode): Club[] {
  const countryClubs = CLUBS.filter((c) => c.country === country);
  const div2Pool = [...countryClubs.filter((c) => c.division === 2)].sort(
    () => Math.random() - 0.5
  );
  const div1ModestPool = [
    ...countryClubs.filter((c) => c.division === 1 && c.strength <= 78),
  ].sort(() => Math.random() - 0.5);
  const div1StrongPool = [
    ...countryClubs.filter((c) => c.division === 1 && c.strength >= 79),
  ].sort(() => Math.random() - 0.5);

  if (div2Pool.length === 0) {
    return [...countryClubs].sort(() => Math.random() - 0.5).slice(0, 3);
  }

  const picked: Club[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < 3; i++) {
    const roll = Math.random();
    // 80% chance Série B, 16% chance Série A modesto (<=78 OVR), apenas 4% chance Série A forte (>=79 OVR)
    const primaryPool =
      roll < 0.8
        ? div2Pool
        : roll < 0.96
        ? div1ModestPool.length > 0
          ? div1ModestPool
          : div2Pool
        : div1StrongPool.length > 0
        ? div1StrongPool
        : div1ModestPool;

    const candidate =
      primaryPool.find((c) => !usedIds.has(c.id)) ||
      div2Pool.find((c) => !usedIds.has(c.id)) ||
      div1ModestPool.find((c) => !usedIds.has(c.id));

    if (candidate) {
      picked.push(candidate);
      usedIds.add(candidate.id);
    }
  }

  return picked;
}

export function getLeagueClubs(
  country: CountryCode,
  leagueName?: string
): Club[] {
  const byCountry = CLUBS.filter((c) => c.country === country);
  if (leagueName) {
    const byLeague = byCountry.filter((c) => c.league === leagueName);
    if (byLeague.length >= 4) return byLeague;
  }
  const div1 = byCountry.filter((c) => c.division === 1);
  return div1.length >= 4 ? div1 : byCountry;
}
