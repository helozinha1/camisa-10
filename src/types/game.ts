export type PlayerPosition =
  | 'Goleiro'
  | 'Zagueiro'
  | 'Lateral'
  | 'Meio-Campista'
  | 'Atacante';

export type CountryCode =
  | 'br'
  | 'ar'
  | 'en'
  | 'es'
  | 'it'
  | 'de'
  | 'fr'
  | 'pt'
  | 'nl'
  | 'mx'
  | 'us'
  | 'tr'
  | 'co'
  | 'cl'
  | 'uy'
  | 'jp';

export interface CountryInfo {
  code: CountryCode;
  name: string;
  flagUrl: string;
  leagueName: string;
  secondDivisionName: string;
  cupName: string;
  continentalName: string;
  currencySymbol: string;
}

export interface RealPlayer {
  id: string;
  espn_athlete_id?: string;
  club_id: string;
  name: string;
  position: PlayerPosition;
  overall: number;
  age: number;
  shirt_number: number;
  is_starter: boolean;
  photo_url?: string;
  nationality_flag?: string;
}

export interface Club {
  id: string;
  espn_id?: string;
  league_slug?: string;
  name: string;
  short_name: string;
  country: CountryCode;
  league: string;
  division?: 1 | 2;
  tier: 1 | 2;
  crest_url: string;
  strength: number;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  budget: number;
  base_salary: number;
  stadium: string;
  coach_name: string;
  city: string;
  rival_id: string;
}

export interface PlayerAttributes {
  chute: number;
  drible?: number;
  cabeceio?: number;
  velocidade: number;
  passe: number;
  visao?: number;
  defesa: number;
  posicionamento?: number;
  fisico: number;
  frieza?: number;
  felicidade: number;
  fama: number;
  relacao_tecnico: number;
  relacao_elenco?: number;
  aprovacao_torcida: number;
}

export interface Appearance3D {
  gender?: 'male' | 'female';
  heightCm?: number;
  weightKg?: number;
  skinColor: string;
  hairStyle: 'short' | 'buzz' | 'curls' | 'mohawk' | 'locs';
  hairColor: string;
  bootColor: string;
  shirtNumber: number;
  wristbandColor: string;
  sleeveStyle?: 'short' | 'long' | 'thermal';
  thermalColor?: string;
  sockHeight?: 'low' | 'medium' | 'high';
  gloves?: boolean;
  headband?: boolean;
}

export interface SeasonStats {
  matches: number;
  wins?: number;
  draws?: number;
  losses?: number;
  goals: number;
  assists: number;
  crosses?: number;
  yellowCards: number;
  redCards: number;
  cleanSheets: number;
  ratingSum: number;
  tackles?: number;
  saves?: number;
  keyPasses?: number;
  shotsOnTarget?: number;
}

export interface ClubCareerStatRow {
  club_id: string;
  club_name: string;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goals: number;
  assists: number;
  crosses: number;
  ratingSum: number;
}

export interface DetailedMatchScoreboard {
  id: string;
  round: number;
  dateLabel: string;
  competition: string;
  home_club_id: string;
  home_club_name: string;
  away_club_id: string;
  away_club_name: string;
  home_goals: number;
  away_goals: number;
  home_scorers: string[];
  away_scorers: string[];
  user_goals: number;
  user_assists: number;
  user_rating: number;
}

export interface BallonDorRecord {
  year: number;
  winner_name: string;
  winner_club: string;
  winner_overall: number;
  runner_up_name: string;
  third_place_name: string;
  user_won: boolean;
  user_rank: number;
}

export interface TrophyRecord {
  id: string;
  title: string;
  competition_type: 'league' | 'continental' | 'cup' | 'national_team' | 'individual';
  year: number;
  club_id: string;
  club_name: string;
  summary: string;
}

export interface TrophyNotification {
  id: string;
  kind: 'ballon_dor_win' | 'ballon_dor_result' | 'league_title' | 'cup_title';
  year: number;
  title: string;
  subtitle: string;
  clubId: string;
  clubName: string;
  statsLine: string;
  rewardsLine?: string;
  podium?: {
    first: string;
    second: string;
    third: string;
    userRank: number;
  };
}

export interface CareerTotals {
  matches: number;
  goals: number;
  assists: number;
  trophies: number;
  ballonDorCount?: number;
  nationalCaps: number;
  nationalGoals: number;
}

