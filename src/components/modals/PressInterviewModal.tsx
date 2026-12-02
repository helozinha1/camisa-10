import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GameIcon } from '../ui/GameIcon';

export interface PressInterviewOption {
  label: string;
  quote: string;
  rewardText: string;
  isPositive: boolean;
  coachDelta: number;
  squadDelta: number;
  fansDelta: number;
  fameDelta: number;
  followersDelta: number;
}

export interface PressInterviewContext {
  clubName: string;
  oppName: string;
  competition: string;
  scoreText: string;
  won: boolean;
  userGoals: number;
  userAssists: number;
  matchRating: number;
  playerName: string;
}

interface PressInterviewModalProps {
  context: PressInterviewContext | null;
  onComplete: (result: {
    coachDelta: number;
    squadDelta: number;
    fansDelta: number;
    fameDelta: number;
    followersDelta: number;
    headline: string;
    quote: string;
  }) => void;
}

export const PressInterviewModal: React.FC<PressInterviewModalProps> = ({
  context,
  onComplete,
}) => {
  const [step, setStep] = useState<0 | 1>(0);
  const [accumulated, setAccumulated] = useState({
    coachDelta: 0,
    squadDelta: 0,
    fansDelta: 0,
    fameDelta: 0,
    followersDelta: 0,
    lastQuote: '',
  });

  const questions = useMemo(() => {
    if (!context) return [];
    const {
      clubName,
      oppName,
      competition,
      won,
      userGoals,
      matchRating,
      playerName,
    } = context;

    const q1Text = won
      ? userGoals > 0
        ? `${playerName}, grande atuação e gol decisivo contra o ${oppName} pela ${competition}! A torcida já pede seu nome na seleção. Qual o sentimento?`
        : `${playerName}, vitória pesada do ${clubName} sobre o ${oppName} (Nota ${matchRating}). Esse grupo tem fôlego para levantar a taça?`
      : `${playerName}, resultado duro contra o ${oppName} hoje na ${competition}. O que faltou para o ${clubName} sair com a vitória?`;

    const q1Options: PressInterviewOption[] = won
      ? [
          {
            label: 'Exaltar o trabalho coletivo e a comissão técnica (Humilde)',
            quote:
              'Os três pontos são do grupo todo e do trabalho diário do mister no CT.',
            rewardText: '+4% Treinador • +4% Elenco • +900 Seguidores',
            isPositive: true,
            coachDelta: 4,
            squadDelta: 4,
            fansDelta: 2,
            fameDelta: 2,
            followersDelta: 900,
          },
          {
            label: 'Mandar recado aos rivais e prometer títulos (Ousado)',
            quote:
              'Quando o time entra ligado assim, ninguém segura a gente nessa competição!',
            rewardText: '+5% Torcida • +5% Fama • +2.400 Seguidores',
            isPositive: true,
            coachDelta: -1,
            squadDelta: 1,
            fansDelta: 5,
            fameDelta: 5,
            followersDelta: 2400,
          },
          {
            label: 'Cobrar pés no chão e foco no próximo jogo (Focado)',
            quote:
              'Vitória importante, mas campeonato longo se vence jogo a jogo.',
            rewardText: '+5% Treinador • +3% Fama • +1.100 Seguidores',
            isPositive: true,
            coachDelta: 5,
            squadDelta: 2,
            fansDelta: 2,
            fameDelta: 3,
            followersDelta: 1100,
          },
        ]
      : [
          {
            label: 'Assumir responsabilidade com o grupo e pedir apoio da torcida',
            quote:
              'Faltou detalhe na hora decisiva. Vamos trabalhar duro para dar a resposta no próximo jogo.',
            rewardText: '+4% Elenco • +4% Torcida • +800 Seguidores',
            isPositive: true,
            coachDelta: 3,
            squadDelta: 4,
            fansDelta: 4,
            fameDelta: 2,
            followersDelta: 800,
          },
          {
            label: 'Reclamar da arbitragem e do calendário apertado (Polêmico)',
            quote:
              'Critério estranho hoje em campo, assim fica difícil jogar futebol.',
            rewardText: '+2.600 Seguidores • +4% Fama • -3% Treinador',
            isPositive: false,
            coachDelta: -3,
            squadDelta: 2,
            fansDelta: 1,
            fameDelta: 4,
            followersDelta: 2600,
          },
          {
            label: 'Blindar o vestiário e manter discurso curto',
            quote:
              'O que acontece em campo resolvemos dentro do vestiário.',
            rewardText: '+3% Treinador • +3% Elenco • +600 Seguidores',
            isPositive: true,
            coachDelta: 3,
            squadDelta: 3,
            fansDelta: 1,
            fameDelta: 1,
            followersDelta: 600,
          },
        ];

    const q2Text = `Sobre a reta decisiva da temporada no ${clubName}, como você avalia seu momento pessoal e seu futuro?`;
    const q2Options: PressInterviewOption[] = [
      {
        label: 'Declarar amor ao clube e foco total em conquistar troféus aqui',
        quote:
          `Estou 100% comprometido com a camisa do ${clubName} e quero entrar para a galeria de campeões.`,
        rewardText: '+5% Torcida • +3% Treinador • +1.500 Seguidores',
        isPositive: true,
        coachDelta: 3,
        squadDelta: 2,
        fansDelta: 5,
        fameDelta: 2,
        followersDelta: 1500,
      },
      {
        label: 'Dizer que sonha com a Seleção e os maiores palcos do mundo',
        quote:
          'Todo jogador trabalha para estar na Seleção e disputar os maiores títulos do planeta.',
        rewardText: '+5% Fama • +2.200 Seguidores',
        isPositive: true,
        coachDelta: 0,
        squadDelta: 0,
        fansDelta: 2,
        fameDelta: 5,
        followersDelta: 2200,
      },
      {
        label: 'Brincar na zona mista e agradecer aos fãs das redes sociais',
        quote:
          'A resenha lá no InstaFut tá gigante, obrigado pelo carinho de todo mundo!',
        rewardText: '+1.800 Seguidores • +3% Fama • +3% Torcida',
        isPositive: true,
        coachDelta: 0,
        squadDelta: 2,
        fansDelta: 3,
        fameDelta: 3,
        followersDelta: 1800,
      },
    ];

    return [
      { reporter: 'Repórter de Campo • TV Esporte', text: q1Text, options: q1Options },
      { reporter: 'Mesa Redonda • Zona Mista', text: q2Text, options: q2Options },
    ];
  }, [context]);

  if (!context || questions.length === 0) return null;

  const currentQ = questions[step];

  const handlePick = (opt: PressInterviewOption) => {
    const nextAcc = {
      coachDelta: accumulated.coachDelta + opt.coachDelta,
      squadDelta: accumulated.squadDelta + opt.squadDelta,
      fansDelta: accumulated.fansDelta + opt.fansDelta,
      fameDelta: accumulated.fameDelta + opt.fameDelta,
      followersDelta: accumulated.followersDelta + opt.followersDelta,
      lastQuote: opt.quote,
    };

    if (step === 0) {
      setAccumulated(nextAcc);
      setStep(1);
    } else {
      const headline = `${context.playerName} na Zona Mista (${context.scoreText})`;
      setStep(0);
      setAccumulated({
        coachDelta: 0,
        squadDelta: 0,
        fansDelta: 0,
        fameDelta: 0,
        followersDelta: 0,
        lastQuote: '',
      });
      onComplete({
        ...nextAcc,
        headline,
        quote: opt.quote,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/85 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl bg-[#1A1A1A] rounded-[24px] border-2 border-[#FFEA00] overflow-hidden"
      >
        <div className="bg-[#1B5E20] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#1A1A1A] border border-[#FFEA00] flex items-center justify-center shrink-0">
              <GameIcon name="icon-microphone" size={26} />
            </div>
            <div>
              <span className="text-[11px] font-heading font-extrabold text-[#FFEA00] uppercase block">
                ENTREVISTA COLETIVA • JOGO IMPORTANTE
              </span>
              <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                {context.scoreText} • {context.competition}
              </h3>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FFEA00] text-[#1A1A1A] text-xs font-heading font-extrabold">
            {step + 1}/2
          </span>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] space-y-1.5">
            <span className="text-[11px] font-heading font-extrabold text-[#B7FF00] uppercase block">
              {currentQ.reporter}
            </span>
            <p className="text-sm font-medium text-[#FFFFFF] leading-relaxed">
              “{currentQ.text}”
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-heading font-bold text-[#FFEA00] uppercase block">
              Sua declaração aos microfones:
            </span>
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePick(opt)}
                className="w-full p-3.5 rounded-2xl bg-[#1A1A1A] hover:bg-[#1B5E20] border border-[#1B5E20] hover:border-[#B7FF00] text-left transition-all space-y-1"
              >
                <span className="font-heading font-extrabold text-sm text-[#FFFFFF] block">
                  {opt.label}
                </span>
                <span className="text-xs text-[#FFFFFF]/80 italic block">
                  “{opt.quote}”
                </span>
                <span className="text-[11px] font-heading font-bold text-[#B7FF00] block">
                  {opt.rewardText}
                </span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
