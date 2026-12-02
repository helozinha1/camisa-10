import React, { useEffect, useState } from 'react';
import { PlayerAvatar3D } from '../components/avatar/PlayerAvatar3D';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import {
  CLUBS,
  COUNTRIES,
  drawInitialClubsForCountry,
  generateRandomPlayerIdentity,
} from '../data/items/clubsData';
import { Appearance3D, Club, CountryCode, PlayerPosition } from '../types/game';

interface CreatePlayerPageProps {
  slotNumber: 1 | 2 | 3;
  onCancel: () => void;
  onConfirmCreate: (params: {
    slotNumber: 1 | 2 | 3;
    firstName: string;
    lastName: string;
    gender: 'male' | 'female';
    age: number;
    position: PlayerPosition;
    nationality: CountryCode;
    nationalTeamCode: CountryCode;
    clubId: string;
    appearance3D: Appearance3D;
  }) => void;
}

const POSITIONS: PlayerPosition[] = [
  'Atacante',
  'Meio-Campista',
  'Lateral',
  'Zagueiro',
  'Goleiro',
];

const COLOR_SEARCH_MAP: Array<{ name: string; hex: string }> = [
  { name: 'Preto', hex: '#18181B' },
  { name: 'Grafite', hex: '#374151' },
  { name: 'Cinza', hex: '#9CA3AF' },
  { name: 'Prata', hex: '#D1D5DB' },
  { name: 'Branco', hex: '#FFFFFF' },
  { name: 'Vermelho', hex: '#DC2626' },
  { name: 'Vinho', hex: '#881337' },
  { name: 'Bordô', hex: '#7F1D1D' },
  { name: 'Coral', hex: '#F43F5E' },
  { name: 'Salmão', hex: '#FB7185' },
  { name: 'Rosa', hex: '#EC4899' },
  { name: 'Rosa Claro', hex: '#F9A8D4' },
  { name: 'Pink', hex: '#DB2777' },
  { name: 'Magenta', hex: '#D946EF' },
  { name: 'Roxo', hex: '#7C3AED' },
  { name: 'Violeta', hex: '#8B5CF6' },
  { name: 'Lilás', hex: '#C084FC' },
  { name: 'Azul', hex: '#2563EB' },
  { name: 'Azul Claro', hex: '#38BDF8' },
  { name: 'Azul Escuro', hex: '#1E3A8A' },
  { name: 'Azul Marinho', hex: '#172554' },
  { name: 'Ciano', hex: '#06B6D4' },
  { name: 'Turquesa', hex: '#14B8A6' },
  { name: 'Verde', hex: '#16A34A' },
  { name: 'Verde Limão', hex: '#B7FF00' },
  { name: 'Verde Escuro', hex: '#1B5E20' },
  { name: 'Verde Neon', hex: '#22C55E' },
  { name: 'Amarelo', hex: '#FACC15' },
  { name: 'Ouro', hex: '#EAB308' },
  { name: 'Dourado', hex: '#F59E0B' },
  { name: 'Laranja', hex: '#F97316' },
  { name: 'Marrom', hex: '#78350F' },
  { name: 'Castanho', hex: '#5C3A21' },
  { name: 'Bege', hex: '#E6C79C' },
  { name: 'Creme', hex: '#FEF3C7' },
];

const DISPUTED_SHIRT_NUMBERS = [1, 7, 8, 9, 10, 11];

function drawSingleRookieShirtNumber(exclude?: number): number {
  let num = 19;
  for (let i = 0; i < 100; i++) {
    const candidate = 2 + Math.floor(Math.random() * 98); // 2..99
    if (
      !DISPUTED_SHIRT_NUMBERS.includes(candidate) &&
      candidate !== exclude
    ) {
      num = candidate;
      break;
    }
  }
  return num;
}

function drawRandomShirtNumbers(count = 8): number[] {
  const pool = new Set<number>();
  while (pool.size < count) {
    const candidate = 2 + Math.floor(Math.random() * 98);
    if (!DISPUTED_SHIRT_NUMBERS.includes(candidate)) {
      pool.add(candidate);
    }
  }
  return Array.from(pool).sort((a, b) => a - b);
}

