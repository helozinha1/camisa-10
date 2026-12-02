import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Megaphone,
  MessageCircle,
  Newspaper,
  Repeat2,
  TrendingUp,
} from 'lucide-react';
import { ClubCrest } from '../components/ui/ClubCrest';
import { CLUBS, COUNTRIES } from '../data/items/clubsData';
import { getCurrentRoundPostKey } from '../hooks/useCareerEngine';
import { CareerSlot, FanReplyOption } from '../types/game';

interface SocialNetworkTabProps {
  slot: CareerSlot;
  onPublishPost: (type: 'training' | 'fans' | 'luxury' | 'derby') => void;
  onReplyComment: (
    postId: string,
    commentId: string,
    option: FanReplyOption
  ) => void;
  onLikeOrRepostComment: (
    postId: string,
    commentId: string,
    action: 'like' | 'repost'
  ) => void;
}

function formatCompactNum(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace('.', ',')} mi`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1).replace('.', ',')} mil`;
  }
  return n.toLocaleString('pt-BR');
}

const MiniPlayerPortrait: React.FC<{
  skinColor: string;
  hairColor: string;
  primaryColor: string;
  secondaryColor: string;
  flagUrl: string;
}> = ({ skinColor, hairColor, primaryColor, secondaryColor, flagUrl }) => (
  <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0">
    <div
      className="w-full h-full rounded-full border-2 overflow-hidden flex items-center justify-center shadow-md"
      style={{
        borderColor: '#B7FF00',
        background: 'radial-gradient(circle at 50% 35%, #243326 0%, #111512 100%)',
      }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Camisa listrada */}
        <path
          d="M 10 64 C 12 45, 52 45, 54 64 Z"
          fill={primaryColor || '#1B5E20'}
        />
        <rect
          x="22"
          y="46"
          width="6"
          height="18"
          fill={secondaryColor || '#FFFFFF'}
          opacity="0.85"
        />
        <rect
          x="36"
          y="46"
          width="6"
          height="18"
          fill={secondaryColor || '#FFFFFF'}
          opacity="0.85"
        />
        {/* Pescoço */}
        <rect x="27" y="38" width="10" height="10" rx="4" fill={skinColor} />
        {/* Cabeça estilizada */}
        <rect x="20" y="16" width="24" height="25" rx="9" fill={skinColor} />
        {/* Cabelo */}
        <path
          d="M 19 24 C 19 11, 45 11, 45 24 C 42 18, 22 18, 19 24 Z"
          fill={hairColor || '#18181B'}
        />
        {/* Olhos + sorriso */}
        <circle cx="27" cy="27" r="2" fill="#111111" />
        <circle cx="37" cy="27" r="2" fill="#111111" />
        <path
          d="M 27 34 Q 32 38 37 34"
          fill="none"
          stroke="#111111"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
    <img
      src={flagUrl}
      alt="País"
      className="absolute -bottom-0.5 -right-0.5 w-6 h-4 rounded-sm object-cover border border-[#1A1A1A] shadow"
    />
  </div>
);

