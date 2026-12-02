import { Howl } from 'howler';
import { useCallback, useEffect, useState } from 'react';

type SoundEffectName = 'click' | 'whistle' | 'goal' | 'cash' | 'kick';

const soundCache: Partial<Record<SoundEffectName, Howl>> = {};

function getHowl(name: SoundEffectName): Howl {
  if (!soundCache[name]) {
    soundCache[name] = new Howl({
      src: [`/src/assets/sounds/${name}.wav`],
      volume: name === 'click' ? 0.3 : 0.48,
      preload: true,
    });
  }
  return soundCache[name]!;
}

const SOUND_ENABLED_KEY = 'procareer26_sound_enabled';

export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(SOUND_ENABLED_KEY);
    return saved !== 'false';
  });

  useEffect(() => {
    localStorage.setItem(SOUND_ENABLED_KEY, String(soundEnabled));
  }, [soundEnabled]);

  const playSound = useCallback(
    (name: SoundEffectName) => {
      if (!soundEnabled) return;
      try {
        const sound = getHowl(name);
        sound.play();
      } catch {
        // fallback silencioso caso bloqueado pelo autoplay do browser
      }
    },
    [soundEnabled]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  return {
    soundEnabled,
    toggleSound,
    playSound,
  };
}
