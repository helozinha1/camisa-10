import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Appearance3D, Club, PlayerPosition } from '../../types/game';

interface PlayerAvatar3DProps {
  appearance: Appearance3D;
  club: Club;
  lastName: string;
  position: PlayerPosition;
  overall?: number;
  heightClass?: string;
  compact?: boolean;
  minimal?: boolean;
  flagUrl?: string;
}

class AvatarErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function createFaceTexture(skinColor: string, isFemale: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = skinColor || '#E0AC7E';
    ctx.fillRect(0, 0, 256, 256);

    // Sombrancelhas expressivas
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(98, 92, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(158, 92, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Olhos pretos ovais com brilho
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.ellipse(98, 118, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(158, 118, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(101, 113, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(161, 113, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Sorriso estilizado amigável
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = isFemale ? 5.5 : 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 152, 26, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();

    if (!isFemale) {
      // Detalhe sutil de bigodinho/expressão estilo boneco da referência
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(128, 164, 18, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJerseyTexture(
  primary: string,
  secondary: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const stripeB =
      secondary && secondary.toLowerCase() !== primary.toLowerCase()
        ? secondary
        : accent || '#FFFFFF';
    const stripes = 7;
    const sw = 256 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? primary : stripeB;
      ctx.fillRect(i * sw, 0, sw + 1, 256);
    }
    // Gola sutil no topo
    ctx.fillStyle = accent || '#FFEA00';
    ctx.fillRect(0, 0, 256, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const StylizedBlockyFootballer: React.FC<{
  appearance: Appearance3D;
  club: Club;
  minimal?: boolean;
}> = ({ appearance, club, minimal = false }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = -1.25 + Math.sin(t * 2.0) * 0.025;
    groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.18;
  });

  const kitPrimary = club.primary_color || '#1B5E20';
  const kitSecondary = club.secondary_color || '#FFFFFF';
  const kitAccent = club.accent_color || '#FFEA00';

  const heightCm = appearance.heightCm || 178;
  const weightKg = appearance.weightKg || 74;
  const bodyScaleY = Math.max(0.9, Math.min(1.12, heightCm / 178));
  const bodyScaleXZ = Math.max(0.88, Math.min(1.18, weightKg / 74));

  const sleeveStyle = appearance.sleeveStyle || 'short';
  const thermalColor = appearance.thermalColor || '#FFFFFF';
  const sockHeight = appearance.sockHeight || 'medium';
  const isFemale = appearance.gender === 'female';

  const forearmColor =
    sleeveStyle === 'long'
      ? kitPrimary
      : sleeveStyle === 'thermal'
      ? thermalColor
      : appearance.skinColor;

  const handColor = appearance.gloves ? thermalColor : appearance.skinColor;
  const shortsColor =
    kitAccent && kitAccent.toLowerCase() !== kitPrimary.toLowerCase()
      ? kitAccent
      : kitSecondary;

  const faceTexture = useMemo(
    () => createFaceTexture(appearance.skinColor, isFemale),
    [appearance.skinColor, isFemale]
  );

  const jerseyTexture = useMemo(
    () => createJerseyTexture(kitPrimary, kitSecondary, kitAccent),
    [kitPrimary, kitSecondary, kitAccent]
  );

  const sockH = sockHeight === 'low' ? 0.24 : sockHeight === 'high' ? 0.44 : 0.34;
  const sockY = 0.2 + sockH / 2;
  const kneeH = Math.max(0.08, 0.58 - sockH);
  const kneeY = 0.2 + sockH + kneeH / 2;

  return (
    <group ref={groupRef} position={[0, -1.25, 0]}>
      {/* Base de Gramado discreta (omitida no modo minimal do modal de slot) */}
      {!minimal && (
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[0.88, 0.96, 0.06, 36]} />
          <meshStandardMaterial color="#1B5E20" roughness={0.65} />
        </mesh>
      )}

      <group scale={[bodyScaleXZ, bodyScaleY, bodyScaleXZ]}>
        {/* PERNAS + CHUTEIRAS ESTILO ROBLOX ARREDONDADO */}
        {[-0.21, 0.21].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0, 0]}>
            {/* Chuteira arredondada */}
            <RoundedBox
              args={[0.32, 0.19, 0.42]}
              radius={0.07}
              smoothness={4}
              position={[0, 0.12, 0.05]}
              castShadow
            >
              <meshStandardMaterial
                color={appearance.bootColor || '#FFFFFF'}
                roughness={0.3}
                metalness={0.1}
              />
            </RoundedBox>
            {/* Sola branca */}
            <RoundedBox
              args={[0.33, 0.045, 0.43]}
              radius={0.02}
              smoothness={2}
              position={[0, 0.035, 0.05]}
            >
              <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
            </RoundedBox>

            {/* Meião robusto */}
            <RoundedBox
              args={[0.3, sockH, 0.32]}
              radius={0.05}
              smoothness={4}
              position={[0, sockY, 0]}
              castShadow
            >
              <meshStandardMaterial color={kitPrimary} roughness={0.5} />
            </RoundedBox>
            {/* Faixa branca no meião */}
            <RoundedBox
              args={[0.312, 0.055, 0.332]}
              radius={0.02}
              smoothness={2}
              position={[0, sockY + sockH * 0.22, 0]}
            >
              <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
            </RoundedBox>

            {/* Joelho / Coxa exposta */}
            <RoundedBox
              args={[0.29, kneeH + 0.04, 0.31]}
              radius={0.04}
              smoothness={3}
              position={[0, kneeY, 0]}
              castShadow
            >
              <meshStandardMaterial
                color={appearance.skinColor}
                roughness={0.55}
              />
            </RoundedBox>

            {/* Perna do Calção */}
            <RoundedBox
              args={[0.33, 0.36, 0.36]}
              radius={0.06}
              smoothness={4}
              position={[0, 0.94, 0]}
              castShadow
            >
              <meshStandardMaterial color={shortsColor} roughness={0.48} />
            </RoundedBox>
          </group>
        ))}

        {/* Cintura / União do Calção */}
        <RoundedBox
          args={[0.74, 0.16, 0.37]}
          radius={0.05}
          smoothness={3}
          position={[0, 1.06, 0]}
          castShadow
        >
          <meshStandardMaterial color={shortsColor} roughness={0.48} />
        </RoundedBox>

        {/* TORSO / CAMISA LISTRADA ARREDONDADA */}
        <RoundedBox
          args={isFemale ? [0.72, 0.72, 0.38] : [0.8, 0.74, 0.42]}
          radius={0.09}
          smoothness={4}
          position={[0, 1.48, 0]}
          castShadow
        >
          <meshStandardMaterial map={jerseyTexture} roughness={0.42} />
        </RoundedBox>

        {/* Gola */}
        <mesh position={[0, 1.86, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 0.06, 24]} />
          <meshStandardMaterial
            color={sleeveStyle === 'thermal' ? thermalColor : kitPrimary}
            roughness={0.45}
          />
        </mesh>

        {/* BRAÇOS ROBLOX-STYLE COM MÃOS CURVADAS */}
        {[
          { side: -1, rotZ: 0.22 },
          { side: 1, rotZ: -0.22 },
        ].map(({ side, rotZ }) => (
          <group
            key={side}
            position={[side * 0.54, 1.68, 0]}
            rotation={[0, 0, rotZ]}
          >
            {/* Ombro / Manga */}
            <RoundedBox
              args={[0.26, 0.3, 0.28]}
              radius={0.09}
              smoothness={4}
              position={[0, 0.02, 0]}
              castShadow
            >
              <meshStandardMaterial color={kitPrimary} roughness={0.45} />
            </RoundedBox>
            {/* Antebraço (Térmica / Manga Longa / Pele) */}
            <RoundedBox
              args={[0.23, 0.38, 0.25]}
              radius={0.07}
              smoothness={4}
              position={[0, -0.27, 0]}
              castShadow
            >
              <meshStandardMaterial color={forearmColor} roughness={0.5} />
            </RoundedBox>
            {/* Munhequeira */}
            <RoundedBox
              args={[0.24, 0.06, 0.26]}
              radius={0.02}
              smoothness={2}
              position={[0, -0.44, 0]}
            >
              <meshStandardMaterial
                color={appearance.wristbandColor || kitAccent}
              />
            </RoundedBox>
            {/* Mão arredondada estilizada */}
            <RoundedBox
              args={[0.2, 0.2, 0.22]}
              radius={0.07}
              smoothness={4}
              position={[0, -0.56, 0.02]}
              castShadow
            >
              <meshStandardMaterial color={handColor} roughness={0.5} />
            </RoundedBox>
          </group>
        ))}

        {/* PESCOÇO */}
        <mesh position={[0, 1.92, 0]}>
          <cylinderGeometry args={[0.13, 0.14, 0.14, 20]} />
          <meshStandardMaterial color={appearance.skinColor} roughness={0.5} />
        </mesh>

        {/* CABEÇA CILÍNDRICA ARREDONDADA (ROBLOX HEAD) COM ROSTO DESENHADO */}
        <group position={[0, 2.24, 0]}>
          {/* Base da cabeça */}
          <mesh castShadow>
            <cylinderGeometry args={[0.275, 0.275, 0.42, 32]} />
            <meshStandardMaterial
              color={appearance.skinColor}
              roughness={0.48}
            />
          </mesh>
          {/* Topo e queixo arredondados */}
          <mesh position={[0, 0.2, 0]} scale={[1, 0.48, 1]}>
            <sphereGeometry args={[0.275, 28, 16]} />
            <meshStandardMaterial
              color={appearance.skinColor}
              roughness={0.48}
            />
          </mesh>
          <mesh position={[0, -0.2, 0]} scale={[1, 0.42, 1]}>
            <sphereGeometry args={[0.275, 28, 16]} />
            <meshStandardMaterial
              color={appearance.skinColor}
              roughness={0.48}
            />
          </mesh>

          {/* Rosto mapeado exatamente para frente (+Z) */}
          <mesh position={[0, 0, 0.004]} rotation={[0, 0, 0]}>
            <cylinderGeometry
              args={[0.279, 0.279, 0.4, 32, 1, true, -Math.PI / 2.6, Math.PI / 1.3]}
            />
            <meshStandardMaterial
              map={faceTexture}
              roughness={0.45}
              transparent
            />
          </mesh>

          {/* Faixa Esportiva na Cabeça */}
          {appearance.headband && (
            <mesh position={[0, 0.13, 0]}>
              <cylinderGeometry args={[0.285, 0.285, 0.065, 28]} />
              <meshStandardMaterial
                color={appearance.wristbandColor || kitAccent}
              />
            </mesh>
          )}

          {/* CABELOS ESCULPIDOS ESTILO BONECO 3D */}
          {appearance.hairStyle === 'short' && (
            <group position={[0, 0.18, -0.02]}>
              <RoundedBox
                args={[0.6, 0.22, 0.58]}
                radius={0.09}
                smoothness={4}
                position={[0, 0.07, 0]}
                castShadow
              >
                <meshStandardMaterial
                  color={appearance.hairColor}
                  roughness={0.65}
                />
              </RoundedBox>
              {/* Topete / Franja penteada pro lado */}
              <RoundedBox
                args={[0.42, 0.14, 0.24]}
                radius={0.06}
                smoothness={3}
                position={[0.06, 0.13, 0.18]}
                rotation={[0.18, 0.12, -0.15]}
                castShadow
              >
                <meshStandardMaterial
                  color={appearance.hairColor}
                  roughness={0.62}
                />
              </RoundedBox>
              {/* Laterais / Nuca */}
              <RoundedBox
                args={[0.58, 0.28, 0.34]}
                radius={0.07}
                smoothness={3}
                position={[0, -0.1, -0.15]}
              >
                <meshStandardMaterial
                  color={appearance.hairColor}
                  roughness={0.68}
                />
              </RoundedBox>
            </group>
          )}

          {appearance.hairStyle === 'buzz' && (
            <mesh position={[0, 0.14, -0.01]}>
              <cylinderGeometry args={[0.284, 0.284, 0.18, 28]} />
              <meshStandardMaterial
                color={appearance.hairColor}
                roughness={0.85}
              />
            </mesh>
          )}

          {appearance.hairStyle === 'mohawk' && (
            <group>
              <mesh position={[0, 0.16, -0.01]}>
                <cylinderGeometry args={[0.282, 0.282, 0.14, 24]} />
                <meshStandardMaterial color={appearance.hairColor} />
              </mesh>
              <RoundedBox
                args={[0.13, 0.19, 0.44]}
                radius={0.04}
                smoothness={3}
                position={[0, 0.32, 0.02]}
                castShadow
              >
                <meshStandardMaterial color={appearance.hairColor} />
              </RoundedBox>
            </group>
          )}

          {appearance.hairStyle === 'curls' && (
            <group position={[0, 0.23, -0.02]}>
              <mesh position={[0, 0.05, 0]} castShadow>
                <sphereGeometry args={[0.28, 20, 20]} />
                <meshStandardMaterial
                  color={appearance.hairColor}
                  roughness={0.8}
                />
              </mesh>
              <mesh position={[-0.17, 0.02, 0.1]}>
                <sphereGeometry args={[0.14, 14, 14]} />
                <meshStandardMaterial color={appearance.hairColor} />
              </mesh>
              <mesh position={[0.17, 0.02, 0.1]}>
                <sphereGeometry args={[0.14, 14, 14]} />
                <meshStandardMaterial color={appearance.hairColor} />
              </mesh>
              <mesh position={[0, 0.06, 0.16]}>
                <sphereGeometry args={[0.14, 14, 14]} />
                <meshStandardMaterial color={appearance.hairColor} />
              </mesh>
            </group>
          )}

          {appearance.hairStyle === 'locs' && (
            <group position={[0, 0.18, -0.02]}>
              <RoundedBox
                args={[0.6, 0.2, 0.56]}
                radius={0.08}
                smoothness={3}
                position={[0, 0.06, 0]}
              >
                <meshStandardMaterial color={appearance.hairColor} />
              </RoundedBox>
              {[-0.24, -0.14, 0.14, 0.24].map((lx, i) => (
                <mesh key={i} position={[lx, -0.12, -0.04]}>
                  <cylinderGeometry args={[0.042, 0.032, 0.3, 10]} />
                  <meshStandardMaterial color={appearance.hairColor} />
                </mesh>
              ))}
            </group>
          )}

          {isFemale && (
            <group position={[0, 0.04, -0.28]}>
              <mesh position={[0, 0.02, -0.04]} castShadow>
                <sphereGeometry args={[0.12, 16, 16]} />
                <meshStandardMaterial
                  color={appearance.hairColor}
                  roughness={0.65}
                />
              </mesh>
              <mesh
                position={[0, -0.22, -0.08]}
                rotation={[0.35, 0, 0]}
                castShadow
              >
                <cylinderGeometry args={[0.08, 0.048, 0.4, 16]} />
                <meshStandardMaterial
                  color={appearance.hairColor}
                  roughness={0.65}
                />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

export const PlayerAvatar3D: React.FC<PlayerAvatar3DProps> = ({
  appearance,
  club,
  lastName,
  position,
  overall,
  heightClass = 'h-72',
  compact = false,
  minimal = false,
  flagUrl,
}) => {
  const heightCm = appearance.heightCm || 178;
  const weightKg = appearance.weightKg || 74;

  const fallback2D = (
    <div className="flex flex-col items-center justify-center h-full p-4 text-center">
      <div
        className="w-20 h-20 rounded-full border-4 flex items-center justify-center font-heading font-extrabold text-2xl text-white shadow-md"
        style={{
          backgroundColor: club.primary_color,
          borderColor: club.accent_color,
        }}
      >
        #{appearance.shirtNumber}
      </div>
      <p className="mt-2 font-heading font-bold text-[#FFFFFF]">
        {lastName.toUpperCase()}
      </p>
      <p className="text-xs text-[#FFFFFF]">{club.name}</p>
    </div>
  );

  return (
    <div
      className={`relative w-full ${heightClass} rounded-[20px] border overflow-hidden shadow-card`}
      style={{
        background: minimal
          ? 'radial-gradient(circle at 50% 35%, #1F2A20 0%, #111512 100%)'
          : 'radial-gradient(circle at 50% 30%, #1F2620 0%, #141414 100%)',
        borderColor: minimal ? '#B7FF00' : '#1B5E20',
      }}
    >
      {/* Bandeira no canto superior esquerdo (modo minimal do modal de slot) */}
      {minimal && flagUrl && (
        <div className="absolute top-3 left-3 z-10 pointer-events-none">
          <img
            src={flagUrl}
            alt="País"
            className="w-8 h-6 rounded object-cover shadow-md border border-[#FFFFFF]/25"
          />
        </div>
      )}

      {/* Badge Superior de Clube, Altura/Peso e Overall */}
      {!minimal && (
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2 bg-[#1A1A1A]/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#1B5E20] shadow-sm">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: club.primary_color }}
            />
            <span className="font-heading font-bold text-xs text-[#FFFFFF]">
              {club.name}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="bg-[#1A1A1A]/90 backdrop-blur-sm text-[#B7FF00] border border-[#1B5E20] font-heading font-extrabold text-[11px] px-2.5 py-1 rounded-full">
              {(heightCm / 100).toFixed(2)}m • {weightKg}kg
            </div>
            {typeof overall === 'number' && (
              <div className="bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs px-3 py-1 rounded-full shadow-sm">
                OVR {overall}
              </div>
            )}
          </div>
        </div>
      )}

      <AvatarErrorBoundary fallback={fallback2D}>
        <Canvas
          shadows
          camera={{ position: [0, 0.2, minimal ? 4.55 : 4.85], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.95} />
          <directionalLight
            position={[3, 5, 5]}
            intensity={1.35}
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <directionalLight
            position={[-3, 2, -2]}
            intensity={0.45}
            color="#B7FF00"
          />
          <StylizedBlockyFootballer
            appearance={appearance}
            club={club}
            minimal={minimal}
          />
          <ContactShadows
            position={[0, -1.23, 0]}
            opacity={0.4}
            scale={3.2}
            blur={1.8}
            far={2}
          />
          <OrbitControls
            target={[0, 0.05, 0]}
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 2.6}
            maxPolarAngle={Math.PI / 2.1}
          />
        </Canvas>
      </AvatarErrorBoundary>

      {/* Placa Inferior estilo Camisa Oficial */}
      {!compact && !minimal && (
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between bg-[#1A1A1A]/95 border border-[#1B5E20] text-white px-4 py-2 rounded-[14px] shadow-md pointer-events-none">
          <div>
            <p className="font-heading font-extrabold text-sm tracking-wide uppercase text-[#FFFFFF]">
              #{appearance.shirtNumber} {lastName || 'JOGADOR'}
            </p>
            <p className="text-[11px] text-[#B7FF00]">
              {position} • {(heightCm / 100).toFixed(2)}m • {weightKg}kg
            </p>
          </div>
          <span className="text-[11px] bg-[#1B5E20] text-[#FFEA00] px-2.5 py-1 rounded-full font-heading font-bold">
            Gire 360°
          </span>
        </div>
      )}
    </div>
  );
};
