import { IconName } from '../../types/game';

export type StaffArea = 'saude' | 'midia' | 'financeiro';

export type StaffRole =
  | 'agent'
  | 'physio'
  | 'trainer'
  | 'analyst'
  | 'pr'
  | 'nutritionist';

export interface StaffCatalogMember {
  id: string;
  area: StaffArea;
  areaLabel: string;
  role: StaffRole;
  roleTitle: string;
  name: string;
  tier: 'Nacional' | 'Internacional' | 'Lenda do Futebol';
  photoUrl: string;
  hireCost: number;
  monthlySalary: number;
  icon: IconName;
  shortBonus: string;
  bonusSummary: string;
  energyRecoveryBonus?: number;
  injuryReductionPct?: number;
  extraSpOnWin?: number;
  matchDecisionChanceBonus?: number;
  offerFrequencyAndSalaryBoostPct?: number;
  extraFollowersPerMatch?: number;
  coachTrustPerMatch?: number;
}

export const STAFF_CATALOG: StaffCatalogMember[] = [
  // =========================================================================
  // 1. ÁREA: SAÚDE & PERFORMANCE (100% Fotos Reais Oficiais Wikimedia Commons)
  // =========================================================================
  {
    id: 'saude_cafu',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'trainer',
    roleTitle: 'Mentor de Fôlego & Resistência',
    name: 'Cafu (Capitão do Penta)',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/14_06_2019_Abertura_da_Copa_Am%C3%A9rica_Brasil_2019_%2848064408836%29_%28cropped%29.jpg/330px-14_06_2019_Abertura_da_Copa_Am%C3%A9rica_Brasil_2019_%2848064408836%29_%28cropped%29.jpg',
    hireCost: 48000,
    monthlySalary: 8200,
    icon: 'icon-health',
    shortBonus: '+20% Energia/Jogo • -85% Lesão',
    bonusSummary: '+20% Energia/Jogo • -85% Lesão',
    energyRecoveryBonus: 20,
    injuryReductionPct: 85,
  },
  {
    id: 'saude_roberto_carlos',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'trainer',
    roleTitle: 'Preparador de Explosão & Força',
    name: 'Roberto Carlos',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/LS3_1288_%2853332367864%29_%28cropped%29.jpg/330px-LS3_1288_%2853332367864%29_%28cropped%29.jpg',
    hireCost: 45000,
    monthlySalary: 7800,
    icon: 'icon-speed',
    shortBonus: '+2 Evolução/Vitória • +12% Energia',
    bonusSummary: '+2 Evolução/Vitória • +12% Energia',
    extraSpOnWin: 2,
    energyRecoveryBonus: 12,
    matchDecisionChanceBonus: 6,
  },
  {
    id: 'saude_taffarel',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'physio',
    roleTitle: 'Preparador Oficial da Seleção',
    name: 'Cláudio Taffarel',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Taffarel_2018.png/330px-Taffarel_2018.png',
    hireCost: 34000,
    monthlySalary: 6100,
    icon: 'icon-health',
    shortBonus: '+16% Energia/Jogo • -75% Lesão',
    bonusSummary: '+16% Energia/Jogo • -75% Lesão',
    energyRecoveryBonus: 16,
    injuryReductionPct: 75,
  },
  {
    id: 'saude_kaka',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'trainer',
    roleTitle: 'Especialista em Arrancada & Físico',
    name: 'Kaká',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Kak%C3%A1_visited_Stadium_St._Petersburg.jpg/330px-Kak%C3%A1_visited_Stadium_St._Petersburg.jpg',
    hireCost: 42000,
    monthlySalary: 7200,
    icon: 'icon-speed',
    shortBonus: '+2 Evolução/Vitória • -70% Lesão',
    bonusSummary: '+2 Evolução/Vitória • -70% Lesão',
    extraSpOnWin: 2,
    injuryReductionPct: 70,
  },
  {
    id: 'saude_zico',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'physio',
    roleTitle: 'Diretor de Alta Performance',
    name: 'Zico',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Zico_2012_3.jpg/330px-Zico_2012_3.jpg',
    hireCost: 52000,
    monthlySalary: 8900,
    icon: 'icon-health',
    shortBonus: '+18% Energia/Jogo • +8% Acerto',
    bonusSummary: '+18% Energia/Jogo • +8% Acerto',
    energyRecoveryBonus: 18,
    matchDecisionChanceBonus: 8,
  },
  {
    id: 'saude_gilberto_silva',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'physio',
    roleTitle: 'Coordenador de Prevenção Física',
    name: 'Gilberto Silva',
    tier: 'Internacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/2021_-_Press_conferences_SM7_0168_%2851649502936%29_%28cropped%29.jpg/330px-2021_-_Press_conferences_SM7_0168_%2851649502936%29_%28cropped%29.jpg',
    hireCost: 16500,
    monthlySalary: 3200,
    icon: 'icon-health',
    shortBonus: '+13% Energia/Jogo • -60% Lesão',
    bonusSummary: '+13% Energia/Jogo • -60% Lesão',
    energyRecoveryBonus: 13,
    injuryReductionPct: 60,
  },
  {
    id: 'saude_rivaldo',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'nutritionist',
    roleTitle: 'Mentor de Longevidade & Nutrição',
    name: 'Rivaldo',
    tier: 'Internacional',
    photoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/8/8e/Rivaldo.jpg',
    hireCost: 18000,
    monthlySalary: 3500,
    icon: 'icon-happiness',
    shortBonus: '+12% Energia/Jogo • +1 Evolução/Treino',
    bonusSummary: '+12% Energia/Jogo • +1 Evolução/Treino',
    energyRecoveryBonus: 12,
    extraSpOnWin: 1,
  },
  {
    id: 'saude_nutri_nacional',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'nutritionist',
    roleTitle: 'Nutricionista Esportiva de Base',
    name: 'Dra. Carla Mendes',
    tier: 'Nacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Umberto_Louzer.jpg/330px-Umberto_Louzer.jpg',
    hireCost: 4500,
    monthlySalary: 1400,
    icon: 'icon-health',
    shortBonus: '+8% Energia/Jogo • -25% Cansaço',
    bonusSummary: '+8% Energia/Jogo • -25% Cansaço',
    energyRecoveryBonus: 8,
    injuryReductionPct: 25,
  },
  {
    id: 'saude_nutri_lenda',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'nutritionist',
    roleTitle: 'Chef & Nutricionista de Elite Mundial',
    name: 'Dr. Marcos Pezzaiuoli',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Taffarel_2018.png/330px-Taffarel_2018.png',
    hireCost: 36000,
    monthlySalary: 6400,
    icon: 'icon-health',
    shortBonus: '+22% Energia/Jogo • -65% Cansaço',
    bonusSummary: '+22% Energia/Jogo • -65% Cansaço',
    energyRecoveryBonus: 22,
    injuryReductionPct: 65,
  },
  {
    id: 'saude_dunga',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'trainer',
    roleTitle: 'Preparador de Intensidade',
    name: 'Dunga',
    tier: 'Nacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Aecio_Neves_e_Dunga_-_17-06-2008_%288368243127%29_%28cropped%29.jpg/330px-Aecio_Neves_e_Dunga_-_17-06-2008_%288368243127%29_%28cropped%29.jpg',
    hireCost: 4800,
    monthlySalary: 1400,
    icon: 'icon-speed',
    shortBonus: '+1 Evolução/Vitória • +8% Energia',
    bonusSummary: '+1 Evolução/Vitória • +8% Energia',
    extraSpOnWin: 1,
    energyRecoveryBonus: 8,
  },
  {
    id: 'saude_bebeto',
    area: 'saude',
    areaLabel: 'Saúde & Performance',
    role: 'physio',
    roleTitle: 'Coordenador de Recuperação',
    name: 'Bebeto',
    tier: 'Nacional',
    photoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/6/68/Bebeto_brazil_%28cropped%29.jpg',
    hireCost: 3600,
    monthlySalary: 1100,
    icon: 'icon-health',
    shortBonus: '+10% Energia/Jogo • -45% Lesão',
    bonusSummary: '+10% Energia/Jogo • -45% Lesão',
    energyRecoveryBonus: 10,
    injuryReductionPct: 45,
  },

  // =========================================================================
  // 2. ÁREA: MÍDIA & IMAGEM (100% Fotos Reais Oficiais Wikimedia Commons)
  // =========================================================================
  {
    id: 'midia_romano',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Insider Global ("Here We Go")',
    name: 'Fabrizio Romano',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Fabrizio_Romano_in_San_Mam%C3%A9s.jpg/330px-Fabrizio_Romano_in_San_Mam%C3%A9s.jpg',
    hireCost: 45000,
    monthlySalary: 7800,
    icon: 'icon-fame',
    shortBonus: '+8.500 Fãs/Jogo • +25% Propostas',
    bonusSummary: '+8.500 Fãs/Jogo • +25% Propostas',
    extraFollowersPerMatch: 8500,
    offerFrequencyAndSalaryBoostPct: 25,
  },
  {
    id: 'midia_casimiro',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Embaixador CazéTV & Lives',
    name: 'Casimiro Miguel',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Casimiro.png/330px-Casimiro.png',
    hireCost: 34000,
    monthlySalary: 6100,
    icon: 'icon-fame',
    shortBonus: '+6.800 Fãs/Jogo • +3% Torcida',
    bonusSummary: '+6.800 Fãs/Jogo • +3% Torcida',
    extraFollowersPerMatch: 6800,
  },
  {
    id: 'midia_galvao',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Lenda da Transmissão & Imagem',
    name: 'Galvão Bueno',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Lan%C3%A7amento_Livro_Galv%C3%A3o_Bueno_-_16911800058_%28cropped%29.jpg/330px-Lan%C3%A7amento_Livro_Galv%C3%A3o_Bueno_-_16911800058_%28cropped%29.jpg',
    hireCost: 49000,
    monthlySalary: 8400,
    icon: 'icon-fame',
    shortBonus: '+9.200 Fãs/Jogo • +20% Patrocínios',
    bonusSummary: '+9.200 Fãs/Jogo • +20% Patrocínios',
    extraFollowersPerMatch: 9200,
    offerFrequencyAndSalaryBoostPct: 20,
  },
  {
    id: 'midia_fred',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Apresentador & Criador Esportivo',
    name: 'Fred Bruno',
    tier: 'Internacional',
    photoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/1/13/Fred_Desimpedidos_-_BBB_A_Elimina%C3%A7%C3%A3o_2023.png',
    hireCost: 16500,
    monthlySalary: 3400,
    icon: 'icon-fame',
    shortBonus: '+3.900 Fãs por Partida',
    bonusSummary: '+3.900 Fãs por Partida',
    extraFollowersPerMatch: 3900,
  },
  {
    id: 'midia_leifert',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Estrategista de Imagem & TV',
    name: 'Tiago Leifert',
    tier: 'Internacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Tiago_Leifert.jpg/330px-Tiago_Leifert.jpg',
    hireCost: 19500,
    monthlySalary: 3900,
    icon: 'icon-fame',
    shortBonus: '+4.500 Fãs/Jogo • +2% Técnico',
    bonusSummary: '+4.500 Fãs/Jogo • +2% Técnico',
    extraFollowersPerMatch: 4500,
    coachTrustPerMatch: 2,
  },
  {
    id: 'midia_denilson',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Embaixador de Carisma & Resenha',
    name: 'Denílson Show',
    tier: 'Internacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/CASA_ONZE_-_DENILSON_%28cropped%29.jpg/330px-CASA_ONZE_-_DENILSON_%28cropped%29.jpg',
    hireCost: 15000,
    monthlySalary: 3100,
    icon: 'icon-fame',
    shortBonus: '+3.600 Fãs/Jogo • +3% Elenco',
    bonusSummary: '+3.600 Fãs/Jogo • +3% Elenco',
    extraFollowersPerMatch: 3600,
  },
  {
    id: 'midia_neto',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Apresentador Os Donos da Bola',
    name: 'Craque Neto',
    tier: 'Nacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Craque_Neto.jpg/330px-Craque_Neto.jpg',
    hireCost: 6200,
    monthlySalary: 1700,
    icon: 'icon-fame',
    shortBonus: '+2.500 Fãs por Partida',
    bonusSummary: '+2.500 Fãs por Partida',
    extraFollowersPerMatch: 2500,
  },
  {
    id: 'midia_cleber',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Consultor de Mídia & Narração',
    name: 'Cléber Machado',
    tier: 'Nacional',
    photoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/6/67/Cleber-Machado-2019.jpg',
    hireCost: 4500,
    monthlySalary: 1300,
    icon: 'icon-fame',
    shortBonus: '+1.900 Fãs por Partida',
    bonusSummary: '+1.900 Fãs por Partida',
    extraFollowersPerMatch: 1900,
  },
  {
    id: 'midia_formiga',
    area: 'midia',
    areaLabel: 'Mídia & Imagem',
    role: 'pr',
    roleTitle: 'Comentarista & Gestor de Debate',
    name: 'Bruno Formiga',
    tier: 'Nacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Bruno_Formiga.jpg/330px-Bruno_Formiga.jpg',
    hireCost: 2900,
    monthlySalary: 950,
    icon: 'icon-fame',
    shortBonus: '+1.500 Fãs/Jogo • +2% Técnico',
    bonusSummary: '+1.500 Fãs/Jogo • +2% Técnico',
    extraFollowersPerMatch: 1500,
    coachTrustPerMatch: 2,
  },

  // =========================================================================
  // 3. ÁREA: FINANCEIRO & EMPRESÁRIOS (100% Fotos Reais Oficiais Wikimedia Commons)
  // =========================================================================
  {
    id: 'fin_jorge_mendes',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'agent',
    roleTitle: 'Mega-Empresário FIFA (Gestifute)',
    name: 'Jorge Mendes',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Jorge_Mendes_-_Globe_Soccer_Awards_2013_%28cropped%29.jpg/330px-Jorge_Mendes_-_Globe_Soccer_Awards_2013_%28cropped%29.jpg',
    hireCost: 68000,
    monthlySalary: 11500,
    icon: 'icon-contract',
    shortBonus: '+55% Salários • Elite Europeia',
    bonusSummary: '+55% Salários • Elite Europeia',
    offerFrequencyAndSalaryBoostPct: 55,
  },
  {
    id: 'fin_mino_raiola',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'agent',
    roleTitle: 'Agência Raiola One (Super-Contratos)',
    name: 'Mino Raiola',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Mino_Raiola%2C_de_eigenaar_van_Grand_Caf%C3%A9_Doria._NL-HlmNHA_54035048_%28cropped%29.JPG/330px-Mino_Raiola%2C_de_eigenaar_van_Grand_Caf%C3%A9_Doria._NL-HlmNHA_54035048_%28cropped%29.JPG',
    hireCost: 64000,
    monthlySalary: 10800,
    icon: 'icon-contract',
    shortBonus: '+50% Salários • Gigantes Globais',
    bonusSummary: '+50% Salários • Gigantes Globais',
    offerFrequencyAndSalaryBoostPct: 50,
  },
  {
    id: 'fin_ronaldo',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'agent',
    roleTitle: 'Gestor de Carreira & Clubes (R9)',
    name: 'Ronaldo Nazário',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg/330px-12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg',
    hireCost: 58000,
    monthlySalary: 9600,
    icon: 'icon-contract',
    shortBonus: '+45% Salários • +4.000 Fãs/Jogo',
    bonusSummary: '+45% Salários • +4.000 Fãs/Jogo',
    offerFrequencyAndSalaryBoostPct: 45,
    extraFollowersPerMatch: 4000,
  },
  {
    id: 'fin_ronaldinho',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'agent',
    roleTitle: 'Embaixador Mundial de Contratos VIP',
    name: 'Ronaldinho Gaúcho',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg/330px-2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg',
    hireCost: 54000,
    monthlySalary: 9100,
    icon: 'icon-contract',
    shortBonus: '+40% Salários • +8% Acerto Drible',
    bonusSummary: '+40% Salários • +8% Acerto Drible',
    offerFrequencyAndSalaryBoostPct: 40,
    matchDecisionChanceBonus: 8,
  },
  {
    id: 'fin_kia',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'agent',
    roleTitle: 'Investidor & Agente Internacional',
    name: 'Kia Joorabchian',
    tier: 'Internacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Kia_Joorabchian_Manchester_United_v._Arsenal_16-05-09.png/330px-Kia_Joorabchian_Manchester_United_v._Arsenal_16-05-09.png',
    hireCost: 22000,
    monthlySalary: 4200,
    icon: 'icon-contract',
    shortBonus: '+32% Salários • Transferências Europa',
    bonusSummary: '+32% Salários • Transferências Europa',
    offerFrequencyAndSalaryBoostPct: 32,
  },
  {
    id: 'fin_juninho',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'agent',
    roleTitle: 'Diretor Esportivo Europeu',
    name: 'Juninho Pernambucano',
    tier: 'Internacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Juninho_Pernambucano.JPG/330px-Juninho_Pernambucano.JPG',
    hireCost: 15500,
    monthlySalary: 3100,
    icon: 'icon-contract',
    shortBonus: '+24% Salários • +6% Acerto em Jogo',
    bonusSummary: '+24% Salários • +6% Acerto em Jogo',
    offerFrequencyAndSalaryBoostPct: 24,
    matchDecisionChanceBonus: 6,
  },
  {
    id: 'fin_felipao',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'analyst',
    roleTitle: 'Diretor Técnico Pentacampeão',
    name: 'Luiz Felipe Scolari (Felipão)',
    tier: 'Lenda do Futebol',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Felip%C3%A3o_cropped.jpg/330px-Felip%C3%A3o_cropped.jpg',
    hireCost: 31000,
    monthlySalary: 5400,
    icon: 'icon-coach',
    shortBonus: '+14% Acerto em Jogo • +5% Técnico',
    bonusSummary: '+14% Acerto em Jogo • +5% Técnico',
    matchDecisionChanceBonus: 14,
    coachTrustPerMatch: 5,
  },
  {
    id: 'fin_muricy',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'analyst',
    roleTitle: 'Coordenador Técnico & Carreira',
    name: 'Muricy Ramalho',
    tier: 'Internacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Muricy_Ramalho_Brasileiro_2006.jpg/330px-Muricy_Ramalho_Brasileiro_2006.jpg',
    hireCost: 14000,
    monthlySalary: 2800,
    icon: 'icon-coach',
    shortBonus: '+10% Acerto em Jogo • +4% Técnico',
    bonusSummary: '+10% Acerto em Jogo • +4% Técnico',
    matchDecisionChanceBonus: 10,
    coachTrustPerMatch: 4,
  },
  {
    id: 'fin_luxemburgo',
    area: 'financeiro',
    areaLabel: 'Financeiro & Empresários',
    role: 'analyst',
    roleTitle: 'Estrategista Tático ("Projeto")',
    name: 'Vanderlei Luxemburgo',
    tier: 'Nacional',
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Cobertura_filia%C3%A7%C3%B5es_Podemos_Tocantins_%E2%80%93_18_03_26_%2855155382859%29.jpg/330px-Cobertura_filia%C3%A7%C3%B5es_Podemos_Tocantins_%E2%80%93_18_03_26_%2855155382859%29.jpg',
    hireCost: 4200,
    monthlySalary: 1200,
    icon: 'icon-coach',
    shortBonus: '+7% Acerto em Jogo • +15% Salários',
    bonusSummary: '+7% Acerto em Jogo • +15% Salários',
    matchDecisionChanceBonus: 7,
    offerFrequencyAndSalaryBoostPct: 15,
  },
];

