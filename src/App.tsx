import React, { useEffect, useState } from 'react';
import { createInitialCareerSlot } from './hooks/useCareerEngine';
import { CareerHubPage } from './pages/CareerHubPage';
import { CreatePlayerPage } from './pages/CreatePlayerPage';
import { LoginPage } from './pages/LoginPage';
import { SlotsPage } from './pages/SlotsPage';
import {
  AuthAccount,
  deleteCareerSlot,
  fetchUserSlots,
  getSavedLocalUser,
  saveCareerSlot,
  saveLocalUser,
  supabase,
} from './services/supabase';
import {
  Appearance3D,
  CareerSlot,
  CountryCode,
  PlayerPosition,
} from './types/game';

type ScreenState = 'login' | 'slots' | 'create' | 'hub';

export const App: React.FC = () => {
  const [account, setAccount] = useState<AuthAccount | null>(() =>
    getSavedLocalUser()
  );
  const [screen, setScreen] = useState<ScreenState>(() =>
    getSavedLocalUser() ? 'slots' : 'login'
  );
  const [slots, setSlots] = useState<Record<1 | 2 | 3, CareerSlot | null>>({
    1: null,
    2: null,
    3: null,
  });
  const [activeSlotNumber, setActiveSlotNumber] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    if (!account) return;
    fetchUserSlots(account.id).then((loaded) => {
      setSlots(loaded);
    });
  }, [account]);

  const handleLoginSuccess = async (acc: AuthAccount) => {
    saveLocalUser(acc);
    setAccount(acc);
    const loaded = await fetchUserSlots(acc.id);
    setSlots(loaded);
    setScreen('slots');
  };

  const handleLogout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    saveLocalUser(null);
    setAccount(null);
    setScreen('login');
  };

  const handleSelectContinue = (slot: CareerSlot) => {
    setActiveSlotNumber(slot.slot_number);
    setScreen('hub');
  };

  const handleSelectNewCareer = (slotNumber: 1 | 2 | 3) => {
    setActiveSlotNumber(slotNumber);
    setScreen('create');
  };

  const handleDeleteSlot = async (slotNumber: 1 | 2 | 3) => {
    if (!account) return;
    await deleteCareerSlot(account.id, slotNumber);
    const loaded = await fetchUserSlots(account.id);
    setSlots(loaded);
  };

  const handleConfirmCreate = async (params: {
    slotNumber: 1 | 2 | 3;
    firstName: string;
    lastName: string;
    gender?: 'male' | 'female';
    age: number;
    position: PlayerPosition;
    nationality: CountryCode;
    nationalTeamCode?: CountryCode;
    clubId: string;
    appearance3D: Appearance3D;
  }) => {
    if (!account) return;
    const newSlot = createInitialCareerSlot({
      userId: account.id,
      ...params,
    });
    await saveCareerSlot(account.id, newSlot);
    setSlots((prev) => ({
      ...prev,
      [params.slotNumber]: newSlot,
    }));
    setActiveSlotNumber(params.slotNumber);
    setScreen('hub');
  };

  const handleUpdateSlot = async (updated: CareerSlot) => {
    if (!account) return;
    setSlots((prev) => ({
      ...prev,
      [updated.slot_number]: updated,
    }));
    await saveCareerSlot(account.id, updated);
  };

  if (screen === 'login' || !account) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  if (screen === 'slots') {
    return (
      <SlotsPage
        account={account}
        slots={slots}
        onSelectContinue={handleSelectContinue}
        onSelectNewCareer={handleSelectNewCareer}
        onDeleteSlot={handleDeleteSlot}
        onLogout={handleLogout}
      />
    );
  }

  if (screen === 'create') {
    return (
      <CreatePlayerPage
        slotNumber={activeSlotNumber}
        onCancel={() => setScreen('slots')}
        onConfirmCreate={handleConfirmCreate}
      />
    );
  }

  const activeSlot = slots[activeSlotNumber];
  if (!activeSlot) {
    return (
      <SlotsPage
        account={account}
        slots={slots}
        onSelectContinue={handleSelectContinue}
        onSelectNewCareer={handleSelectNewCareer}
        onDeleteSlot={handleDeleteSlot}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <CareerHubPage
      slot={activeSlot}
      onUpdateSlot={handleUpdateSlot}
      onExitToSlots={() => setScreen('slots')}
    />
  );
};

export default App;
