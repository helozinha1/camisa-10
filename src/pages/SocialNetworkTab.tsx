import React, { useState } from 'react';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS } from '../data/items/clubsData';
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

export const SocialNetworkTab: React.FC<SocialNetworkTabProps> = ({
  slot,
  onPublishPost,
  onReplyComment,
  onLikeOrRepostComment,
}) => {
  const [openReplyForComment, setOpenReplyForComment] = useState<
    Record<string, boolean>
  >({});

  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const handle = `@${slot.last_name
    .toLowerCase()
    .replace(/\s+/g, '')}${slot.appearance_3d.shirtNumber}.oficial`;
  const posts = slot.social_posts || [];
  const alreadyPostedThisRound =
    slot.last_post_round_key === getCurrentRoundPostKey(slot);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* PERFIL ESTILO INSTAGRAM */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b-2 border-[#1B5E20]">
        <div className="flex items-center gap-5">
          <div className="p-1 rounded-full bg-gradient-to-tr from-[#FFEA00] to-[#B7FF00]">
            <div className="w-20 h-20 rounded-full bg-[#1A1A1A] flex items-center justify-center p-2">
              <ClubCrest club={club} size={56} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
                {handle}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#B7FF00] text-[#1A1A1A] font-heading font-extrabold text-[10px]">
                VERIFICADO
              </span>
            </div>
            <p className="font-heading font-bold text-sm text-[#FFFFFF] mt-0.5">
              {slot.first_name} {slot.last_name.toUpperCase()} • #{slot.appearance_3d.shirtNumber}
            </p>
            <p className="text-xs text-[#FFFFFF]">
              Atleta Oficial {club.name} ({club.league})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-8 text-center">
          <div>
            <strong className="font-heading font-extrabold text-xl text-[#FFFFFF] block">
              {posts.length}
            </strong>
            <span className="text-xs text-[#FFFFFF]">Posts</span>
          </div>
          <div>
            <strong className="font-heading font-extrabold text-xl text-[#B7FF00] block">
              {slot.followers.toLocaleString('pt-BR')}
            </strong>
            <span className="text-xs text-[#FFFFFF]">Seguidores</span>
          </div>
          <div>
            <strong className="font-heading font-extrabold text-xl text-[#FFEA00] block">
              {slot.attributes.fama}%
            </strong>
            <span className="text-xs text-[#FFFFFF]">Engajamento</span>
          </div>
        </div>
      </div>

      {/* BARRA DE NOVO POST / STORY (1 POR RODADA) */}
      <div className="space-y-3 pb-6 border-b border-[#1B5E20]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-heading font-bold uppercase text-[#FFFFFF] block">
            Publicar no Feed do InstaFut (Limite: 1 post por rodada):
          </span>
          {alreadyPostedThisRound && (
            <span className="px-3 py-1 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[11px]">
              Você já postou nesta rodada! Jogue ou poupe para liberar novo post.
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            disabled={alreadyPostedThisRound}
            onClick={() => onPublishPost('training')}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              alreadyPostedThisRound
                ? 'bg-[#1A1A1A] border-[#1B5E20] opacity-45 cursor-not-allowed'
                : 'bg-[#1A1A1A] hover:bg-[#1B5E20] border-[#1B5E20] hover:border-[#B7FF00]'
            }`}
          >
            <GameIcon name="icon-boot" size={28} />
            <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block mt-1.5">
              Foto no Treino
            </span>
            <span className="text-[11px] text-[#B7FF00] font-semibold">
              +3% Treinador • -5% Energia
            </span>
          </button>

          <button
            type="button"
            disabled={alreadyPostedThisRound}
            onClick={() => onPublishPost('fans')}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              alreadyPostedThisRound
                ? 'bg-[#1A1A1A] border-[#1B5E20] opacity-45 cursor-not-allowed'
                : 'bg-[#1A1A1A] hover:bg-[#1B5E20] border-[#1B5E20] hover:border-[#B7FF00]'
            }`}
          >
            <GameIcon name="icon-fans" size={28} />
            <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block mt-1.5">
              Foto c/ Elenco & Fãs
            </span>
            <span className="text-[11px] text-[#B7FF00] font-semibold">
              +4% Elenco • +4% Torcida
            </span>
          </button>

          <button
            type="button"
            disabled={alreadyPostedThisRound}
            onClick={() => onPublishPost('luxury')}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              alreadyPostedThisRound
                ? 'bg-[#1A1A1A] border-[#1B5E20] opacity-45 cursor-not-allowed'
                : 'bg-[#1A1A1A] hover:bg-[#1B5E20] border-[#1B5E20] hover:border-[#FFEA00]'
            }`}
          >
            <GameIcon name="icon-car" size={28} />
            <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block mt-1.5">
              Ostentar Luxo
            </span>
            <span className="text-[11px] text-[#FFEA00] font-semibold">
              +4% Fama • -2% Treinador
            </span>
          </button>

          <button
            type="button"
            disabled={alreadyPostedThisRound}
            onClick={() => onPublishPost('derby')}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              alreadyPostedThisRound
                ? 'bg-[#1A1A1A] border-[#1B5E20] opacity-45 cursor-not-allowed'
                : 'bg-[#1A1A1A] hover:bg-[#1B5E20] border-[#1B5E20] hover:border-[#FFEA00]'
            }`}
          >
            <GameIcon name="icon-microphone" size={28} />
            <span className="font-heading font-extrabold text-xs text-[#FFFFFF] block mt-1.5">
              Esquentar Clima
            </span>
            <span className="text-[11px] text-[#FFEA00] font-semibold">
              +3% Torcida • +Seguidores
            </span>
          </button>
        </div>
      </div>

      {/* FEED DE POSTS & COMENTÁRIOS INTERATIVOS ESTILO INSTAGRAM (Coração p/ Curtir, Responder, Republicar) */}
      <div className="divide-y-2 divide-[#1B5E20]">
        {posts.map((post) => (
          <div key={post.id} className="py-6 space-y-4">
            {/* Topo do Post */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ClubCrest club={club} size={38} />
                <div>
                  <span className="font-heading font-extrabold text-sm text-[#FFFFFF] block">
                    {handle}
                  </span>
                  <span className="text-xs text-[#FFFFFF]">
                    {post.dateLabel} • {post.tag}
                  </span>
                </div>
              </div>
              <span className="text-xs font-heading font-bold text-[#B7FF00]">
                +{post.followersGained.toLocaleString('pt-BR')} fãs
              </span>
            </div>

            {/* Legenda Principal do Post */}
            <p className="text-base font-medium text-[#FFFFFF] leading-relaxed">
              {post.caption}
            </p>

            {/* Comentários dos Seguidores com Coração (Curtir), Responder e Republicar */}
            <div className="space-y-3 pt-2">
              {post.comments.map((c, idx) => {
                const cid = c.id || `c-${idx}`;
                const replyDrawerKey = `${post.id}_${cid}`;
                const isReplyOpen = openReplyForComment[replyDrawerKey];

                return (
                  <div
                    key={cid}
                    className="py-3 px-4 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="text-sm">
                        <strong className="font-heading text-[#B7FF00]">
                          {c.handle}
                        </strong>{' '}
                        <span className="text-xs text-[#FFFFFF]">
                          ({c.author})
                        </span>
                        <p className="text-[#FFFFFF] mt-0.5">{c.text}</p>
                      </div>

                      {/* Botão de Coração (Curtir Comentário estilo Instagram) */}
                      <button
                        type="button"
                        onClick={() =>
                          onLikeOrRepostComment(post.id, cid, 'like')
                        }
                        className="flex flex-col items-center shrink-0 group"
                        title="Curtir comentário (+1% Torcida)"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width={22}
                          height={22}
                          fill={c.likedByPlayer ? '#FFEA00' : 'none'}
                          stroke={c.likedByPlayer ? '#FFEA00' : '#FFFFFF'}
                          strokeWidth="2.2"
                          className="transition-transform group-active:scale-125"
                        >
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        <span className="text-[10px] font-heading font-bold text-[#FFFFFF]">
                          {(c.likesCount || 14) + (c.likedByPlayer ? 1 : 0)}
                        </span>
                      </button>
                    </div>

                    {/* Barra de Ações do Comentário: Curtir • Responder • Republicar */}
                    <div className="flex items-center gap-5 text-xs font-heading font-bold text-[#FFFFFF]">
                      <button
                        type="button"
                        onClick={() =>
                          onLikeOrRepostComment(post.id, cid, 'like')
                        }
                        className={
                          c.likedByPlayer
                            ? 'text-[#FFEA00]'
                            : 'hover:text-[#B7FF00]'
                        }
                      >
                        {c.likedByPlayer ? 'Curtido (+1% Torcida)' : 'Curtir'}
                      </button>

                      {!c.repliedText && c.replyOptions && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenReplyForComment((prev) => ({
                              ...prev,
                              [replyDrawerKey]: !prev[replyDrawerKey],
                            }))
                          }
                          className="text-[#B7FF00] hover:underline"
                        >
                          {isReplyOpen
                            ? 'Fechar Respostas'
                            : 'Responder Comentário'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onLikeOrRepostComment(post.id, cid, 'repost')
                        }
                        className={
                          c.repostedByPlayer
                            ? 'text-[#B7FF00]'
                            : 'hover:text-[#B7FF00]'
                        }
                      >
                        {c.repostedByPlayer
                          ? 'Republicado (+350 Fãs)'
                          : 'Republicar no Story'}
                      </button>
                    </div>

                    {/* Resposta já enviada */}
                    {c.repliedText && (
                      <div className="pl-3 border-l-2 border-[#B7FF00] text-xs space-y-0.5 pt-1">
                        <span className="font-heading font-bold text-[#FFFFFF] block">
                          {handle}: “{c.repliedText}”
                        </span>
                        <span className="font-heading font-bold text-[#B7FF00] block">
                          {c.replyRewardText}
                        </span>
                      </div>
                    )}

                    {/* Gaveta de Sugestões de Resposta ao clicar em Responder */}
                    {!c.repliedText && isReplyOpen && c.replyOptions && (
                      <div className="pt-2 space-y-1.5 border-t border-[#1B5E20]">
                        <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                          Escolha sua resposta para {c.handle}:
                        </span>
                        <div className="grid grid-cols-1 gap-2">
                          {c.replyOptions.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                onReplyComment(post.id, cid, opt)
                              }
                              className="p-2.5 rounded-xl bg-[#1A1A1A] hover:bg-[#1B5E20] border border-[#1B5E20] text-left flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="font-heading font-bold text-[#FFFFFF]">
                                {opt.label}
                              </span>
                              <span
                                className={`font-heading font-bold shrink-0 ${
                                  opt.isPositive
                                    ? 'text-[#B7FF00]'
                                    : 'text-[#FFEA00]'
                                }`}
                              >
                                {opt.rewardText}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