export interface FeedItem {
  id: string;
  year: number;
  month: number;
  day?: number;
  category:
    | 'partida'
    | 'campo'
    | 'vestiario'
    | 'midia'
    | 'mercado'
    | 'vida_pessoal'
    | 'financas'
    | 'titulo'
    | 'penalti';
  title: string;
  description: string;
  icon: IconName;
  badgeText?: string;
  impactText?: string;
  isPositive?: boolean;
}

export interface CalendarFixture {
  id: string;
  round: number;
  month: number;
  day: number;
  competition?: string;
  opponent_id: string;
  opponent_name: string;
  is_home: boolean;
  played: boolean;
  result_text?: string;
  user_goals?: number;
  user_assists?: number;
  won?: boolean;
}

export interface FanReplyOption {
  label: string;
  rewardText: string;
  isPositive: boolean;
  coachDelta?: number;
  squadDelta?: number;
  fansDelta?: number;
  fameDelta?: number;
  followersDelta?: number;
  balanceDelta?: number;
  spDelta?: number;
  playerReplyText: string;
}

export interface SocialComment {
  id?: string;
  author: string;
  handle: string;
  text: string;
  isVerified?: boolean;
  likedByPlayer?: boolean;
  repostedByPlayer?: boolean;
  likesCount?: number;
  repliedText?: string;
  replyRewardText?: string;
  replyOptions?: FanReplyOption[];
}

export interface SocialPost {
  id: string;
  dateLabel: string;
  caption: string;
  tag: string;
  likes: number;
  likedByPlayer?: boolean;
  repostedByPlayer?: boolean;
  commentsCount: number;
  followersGained: number;
  comments: SocialComment[];
}

