import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  FastForward,
  Flame,
  Scale,
  Search,
  Shield,
  Users,
  Zap,
} from 'lucide-react';
import { CLUBS, getRealPlayersForClub } from '../../data/items/clubsData';
import { STAFF_CATALOG } from '../../data/items/staffCatalog';
import { fetchLiveClubSquadFromApi } from '../../services/footballApiService';
import {
  fetchOnlineMultiplayerCareers,
  OnlinePlayerRecord,
} from '../../services/supabase';
import {
  CalendarFixture,
  CareerSlot,
  Club,
  IconName,
  PlayerAttributes,
} from '../../types/game';
import {
  InteractiveMatchPitch,
  PitchPlayZone,
} from '../match/InteractiveMatchPitch';
import { GameIcon } from '../ui/GameIcon';

interface MatchMinuteEvent {
  minute: number;
  text: string;
  icon: IconName;
  type:
    | 'normal'
    | 'my_goal'
    | 'my_assist'
    | 'team_goal'
    | 'opp_goal'
    | 'failed_attempt'
    | 'injury';
}

interface CombinedSkillOption {
  id: string;
  label: string;
  skillA: keyof PlayerAttributes;
  skillB: keyof PlayerAttributes;
  skillLabels: string;
  difficultyPenalty: number;
  actionType:
    | 'goal_attempt'
    | 'cross_assist'
    | 'defense_tackle'
    | 'penalty_drive'
    | 'gk_save'
    | 'gk_long_pass';
}

interface MatchQuestion {
  stage: number;
  minute: number;
  zone: PitchPlayZone;
  situation: string;
  options: CombinedSkillOption[];
}

type TacticalStyle = 'retreat' | 'balanced' | 'press';

const REVEAL_CHANCES_COST = 500;