const ColorSearchPicker: React.FC<{
  value: string;
  onChange: (hex: string) => void;
  label?: string;
}> = ({ value, onChange, label = 'Procurar cor' }) => {
  const [query, setQuery] = useState('');

  const matches = query.trim()
    ? COLOR_SEARCH_MAP.filter((c) =>
        c.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .includes(
            query
              .trim()
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
          )
      ).slice(0, 6)
    : [];

  const handleQueryChange = (val: string) => {
    setQuery(val);
    const trimmed = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
      onChange(trimmed.toUpperCase());
      return;
    }
    const exact = COLOR_SEARCH_MAP.find(
      (c) =>
        c.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '') ===
        trimmed
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
    );
    if (exact) {
      onChange(exact.hex);
    }
  };

  return (
    <div className="pt-1.5 space-y-1.5">
      <div className="flex items-center gap-2">
        <label
          className="relative w-9 h-9 rounded-xl border border-[#1B5E20] overflow-hidden shrink-0 cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: value }}
          title="Abrir paleta livre de cores"
        >
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#2563EB'}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
          />
        </label>

        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder={`${label} (ex: rosa, roxo, azul, #ff00aa)`}
          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#111111] border border-[#1B5E20] focus:border-[#B7FF00] outline-none text-xs text-[#FFFFFF] placeholder:text-[#737373]"
        />

        <span className="hidden sm:inline-block px-2 py-1 rounded-lg bg-[#111111] border border-[#1B5E20] text-[10px] font-mono text-[#B3B3B3] shrink-0">
          {value.toUpperCase()}
        </span>
      </div>

      {matches.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {matches.map((m) => (
            <button
              key={m.name}
              type="button"
              onClick={() => {
                onChange(m.hex);
                setQuery(m.name);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-heading font-bold text-[#FFFFFF] hover:border-[#B7FF00] transition-all"
              style={{ backgroundColor: '#141414', borderColor: '#1B5E20' }}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/30"
                style={{ backgroundColor: m.hex }}
              />
              <span>{m.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const SKIN_TONES = [
  { label: 'Clara', hex: '#F3C9A6' },
  { label: 'Média', hex: '#E0AC7E' },
  { label: 'Morena', hex: '#C68B59' },
  { label: 'Escura', hex: '#8D5524' },
  { label: 'Negra', hex: '#4B2C14' },
];

const HAIR_STYLES: Array<{ id: Appearance3D['hairStyle']; label: string }> = [
  { id: 'short', label: 'Degradê' },
  { id: 'buzz', label: 'Raspado' },
  { id: 'curls', label: 'Cacheado' },
  { id: 'mohawk', label: 'Moicano' },
  { id: 'locs', label: 'Dreads' },
];

const HAIR_COLORS = [
  { label: 'Preto', hex: '#18181B' },
  { label: 'Castanho', hex: '#4B2E1E' },
  { label: 'Loiro', hex: '#EAB308' },
  { label: 'Ruivo', hex: '#B45309' },
  { label: 'Nevou', hex: '#FFFFFF' },
];

const THERMAL_COLORS = [
  { label: 'Preta', hex: '#111827' },
  { label: 'Branca', hex: '#FFFFFF' },
  { label: 'Azul', hex: '#2563EB' },
  { label: 'Vermelha', hex: '#DC2626' },
  { label: 'Verde', hex: '#16A34A' },
  { label: 'Ouro', hex: '#EAB308' },
];

const BOOT_COLORS = [
  { label: 'Ouro', hex: '#EAB308' },
  { label: 'Azul', hex: '#2563EB' },
  { label: 'Verde', hex: '#22C55E' },
  { label: 'Vermelho', hex: '#DC2626' },
  { label: 'Branco', hex: '#FFFFFF' },
  { label: 'Preto', hex: '#18181B' },
];

type CustomizerTab = 'corpo' | 'uniforme' | 'acessorios';

export const CreatePlayerPage: React.FC<CreatePlayerPageProps> = ({
  slotNumber,
  onCancel,
  onConfirmCreate,
}) => {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [initialIdentity] = useState(() =>
    generateRandomPlayerIdentity('male', 'br')
  );
  const [firstName, setFirstName] = useState(initialIdentity.firstName);
  const [lastName, setLastName] = useState(initialIdentity.lastName);
  const [age, setAge] = useState(17);
  const [position, setPosition] = useState<PlayerPosition>('Atacante');
  const [countryCode, setCountryCode] = useState<CountryCode>('br');
  const [customizerTab, setCustomizerTab] = useState<CustomizerTab>('corpo');
  const [offeredClubs, setOfferedClubs] = useState<Club[]>(() =>
    drawInitialClubsForCountry('br')
  );
  const [selectedClubId, setSelectedClubId] = useState<string>('');
  const [secretRedraws, setSecretRedraws] = useState<number>(0);
  const [shirtNumberPool, setShirtNumberPool] = useState<number[]>(() =>
    drawRandomShirtNumbers(8)
  );
  const [shirtWarning, setShirtWarning] = useState<string | null>(null);

  const [appearance, setAppearance] = useState<Appearance3D>(() => ({
    gender: 'male',
    heightCm: 178,
    weightKg: 74,
    skinColor: '#C68B59',
    hairStyle: 'short',
    hairColor: '#18181B',
    bootColor: '#EAB308',
    shirtNumber: shirtNumberPool[0] || 19,
    wristbandColor: '#EAB308',
    sleeveStyle: 'thermal',
    thermalColor: '#111827',
    sockHeight: 'medium',
    gloves: false,
    headband: false,
  }));

  useEffect(() => {
    const drawn = drawInitialClubsForCountry(countryCode);
    setOfferedClubs(drawn);
    if (drawn[0]) {
      setSelectedClubId(drawn[0].id);
    }
  }, [countryCode]);

  const handleSelectGender = (nextGender: 'male' | 'female') => {
    setGender(nextGender);
    setAppearance((prev) => ({
      ...prev,
      gender: nextGender,
      heightCm: nextGender === 'female' ? 168 : 178,
      weightKg: nextGender === 'female' ? 62 : 74,
    }));
    const randomId = generateRandomPlayerIdentity(
      nextGender,
      countryCode,
      `${firstName} ${lastName}`
    );
    setFirstName(randomId.firstName);
    setLastName(randomId.lastName);
  };

  const handleRandomizeName = () => {
    const randomId = generateRandomPlayerIdentity(
      gender,
      countryCode,
      `${firstName} ${lastName}`
    );
    setFirstName(randomId.firstName);
    setLastName(randomId.lastName);
  };

  const handleRandomizeShirtNumber = () => {
    const nextPool = drawRandomShirtNumbers(8);
    setShirtNumberPool(nextPool);
    const picked = nextPool[Math.floor(Math.random() * nextPool.length)];
    setAppearance((p) => ({ ...p, shirtNumber: picked }));
    setShirtWarning(null);
  };

  const activeClub =
    CLUBS.find((c) => c.id === selectedClubId) || offeredClubs[0] || CLUBS[0];

  const handleRedrawClubs = () => {
    if (secretRedraws >= 2) return;
    setSecretRedraws((prev) => prev + 1);
    const drawn = drawInitialClubsForCountry(countryCode);
    setOfferedClubs(drawn);
    if (drawn[0]) setSelectedClubId(drawn[0].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !activeClub) return;

    if (DISPUTED_SHIRT_NUMBERS.includes(appearance.shirtNumber)) {
      const requestedNum = appearance.shirtNumber;
      const rolledNum = drawSingleRookieShirtNumber(requestedNum);
      setShirtNumberPool((prev) => {
        if (prev.includes(rolledNum)) return prev;
        return [rolledNum, ...prev.slice(0, 7)].sort((a, b) => a - b);
      });
      setAppearance((p) => ({ ...p, shirtNumber: rolledNum }));
      setShirtWarning(
        `A camisa #${requestedNum} é um dos números mais disputados do elenco! Para conquistar a #${requestedNum}, você precisa evoluir seu jogador (Overall e moral com o treinador) durante a carreira. Sorteamos a camisa #${rolledNum} para sua estreia — clique novamente em "Assinar com ${activeClub.name}" para confirmar!`
      );
      return;
    }

    setShirtWarning(null);
    onConfirmCreate({
      slotNumber,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      gender,
      age,
      position,
      nationality: countryCode,
      nationalTeamCode: countryCode,
      clubId: activeClub.id,
      appearance3D: { ...appearance, gender },
    });
  };

  const heightCm = appearance.heightCm || 178;
  const weightKg = appearance.weightKg || 74;

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#FFFFFF] pb-14">
      <header className="bg-[#1A1A1A] border-b border-[#1B5E20]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/logo-camisa10.png"
              alt="Camisa 10"
              className="h-16 sm:h-20 w-auto object-contain select-none shrink-0"
              draggable={false}
            />
            <div>
              <span className="text-[11px] font-heading font-bold text-[#FFEA00] uppercase">
                SLOT {slotNumber} • TEMPORADA 2026
              </span>
              <h1 className="font-heading font-extrabold text-lg sm:text-xl text-[#FFFFFF]">
                Criar Atleta & Personalização 3D
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-xs font-heading font-bold text-[#FFFFFF]"
          >
            Voltar
          </button>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="max-w-6xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Coluna Esquerda (5 cols): Avatar 3D + Editor Visual Organizado em 3 Abas Bonitinhas */}
        <div className="lg:col-span-5 space-y-4">
          <PlayerAvatar3D
            appearance={appearance}
            club={activeClub}
            lastName={lastName || 'ATLETA'}
            position={position}
            overall={66}
            heightClass="h-[360px]"
          />

          <div className="bg-[#1A1A1A] rounded-2xl border border-[#1B5E20] overflow-hidden shadow-lg">
            {/* Abas do Editor 3D */}
            <div className="grid grid-cols-3 border-b border-[#1B5E20] bg-[#1A1A1A]/60">
              <button
                type="button"
                onClick={() => setCustomizerTab('corpo')}
                className={`py-3 px-2 font-heading font-extrabold text-xs border-b-2 transition-all ${
                  customizerTab === 'corpo'
                    ? 'border-[#FFEA00] text-[#FFEA00] bg-[#1A1A1A]'
                    : 'border-transparent text-[#FFFFFF] hover:text-[#FFFFFF]'
                }`}
              >
                Corpo & Cabelo
              </button>
              <button
                type="button"
                onClick={() => setCustomizerTab('uniforme')}
                className={`py-3 px-2 font-heading font-extrabold text-xs border-b-2 transition-all ${
                  customizerTab === 'uniforme'
                    ? 'border-[#B7FF00] text-[#B7FF00] bg-[#1A1A1A]'
                    : 'border-transparent text-[#FFFFFF] hover:text-[#FFFFFF]'
                }`}
              >
                Manga, Térmica & Meia
              </button>
              <button
                type="button"
                onClick={() => setCustomizerTab('acessorios')}
                className={`py-3 px-2 font-heading font-extrabold text-xs border-b-2 transition-all ${
                  customizerTab === 'acessorios'
                    ? 'border-[#B7FF00] text-[#B7FF00] bg-[#1A1A1A]'
                    : 'border-transparent text-[#FFFFFF] hover:text-[#FFFFFF]'
                }`}
              >
                Chuteira & Extras
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* ABA 1: CORPO (ALTURA, PESO, PELE, CABELO) */}
              {customizerTab === 'corpo' && (
                <>
                  {/* Altura e Peso com Sliders Estilizados */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-heading font-bold text-[#FFFFFF]">
                          ALTURA
                        </span>
                        <span className="font-heading font-extrabold text-sm text-[#B7FF00]">
                          {(heightCm / 100).toFixed(2)}m ({heightCm}cm)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={160}
                        max={202}
                        value={heightCm}
                        onChange={(e) =>
                          setAppearance((p) => ({
                            ...p,
                            heightCm: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#B7FF00] cursor-pointer"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-heading font-bold text-[#FFFFFF]">
                          PESO
                        </span>
                        <span className="font-heading font-extrabold text-sm text-[#FFEA00]">
                          {weightKg} kg
                        </span>
                      </div>
                      <input
                        type="range"
                        min={55}
                        max={102}
                        value={weightKg}
                        onChange={(e) =>
                          setAppearance((p) => ({
                            ...p,
                            weightKg: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#FFEA00] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Tom de Pele */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      TOM DE PELE
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {SKIN_TONES.map((tone) => {
                        const active =
                          appearance.skinColor.toLowerCase() ===
                          tone.hex.toLowerCase();
                        return (
                          <button
                            key={tone.hex}
                            type="button"
                            onClick={() =>
                              setAppearance((p) => ({
                                ...p,
                                skinColor: tone.hex,
                              }))
                            }
                            className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                              active
                                ? 'bg-[#1A1A1A] border-[#FFEA00] shadow-sm'
                                : 'bg-[#1A1A1A]/50 border-[#1B5E20]'
                            }`}
                          >
                            <span
                              className="w-6 h-6 rounded-full border border-white/20"
                              style={{ backgroundColor: tone.hex }}
                            />
                            <span className="text-[10px] font-heading font-bold text-[#FFFFFF]">
                              {tone.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <ColorSearchPicker
                      value={appearance.skinColor}
                      onChange={(hex) =>
                        setAppearance((p) => ({ ...p, skinColor: hex }))
                      }
                      label="Cor personalizada da pele"
                    />
                  </div>

                  {/* Corte de Cabelo */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      ESTILO DE CABELO
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {HAIR_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setAppearance((p) => ({ ...p, hairStyle: st.id }))
                          }
                          className={`py-2.5 px-1 rounded-xl text-[11px] font-heading font-bold border transition-all ${
                            appearance.hairStyle === st.id
                              ? 'bg-[#1B5E20] text-white border-[#B7FF00]'
                              : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cor do Cabelo */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      COR DO CABELO
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {HAIR_COLORS.map((hc) => {
                        const active =
                          appearance.hairColor.toLowerCase() ===
                          hc.hex.toLowerCase();
                        return (
                          <button
                            key={hc.hex}
                            type="button"
                            onClick={() =>
                              setAppearance((p) => ({
                                ...p,
                                hairColor: hc.hex,
                              }))
                            }
                            className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                              active
                                ? 'bg-[#1A1A1A] border-[#FFEA00]'
                                : 'bg-[#1A1A1A]/50 border-[#1B5E20]'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-white/25"
                              style={{ backgroundColor: hc.hex }}
                            />
                            <span className="text-[10px] font-heading font-bold text-[#FFFFFF]">
                              {hc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <ColorSearchPicker
                      value={appearance.hairColor}
                      onChange={(hex) =>
                        setAppearance((p) => ({ ...p, hairColor: hex }))
                      }
                      label="Procurar cor do cabelo"
                    />
                  </div>
                </>
              )}

              {/* ABA 2: UNIFORME (MANGA CURTA/LONGA, TÉRMICA E COR, TAMANHO DO MEIÃO) */}
              {customizerTab === 'uniforme' && (
                <>
                  {/* Manga da Camisa */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      MANGA DA CAMISA
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'short', label: 'Manga Curta' },
                        { id: 'long', label: 'Manga Longa' },
                        { id: 'thermal', label: 'Com Térmica' },
                      ].map((sl) => (
                        <button
                          key={sl.id}
                          type="button"
                          onClick={() =>
                            setAppearance((p) => ({
                              ...p,
                              sleeveStyle: sl.id as Appearance3D['sleeveStyle'],
                            }))
                          }
                          className={`py-2.5 px-2 rounded-xl font-heading font-extrabold text-xs border transition-all ${
                            (appearance.sleeveStyle || 'short') === sl.id
                              ? 'bg-[#1B5E20] text-white border-[#B7FF00]'
                              : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                          }`}
                        >
                          {sl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cor da Camisa Térmica (Segunda Pele) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-heading font-bold text-[#FFFFFF]">
                        COR DA CAMISA TÉRMICA (SEGUNDA PELE)
                      </span>
                      <span className="text-[10px] font-heading font-bold text-[#B7FF00]">
                        {appearance.sleeveStyle === 'thermal'
                          ? 'Térmica Ativa'
                          : 'Clique p/ ativar'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {THERMAL_COLORS.map((tc) => {
                        const active =
                          appearance.sleeveStyle === 'thermal' &&
                          (appearance.thermalColor || '#111827').toLowerCase() ===
                            tc.hex.toLowerCase();
                        return (
                          <button
                            key={tc.hex}
                            type="button"
                            onClick={() =>
                              setAppearance((p) => ({
                                ...p,
                                sleeveStyle: 'thermal',
                                thermalColor: tc.hex,
                              }))
                            }
                            className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                              active
                                ? 'bg-[#1A1A1A] border-[#B7FF00] ring-1 ring-[#B7FF00]'
                                : 'bg-[#1A1A1A]/50 border-[#1B5E20]'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-white/25"
                              style={{ backgroundColor: tc.hex }}
                            />
                            <span className="text-[10px] font-heading font-bold text-[#FFFFFF]">
                              {tc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <ColorSearchPicker
                      value={appearance.thermalColor || '#111827'}
                      onChange={(hex) =>
                        setAppearance((p) => ({
                          ...p,
                          sleeveStyle: 'thermal',
                          thermalColor: hex,
                        }))
                      }
                      label="Procurar cor da térmica"
                    />
                  </div>

                  {/* Tamanho do Meião */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      TAMANHO DO MEIÃO
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'low', label: 'Meião Baixo' },
                        { id: 'medium', label: 'Meião Médio' },
                        { id: 'high', label: 'Meião Alto (Joelho)' },
                      ].map((sk) => (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() =>
                            setAppearance((p) => ({
                              ...p,
                              sockHeight: sk.id as Appearance3D['sockHeight'],
                            }))
                          }
                          className={`py-2.5 px-2 rounded-xl font-heading font-extrabold text-xs border transition-all ${
                            (appearance.sockHeight || 'medium') === sk.id
                              ? 'bg-[#FFEA00] text-[#1A1A1A] border-[#FFEA00]'
                              : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                          }`}
                        >
                          {sk.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ABA 3: CHUTEIRA, MUNHEQUEIRA E ACESSÓRIOS */}
              {customizerTab === 'acessorios' && (
                <>
                  {/* Cor da Chuteira */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      COR DA CHUTEIRA
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {BOOT_COLORS.map((bc) => {
                        const active =
                          appearance.bootColor.toLowerCase() ===
                          bc.hex.toLowerCase();
                        return (
                          <button
                            key={bc.hex}
                            type="button"
                            onClick={() =>
                              setAppearance((p) => ({
                                ...p,
                                bootColor: bc.hex,
                              }))
                            }
                            className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                              active
                                ? 'bg-[#1A1A1A] border-[#FFEA00]'
                                : 'bg-[#1A1A1A]/50 border-[#1B5E20]'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-white/25"
                              style={{ backgroundColor: bc.hex }}
                            />
                            <span className="text-[10px] font-heading font-bold text-[#FFFFFF]">
                              {bc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <ColorSearchPicker
                      value={appearance.bootColor}
                      onChange={(hex) =>
                        setAppearance((p) => ({ ...p, bootColor: hex }))
                      }
                      label="Procurar cor da chuteira"
                    />
                  </div>

                  {/* Cor da Munhequeira / Fita */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      COR DA MUNHEQUEIRA / FITA NO PULSO
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {BOOT_COLORS.map((wc) => {
                        const active =
                          appearance.wristbandColor.toLowerCase() ===
                          wc.hex.toLowerCase();
                        return (
                          <button
                            key={wc.hex}
                            type="button"
                            onClick={() =>
                              setAppearance((p) => ({
                                ...p,
                                wristbandColor: wc.hex,
                              }))
                            }
                            className={`py-2 px-1 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                              active
                                ? 'bg-[#1A1A1A] border-[#B7FF00]'
                                : 'bg-[#1A1A1A]/50 border-[#1B5E20]'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-white/25"
                              style={{ backgroundColor: wc.hex }}
                            />
                            <span className="text-[10px] font-heading font-bold text-[#FFFFFF]">
                              {wc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <ColorSearchPicker
                      value={appearance.wristbandColor}
                      onChange={(hex) =>
                        setAppearance((p) => ({ ...p, wristbandColor: hex }))
                      }
                      label="Procurar cor da munhequeira"
                    />
                  </div>

                  {/* Luvas e Faixa na Cabeça */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block">
                      ACESSÓRIOS DE JOGO
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setAppearance((p) => ({
                            ...p,
                            gloves: !p.gloves,
                          }))
                        }
                        className={`py-2.5 px-3 rounded-xl font-heading font-extrabold text-xs border transition-all ${
                          appearance.gloves
                            ? 'bg-[#B7FF00]/20 text-[#B7FF00] border-[#B7FF00]'
                            : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                        }`}
                      >
                        {appearance.gloves
                          ? 'Luvas de Jogo: ATIVAS'
                          : 'Usar Luvas de Jogo'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setAppearance((p) => ({
                            ...p,
                            headband: !p.headband,
                          }))
                        }
                        className={`py-2.5 px-3 rounded-xl font-heading font-extrabold text-xs border transition-all ${
                          appearance.headband
                            ? 'bg-[#FFEA00]/20 text-[#FFEA00] border-[#FFEA00]'
                            : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                        }`}
                      >
                        {appearance.headband
                          ? 'Faixa na Cabeça: ATIVA'
                          : 'Usar Faixa na Cabeça'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Coluna Direita (7 cols): Identidade, Seleção & Sorteio Limpos */}
        <div className="lg:col-span-7 space-y-5">
          {/* Bloco 1: Gênero, Nome, Posição e Camisa */}
          <div className="bg-[#1A1A1A] rounded-2xl p-5 border border-[#1B5E20] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectGender('male')}
                  className={`px-4 py-2 rounded-xl font-heading font-extrabold text-xs border transition-all ${
                    gender === 'male'
                      ? 'bg-[#1B5E20] text-white border-[#B7FF00]'
                      : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                  }`}
                >
                  Homem
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGender('female')}
                  className={`px-4 py-2 rounded-xl font-heading font-extrabold text-xs border transition-all ${
                    gender === 'female'
                      ? 'bg-[#FFEA00] text-[#1A1A1A] border-[#FFEA00]'
                      : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                  }`}
                >
                  Mulher
                </button>
              </div>

              <button
                type="button"
                onClick={handleRandomizeName}
                className="px-4 py-2 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-[#B7FF00] font-heading font-extrabold text-xs transition-all"
              >
                Sortear Nome Aleatório
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-heading font-bold text-[#FFFFFF] mb-1">
                  NOME
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] text-sm font-semibold text-[#FFFFFF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-heading font-bold text-[#FFFFFF] mb-1">
                  SOBRENOME
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#B7FF00]/50 text-sm font-heading font-extrabold uppercase text-[#FFEA00]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-heading font-bold text-[#FFFFFF] mb-1">
                  IDADE
                </label>
                <select
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] text-sm font-heading font-bold text-[#FFFFFF]"
                >
                  {[16, 17, 18, 19, 20].map((a) => (
                    <option key={a} value={a}>
                      {a} anos
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {POSITIONS.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosition(pos)}
                  className={`py-2.5 px-2 rounded-xl font-heading font-bold text-xs border transition-all ${
                    position === pos
                      ? 'bg-[#1B5E20] text-white border-[#B7FF00]'
                      : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-heading font-bold text-[#FFFFFF]">
                  CAMISA INICIAL (#{appearance.shirtNumber}):
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={appearance.shirtNumber}
                    onChange={(e) => {
                      const val = Math.max(
                        1,
                        Math.min(99, Number(e.target.value) || 1)
                      );
                      setAppearance((p) => ({ ...p, shirtNumber: val }));
                      setShirtWarning(null);
                    }}
                    className="w-16 px-2.5 py-1 rounded-lg bg-[#111111] border border-[#1B5E20] text-center font-heading font-extrabold text-xs text-[#FFEA00]"
                    title="Digite qualquer número de 1 a 99"
                  />
                  <button
                    type="button"
                    onClick={handleRandomizeShirtNumber}
                    className="px-3 py-1.5 rounded-lg bg-[#1B5E20] hover:brightness-110 text-[#B7FF00] font-heading font-extrabold text-[11px] transition-all"
                  >
                    Sortear Nº
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {shirtNumberPool.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setAppearance((p) => ({ ...p, shirtNumber: num }));
                      setShirtWarning(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-heading font-extrabold text-xs border transition-all ${
                      appearance.shirtNumber === num
                        ? 'bg-[#FFEA00] text-[#1A1A1A] border-[#FFEA00]'
                        : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20]'
                    }`}
                  >
                    #{num}
                  </button>
                ))}
              </div>

              {shirtWarning && (
                <div
                  className="p-3 rounded-xl border text-xs font-heading font-bold leading-relaxed"
                  style={{
                    backgroundColor: '#161616',
                    borderColor: '#FFEA00',
                    color: '#FFEA00',
                  }}
                >
                  {shirtWarning}
                </div>
              )}
            </div>
          </div>

          {/* Bloco 2: Seleção Nacional & País (1 Única Grade Limpa com Bandeira Oficial) */}
          <div className="bg-[#1A1A1A] rounded-2xl p-5 border border-[#1B5E20] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GameIcon name="icon-national-team" size={26} />
                <h2 className="font-heading font-extrabold text-sm sm:text-base text-[#FFFFFF]">
                  Sua Seleção Nacional & País
                </h2>
              </div>
              <span className="text-xs font-heading font-bold text-[#FFEA00]">
                Seleção{' '}
                {COUNTRIES.find((c) => c.code === countryCode)?.name ||
                  'Brasil'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COUNTRIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCountryCode(c.code)}
                  className={`p-2 rounded-xl border flex items-center gap-2 text-left transition-all ${
                    countryCode === c.code
                      ? 'bg-[#1B5E20] text-white border-[#B7FF00]'
                      : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20] hover:border-[#B7FF00]'
                  }`}
                >
                  <img
                    src={c.flagUrl}
                    alt={c.name}
                    className="w-6 h-6 object-contain shrink-0"
                  />
                  <span className="font-heading font-bold text-xs truncate">
                    {c.name}
                  </span>
                </button>
              ))}
            </div>

            {/* 3 Propostas Sorteadas */}
            <div className="space-y-3 pt-2 border-t border-[#1B5E20]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-heading font-bold text-[#FFFFFF]">
                  3 Clubes Sorteados (Série A / Série B):
                </span>
                {secretRedraws < 2 && (
                  <button
                    type="button"
                    onClick={handleRedrawClubs}
                    className="px-3.5 py-1.5 rounded-xl bg-[#1B5E20] hover:bg-[#B7FF00] text-[#FFFFFF] hover:text-[#1A1A1A] font-heading font-bold text-xs transition-all"
                  >
                    Sortear Outros
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {offeredClubs.map((club) => {
                  const isSelected = activeClub.id === club.id;
                  const isSerieB = club.division === 2;
                  return (
                    <button
                      key={club.id}
                      type="button"
                      onClick={() => setSelectedClubId(club.id)}
                      className={`p-4 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2.5 ${
                        isSelected
                          ? 'bg-[#1A1A1A] border-[#FFEA00] shadow-md'
                          : 'bg-[#1A1A1A]/60 border-[#1B5E20] hover:border-[#B7FF00]'
                      }`}
                    >
                      <ClubCrest club={club} size={58} />
                      <div>
                        <h3 className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                          {club.name}
                        </h3>
                        <span
                          className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold ${
                            isSerieB
                              ? 'bg-[#FFEA00] text-[#1A1A1A]'
                              : 'bg-[#1B5E20] text-white'
                          }`}
                        >
                          {club.league}
                        </span>
                      </div>
                      <div className="w-full pt-2 border-t border-[#1B5E20] flex items-center justify-between text-xs">
                        <span className="font-heading font-bold text-[#FFFFFF]">
                          {club.strength} OVR
                        </span>
                        <span className="font-heading font-extrabold text-[#B7FF00]">
                          R$ {club.base_salary.toLocaleString('pt-BR')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {shirtWarning && (
              <div
                className="p-3.5 rounded-xl border-2 text-xs sm:text-sm font-heading font-bold leading-relaxed"
                style={{
                  backgroundColor: '#161616',
                  borderColor: '#FFEA00',
                  color: '#FFEA00',
                }}
              >
                ⚠️ {shirtWarning}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#1B5E20] hover:bg-[#1B5E20] text-white font-heading font-extrabold text-base shadow-blue-glow transition-all"
            >
              Assinar com {activeClub.name} (Camisa #{appearance.shirtNumber})
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
