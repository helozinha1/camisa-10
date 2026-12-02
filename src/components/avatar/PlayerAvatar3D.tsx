import React, { Component, ReactNode, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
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

const FootballerMesh: React.FC<{
  appearance: Appearance3D;
  club: Club;
}> = ({ appearance, club }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = -1.05 + Math.sin(t * 2.2) * 0.035;
    groupRef.current.rotation.y = Math.sin(t * 0.55) * 0.22;
  });

  const kitPrimary = club.primary_color || '#1B5E20';
  const kitSecondary = club.secondary_color || '#FFFFFF';
  const kitAccent = club.accent_color || '#FFEA00';

  const heightCm = appearance.heightCm || 178;
  const weightKg = appearance.weightKg || 74;
  const bodyScaleY = Math.max(0.88, Math.min(1.13, heightCm / 178));
  const bodyScaleXZ = Math.max(0.85, Math.min(1.22, weightKg / 74));

  const sleeveStyle = appearance.sleeveStyle || 'short';
  const thermalColor = appearance.thermalColor || '#111827';
  const sockHeight = appearance.sockHeight || 'medium';

  const forearmColor =
    sleeveStyle === 'long'
      ? kitPrimary
      : sleeveStyle === 'thermal'
      ? thermalColor
      : appearance.skinColor;

  const handColor = appearance.gloves
    ? thermalColor
    : appearance.skinColor;

  // Cálculo de altura do meião (Baixo, Médio ou Alto/Joelho)
  const sockLength =
    sockHeight === 'low' ? 0.23 : sockHeight === 'high' ? 0.58 : 0.41;
  const sockCenterY =
    sockHeight === 'low' ? 0.32 : sockHeight === 'high' ? 0.5 : 0.42;
  const exposedLegLength =
    sockHeight === 'low' ? 0.43 : sockHeight === 'high' ? 0.12 : 0.25;
  const exposedLegCenterY =
    sockHeight === 'low' ? 0.64 : sockHeight === 'high' ? 0.81 : 0.72;

  return (
    <group ref={groupRef} position={[0, -1.05, 0]}>
      {/* Base de Gramado de Estúdio */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.92, 1.0, 0.08, 36]} />
        <meshStandardMaterial color="#B7FF00" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.085, 0]}>
        <ringGeometry args={[0.78, 0.84, 36]} />
        <meshBasicMaterial color={kitAccent} side={THREE.DoubleSide} />
      </mesh>

      {/* Corpo com Escala Dinâmica de Altura (cm) e Peso (kg) */}
      <group scale={[bodyScaleXZ, bodyScaleY, bodyScaleXZ]}>
        {/* Chuteiras (Esquerda e Direita) */}
        <group position={[-0.22, 0.16, 0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.14, 0.38]} />
            <meshStandardMaterial
              color={appearance.bootColor}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[0.21, 0.03, 0.39]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        </group>
        <group position={[0.22, 0.16, 0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.14, 0.38]} />
            <meshStandardMaterial
              color={appearance.bootColor}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[0.21, 0.03, 0.39]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Meiões do Clube com Tamanho Ajustável (Baixo, Médio ou Alto) */}
        <mesh position={[-0.22, sockCenterY, 0]} castShadow>
          <cylinderGeometry args={[0.098, 0.086, sockLength, 20]} />
          <meshStandardMaterial color={kitPrimary} roughness={0.5} />
        </mesh>
        <mesh position={[0.22, sockCenterY, 0]} castShadow>
          <cylinderGeometry args={[0.098, 0.086, sockLength, 20]} />
          <meshStandardMaterial color={kitPrimary} roughness={0.5} />
        </mesh>
        {/* Faixa superior do meião */}
        <mesh
          position={[-0.22, sockCenterY + sockLength / 2 - 0.02, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.1, 0.1, 0.04, 20]} />
          <meshStandardMaterial color={kitAccent} />
        </mesh>
        <mesh
          position={[0.22, sockCenterY + sockLength / 2 - 0.02, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.1, 0.1, 0.04, 20]} />
          <meshStandardMaterial color={kitAccent} />
        </mesh>

        {/* Pernas / Joelhos Expostos */}
        <mesh position={[-0.22, exposedLegCenterY, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.095, exposedLegLength, 20]} />
          <meshStandardMaterial
            color={appearance.skinColor}
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0.22, exposedLegCenterY, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.095, exposedLegLength, 20]} />
          <meshStandardMaterial
            color={appearance.skinColor}
            roughness={0.55}
          />
        </mesh>

        {/* Calção do Clube */}
        <mesh position={[0, 0.96, 0]} castShadow>
          <boxGeometry args={[0.66, 0.32, 0.36]} />
          <meshStandardMaterial
            color={kitSecondary === '#FFFFFF' ? '#FFFFFF' : kitSecondary}
            roughness={0.5}
          />
        </mesh>

        {/* Camisa / Torso com Cores do Clube */}
        <mesh position={[0, 1.38, 0]} castShadow>
          <boxGeometry
            args={
              appearance.gender === 'female'
                ? [0.64, 0.6, 0.34]
                : [0.72, 0.62, 0.38]
            }
          />
          <meshStandardMaterial color={kitPrimary} roughness={0.45} />
        </mesh>

        {/* Faixa vertical / detalhe do uniforme */}
        <mesh position={[0, 1.38, 0.195]}>
          <boxGeometry args={[0.22, 0.6, 0.015]} />
          <meshStandardMaterial color={kitSecondary} roughness={0.4} />
        </mesh>
        {/* Escudo no Peito */}
        <mesh position={[0.19, 1.52, 0.2]}>
          <circleGeometry args={[0.055, 20]} />
          <meshBasicMaterial color={kitAccent} />
        </mesh>

        {/* Gola (Com Gola Térmica interna quando Térmica está ativa) */}
        <mesh position={[0, 1.7, 0]}>
          <cylinderGeometry args={[0.15, 0.17, 0.06, 20]} />
          <meshStandardMaterial
            color={sleeveStyle === 'thermal' ? thermalColor : kitAccent}
          />
        </mesh>

        {/* Mangas e Braços (Manga Curta, Manga Longa ou Com Térmica) */}
        <group position={[-0.47, 1.5, 0]} rotation={[0, 0, 0.16]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.1, 0.24, 18]} />
            <meshStandardMaterial color={kitPrimary} />
          </mesh>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry
              args={[
                sleeveStyle === 'short' ? 0.085 : 0.092,
                sleeveStyle === 'short' ? 0.075 : 0.082,
                0.36,
                18,
              ]}
            />
            <meshStandardMaterial color={forearmColor} />
          </mesh>
          {/* Munhequeira */}
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.07, 18]} />
            <meshStandardMaterial
              color={appearance.wristbandColor || kitAccent}
            />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color={handColor} />
          </mesh>
        </group>

        <group position={[0.47, 1.5, 0]} rotation={[0, 0, -0.16]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.1, 0.24, 18]} />
            <meshStandardMaterial color={kitPrimary} />
          </mesh>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry
              args={[
                sleeveStyle === 'short' ? 0.085 : 0.092,
                sleeveStyle === 'short' ? 0.075 : 0.082,
                0.36,
                18,
              ]}
            />
            <meshStandardMaterial color={forearmColor} />
          </mesh>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.07, 18]} />
            <meshStandardMaterial
              color={appearance.wristbandColor || kitAccent}
            />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color={handColor} />
          </mesh>
        </group>

        {/* Pescoço e Cabeça */}
        <mesh position={[0, 1.76, 0]}>
          <cylinderGeometry args={[0.11, 0.12, 0.12, 18]} />
          <meshStandardMaterial color={appearance.skinColor} />
        </mesh>
        <mesh position={[0, 2.02, 0]} castShadow>
          <sphereGeometry args={[0.26, 28, 28]} />
          <meshStandardMaterial color={appearance.skinColor} roughness={0.5} />
        </mesh>

        {/* Faixa Esportiva na Cabeça (Opcional) */}
        {appearance.headband && (
          <mesh position={[0, 2.1, 0]}>
            <cylinderGeometry args={[0.264, 0.264, 0.055, 28]} />
            <meshStandardMaterial
              color={appearance.wristbandColor || kitAccent}
            />
          </mesh>
        )}

        {/* Olhos */}
        <mesh position={[-0.085, 2.04, 0.235]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.085, 2.04, 0.235]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>

        {/* Estilos de Cabelo 3D */}
        {appearance.hairStyle === 'short' && (
          <mesh position={[0, 2.13, -0.02]} castShadow>
            <sphereGeometry
              args={[0.268, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]}
            />
            <meshStandardMaterial
              color={appearance.hairColor}
              roughness={0.7}
            />
          </mesh>
        )}
        {appearance.hairStyle === 'buzz' && (
          <mesh position={[0, 2.09, -0.01]}>
            <sphereGeometry
              args={[0.263, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]}
            />
            <meshStandardMaterial
              color={appearance.hairColor}
              roughness={0.85}
            />
          </mesh>
        )}
        {appearance.hairStyle === 'mohawk' && (
          <group>
            <mesh position={[0, 2.11, -0.01]}>
              <sphereGeometry
                args={[0.262, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.48]}
              />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
            <mesh position={[0, 2.28, 0.01]} castShadow>
              <boxGeometry args={[0.1, 0.14, 0.34]} />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
          </group>
        )}
        {appearance.hairStyle === 'curls' && (
          <group position={[0, 2.18, 0]}>
            <mesh position={[0, 0.04, 0]}>
              <sphereGeometry args={[0.24, 18, 18]} />
              <meshStandardMaterial
                color={appearance.hairColor}
                roughness={0.8}
              />
            </mesh>
            <mesh position={[-0.14, 0.0, 0.08]}>
              <sphereGeometry args={[0.12, 14, 14]} />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
            <mesh position={[0.14, 0.0, 0.08]}>
              <sphereGeometry args={[0.12, 14, 14]} />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
          </group>
        )}
        {appearance.hairStyle === 'locs' && (
          <group position={[0, 2.16, -0.02]}>
            <mesh position={[0, 0.03, 0]}>
              <sphereGeometry
                args={[0.26, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.6]}
              />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
            <mesh position={[-0.18, -0.1, -0.05]}>
              <cylinderGeometry args={[0.04, 0.03, 0.24, 10]} />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
            <mesh position={[0.18, -0.1, -0.05]}>
              <cylinderGeometry args={[0.04, 0.03, 0.24, 10]} />
              <meshStandardMaterial color={appearance.hairColor} />
            </mesh>
          </group>
        )}

        {/* Rabo de Cavalo / Cabelo Longo quando Gênero = Feminino */}
        {appearance.gender === 'female' && (
          <group position={[0, 2.04, -0.26]}>
            <mesh position={[0, 0.02, -0.04]} castShadow>
              <sphereGeometry args={[0.11, 16, 16]} />
              <meshStandardMaterial
                color={appearance.hairColor}
                roughness={0.65}
              />
            </mesh>
            <mesh position={[0, -0.2, -0.08]} rotation={[0.35, 0, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.045, 0.38, 16]} />
              <meshStandardMaterial
                color={appearance.hairColor}
                roughness={0.65}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Bola Oficial ao lado da chuteira */}
      <mesh position={[0.48, 0.2, 0.28]} castShadow>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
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
      className={`relative w-full ${heightClass} rounded-[22px] bg-gradient-to-b from-[#1A1A1A] via-[#1A1A1A] to-[#1A1A1A] border border-[#1B5E20] overflow-hidden shadow-card`}
    >
      {/* Badge Superior de Clube, Altura/Peso e Overall */}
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

      <AvatarErrorBoundary fallback={fallback2D}>
        <Canvas
          shadows
          camera={{ position: [0, 0.55, 3.35], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight
            position={[3, 5, 4]}
            intensity={1.35}
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <directionalLight
            position={[-3, 2, -2]}
            intensity={0.45}
            color="#1B5E20"
          />
          <FootballerMesh appearance={appearance} club={club} />
          <ContactShadows
            position={[0, -1.02, 0]}
            opacity={0.35}
            scale={3.5}
            blur={1.8}
            far={2}
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 2.6}
            maxPolarAngle={Math.PI / 2.1}
          />
        </Canvas>
      </AvatarErrorBoundary>

      {/* Placa Inferior estilo Camisa Oficial */}
      {!compact && (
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