export const SocialNetworkTab: React.FC<SocialNetworkTabProps> = ({
  slot,
  onPublishPost,
  onReplyComment,
  onLikeOrRepostComment,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'news' | 'social'>('news');
  const [isPostComposerOpen, setIsPostComposerOpen] = useState(false);
  const [openReplyForComment, setOpenReplyForComment] = useState<
    Record<string, boolean>
  >({});

  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const countryInfo =
    COUNTRIES.find(
      (c) => c.code === (slot.national_team_code || slot.nationality || 'br')
    ) || COUNTRIES[0];

  const handle = `@${slot.first_name
    .toLowerCase()
    .replace(/\s+/g, '')}${slot.last_name.toLowerCase().replace(/\s+/g, '')}`;
  const posts = slot.social_posts || [];
  const alreadyPostedThisRound =
    slot.last_post_round_key === getCurrentRoundPostKey(slot);

  const unrepliedCount = useMemo(() => {
    let count = 0;
    for (const p of posts) {
      for (const c of p.comments) {
        if (c.replyOptions && c.replyOptions.length > 0 && !c.repliedText) {
          count += 1;
        }
      }
    }
    return count;
  }, [posts]);

  const latestGain =
    posts[0]?.followersGained || Math.max(120, Math.round(slot.followers * 0.04));

  // Monta feed de notícias esportivas a partir das partidas e diário da carreira
  const newsArticles = useMemo(() => {
    const items: Array<{
      id: string;
      dateHeader: string;
      relativeTime: string;
      tag: string;
      tagIsHighlight?: boolean;
      headline: string;
      summary: string;
      likes: number;
      comments: number;
      reposts: number;
    }> = [];

    const matches = slot.match_history_log || [];
    matches.slice(0, 5).forEach((m, idx) => {
      const userWon =
        (m.home_club_id === club.id && m.home_goals > m.away_goals) ||
        (m.away_club_id === club.id && m.away_goals > m.home_goals);
      const userLost =
        (m.home_club_id === club.id && m.home_goals < m.away_goals) ||
        (m.away_club_id === club.id && m.away_goals < m.home_goals);
      const oppName =
        m.home_club_id === club.id ? m.away_club_name : m.home_club_name;

      const headline = userWon
        ? `${club.name} vence o ${oppName} e ganha confiança`
        : userLost
        ? `${club.name} perde para o ${oppName} por ${m.home_goals} a ${m.away_goals}`
        : `${club.name} empata com o ${oppName} em ${m.home_goals} x ${m.away_goals}`;

      const perfPart =
        m.user_goals > 0 || m.user_assists > 0
          ? ` ${slot.first_name} ${slot.last_name} marcou ${m.user_goals} gol(s) e deu ${m.user_assists} assistência(s).`
          : ` Nota da partida: ${m.user_rating || 'Poupado'}.`;

      const baseReach = Math.max(800, Math.round(slot.followers * (0.42 - idx * 0.04)));

      items.push({
        id: `news-m-${m.id}`,
        dateHeader: idx === 0 ? 'HOJE' : m.dateLabel.toUpperCase(),
        relativeTime: idx === 0 ? 'hoje' : `rodada ${m.round}`,
        tag: idx === 0 ? 'PARTIDA' : 'RODADA',
        tagIsHighlight: idx === 1,
        headline,
        summary: `Pela ${m.round}ª rodada (${m.competition}), placar final de ${m.home_goals} x ${m.away_goals}.${perfPart}`,
        likes: baseReach,
        comments: Math.max(40, Math.round(baseReach * 0.07)),
        reposts: Math.max(25, Math.round(baseReach * 0.05)),
      });
    });

    (slot.event_feed || []).slice(0, 4).forEach((ev, idx) => {
      const baseReach = Math.max(550, Math.round(slot.followers * (0.28 - idx * 0.03)));
      items.push({
        id: `news-ev-${ev.id}`,
        dateHeader: idx === 0 && items.length === 0 ? 'HOJE' : `DIA ${ev.day || 8}/${ev.month}`,
        relativeTime: `há ${idx + 2} dias`,
        tag: (ev.badgeText || ev.category || 'NOTÍCIA').toUpperCase(),
        tagIsHighlight: ev.isPositive !== false,
        headline: ev.title,
        summary: ev.description,
        likes: baseReach,
        comments: Math.max(24, Math.round(baseReach * 0.06)),
        reposts: Math.max(15, Math.round(baseReach * 0.04)),
      });
    });

    return items;
  }, [slot.match_history_log, slot.event_feed, slot.followers, slot.first_name, slot.last_name, club.id, club.name]);

  const handleChoosePost = (type: 'training' | 'fans' | 'luxury' | 'derby') => {
    onPublishPost(type);
    setIsPostComposerOpen(false);
    setActiveSubTab('social');
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* HERO BANNER DO PERFIL (Paleta oficial do site) */}
      <div
        className="rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-lg"
        style={{
          background:
            'linear-gradient(90deg, #1B5E20 0%, #154919 60%, #122E15 100%)',
          borderColor: '#B7FF00',
        }}
      >
        <div className="flex items-center gap-4 min-w-0">
          <MiniPlayerPortrait
            skinColor={slot.appearance_3d.skinColor}
            hairColor={slot.appearance_3d.hairColor}
            primaryColor={club.primary_color}
            secondaryColor={club.secondary_color}
            flagUrl={countryInfo.flagUrl}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#FFFFFF] truncate">
                {slot.first_name} {slot.last_name}
              </h2>
              <CheckCircle2
                size={18}
                style={{ color: '#B7FF00' }}
                className="shrink-0"
              />
            </div>
            <p className="text-xs sm:text-sm text-[#D4F5CE] font-medium truncate">
              {handle} <span className="mx-1">·</span> {club.name}
            </p>
          </div>
        </div>

        <div className="text-right ml-auto">
          <div className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FFFFFF] leading-none">
            {formatCompactNum(slot.followers)}
          </div>
          <div className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#D4F5CE] mt-1">
            SEGUIDORES
          </div>
          <div className="inline-flex items-center gap-1 text-xs font-heading font-extrabold text-[#B7FF00] mt-0.5">
            <TrendingUp size={12} />
            <span>+{latestGain.toLocaleString('pt-BR')}</span>
          </div>
        </div>
      </div>

      {/* 2 ABAS: NOTÍCIAS | REDES SOCIAIS */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveSubTab('news')}
          className="py-3 px-4 rounded-xl border font-heading font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
          style={{
            backgroundColor: activeSubTab === 'news' ? '#B7FF00' : '#161616',
            borderColor: activeSubTab === 'news' ? '#B7FF00' : '#1B5E20',
            color: activeSubTab === 'news' ? '#1A1A1A' : '#FFFFFF',
          }}
        >
          <Newspaper size={16} />
          <span>Notícias</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('social')}
          className="relative py-3 px-4 rounded-xl border font-heading font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
          style={{
            backgroundColor: activeSubTab === 'social' ? '#B7FF00' : '#161616',
            borderColor: activeSubTab === 'social' ? '#B7FF00' : '#1B5E20',
            color: activeSubTab === 'social' ? '#1A1A1A' : '#FFFFFF',
          }}
        >
          <MessageCircle size={16} />
          <span>Redes sociais</span>
          {unrepliedCount > 0 && (
            <span
              className="absolute right-3 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-heading font-extrabold"
              style={{
                backgroundColor:
                  activeSubTab === 'social' ? '#1A1A1A' : '#EF4444',
                color: '#FFFFFF',
              }}
            >
              {unrepliedCount}
            </span>
          )}
        </button>
      </div>

      {/* FAIXA: FALE COM A TORCIDA + BOTÃO POSTAR */}
      <div
        className="rounded-2xl border p-4 space-y-3"
        style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#1B5E20', borderColor: '#B7FF00' }}
            >
              <Megaphone size={18} className="text-[#B7FF00]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                Fale com a torcida
              </h3>
              <p className="text-xs text-[#B3B3B3]">
                {alreadyPostedThisRound
                  ? 'Você já postou nesta rodada! Jogue ou poupe para liberar novo post.'
                  : '1 post por partida: escolha entre ser respeitoso, confiante ou provocador.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={alreadyPostedThisRound}
            onClick={() => setIsPostComposerOpen((v) => !v)}
            className="px-6 py-2.5 rounded-xl font-heading font-extrabold text-xs sm:text-sm transition-all disabled:opacity-45"
            style={{
              backgroundColor: alreadyPostedThisRound ? '#262626' : '#B7FF00',
              color: alreadyPostedThisRound ? '#8E8E8E' : '#1A1A1A',
            }}
          >
            {alreadyPostedThisRound
              ? 'Postado'
              : isPostComposerOpen
              ? 'Fechar'
              : 'Postar'}
          </button>
        </div>

        {/* Seletor de Estilo de Post (abre ao clicar em Postar) */}
        {isPostComposerOpen && !alreadyPostedThisRound && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-[#1B5E20]">
            <button
              type="button"
              onClick={() => handleChoosePost('fans')}
              className="p-3 rounded-xl border text-left hover:border-[#B7FF00] transition-all"
              style={{ backgroundColor: '#111111', borderColor: '#1B5E20' }}
            >
              <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block">
                Respeitoso (Elenco & Fãs)
              </span>
              <span className="text-[11px] text-[#B7FF00] font-semibold">
                +4% Elenco · +4% Torcida
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleChoosePost('training')}
              className="p-3 rounded-xl border text-left hover:border-[#B7FF00] transition-all"
              style={{ backgroundColor: '#111111', borderColor: '#1B5E20' }}
            >
              <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block">
                Confiante (Foco no Treino)
              </span>
              <span className="text-[11px] text-[#B7FF00] font-semibold">
                +3% Treinador · -5% Forma
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleChoosePost('derby')}
              className="p-3 rounded-xl border text-left hover:border-[#FFEA00] transition-all"
              style={{ backgroundColor: '#111111', borderColor: '#1B5E20' }}
            >
              <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block">
                Provocador (Clima de Jogo)
              </span>
              <span className="text-[11px] text-[#FFEA00] font-semibold">
                +3% Torcida · ++Seguidores
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleChoosePost('luxury')}
              className="p-3 rounded-xl border text-left hover:border-[#FFEA00] transition-all"
              style={{ backgroundColor: '#111111', borderColor: '#1B5E20' }}
            >
              <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block">
                Ostentar Estilo
              </span>
              <span className="text-[11px] text-[#FFEA00] font-semibold">
                +4% Fama · -2% Treinador
              </span>
            </button>
          </div>
        )}
      </div>

      {/* CONTEÚDO DA ABA 1: NOTÍCIAS (EXATAMENTE COMO NA IMAGEM 4) */}
      {activeSubTab === 'news' ? (
        <div className="space-y-3.5">
          {newsArticles.map((art, index) => {
            const isHeadline = index === 0;
            if (isHeadline) {
              return (
                <div
                  key={art.id}
                  className="rounded-2xl border p-5 space-y-3 shadow-lg"
                  style={{
                    background:
                      'linear-gradient(135deg, #1B5E20 0%, #123D16 100%)',
                    borderColor: '#B7FF00',
                  }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase tracking-wider"
                      style={{ backgroundColor: '#FFEA00', color: '#1A1A1A' }}
                    >
                      MANCHETE
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase tracking-wider"
                      style={{
                        backgroundColor: 'rgba(17, 17, 17, 0.55)',
                        color: '#FFFFFF',
                      }}
                    >
                      {art.tag}
                    </span>
                  </div>

                  <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-[#FFFFFF] leading-snug">
                    {art.headline}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#E5F7E3] leading-relaxed">
                    {art.summary}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-[#D4F5CE] pt-1">
                    <span
                      className="px-1.5 py-0.5 rounded font-heading font-extrabold text-[10px]"
                      style={{ backgroundColor: '#111111', color: '#B7FF00' }}
                    >
                      RB
                    </span>
                    <strong className="text-[#FFFFFF]">
                      Rádio Bola Rolando
                    </strong>
                    <span>·</span>
                    <span>{art.relativeTime}</span>
                  </div>

                  <div className="flex items-center gap-5 pt-1 text-xs font-heading font-bold text-[#E5F7E3]">
                    <span className="inline-flex items-center gap-1.5">
                      <Heart size={14} className="text-[#FFEA00]" />
                      {formatCompactNum(art.likes)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle size={14} className="text-[#B7FF00]" />
                      {formatCompactNum(art.comments)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Repeat2 size={14} className="text-[#B7FF00]" />
                      {formatCompactNum(art.reposts)}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={art.id}
                className="rounded-2xl border p-5 space-y-2.5 shadow-md"
                style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
              >
                <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#8E8E8E]">
                  {art.dateHeader}
                </span>

                <div className="flex items-center gap-2 text-xs">
                  <span
                    className="px-1.5 py-0.5 rounded font-heading font-extrabold text-[10px]"
                    style={{ backgroundColor: '#1B5E20', color: '#B7FF00' }}
                  >
                    RB
                  </span>
                  <strong className="font-heading font-bold text-[#FFFFFF]">
                    Rádio Bola Rolando
                  </strong>
                  <CheckCircle2 size={13} className="text-[#B7FF00]" />
                  <span className="text-[#8E8E8E]">· {art.relativeTime}</span>
                </div>

                <div>
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: art.tagIsHighlight
                        ? '#FFEA00'
                        : '#1B5E20',
                      color: art.tagIsHighlight ? '#1A1A1A' : '#B7FF00',
                    }}
                  >
                    {art.tag}
                  </span>
                </div>

                <h4 className="font-heading font-extrabold text-base text-[#FFFFFF] leading-snug">
                  {art.headline}
                </h4>

                <p className="text-xs text-[#B3B3B3] leading-relaxed">
                  {art.summary}
                </p>

                <div className="flex items-center gap-5 pt-1 text-xs font-heading font-bold text-[#A3A3A3]">
                  <span className="inline-flex items-center gap-1.5">
                    <Heart size={13} className="text-[#B7FF00]" />
                    {formatCompactNum(art.likes)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageCircle size={13} className="text-[#B7FF00]" />
                    {formatCompactNum(art.comments)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Repeat2 size={13} className="text-[#B7FF00]" />
                    {formatCompactNum(art.reposts)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* CONTEÚDO DA ABA 2: REDES SOCIAIS (POSTS + COMENTÁRIOS INTERATIVOS) */
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl border p-5 space-y-4 shadow-md"
              style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
            >
              {/* Cabeçalho do Post */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ClubCrest club={club} size={38} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-heading font-extrabold text-sm text-[#FFFFFF] truncate">
                        {handle}
                      </span>
                      <CheckCircle2 size={14} className="text-[#B7FF00] shrink-0" />
                    </div>
                    <span className="text-[11px] text-[#B3B3B3] block truncate">
                      {post.dateLabel} · {post.tag}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-heading font-extrabold text-[#B7FF00] shrink-0">
                  +{post.followersGained.toLocaleString('pt-BR')} fãs
                </span>
              </div>

              <p className="text-sm sm:text-base font-medium text-[#FFFFFF] leading-relaxed">
                {post.caption}
              </p>

              {/* Comentários dos seguidores */}
              <div className="space-y-2.5 pt-1">
                {post.comments.map((c, idx) => {
                  const cid = c.id || `c-${idx}`;
                  const replyDrawerKey = `${post.id}_${cid}`;
                  const isReplyOpen = openReplyForComment[replyDrawerKey];

                  return (
                    <div
                      key={cid}
                      className="p-3.5 rounded-xl border space-y-2.5"
                      style={{
                        backgroundColor: '#111111',
                        borderColor: '#1B5E20',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-xs sm:text-sm min-w-0">
                          <strong className="font-heading text-[#B7FF00]">
                            {c.handle}
                          </strong>{' '}
                          <span className="text-[11px] text-[#8E8E8E]">
                            ({c.author})
                          </span>
                          <p className="text-[#FFFFFF] mt-0.5">{c.text}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onLikeOrRepostComment(post.id, cid, 'like')
                          }
                          className="flex flex-col items-center shrink-0"
                          title="Curtir comentário (+1% Torcida)"
                        >
                          <Heart
                            size={18}
                            style={{
                              color: c.likedByPlayer ? '#FFEA00' : '#A3A3A3',
                            }}
                            fill={c.likedByPlayer ? '#FFEA00' : 'none'}
                          />
                          <span className="text-[10px] font-heading font-bold text-[#B3B3B3] mt-0.5">
                            {(c.likesCount || 15) + (c.likedByPlayer ? 1 : 0)}
                          </span>
                        </button>
                      </div>

                      {c.repliedText ? (
                        <div
                          className="pl-3 border-l-2 space-y-1 text-xs"
                          style={{ borderColor: '#B7FF00' }}
                        >
                          <p className="text-[#FFFFFF]">
                            <strong className="text-[#FFEA00]">
                              {handle}:
                            </strong>{' '}
                            {c.repliedText}
                          </p>
                          {c.replyRewardText && (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-[#1B5E20] text-[#B7FF00] font-heading font-bold text-[10px]">
                              {c.replyRewardText}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {c.replyOptions && c.replyOptions.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setOpenReplyForComment((prev) => ({
                                  ...prev,
                                  [replyDrawerKey]: !prev[replyDrawerKey],
                                }))
                              }
                              className="text-xs font-heading font-extrabold text-[#B7FF00] hover:underline"
                            >
                              {isReplyOpen ? 'Fechar opções' : 'Responder fã'}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={c.repostedByPlayer}
                            onClick={() =>
                              onLikeOrRepostComment(post.id, cid, 'repost')
                            }
                            className="inline-flex items-center gap-1 text-xs font-heading font-bold transition-colors disabled:opacity-60"
                            style={{
                              color: c.repostedByPlayer
                                ? '#FFEA00'
                                : '#A3A3A3',
                            }}
                          >
                            <Repeat2 size={13} />
                            <span>
                              {c.repostedByPlayer
                                ? 'Republicado'
                                : 'Republicar (+Fama)'}
                            </span>
                          </button>
                        </div>
                      )}

                      {isReplyOpen && c.replyOptions && !c.repliedText && (
                        <div className="space-y-2 pt-2 border-t border-[#1B5E20]">
                          {c.replyOptions.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                onReplyComment(post.id, cid, opt);
                                setOpenReplyForComment((prev) => ({
                                  ...prev,
                                  [replyDrawerKey]: false,
                                }));
                              }}
                              className="w-full p-2.5 rounded-xl border text-left flex flex-wrap items-center justify-between gap-2 hover:border-[#B7FF00] transition-all"
                              style={{
                                backgroundColor: '#161616',
                                borderColor: '#1B5E20',
                              }}
                            >
                              <span className="font-heading font-bold text-xs text-[#FFFFFF]">
                                {opt.label}
                              </span>
                              <span
                                className="text-[11px] font-heading font-extrabold"
                                style={{
                                  color: opt.isPositive ? '#B7FF00' : '#FFEA00',
                                }}
                              >
                                {opt.rewardText}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