function getQuestionsForPosition(
  position: CareerSlot['position'],
  oppName: string
): MatchQuestion[] {
  if (position === 'Goleiro') {
    return [
      {
        stage: 1,
        minute: 17,
        zone: 'box_defend',
        situation: `O atacante do ${oppName} sai cara a cara na entrada da pequena área!`,
        options: [
          {
            id: 'gk_1a',
            label: 'Pular no reflexo puro no cantinho',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Reflexo',
            difficultyPenalty: 8,
            actionType: 'gk_save',
          },
          {
            id: 'gk_1b',
            label: 'Sair nos pés fechando o ângulo',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Defesa + Físico',
            difficultyPenalty: 6,
            actionType: 'gk_save',
          },
          {
            id: 'gk_1c',
            label: 'Defender e ligar contra-ataque rápido',
            skillA: 'defesa',
            skillB: 'passe',
            skillLabels: 'Defesa + Passe',
            difficultyPenalty: 12,
            actionType: 'gk_long_pass',
          },
        ],
      },
      {
        stage: 2,
        minute: 38,
        zone: 'box_defend',
        situation: `Escanteio fechado do ${oppName} direto na sua pequena área!`,
        options: [
          {
            id: 'gk_2a',
            label: 'Subir alto e encaixar com segurança',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Defesa + Físico',
            difficultyPenalty: 5,
            actionType: 'gk_save',
          },
          {
            id: 'gk_2b',
            label: 'Sair de soco tirando o perigo da área',
            skillA: 'fisico',
            skillB: 'velocidade',
            skillLabels: 'Físico + Impulsão',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
          {
            id: 'gk_2c',
            label: 'Agarrar e lançar o ponta em velocidade',
            skillA: 'passe',
            skillB: 'defesa',
            skillLabels: 'Passe + Defesa',
            difficultyPenalty: 10,
            actionType: 'gk_long_pass',
          },
        ],
      },
      {
        stage: 3,
        minute: 62,
        zone: 'box_defend',
        situation: `Cobrança de falta perigosa do ${oppName} no ângulo da sua meta!`,
        options: [
          {
            id: 'gk_3a',
            label: 'Ponte espetacular para espalmar pela linha',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Agilidade',
            difficultyPenalty: 9,
            actionType: 'gk_save',
          },
          {
            id: 'gk_3b',
            label: 'Ler a batida e segurar firme no meio',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Leitura + Defesa',
            difficultyPenalty: 4,
            actionType: 'gk_save',
          },
          {
            id: 'gk_3c',
            label: 'Ajustar barreira e afastar no rebote',
            skillA: 'defesa',
            skillB: 'passe',
            skillLabels: 'Posicionamento',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 4,
        minute: 84,
        zone: 'box_defend',
        situation: `Pressão total do ${oppName} nos minutos finais! Cabeçada à queima-roupa!`,
        options: [
          {
            id: 'gk_4a',
            label: 'Milagre de mão trocada na linha do gol',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Milagre + Reflexo',
            difficultyPenalty: 10,
            actionType: 'gk_save',
          },
          {
            id: 'gk_4b',
            label: 'Reposição longa para matar o jogo',
            skillA: 'passe',
            skillB: 'chute',
            skillLabels: 'Passe + Força',
            difficultyPenalty: 11,
            actionType: 'gk_long_pass',
          },
          {
            id: 'gk_4c',
            label: 'Controlar a área e esfriar o adversário',
            skillA: 'fisico',
            skillB: 'defesa',
            skillLabels: 'Físico + Defesa',
            difficultyPenalty: 0,
            actionType: 'defense_tackle',
          },
        ],
      },
    ];
  }

  if (position === 'Zagueiro') {
    return [
      {
        stage: 1,
        minute: 18,
        zone: 'box_defend',
        situation: `O centroavante do ${oppName} recebe nas costas da linha defensiva!`,
        options: [
          {
            id: 'zag_1a',
            label: 'Carrinho cirúrgico na bola no timing exato',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Velocidade',
            difficultyPenalty: 5,
            actionType: 'defense_tackle',
          },
          {
            id: 'zag_1b',
            label: 'Antecipar no corpo a corpo e sair jogando',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Defesa + Físico',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
          {
            id: 'zag_1c',
            label: 'Interceptar e acionar passe vertical',
            skillA: 'defesa',
            skillB: 'passe',
            skillLabels: 'Desarme + Passe',
            difficultyPenalty: 8,
            actionType: 'cross_assist',
          },
        ],
      },
      {
        stage: 2,
        minute: 40,
        zone: 'box_attack',
        situation: `Escanteio ofensivo na área do ${oppName}! Você subiu para cabecear!`,
        options: [
          {
            id: 'zag_2a',
            label: 'Subir no terceiro andar e testar no canto',
            skillA: 'fisico',
            skillB: 'chute',
            skillLabels: 'Físico + Chute',
            difficultyPenalty: 13,
            actionType: 'goal_attempt',
          },
          {
            id: 'zag_2b',
            label: 'Casquinha na primeira trave para o 9',
            skillA: 'passe',
            skillB: 'fisico',
            skillLabels: 'Passe + Físico',
            difficultyPenalty: 6,
            actionType: 'cross_assist',
          },
          {
            id: 'zag_2c',
            label: 'Proteger a sobra e evitar contra-ataque',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Cobertura',
            difficultyPenalty: 1,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 3,
        minute: 64,
        zone: 'wing_defend',
        situation: `Contra-ataque 2 contra 1 do ${oppName} vindo em velocidade na sua direção!`,
        options: [
          {
            id: 'zag_3a',
            label: 'Temporizar, fechar o passe e roubar limpo',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Leitura',
            difficultyPenalty: 4,
            actionType: 'defense_tackle',
          },
          {
            id: 'zag_3b',
            label: 'Dar lançamento longo quebrando linhas',
            skillA: 'passe',
            skillB: 'defesa',
            skillLabels: 'Passe + Defesa',
            difficultyPenalty: 9,
            actionType: 'cross_assist',
          },
          {
            id: 'zag_3c',
            label: 'Chegar firme no ombro para impor respeito',
            skillA: 'fisico',
            skillB: 'defesa',
            skillLabels: 'Físico + Marcação',
            difficultyPenalty: 3,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 4,
        minute: 83,
        zone: 'box_defend',
        situation: `Cruzamento perigoso do ${oppName} dentro da sua pequena área!`,
        options: [
          {
            id: 'zag_4a',
            label: 'Corte salvador em cima da linha do gol',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Reflexo',
            difficultyPenalty: 5,
            actionType: 'defense_tackle',
          },
          {
            id: 'zag_4b',
            label: 'Subir no abafa para tentar o gol de cabeça',
            skillA: 'chute',
            skillB: 'fisico',
            skillLabels: 'Chute + Físico',
            difficultyPenalty: 15,
            actionType: 'goal_attempt',
          },
          {
            id: 'zag_4c',
            label: 'Travar o chute de frente com o corpo',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Bloqueio + Físico',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
        ],
      },
    ];
  }

  if (position === 'Lateral') {
    const lateralPlays: MatchQuestion[] = [
      {
        stage: 1,
        minute: 17,
        zone: 'wing_attack',
        situation: `Corredor aberto pela linha lateral! Você recebeu na ultrapassagem contra o ${oppName}!`,
        options: [
          {
            id: 'lat_1a',
            label: 'Ir até a linha de fundo e cruzar na área',
            skillA: 'passe',
            skillB: 'velocidade',
            skillLabels: 'Passe + Velocidade',
            difficultyPenalty: 5,
            actionType: 'cross_assist',
          },
          {
            id: 'lat_1b',
            label: 'Cortar em diagonal e bater cruzado',
            skillA: 'velocidade',
            skillB: 'chute',
            skillLabels: 'Velocidade + Chute',
            difficultyPenalty: 13,
            actionType: 'goal_attempt',
          },
          {
            id: 'lat_1c',
            label: 'Proteger a bola e recompor a linha',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Defesa + Físico',
            difficultyPenalty: 1,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 2,
        minute: 63,
        zone: 'wing_defend',
        situation: `O ponta do ${oppName} parte para cima de você na linha lateral e tenta passar no corpo.`,
        options: [
          {
            id: 'lat_2a',
            label: 'Encostar o ombro e jogar para fora',
            skillA: 'fisico',
            skillB: 'defesa',
            skillLabels: 'Físico',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
          {
            id: 'lat_2b',
            label: 'Acompanhar na corrida e cortar',
            skillA: 'velocidade',
            skillB: 'defesa',
            skillLabels: 'Velocidade + Desarme',
            difficultyPenalty: 4,
            actionType: 'defense_tackle',
          },
          {
            id: 'lat_2c',
            label: 'Fechar o espaço e esperar',
            skillA: 'defesa',
            skillB: 'passe',
            skillLabels: 'Posicionamento',
            difficultyPenalty: 3,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 3,
        minute: 39,
        zone: 'counter_attack',
        situation: `Contra-ataque em alta velocidade pelo seu corredor contra o ${oppName}!`,
        options: [
          {
            id: 'lat_3a',
            label: 'Cruzamento rasteiro na segunda trave',
            skillA: 'velocidade',
            skillB: 'passe',
            skillLabels: 'Velocidade + Passe',
            difficultyPenalty: 4,
            actionType: 'cross_assist',
          },
          {
            id: 'lat_3b',
            label: 'Invadir a área e cavar o pênalti',
            skillA: 'velocidade',
            skillB: 'fisico',
            skillLabels: 'Drible + Explosão',
            difficultyPenalty: 14,
            actionType: 'penalty_drive',
          },
          {
            id: 'lat_3c',
            label: 'Soltar uma bomba de longa distância',
            skillA: 'chute',
            skillB: 'fisico',
            skillLabels: 'Chute + Força',
            difficultyPenalty: 14,
            actionType: 'goal_attempt',
          },
        ],
      },
      {
        stage: 4,
        minute: 81,
        zone: 'wing_attack',
        situation: `Minutos finais — chance de decidir pela lateral contra o ${oppName}!`,
        options: [
          {
            id: 'lat_4a',
            label: 'Cruzamento perfeito com curva na marca',
            skillA: 'passe',
            skillB: 'chute',
            skillLabels: 'Cruzamento + Técnica',
            difficultyPenalty: 5,
            actionType: 'cross_assist',
          },
          {
            id: 'lat_4b',
            label: 'Carrinho salvador na cobertura defensiva',
            skillA: 'defesa',
            skillB: 'velocidade',
            skillLabels: 'Defesa + Velocidade',
            difficultyPenalty: 3,
            actionType: 'defense_tackle',
          },
          {
            id: 'lat_4c',
            label: 'Aparecer surpresa na segunda trave e bater',
            skillA: 'velocidade',
            skillB: 'chute',
            skillLabels: 'Velocidade + Chute',
            difficultyPenalty: 12,
            actionType: 'goal_attempt',
          },
        ],
      },
    ];
    return lateralPlays.sort((a, b) => a.minute - b.minute);
  }

  if (position === 'Meio-Campista') {
    return [
      {
        stage: 1,
        minute: 19,
        zone: 'midfield_build',
        situation: `Você recebe entre as linhas no meio-campo com visão limpa contra o ${oppName}!`,
        options: [
          {
            id: 'mei_1a',
            label: 'Enfiada de bola cirúrgica na cara do gol',
            skillA: 'passe',
            skillB: 'velocidade',
            skillLabels: 'Passe + Visão',
            difficultyPenalty: 4,
            actionType: 'cross_assist',
          },
          {
            id: 'mei_1b',
            label: 'Bater colocado da entrada da meia-lua',
            skillA: 'chute',
            skillB: 'passe',
            skillLabels: 'Chute + Técnica',
            difficultyPenalty: 11,
            actionType: 'goal_attempt',
          },
          {
            id: 'mei_1c',
            label: 'Controlar o meio e recuperar a posse',
            skillA: 'defesa',
            skillB: 'passe',
            skillLabels: 'Controle + Desarme',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 2,
        minute: 41,
        zone: 'box_attack',
        situation: `Falta frontal perigosa contra o ${oppName} na entrada da área!`,
        options: [
          {
            id: 'mei_2a',
            label: 'Cobrar falta por cima da barreira na gaveta',
            skillA: 'chute',
            skillB: 'passe',
            skillLabels: 'Chute + Precisão',
            difficultyPenalty: 12,
            actionType: 'goal_attempt',
          },
          {
            id: 'mei_2b',
            label: 'Roubar no círculo e lançar o ponta',
            skillA: 'defesa',
            skillB: 'passe',
            skillLabels: 'Desarme + Passe',
            difficultyPenalty: 4,
            actionType: 'cross_assist',
          },
          {
            id: 'mei_2c',
            label: 'Mordida firme para quebrar a criação rival',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Defesa + Físico',
            difficultyPenalty: 2,
            actionType: 'defense_tackle',
          },
        ],
      },
      {
        stage: 3,
        minute: 63,
        zone: 'counter_attack',
        situation: `Transição rápida contra o ${oppName} — o time inteiro corre na sua direção!`,
        options: [
          {
            id: 'mei_3a',
            label: 'Inversão magistral deixando o ponta livre',
            skillA: 'passe',
            skillB: 'velocidade',
            skillLabels: 'Passe + Velocidade',
            difficultyPenalty: 4,
            actionType: 'cross_assist',
          },
          {
            id: 'mei_3b',
            label: 'Tabelar curto e infiltrar para cavar pênalti',
            skillA: 'passe',
            skillB: 'velocidade',
            skillLabels: 'Tabela + Drible',
            difficultyPenalty: 12,
            actionType: 'penalty_drive',
          },
          {
            id: 'mei_3c',
            label: 'Chegar de trás soltando bomba no ângulo',
            skillA: 'chute',
            skillB: 'fisico',
            skillLabels: 'Chute + Força',
            difficultyPenalty: 11,
            actionType: 'goal_attempt',
          },
        ],
      },
      {
        stage: 4,
        minute: 82,
        zone: 'box_attack',
        situation: `Reta final equilibrada contra o ${oppName}! Hora do maestro chamar o jogo!`,
        options: [
          {
            id: 'mei_4a',
            label: 'Assistência de cavadinha por cima da zaga',
            skillA: 'passe',
            skillB: 'chute',
            skillLabels: 'Cavadinha + Visão',
            difficultyPenalty: 5,
            actionType: 'cross_assist',
          },
          {
            id: 'mei_4b',
            label: 'Chute forte no canto da entrada da área',
            skillA: 'chute',
            skillB: 'fisico',
            skillLabels: 'Chute + Força',
            difficultyPenalty: 12,
            actionType: 'goal_attempt',
          },
          {
            id: 'mei_4c',
            label: 'Desarme tático e passe de segurança',
            skillA: 'defesa',
            skillB: 'fisico',
            skillLabels: 'Marcação + Físico',
            difficultyPenalty: 1,
            actionType: 'defense_tackle',
          },
        ],
      },
    ];
  }

  // Atacante
  return [
    {
      stage: 1,
      minute: 18,
      zone: 'counter_attack',
      situation: `Bola enfiada nas costas da zaga do ${oppName} — você entra livre na área!`,
      options: [
        {
          id: 'ata_1a',
          label: 'Finalizar colocado na saída do goleiro',
          skillA: 'chute',
          skillB: 'velocidade',
          skillLabels: 'Chute + Velocidade',
          difficultyPenalty: 8,
          actionType: 'goal_attempt',
        },
        {
          id: 'ata_1b',
          label: 'Driblar o zagueiro e cavar o pênalti',
          skillA: 'velocidade',
          skillB: 'fisico',
          skillLabels: 'Drible + Explosão',
          difficultyPenalty: 11,
          actionType: 'penalty_drive',
        },
        {
          id: 'ata_1c',
          label: 'Rolar para o companheiro sem goleiro',
          skillA: 'passe',
          skillB: 'velocidade',
          skillLabels: 'Passe + Visão',
          difficultyPenalty: 3,
          actionType: 'cross_assist',
        },
      ],
    },
    {
      stage: 2,
      minute: 39,
      zone: 'box_attack',
      situation: `Cruzamento alto viajando exatamente para a marca do pênalti contra o ${oppName}!`,
      options: [
        {
          id: 'ata_2a',
          label: 'Testar firme no contrapé do goleiro',
          skillA: 'chute',
          skillB: 'fisico',
          skillLabels: 'Cabeceio + Força',
          difficultyPenalty: 9,
          actionType: 'goal_attempt',
        },
        {
          id: 'ata_2b',
          label: 'Fazer o pivô e escorar para quem vem atrás',
          skillA: 'fisico',
          skillB: 'passe',
          skillLabels: 'Pivô + Passe',
          difficultyPenalty: 4,
          actionType: 'cross_assist',
        },
        {
          id: 'ata_2c',
          label: 'Pressionar a saída e roubar no ataque',
          skillA: 'velocidade',
          skillB: 'defesa',
          skillLabels: 'Pressão + Desarme',
          difficultyPenalty: 4,
          actionType: 'defense_tackle',
        },
      ],
    },
    {
      stage: 3,
      minute: 65,
      zone: 'wing_attack',
      situation: `Contra-ataque mano a mano contra o último zagueiro do ${oppName}!`,
      options: [
        {
          id: 'ata_3a',
          label: 'Pedalada rápida e bomba no ângulo',
          skillA: 'velocidade',
          skillB: 'chute',
          skillLabels: 'Drible + Chute',
          difficultyPenalty: 9,
          actionType: 'goal_attempt',
        },
        {
          id: 'ata_3b',
          label: 'Cortar seco na área provocando a falta',
          skillA: 'velocidade',
          skillB: 'fisico',
          skillLabels: 'Explosão + Físico',
          difficultyPenalty: 12,
          actionType: 'penalty_drive',
        },
        {
          id: 'ata_3c',
          label: 'Cruzamento rasteiro na segunda trave',
          skillA: 'passe',
          skillB: 'velocidade',
          skillLabels: 'Passe + Velocidade',
          difficultyPenalty: 4,
          actionType: 'cross_assist',
        },
      ],
    },
    {
      stage: 4,
      minute: 83,
      zone: 'penalty_box',
      situation: `Minutos finais decisivos na pequena área contra o ${oppName}!`,
      options: [
        {
          id: 'ata_4a',
          label: 'Fuzilar de primeira sem deixar cair',
          skillA: 'chute',
          skillB: 'fisico',
          skillLabels: 'Chute + Força',
          difficultyPenalty: 10,
          actionType: 'goal_attempt',
        },
        {
          id: 'ata_4b',
          label: 'Assistência deixando o colega na cara do gol',
          skillA: 'passe',
          skillB: 'chute',
          skillLabels: 'Visão + Passe',
          difficultyPenalty: 5,
          actionType: 'cross_assist',
        },
        {
          id: 'ata_4c',
          label: 'Ajudar na marcação alta para segurar o jogo',
          skillA: 'defesa',
          skillB: 'fisico',
          skillLabels: 'Pressão + Físico',
          difficultyPenalty: 2,
          actionType: 'defense_tackle',
        },
      ],
    },
  ];
}

const ClubMiniTag: React.FC<{ club: Club }> = ({ club }) => {
  const topColor = club.primary_color || '#3B82F6';
  const bottomColor =
    club.secondary_color && club.secondary_color !== topColor
      ? club.secondary_color
      : club.accent_color || '#1D4ED8';

  return (
    <span
      className="inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[11px] font-heading font-extrabold tracking-wide text-[#FFFFFF] shadow-sm border border-[#FFFFFF]/20 shrink-0"
      style={{
        background: `linear-gradient(180deg, ${topColor} 52%, ${bottomColor} 52%)`,
        textShadow: '0 1px 2px rgba(0,0,0,0.85)',
      }}
    >
      {club.short_name}
    </span>
  );
};

interface LiveMatchModalProps {
  isOpen: boolean;
  slot: CareerSlot;
  fixture: CalendarFixture | null;
  onPlaySound: (s: 'click' | 'whistle' | 'goal' | 'kick' | 'cash') => void;
  onTriggerPenaltyDuringMatch: () => void;
  onPurchaseRevealChances?: (cost: number) => boolean;
  onMatchFinished: (summary: {
    myClubGoals: number;
    oppClubGoals: number;
    userGoals: number;
    userAssists: number;
    userCrosses: number;
    userTackles: number;
    userSaves: number;
    userKeyPasses: number;
    homeScorers: string[];
    awayScorers: string[];
    matchRating: number;
    earnedSkillPoints: number;
    winBonusCash: number;
    energyLost: number;
    sufferedInjury: boolean;
    injuryText?: string;
    coachDelta: number;
    squadDelta: number;
  }) => void;
}

export const LiveMatchModal: React.FC<LiveMatchModalProps> = ({
  isOpen,
  slot,
  fixture,
  onPlaySound,
  onTriggerPenaltyDuringMatch,
  onPurchaseRevealChances,
  onMatchFinished,
}) => {
  const [minute, setMinute] = useState(1);
  const [speedMs, setSpeedMs] = useState(115);
  const [myGoals, setMyGoals] = useState(0);
  const [oppGoals, setOppGoals] = useState(0);
  const [myShots, setMyShots] = useState(0);
  const [oppShots, setOppShots] = useState(0);
  const [userGoals, setUserGoals] = useState(0);
  const [userAssists, setUserAssists] = useState(0);
  const [userCrosses, setUserCrosses] = useState(0);
  const [userTackles, setUserTackles] = useState(0);
  const [userSaves, setUserSaves] = useState(0);
  const [userKeyPasses, setUserKeyPasses] = useState(0);
  const [myScorers, setMyScorers] = useState<string[]>([]);
  const [oppScorers, setOppScorers] = useState<string[]>([]);
  const [liveEnergy, setLiveEnergy] = useState(slot.attributes.fisico);
  const [sufferedInjury, setSufferedInjury] = useState(false);
  const [injuryText, setInjuryText] = useState<string | undefined>(undefined);
  const [coachBonus, setCoachBonus] = useState(0);
  const [squadBonus, setSquadBonus] = useState(0);
  const [decisionConsequence, setDecisionConsequence] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);
  const [logs, setLogs] = useState<MatchMinuteEvent[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<MatchQuestion | null>(
    null
  );
  const [answeredStages, setAnsweredStages] = useState<number[]>([]);
  const [hasLockerRoomBonusPlay, setHasLockerRoomBonusPlay] = useState(false);
  const [tactic, setTactic] = useState<TacticalStyle>('balanced');
  const [chancesRevealed, setChancesRevealed] = useState(false);
  const [subbedOut, setSubbedOut] = useState(false);
  const [momentum, setMomentum] = useState(0); // -100 (home) .. +100 (away)
  const [isEnded, setIsEnded] = useState(false);
  const [onlineFriends, setOnlineFriends] = useState<OnlinePlayerRecord[]>([]);

  const myClub = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const oppClub =
    CLUBS.find((c) => c.id === fixture?.opponent_id) ||
    CLUBS.find((c) => c.country === myClub.country && c.id !== myClub.id) ||
    CLUBS[1];

  const userIsHome = fixture ? fixture.is_home : true;
  const homeClub = userIsHome ? myClub : oppClub;
  const awayClub = userIsHome ? oppClub : myClub;
  const homeGoals = userIsHome ? myGoals : oppGoals;
  const awayGoals = userIsHome ? oppGoals : myGoals;
  const homeShots = userIsHome ? myShots : oppShots;
  const awayShots = userIsHome ? oppShots : myShots;

  const myClubFriends = onlineFriends.filter(
    (f) => !f.isCurrentUser && f.slot.club_id === myClub.id
  );
  const oppClubFriends = onlineFriends.filter(
    (f) => !f.isCurrentUser && f.slot.club_id === oppClub.id
  );

  useEffect(() => {
    if (!isOpen || !fixture) return;
    fetchLiveClubSquadFromApi(myClub.id).catch(() => {});
    fetchLiveClubSquadFromApi(oppClub.id).catch(() => {});
    fetchOnlineMultiplayerCareers(slot.id)
      .then((list) => setOnlineFriends(list))
      .catch(() => {});

    setMinute(1);
    setMyGoals(0);
    setOppGoals(0);
    setMyShots(0);
    setOppShots(0);
    setUserGoals(0);
    setUserAssists(0);
    setUserCrosses(0);
    setUserTackles(0);
    setUserSaves(0);
    setUserKeyPasses(0);
    setMyScorers([]);
    setOppScorers([]);
    setLiveEnergy(slot.attributes.fisico);
    setSufferedInjury(false);
    setInjuryText(undefined);
    setCoachBonus(0);
    setSquadBonus(0);
    setDecisionConsequence(null);
    setActiveQuestion(null);
    setAnsweredStages([]);
    const squadRel = slot.attributes.relacao_elenco ?? 50;
    const bonusChance = squadRel >= 95 ? 1 : squadRel >= 80 ? 0.65 : 0;
    setHasLockerRoomBonusPlay(Math.random() < bonusChance);
    setTactic('balanced');
    setChancesRevealed(false);
    setSubbedOut(false);
    setMomentum(0);
    setIsEnded(false);
    setLogs([
      {
        minute: 1,
        text: `Apita o árbitro! ${homeClub.name} x ${awayClub.name} (${
          fixture.competition || myClub.league
        }).`,
        icon: 'icon-whistle',
        type: 'normal',
      },
    ]);
  }, [
    isOpen,
    fixture,
    myClub.id,
    oppClub.id,
    homeClub.name,
    awayClub.name,
    myClub.league,
    slot.id,
    slot.attributes.fisico,
    slot.attributes.relacao_elenco,
  ]);

  const calculateCombinedOptionChance = (opt: CombinedSkillOption): number => {
    const valA = slot.attributes[opt.skillA] || 58;
    const valB = slot.attributes[opt.skillB] || 58;
    const avgSkills = (valA + valB) / 2;
    const staffBonus = STAFF_CATALOG.filter((s) =>
      (slot.hired_staff_ids || []).includes(s.id)
    ).reduce((acc, s) => acc + (s.matchDecisionChanceBonus || 0), 0);

    const isDefensive =
      opt.actionType === 'defense_tackle' || opt.actionType === 'gk_save';
    const tacticBonus =
      tactic === 'press'
        ? isDefensive
          ? -3
          : 7
        : tactic === 'retreat'
        ? isDefensive
          ? 7
          : -5
        : 0;

    const raw =
      (avgSkills - 45) * 1.15 +
      (slot.overall - 58) * 1.35 +
      22 +
      staffBonus +
      tacticBonus -
      opt.difficultyPenalty;
    return Math.max(15, Math.min(95, Math.round(raw)));
  };

  useEffect(() => {
    if (!isOpen || !fixture || isEnded || activeQuestion) return;

    const timer = setTimeout(() => {
      if (minute >= 90) {
        setIsEnded(true);
        onPlaySound('whistle');
        return;
      }

      const nextMin = Math.min(90, minute + 3);
      setMinute(nextMin);

      if (!subbedOut) {
        const energyCost =
          tactic === 'press' ? 0.8 : tactic === 'retreat' ? 0.42 : 0.58;
        setLiveEnergy((prev) => Math.max(5, prev - energyCost));
      }

      if (!subbedOut) {
        const positionQuestions = getQuestionsForPosition(
          slot.position,
          oppClub.name
        );
        if (hasLockerRoomBonusPlay) {
          positionQuestions.push({
            stage: 5,
            minute: 88,
            zone: 'box_attack',
            situation: `Bônus do Vestiário! Seus companheiros confiam em você e tocam a bola no lance decisivo contra o ${oppClub.name}!`,
            options: [
              {
                id: 'bonus_5a',
                label:
                  slot.position === 'Goleiro'
                    ? 'Lançamento magistral para contra-ataque'
                    : 'Finalização decisiva buscando o ângulo',
                skillA: slot.position === 'Goleiro' ? 'passe' : 'chute',
                skillB: slot.position === 'Goleiro' ? 'defesa' : 'velocidade',
                skillLabels:
                  slot.position === 'Goleiro'
                    ? 'Passe + Defesa'
                    : 'Chute + Velocidade',
                difficultyPenalty: 4,
                actionType:
                  slot.position === 'Goleiro' ? 'gk_long_pass' : 'goal_attempt',
              },
              {
                id: 'bonus_5b',
                label: 'Assistência cirúrgica na cara do gol',
                skillA: 'passe',
                skillB: 'velocidade',
                skillLabels: 'Passe + Visão',
                difficultyPenalty: 2,
                actionType: 'cross_assist',
              },
              {
                id: 'bonus_5c',
                label: 'Segurar a posse e garantir o resultado',
                skillA: 'fisico',
                skillB: 'passe',
                skillLabels: 'Físico + Passe',
                difficultyPenalty: 0,
                actionType: 'defense_tackle',
              },
            ],
          });
        }

        const pendingQ = positionQuestions.find(
          (q) => nextMin >= q.minute && !answeredStages.includes(q.stage)
        );
        if (pendingQ) {
          setActiveQuestion(pendingQ);
          return;
        }
      }

      const teammates = getRealPlayersForClub(myClub.id);
      const myAttackers = teammates.filter(
        (p) => p.position === 'Atacante' || p.position === 'Meio-Campista'
      );
      const myFriendNames = myClubFriends.map(
        (f) =>
          `${f.slot.first_name} ${f.slot.last_name.toUpperCase()} [AMIGO]`
      );
      const myPoolNames = [
        ...myFriendNames,
        ...myFriendNames,
        ...(myAttackers.length > 0 ? myAttackers : teammates).map(
          (p) => p.name
        ),
      ];
      const mate =
        myPoolNames[Math.floor(Math.random() * myPoolNames.length)] ||
        'Camisa 9';

      const oppPlayers = getRealPlayersForClub(oppClub.id);
      const oppAttackers = oppPlayers.filter(
        (p) => p.position === 'Atacante' || p.position === 'Meio-Campista'
      );
      const oppFriendNames = oppClubFriends.map(
        (f) =>
          `${f.slot.first_name} ${f.slot.last_name.toUpperCase()} [AMIGO]`
      );
      const oppPoolNames = [
        ...oppFriendNames,
        ...oppFriendNames,
        ...oppFriendNames,
        ...(oppAttackers.length > 0 ? oppAttackers : oppPlayers).map(
          (p) => p.name
        ),
      ];
      const oppScorerName =
        oppPoolNames[Math.floor(Math.random() * oppPoolNames.length)] ||
        'Camisa 9';

      if (
        !subbedOut &&
        !sufferedInjury &&
        liveEnergy < 48 &&
        Math.random() < (liveEnergy < 30 ? 0.08 : 0.03)
      ) {
        const pickedInj =
          'Estiramento muscular na coxa por jogar com cansaço acumulado';
        setSufferedInjury(true);
        setInjuryText(pickedInj);
        setLogs((prev) => [
          {
            minute: nextMin,
            text: `LESÃO EM CAMPO (${nextMin}’)! ${slot.last_name.toUpperCase()} sente a coxa e sai de maca!`,
            icon: 'icon-injury',
            type: 'injury',
          },
          ...prev,
        ]);
        setMinute(90);
        setIsEnded(true);
        onPlaySound('whistle');
        return;
      }

      const roll = Math.random();
      const tacticAttackMod =
        tactic === 'press' ? 0.015 : tactic === 'retreat' ? -0.012 : 0;
      const tacticDefMod =
        tactic === 'press' ? 0.01 : tactic === 'retreat' ? -0.018 : 0;

      const powerDiff =
        (myClub.strength + (slot.overall - 66) * 0.35 - oppClub.strength) *
        0.0035;

      const myGoalProb = 0.062 + Math.max(-0.02, powerDiff) + tacticAttackMod;
      const oppGoalProb = 0.06 - Math.max(-0.02, powerDiff) + tacticDefMod;

      // Atualiza momentum natural conforme a tática
      const momDrift =
        (tactic === 'press' ? 6 : tactic === 'retreat' ? -5 : 1) *
        (userIsHome ? -1 : 1);
      setMomentum((m) =>
        Math.max(-92, Math.min(92, m + momDrift + (Math.random() - 0.5) * 14))
      );

      if (roll < myGoalProb) {
        setMyGoals((g) => g + 1);
        setMyShots((s) => s + 1);
        setMyScorers((prev) => [...prev, `${mate} (${nextMin}’)`]);
        setMomentum((m) =>
          Math.max(-95, Math.min(95, m + (userIsHome ? -28 : 28)))
        );
        onPlaySound('goal');
        setLogs((prev) => [
          {
            minute: nextMin,
            text: `Gol do ${myClub.name}! ${mate} marca aos ${nextMin}’!`,
            icon: 'icon-ball',
            type: 'team_goal',
          },
          ...prev,
        ]);
      } else if (roll < myGoalProb + oppGoalProb) {
        setOppGoals((g) => g + 1);
        setOppShots((s) => s + 1);
        setOppScorers((prev) => [...prev, `${oppScorerName} (${nextMin}’)`]);
        setMomentum((m) =>
          Math.max(-95, Math.min(95, m + (userIsHome ? 28 : -28)))
        );
        setLogs((prev) => [
          {
            minute: nextMin,
            text: `Gol do ${oppClub.name}. ${oppScorerName} marca aos ${nextMin}’.`,
            icon: 'icon-whistle',
            type: 'opp_goal',
          },
          ...prev,
        ]);
      } else if (roll < myGoalProb + oppGoalProb + 0.065) {
        setMyShots((s) => s + 1);
      } else if (roll < myGoalProb + oppGoalProb + 0.125) {
        setOppShots((s) => s + 1);
      }
    }, speedMs);

    return () => clearTimeout(timer);
  }, [
    isOpen,
    fixture,
    minute,
    isEnded,
    activeQuestion,
    answeredStages,
    hasLockerRoomBonusPlay,
    speedMs,
    myClub,
    oppClub,
    slot,
    liveEnergy,
    sufferedInjury,
    tactic,
    subbedOut,
    userIsHome,
    onPlaySound,
  ]);

  if (!isOpen || !fixture) return null;

  const handleSelectQuestionOption = (opt: CombinedSkillOption) => {
    if (!activeQuestion) return;
    const qMin = activeQuestion.minute;
    setAnsweredStages((prev) => [...prev, activeQuestion.stage]);
    setActiveQuestion(null);
    onPlaySound('kick');

    const chance = calculateCombinedOptionChance(opt);
    const success = Math.random() * 100 <= chance;
    const teammates = getRealPlayersForClub(myClub.id);
    const myAttackers = teammates.filter(
      (p) => p.position === 'Atacante' || p.position === 'Meio-Campista'
    );
    const myPool = myAttackers.length > 0 ? myAttackers : teammates;
    const mate =
      myPool[Math.floor(Math.random() * myPool.length)]?.name ||
      teammates[0]?.name ||
      'Camisa 9';

    setLiveEnergy((e) => Math.max(5, e - 4));

    if (success) {
      setMomentum((m) =>
        Math.max(-95, Math.min(95, m + (userIsHome ? -22 : 22)))
      );

      if (opt.actionType === 'gk_save') {
        setUserSaves((s) => s + 2);
        setOppShots((s) => s + 1);
        setCoachBonus((c) => c + 5);
        setSquadBonus((sq) => sq + 4);
        onPlaySound('kick');
        setDecisionConsequence({
          text: `DEFESA ESPETACULAR de ${slot.last_name.toUpperCase()} aos ${qMin}’! (+2 Defesas, +5% Treinador)`,
          isError: false,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `MILAGRE DO GOLEIRO! ${slot.last_name.toUpperCase()} salva o ${myClub.name} aos ${qMin}’!`,
            icon: 'icon-shield',
            type: 'my_assist',
          },
          ...prev,
        ]);
      } else if (opt.actionType === 'gk_long_pass') {
        setUserSaves((s) => s + 1);
        setUserAssists((a) => a + 1);
        setUserKeyPasses((kp) => kp + 1);
        setMyGoals((g) => g + 1);
        setMyShots((s) => s + 1);
        setMyScorers((prev) => [
          ...prev,
          `${mate} (${qMin}’ Lanç. ${slot.last_name.toUpperCase()})`,
        ]);
        setCoachBonus((c) => c + 5);
        setSquadBonus((sq) => sq + 5);
        onPlaySound('goal');
        setDecisionConsequence({
          text: `Defesa + Lançamento genial para gol de ${mate}! (+1 Defesa, +1 Assistência)`,
          isError: false,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `ASSISTÊNCIA DO GOLEIRO! ${slot.last_name.toUpperCase()} lança ${mate} para o gol aos ${qMin}’!`,
            icon: 'icon-assist',
            type: 'my_assist',
          },
          ...prev,
        ]);
      } else if (opt.actionType === 'penalty_drive') {
        onTriggerPenaltyDuringMatch();
        setMyGoals((g) => g + 1);
        setMyShots((s) => s + 1);
        setUserGoals((ug) => ug + 1);
        setMyScorers((prev) => [
          ...prev,
          `${slot.last_name.toUpperCase()} (${qMin}’ Pên.)`,
        ]);
        setCoachBonus((c) => c + 4);
        setDecisionConsequence({
          text: `Boa leitura! Você sofreu pênalti e converteu! (+1 Gol, +4% Treinador)`,
          isError: false,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `PÊNALTI E GOL DE ${slot.last_name.toUpperCase()} AOS ${qMin}’!`,
            icon: 'icon-penalty',
            type: 'my_goal',
          },
          ...prev,
        ]);
      } else if (opt.actionType === 'goal_attempt') {
        setMyGoals((g) => g + 1);
        setMyShots((s) => s + 1);
        setUserGoals((ug) => ug + 1);
        setMyScorers((prev) => [
          ...prev,
          `${slot.last_name.toUpperCase()} (${qMin}’)`,
        ]);
        setCoachBonus((c) => c + 4);
        onPlaySound('goal');
        try {
          confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
        } catch {
          // ignore
        }
        setDecisionConsequence({
          text: `GOLAÇO de ${slot.last_name.toUpperCase()} aos ${qMin}’! (+1 Gol, +4% Treinador)`,
          isError: false,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `GOOOOL DE ${slot.last_name.toUpperCase()} AOS ${qMin}’!`,
            icon: 'icon-ball',
            type: 'my_goal',
          },
          ...prev,
        ]);
      } else if (opt.actionType === 'cross_assist') {
        setUserCrosses((c) => c + 1);
        setUserAssists((a) => a + 1);
        setUserKeyPasses((kp) => kp + 1);
        setMyGoals((g) => g + 1);
        setMyShots((s) => s + 1);
        setMyScorers((prev) => [
          ...prev,
          `${mate} (${qMin}’ Assist. ${slot.last_name.toUpperCase()})`,
        ]);
        setSquadBonus((sq) => sq + 5);
        setCoachBonus((c) => c + 3);
        onPlaySound('goal');
        setDecisionConsequence({
          text: `Passe perfeito p/ gol de ${mate}! (+1 Cruzamento, +1 Assistência, +5% Elenco)`,
          isError: false,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `ASSISTÊNCIA DE ${slot.last_name.toUpperCase()} AOS ${qMin}’ para gol de ${mate}!`,
            icon: 'icon-assist',
            type: 'my_assist',
          },
          ...prev,
        ]);
      } else {
        setUserTackles((t) => t + 2);
        setUserSaves((s) => s + 1);
        setCoachBonus((c) => c + 4);
        setSquadBonus((sq) => sq + 3);
        setDecisionConsequence({
          text: `Desarme limpo! (+2 Desarmes, +4% Treinador, +3% Elenco)`,
          isError: false,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `DESARME DE CLASSE! ${slot.last_name.toUpperCase()} recupera a bola aos ${qMin}’!`,
            icon: 'icon-shield',
            type: 'my_assist',
          },
          ...prev,
        ]);
      }
    } else {
      setCoachBonus((c) => c - 3);
      setSquadBonus((sq) => sq - 2);
      setMomentum((m) =>
        Math.max(-95, Math.min(95, m + (userIsHome ? 18 : -18)))
      );

      if (opt.actionType === 'cross_assist') {
        setUserCrosses((c) => c + 1);
      }
      if (opt.actionType === 'goal_attempt' || opt.actionType === 'penalty_drive') {
        setMyShots((s) => s + 1);
      }
      if (opt.actionType === 'gk_save') {
        const oppPlayers = getRealPlayersForClub(oppClub.id);
        const oppScorerName =
          oppPlayers.find((p) => p.position === 'Atacante')?.name ||
          oppPlayers[0]?.name ||
          'Atacante';
        setOppGoals((g) => g + 1);
        setOppShots((s) => s + 1);
        setOppScorers((prev) => [...prev, `${oppScorerName} (${qMin}’)`]);
        setDecisionConsequence({
          text: `FALHA NO LANCE! ${oppScorerName} venceu o duelo aos ${qMin}’ e marcou.`,
          isError: true,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `Gol do ${oppClub.name}! ${oppScorerName} supera ${slot.last_name.toUpperCase()} aos ${qMin}’.`,
            icon: 'icon-whistle',
            type: 'opp_goal',
          },
          ...prev,
        ]);
      } else {
        setDecisionConsequence({
          text: `ERROU O LANCE: "${opt.label}" cortado pela defesa (-3% Treinador, -2% Elenco).`,
          isError: true,
        });
        setLogs((prev) => [
          {
            minute: qMin,
            text: `${slot.last_name.toUpperCase()} tentou "${opt.label}" aos ${qMin}’, mas a defesa cortou.`,
            icon: 'icon-whistle',
            type: 'failed_attempt',
          },
          ...prev,
        ]);
      }
    }
  };

  const handleSimulateRest = () => {
    if (isEnded) return;
    onPlaySound('click');
    setActiveQuestion(null);
    const remainingTicks = Math.max(1, Math.floor((90 - minute) / 10));
    let extraMyGoals = 0;
    let extraOppGoals = 0;
    let extraMyShots = 0;
    let extraOppShots = 0;
    const teammates = getRealPlayersForClub(myClub.id);
    const oppPlayers = getRealPlayersForClub(oppClub.id);
    const newLogs: MatchMinuteEvent[] = [];

    for (let i = 0; i < remainingTicks; i++) {
      const simMin = Math.min(89, minute + (i + 1) * 9);
      const r = Math.random();
      const attBoost =
        tactic === 'press' ? 0.05 : tactic === 'retreat' ? -0.04 : 0;
      if (r < 0.22 + attBoost) {
        extraMyGoals++;
        extraMyShots++;
        const scorer =
          teammates[Math.floor(Math.random() * Math.max(1, teammates.length))]
            ?.name || 'Camisa 9';
        setMyScorers((prev) => [...prev, `${scorer} (${simMin}’)`]);
        newLogs.push({
          minute: simMin,
          text: `Gol do ${myClub.name}! ${scorer} marca aos ${simMin}’!`,
          icon: 'icon-ball',
          type: 'team_goal',
        });
      } else if (r < 0.42) {
        extraOppGoals++;
        extraOppShots++;
        const oppScorer =
          oppPlayers[Math.floor(Math.random() * Math.max(1, oppPlayers.length))]
            ?.name || 'Camisa 9';
        setOppScorers((prev) => [...prev, `${oppScorer} (${simMin}’)`]);
        newLogs.push({
          minute: simMin,
          text: `Gol do ${oppClub.name}. ${oppScorer} marca aos ${simMin}’.`,
          icon: 'icon-whistle',
          type: 'opp_goal',
        });
      } else {
        if (Math.random() < 0.5) extraMyShots++;
        else extraOppShots++;
      }
    }

    setMyGoals((g) => g + extraMyGoals);
    setOppGoals((g) => g + extraOppGoals);
    setMyShots((s) => s + extraMyShots);
    setOppShots((s) => s + extraOppShots);
    if (!subbedOut) {
      setLiveEnergy((e) => Math.max(8, e - remainingTicks * 2.5));
    }
    setLogs((prev) => [
      {
        minute: 90,
        text: `Restante da partida simulado até o apito final!`,
        icon: 'icon-whistle',
        type: 'normal',
      },
      ...newLogs,
      ...prev,
    ]);
    setMinute(90);
    setIsEnded(true);
    onPlaySound('whistle');
  };

  const handleRequestSub = () => {
    if (isEnded || subbedOut) return;
    onPlaySound('click');
    setSubbedOut(true);
    setActiveQuestion(null);
    setSpeedMs(45);
    setDecisionConsequence({
      text: `Você pediu substituição aos ${minute}’ e saiu para poupar sua forma física! Acompanhe o fim do jogo do banco.`,
      isError: false,
    });
    setLogs((prev) => [
      {
        minute,
        text: `SUBSTITUIÇÃO: ${slot.last_name.toUpperCase()} deixa o campo aos ${minute}’ para preservar energia.`,
        icon: 'icon-bench',
        type: 'normal',
      },
      ...prev,
    ]);
  };

  const handleBuyRevealChances = () => {
    if (chancesRevealed) return;
    onPlaySound('click');
    if (slot.balance < REVEAL_CHANCES_COST) {
      setDecisionConsequence({
        text: `Saldo insuficiente (precisa R$ ${REVEAL_CHANCES_COST.toLocaleString(
          'pt-BR'
        )}) para revelar as probabilidades!`,
        isError: true,
      });
      return;
    }
    if (onPurchaseRevealChances) {
      const ok = onPurchaseRevealChances(REVEAL_CHANCES_COST);
      if (!ok) return;
    }
    onPlaySound('cash');
    setChancesRevealed(true);
  };

  const won = myGoals > oppGoals;
  const drawn = myGoals === oppGoals;
  const cleanSheet = oppGoals === 0;

  // Habilidades agora são ganhas exclusivamente em treinos no CT!
  const earnedSkillPoints = 0;
  const winBonusCash = won ? Math.round(slot.monthly_salary * 0.2) : 0;
  const matchRating = Math.min(
    10.0,
    Math.max(
      4.8,
      Number(
        (
          6.2 +
          (won ? 0.5 : drawn ? 0.1 : -0.4) +
          userGoals * 1.1 +
          userAssists * 0.75 +
          userCrosses * 0.2 +
          userTackles * 0.28 +
          (slot.position === 'Goleiro'
            ? userSaves * 0.45 + (cleanSheet ? 0.8 : 0)
            : 0)
        ).toFixed(1)
      )
    )
  );
  const energyLost = Math.max(
    10,
    Math.round(slot.attributes.fisico - liveEnergy)
  );

  // Momentum visual: -100 = Home domina (esquerda), +100 = Away domina (direita)
  const knobLeftPct = Math.max(4, Math.min(96, 50 + momentum * 0.46));
  const userMomentum = userIsHome ? -momentum : momentum;
  const momentumLabel =
    userMomentum >= 15
      ? 'SEU TIME ESTÁ MANDANDO'
      : userMomentum <= -15
      ? `${oppClub.short_name} ESTÁ PRESSIONANDO`
      : 'JOGO EQUILIBRADO';

  const currentZone: PitchPlayZone = activeQuestion
    ? activeQuestion.zone
    : minute <= 3
    ? 'kickoff'
    : userMomentum >= 25
    ? 'box_attack'
    : userMomentum <= -25
    ? 'box_defend'
    : 'midfield_build';

  const latestLog = logs[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A14]/90 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl rounded-2xl border shadow-2xl overflow-hidden my-auto"
        style={{ backgroundColor: '#121324', borderColor: '#252745' }}
      >
        {/* TOP SCOREBOARD BAR */}
        <div
          className="px-4 sm:px-6 py-3 border-b"
          style={{ backgroundColor: '#14162A', borderColor: '#252745' }}
        >
          <div className="grid grid-cols-12 items-center gap-2">
            {/* Mandante */}
            <div className="col-span-4 flex items-center gap-2.5 min-w-0">
              <ClubMiniTag club={homeClub} />
              <div className="min-w-0">
                <div className="font-heading font-bold text-xs sm:text-sm text-[#FFFFFF] truncate">
                  {homeClub.name}
                </div>
                {userIsHome && (
                  <span
                    className="block text-[10px] font-heading font-bold"
                    style={{ color: '#F5B429' }}
                  >
                    Seu time
                  </span>
                )}
              </div>
            </div>

            {/* Placar Central */}
            <div className="col-span-4 flex flex-col items-center text-center">
              <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#8E93B5] truncate max-w-full">
                {(fixture.competition || myClub.league).toUpperCase()} · RODADA{' '}
                {fixture.round}
              </span>
              <div className="text-2xl sm:text-3xl font-heading font-extrabold text-[#FFFFFF] leading-tight tracking-tight mt-0.5">
                {homeGoals} - {awayGoals}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-heading font-bold text-[#CBD5E1]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isEnded ? 'bg-[#8E93B5]' : 'animate-pulse'
                  }`}
                  style={{
                    backgroundColor: isEnded ? '#8E93B5' : '#4ADE80',
                  }}
                />
                <span>{isEnded ? "90' FIM" : `${minute}'`}</span>
              </div>
            </div>

            {/* Visitante */}
            <div className="col-span-4 flex items-center justify-end gap-2.5 min-w-0 text-right">
              <div className="min-w-0">
                <div className="font-heading font-bold text-xs sm:text-sm text-[#FFFFFF] truncate">
                  {awayClub.name}
                </div>
                {!userIsHome && (
                  <span
                    className="block text-[10px] font-heading font-bold"
                    style={{ color: '#F5B429' }}
                  >
                    Seu time
                  </span>
                )}
              </div>
              <ClubMiniTag club={awayClub} />
            </div>
          </div>

          {/* Amigos Online / Autores de Gols */}
          {(myScorers.length > 0 ||
            oppScorers.length > 0 ||
            oppClubFriends.length > 0) && (
            <div className="mt-2 pt-2 border-t border-[#252745] flex flex-wrap items-center justify-between gap-2 text-[10px]">
              <div className="text-[#CBD5E1] truncate">
                {(userIsHome ? myScorers : oppScorers).join(' · ')}
              </div>
              {oppClubFriends.map((f) => (
                <span
                  key={f.slot.id}
                  className="px-2 py-0.5 rounded-full font-heading font-bold text-[#1A1A1A]"
                  style={{ backgroundColor: '#F5B429' }}
                >
                  AMIGO: #{f.slot.appearance_3d.shirtNumber}{' '}
                  {f.slot.last_name.toUpperCase()}
                </span>
              ))}
              <div className="text-[#CBD5E1] truncate text-right">
                {(userIsHome ? oppScorers : myScorers).join(' · ')}
              </div>
            </div>
          )}
        </div>

        {/* CAMPO TÁTICO 2D INTERATIVO */}
        <div className="px-3 sm:px-5 pt-3">
          <InteractiveMatchPitch
            homeClub={homeClub}
            awayClub={awayClub}
            userIsHome={userIsHome}
            userPosition={slot.position}
            userAppearance={slot.appearance_3d}
            minute={minute}
            momentum={momentum}
            playZone={currentZone}
            hasActivePlay={Boolean(activeQuestion)}
          />
        </div>

        {/* FINALIZAÇÕES + BARRA DE MOMENTUM */}
        <div className="px-4 sm:px-6 pt-3 space-y-2">
          <div
            className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-heading font-bold"
            style={{ backgroundColor: '#0E101E' }}
          >
            <span className="text-[#FFFFFF]">{homeShots}</span>
            <span className="text-[#8E93B5] text-[11px] uppercase tracking-wide">
              Finalizações
            </span>
            <span className="text-[#FFFFFF]">{awayShots}</span>
          </div>

          <div className="space-y-1">
            <div
              className="text-center text-[10px] sm:text-[11px] font-heading font-extrabold uppercase tracking-wider"
              style={{
                color:
                  userMomentum >= 15
                    ? '#818CF8'
                    : userMomentum <= -15
                    ? '#FB7185'
                    : '#9CA3C4',
              }}
            >
              {momentumLabel}
            </div>

            <div
              className="relative h-2.5 rounded-full overflow-hidden border"
              style={{
                background:
                  'linear-gradient(90deg, #9F384A 0%, #3E3A64 50%, #4E58C6 100%)',
                borderColor: '#252745',
              }}
            >
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full transition-all duration-300"
                style={{
                  left: `${knobLeftPct}%`,
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 0 10px rgba(255,255,255,0.85)',
                }}
              />
            </div>
          </div>
        </div>

        {/* CORPO INTERATIVO DA PARTIDA */}
        <div className="p-4 sm:p-5 space-y-3">
          {decisionConsequence && (
            <div
              className="px-3.5 py-2 rounded-xl border text-center text-xs font-heading font-bold"
              style={{
                backgroundColor: decisionConsequence.isError
                  ? '#26141B'
                  : '#102422',
                borderColor: decisionConsequence.isError
                  ? '#F43F5E'
                  : '#26D068',
                color: decisionConsequence.isError ? '#FDA4AF' : '#6EE7B7',
              }}
            >
              {decisionConsequence.text}
            </div>
          )}

          {/* LANCE INTERATIVO (3 OPÇÕES LADO A LADO COMO NA IMAGEM) */}
          {activeQuestion ? (
            <div className="space-y-3">
              <div className="text-center space-y-1">
                <span className="text-xs font-heading font-bold text-[#8E93B5] block">
                  {activeQuestion.minute}’
                </span>
                <p className="text-sm sm:text-base font-heading font-bold text-[#FFFFFF] max-w-2xl mx-auto leading-snug">
                  {activeQuestion.situation}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeQuestion.options.map((opt) => {
                  const pct = calculateCombinedOptionChance(opt);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectQuestionOption(opt)}
                      className="rounded-xl px-3.5 py-3 text-center transition-all hover:brightness-110 active:scale-[0.98] flex flex-col items-center justify-center gap-1 shadow-md"
                      style={{
                        backgroundColor: '#5B60EA',
                        boxShadow: '0 4px 14px rgba(91, 96, 234, 0.25)',
                      }}
                    >
                      <span className="font-heading font-bold text-xs sm:text-[13px] text-[#FFFFFF] leading-snug">
                        {opt.label}{' '}
                        <span className="font-medium text-[#E0E7FF]">
                          ({opt.skillLabels})
                        </span>
                      </span>
                      {chancesRevealed && (
                        <span
                          className="mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-heading font-extrabold"
                          style={{
                            backgroundColor: '#141528',
                            color: pct >= 65 ? '#4ADE80' : '#F5B429',
                          }}
                        >
                          {pct}% de chance
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : !isEnded ? (
            <div className="space-y-2.5">
              <div className="text-center space-y-1">
                <span className="text-xs font-heading font-bold text-[#8E93B5] block">
                  {minute}’
                </span>
                <p className="text-sm font-heading font-semibold text-[#FFFFFF]">
                  {latestLog?.text || 'Bola rolando em campo...'}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpeedMs(125)}
                  className="px-3 py-1 rounded-lg text-[11px] font-heading font-bold border transition-all"
                  style={{
                    backgroundColor: speedMs === 125 ? '#5B60EA' : '#1B1D34',
                    borderColor: speedMs === 125 ? '#818CF8' : '#2C2F52',
                    color: '#FFFFFF',
                  }}
                >
                  1x Normal
                </button>
                <button
                  type="button"
                  onClick={() => setSpeedMs(40)}
                  className="px-3 py-1 rounded-lg text-[11px] font-heading font-bold border transition-all"
                  style={{
                    backgroundColor: speedMs === 40 ? '#5B60EA' : '#1B1D34',
                    borderColor: speedMs === 40 ? '#818CF8' : '#2C2F52',
                    color: '#FFFFFF',
                  }}
                >
                  3x Rápido
                </button>
              </div>

              {logs.length > 1 && (
                <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                  {logs.slice(1, 5).map((ev, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-[11px] px-2.5 py-1 rounded-lg"
                      style={{ backgroundColor: '#181A30' }}
                    >
                      <span className="font-heading font-bold text-[#8E93B5] w-7 shrink-0">
                        {ev.minute}’
                      </span>
                      <GameIcon name={ev.icon} size={16} />
                      <span className="text-[#CBD5E1] truncate">{ev.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* RESUMO DE FIM DE JOGO */
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div
                  className="p-2.5 rounded-xl border"
                  style={{ backgroundColor: '#181A30', borderColor: '#292C4E' }}
                >
                  <span className="text-[11px] text-[#8E93B5] block">
                    Sua Nota
                  </span>
                  <span
                    className="font-heading font-extrabold text-xl"
                    style={{ color: '#4ADE80' }}
                  >
                    {matchRating}
                  </span>
                </div>
                <div
                  className="p-2.5 rounded-xl border"
                  style={{ backgroundColor: '#181A30', borderColor: '#292C4E' }}
                >
                  <span className="text-[11px] text-[#8E93B5] block">
                    Participação
                  </span>
                  <span
                    className="font-heading font-extrabold text-base"
                    style={{ color: '#F5B429' }}
                  >
                    {userGoals}G / {userAssists}A
                  </span>
                </div>
                <div
                  className="p-2.5 rounded-xl border"
                  style={{ backgroundColor: '#181A30', borderColor: '#292C4E' }}
                >
                  <span className="text-[11px] text-[#8E93B5] block">
                    Bônus / Forma
                  </span>
                  <span className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                    {winBonusCash > 0
                      ? `+R$ ${winBonusCash.toLocaleString('pt-BR')}`
                      : `-${energyLost}% forma`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onMatchFinished({
                    myClubGoals: myGoals,
                    oppClubGoals: oppGoals,
                    userGoals,
                    userAssists,
                    userCrosses,
                    userTackles,
                    userSaves,
                    userKeyPasses,
                    homeScorers: fixture.is_home ? myScorers : oppScorers,
                    awayScorers: fixture.is_home ? oppScorers : myScorers,
                    matchRating,
                    earnedSkillPoints,
                    winBonusCash,
                    energyLost,
                    sufferedInjury,
                    injuryText,
                    coachDelta: coachBonus + (won ? 2 : -1),
                    squadDelta: squadBonus + (userAssists > 0 ? 3 : 1),
                  })
                }
                className="w-full py-3.5 rounded-xl font-heading font-extrabold text-sm sm:text-base text-[#FFFFFF] transition-all hover:brightness-110"
                style={{
                  background:
                    'linear-gradient(90deg, #5D61EC 0%, #5256DF 100%)',
                }}
              >
                Concluir Partida
              </button>
            </div>
          )}

          {/* BOTÕES UTILITÁRIOS (Simular o resto | Revelar chances: comprar | Pedir substituição) */}
          {!isEnded && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSimulateRest}
                  className="sm:col-span-3 py-2.5 px-3 rounded-xl border font-heading font-bold text-xs text-[#CBD5E1] hover:text-[#FFFFFF] flex items-center justify-center gap-1.5 transition-all"
                  style={{
                    backgroundColor: '#1C1E35',
                    borderColor: '#2D3052',
                  }}
                >
                  <FastForward size={14} className="text-[#818CF8]" />
                  <span>Simular o resto</span>
                </button>

                <button
                  type="button"
                  disabled={chancesRevealed}
                  onClick={handleBuyRevealChances}
                  className="sm:col-span-6 py-2.5 px-4 rounded-xl font-heading font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all hover:brightness-105 disabled:opacity-85"
                  style={{
                    background: chancesRevealed
                      ? '#1B3A2C'
                      : 'linear-gradient(90deg, #F6CE5B 0%, #E79B21 100%)',
                    color: chancesRevealed ? '#6EE7B7' : '#1A1A1A',
                    border: chancesRevealed ? '1px solid #26D068' : 'none',
                  }}
                >
                  <Search size={14} />
                  <span>
                    {chancesRevealed
                      ? 'Chances reveladas neste jogo'
                      : `Revelar chances: comprar (R$ ${REVEAL_CHANCES_COST})`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={subbedOut}
                  onClick={handleRequestSub}
                  className="sm:col-span-3 py-2.5 px-3 rounded-xl border font-heading font-bold text-xs text-[#CBD5E1] hover:text-[#FFFFFF] flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                  style={{
                    backgroundColor: '#1C1E35',
                    borderColor: '#2D3052',
                  }}
                >
                  <Users size={14} className="text-[#818CF8]" />
                  <span>{subbedOut ? 'No banco' : 'Pedir substituição'}</span>
                </button>
              </div>

              {/* BARRA DE ENERGIA */}
              <div className="flex items-center gap-3 px-1">
                <div className="flex items-center gap-1 text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#8E93B5] shrink-0">
                  <Zap size={12} className="text-[#818CF8]" fill="#818CF8" />
                  <span>ENERGIA</span>
                </div>
                <div
                  className="flex-1 h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: '#1E213A' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(0, Math.min(100, liveEnergy))}%`,
                      background:
                        liveEnergy >= 60
                          ? 'linear-gradient(90deg, #22C55E 0%, #4ADE80 100%)'
                          : liveEnergy >= 35
                          ? 'linear-gradient(90deg, #F59E0B 0%, #FBBF24 100%)'
                          : 'linear-gradient(90deg, #EF4444 0%, #FB7185 100%)',
                    }}
                  />
                </div>
                <span className="text-xs font-heading font-bold text-[#FFFFFF] w-9 text-right shrink-0">
                  {Math.round(liveEnergy)}%
                </span>
              </div>

              {/* BOTÕES TÁTICOS: RECUAR | EQUILIBRADO | PRESSIONAR */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {
                      id: 'retreat',
                      label: 'Recuar',
                      icon: Shield,
                      activeColor: '#3B82F6',
                    },
                    {
                      id: 'balanced',
                      label: 'Equilibrado',
                      icon: Scale,
                      activeColor: '#6366F1',
                    },
                    {
                      id: 'press',
                      label: 'Pressionar',
                      icon: Flame,
                      activeColor: '#EA7818',
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tactic === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onPlaySound('click');
                        setTactic(item.id);
                      }}
                      className="py-2.5 px-3 rounded-xl border font-heading font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      style={{
                        backgroundColor: active ? item.activeColor : '#1C1E35',
                        borderColor: active ? item.activeColor : '#2C2F52',
                        color: '#FFFFFF',
                      }}
                    >
                      <Icon size={14} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