/**
 * Retorna os profissionais disponíveis no mercado naquele dia do calendário
 * (rotaciona aleatoriamente a cada dia/rodada, mantendo sempre os já contratados visíveis)
 */
export function getDailyRotatedStaffCatalog(
  daySeed: number,
  hiredIds: string[],
  selectedArea: 'todas' | StaffArea
): StaffCatalogMember[] {
  const areas: StaffArea[] =
    selectedArea === 'todas'
      ? ['saude', 'midia', 'financeiro']
      : [selectedArea];

  const finalResult: StaffCatalogMember[] = [];

  for (const area of areas) {
    const areaItems = STAFF_CATALOG.filter((s) => s.area === area);
    const hiredInArea = areaItems.filter((s) => hiredIds.includes(s.id));
    const unhiredInArea = areaItems.filter((s) => !hiredIds.includes(s.id));

    const rotated = [...unhiredInArea].sort((a, b) => {
      let ha = daySeed * 31;
      let hb = daySeed * 31;
      for (let i = 0; i < a.id.length; i++)
        ha = (ha * 17 + a.id.charCodeAt(i)) % 997;
      for (let i = 0; i < b.id.length; i++)
        hb = (hb * 17 + b.id.charCodeAt(i)) % 997;
      return ha - hb;
    });

    const limitPerArea = selectedArea === 'todas' ? 4 : 6;
    finalResult.push(...hiredInArea, ...rotated.slice(0, limitPerArea));
  }

  return finalResult;
}
