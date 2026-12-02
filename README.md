# PRO CAREER 26 — Simulador de Carreira de Futebol Online

Simulador de Carreira de Futebol Online focado em decisões rápidas, gestão de carreira, patrimônio e evolução de personagem estilo BitLife, com **Avatar 3D interativo** (`@react-three/fiber`), **42 ícones SVG exclusivos** (zero emojis nativos) e backend **Supabase** (Auth + PostgreSQL + RLS + RPCs).

---

## 1. Paleta de Cores & Tipografia Oficial
- **Azul Principal**: `#0B4F9C` (Cabeçalhos, botões primários, barra de navegação)
- **Azul Claro / Fundo**: `#F2F6FC` (Fundo da aplicação) e `#FFFFFF` (Cards com `border-radius: 16px a 24px`)
- **Amarelo Destaque**: `#F5B700` (Troféus, overall, alertas de contrato, badges e CTAs secundários)
- **Texto e Contraste**: `#1A2233` (Títulos) e `#5A6780` (Textos secundários)
- **Fontes**: `Montserrat` (SemiBold / Bold / ExtraBold) e `Poppins` (Regular / Medium)

---

## 2. Estrutura do Projeto
```text
src/
├── assets/
│   ├── icons/            # 42 ícones SVG customizados (substituindo emojis)
│   ├── clubs/            # Escudos organizados por país (/br, /en, /es, /ar, /it, /de, /pt)
│   ├── leagues/          # Logos dos campeonatos reais
│   ├── sponsors/         # Logos dos patrocinadores reais
│   ├── models/           # Suporte a modelos 3D do jogador
│   ├── minigames/        # Imagem estática do gol (goal-view.svg) para o grid 3x2 de pênalti
│   └── sounds/           # Efeitos sonoros (.wav compatíveis com Howler.js)
├── components/
│   ├── ui/               # GameIcon, ClubCrest, PillProgressBar
│   ├── avatar/           # PlayerAvatar3D (Canvas 3D React Three Fiber com uniforme dinâmico)
│   ├── squad/            # SquadView e squadLogic (Regra de Substituição Dinâmica do Titular)
│   ├── penalty/          # PenaltyMinigameModal (CSS Grid 3x2 mapeado sobre o vão do gol)
│   └── modals/           # RandomEventModal (Eventos curtos 2-3 linhas, 2-4 opções)
├── data/
│   ├── events/           # 6 JSONs modulares (campo, vestiario, midia, mercado, vida_pessoal, financas)
│   └── items/            # Catálogos de clubes/elencos reais, patrocinadores, investimentos e loja de bens
├── hooks/                # useCareerEngine (Core Loop, Turnos, Finanças) e useSound (Howler.js)
├── services/             # Cliente Supabase híbrido + Motor de Interpolação de Eventos
└── pages/                # LoginPage, SlotsPage (3 Slots), CreatePlayerPage, CareerHubPage e abas
```

---

## 3. Como Executar Localmente
```bash
npm install
npm run dev
```

---

## 4. Configuração do Supabase (PostgreSQL + RLS + RPC)
1. Crie um projeto no Supabase e abra o **SQL Editor**.
2. Execute todo o conteúdo do arquivo [`supabase/schema.sql`](./supabase/schema.sql) para criar as 7 tabelas (`clubs`, `real_players`, `career_slots`, `career_sponsors`, `career_assets`, `career_investments`, `career_history`), ativar as políticas de **Row Level Security (`auth.uid() = user_id`)** e registrar as funções **RPC (`rpc_buy_asset`, `rpc_trade_investment`)**.
3. Copie `.env.example` para `.env` e preencha apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (nunca exponha a chave `SERVICE_ROLE` no frontend).