export interface LeagueStandingRow {
  club_id: string;
  club_name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

export interface NetWorthSnapshot {
  label: string;
  year: number;
  month: number;
  balance: number;
  investments: number;
  assets: number;
  totalNetWorth: number;
  overall: number;
}

export interface ActiveSponsor {
  id: string;
  sponsor_id: string;
  sponsor_name: string;
  category: string;
  tier_label?: 'Pequeno / Local' | 'Nacional' | 'Gigante Global';
  logo_url: string;
  monthly_value: number;
  goal_description: string;
  goal_type: 'goals' | 'matches' | 'assists' | 'overall';
  goal_target: number;
  goal_bonus: number;
  months_remaining: number;
  goal_claimed: boolean;
}

export type AssetCategory =
  | 'carros'
  | 'motos'
  | 'joias'
  | 'casas'
  | 'apartamentos'
  | 'terrenos';

export type AssetTier = 'Popular' | 'Intermediário' | 'Luxo' | 'Raridade';

export interface CatalogAssetItem {
  id: string;
  category: AssetCategory;
  name: string;
  tier: AssetTier;
  price: number;
  monthly_maintenance: number;
  annual_rate: number;
  fame_bonus: number;
  happiness_bonus: number;
  can_rent: boolean;
  monthly_rent_income: number;
  description: string;
}

export interface OwnedAsset {
  id: string;
  category: AssetCategory;
  item_id: string;
  name: string;
  tier: AssetTier;
  purchase_value: number;
  current_value: number;
  monthly_maintenance: number;
  annual_rate: number;
  is_rented: boolean;
  monthly_rent_income: number;
  fame_bonus: number;
  happiness_bonus: number;
  purchased_year: number;
}

export type InvestmentType = 'fixed_income' | 'stocks' | 'crypto' | 'business';

export interface InvestmentCatalogItem {
  code: string;
  name: string;
  type: InvestmentType;
  min_entry: number;
  expected_monthly_min: number;
  expected_monthly_max: number;
  dividend_yield_monthly: number;
  risk_label: 'Zero' | 'Médio' | 'Alto' | 'Empresarial';
  description: string;
  icon: IconName;
}

export interface ActiveInvestment {
  id: string;
  type: InvestmentType;
  asset_code: string;
  asset_name: string;
  invested_amount: number;
  current_value: number;
  accumulated_return: number;
  monthly_passive_income: number;
  last_month_change_pct: number;
}

export interface SeasonHistoryEntry {
  id: string;
  season_year: number;
  club_id: string;
  club_name: string;
  league_name: string;
  league_position: number;
  matches: number;
  goals: number;
  assists: number;
  overall_end: number;
  trophies: string[];
  ballon_dor_winner?: string;
}

export interface TransferOffer {
  id: string;
  club_id: string;
  club_name: string;
  country: CountryCode;
  league: string;
  monthly_salary: number;
  signing_bonus: number;
  contract_years: number;
  role_promise: 'Titular Absoluto' | 'Disputa por Posição' | 'Jovem Promessa';
  is_surprise?: boolean;
  counter_offered?: boolean;
}

export interface CareerSlot {
  id: string;
  user_id: string;
  slot_number: 1 | 2 | 3;
  first_name: string;
  last_name: string;
  age: number;
  current_year: number;
  current_month: number;
  current_day: number;
  skill_points: number;
  season_action_used_year?: number;
  last_post_round_key?: string;
  continental_competition?: string;
  continental_stage?:
    | 'Fase de Grupos'
    | 'Oitavas de Final'
    | 'Quartas de Final'
    | 'Semifinal'
    | 'Final'
    | 'Campeão'
    | 'Eliminado';
  continental_eliminated?: boolean;
  trophy_cabinet?: TrophyRecord[];
  hired_staff_ids?: string[];
  gender?: 'male' | 'female';
  national_team_code?: CountryCode;
  nationality: CountryCode;
  club_id: string;
  position: PlayerPosition;
  overall: number;
  balance: number;
  monthly_salary: number;
  contract_years_left: number;
  release_clause: number;
  is_starter: boolean;
  injured_months: number;
  injury_reason?: string;
  suspended_matches?: number;
  suspension_reason?: string;
  called_to_national_team: boolean;
  followers: number;
  attributes: PlayerAttributes;
  appearance_3d: Appearance3D;
  season_stats: SeasonStats;
  club_career_stats?: ClubCareerStatRow[];
  match_history_log?: DetailedMatchScoreboard[];
  ballon_dor_history?: BallonDorRecord[];
  continental_table?: LeagueStandingRow[];
  career_totals: CareerTotals;
  recent_event_ids: string[];
  event_feed: FeedItem[];
  calendar_fixtures: CalendarFixture[];
  social_posts: SocialPost[];
  unlocked_shirt_numbers: number[];
  league_table: LeagueStandingRow[];
  net_worth_history: NetWorthSnapshot[];
  sponsors: ActiveSponsor[];
  assets: OwnedAsset[];
  investments: ActiveInvestment[];
  history: SeasonHistoryEntry[];
  pending_transfers: TransferOffer[];
  updated_at: string;
}

export interface EventChoiceOutcome {
  text: string;
  balanceDelta?: number;
  salaryPctDelta?: number;
  overallDelta?: number;
  skillPointsDelta?: number;
  attributesDelta?: Partial<PlayerAttributes>;
  followersDelta?: number;
  injuryMonths?: number;
  yellowCard?: boolean;
  redCard?: boolean;
  triggerPenalty?: boolean;
}

export interface EventChoice {
  label: string;
  requiresMinBalance?: number;
  successChance?: number;
  attributeCheck?: keyof PlayerAttributes;
  successOutcome: EventChoiceOutcome;
  failOutcome?: EventChoiceOutcome;
}

export interface GameEventTemplate {
  id: string;
  category:
    | 'campo'
    | 'vestiario'
    | 'midia'
    | 'mercado'
    | 'vida_pessoal'
    | 'financas';
  title: string;
  text: string;
  icon: IconName;
  minOverall?: number;
  maxOverall?: number;
  minFame?: number;
  requiresStarter?: boolean;
  choices: EventChoice[];
}

export type IconName =
  | 'icon-home'
  | 'icon-calendar'
  | 'icon-squad'
  | 'icon-trophy'
  | 'icon-medal'
  | 'icon-contract'
  | 'icon-sponsor'
  | 'icon-news'
  | 'icon-settings'
  | 'icon-save-slot'
  | 'icon-overall'
  | 'icon-health'
  | 'icon-happiness'
  | 'icon-fame'
  | 'icon-coach'
  | 'icon-fans'
  | 'icon-injury'
  | 'icon-boot'
  | 'icon-speed'
  | 'icon-pass'
  | 'icon-shield'
  | 'icon-ball'
  | 'icon-assist'
  | 'icon-yellow-card'
  | 'icon-red-card'
  | 'icon-penalty'
  | 'icon-whistle'
  | 'icon-microphone'
  | 'icon-national-team'
  | 'icon-bench'
  | 'icon-money'
  | 'icon-invest-up'
  | 'icon-invest-down'
  | 'icon-fixed-income'
  | 'icon-stocks'
  | 'icon-crypto'
  | 'icon-business'
  | 'icon-car'
  | 'icon-moto'
  | 'icon-jewelry'
  | 'icon-house'
  | 'icon-apartment'
  | 'icon-land';
