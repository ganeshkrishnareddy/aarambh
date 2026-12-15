import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { emptyProfile, type Fact, type Profile } from '../data/types';

const KEY = 'aarambh.profile.v2';

interface Ctx {
  profile: Profile;
  set: <F extends Fact>(fact: F, value: Profile[F]) => void;
  merge: (p: Partial<Profile>) => void;
  reset: () => void;
  answered: number;
}

const ProfileContext = createContext<Ctx | null>(null);

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...emptyProfile(), ...JSON.parse(raw) };
  } catch { /* private mode or bad JSON: start fresh */ }
  return emptyProfile();
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* ignore */ }
  }, [profile]);

  const value = useMemo<Ctx>(() => ({
    profile,
    set: (fact, v) => setProfile((p) => ({ ...p, [fact]: v })),
    merge: (patch) => setProfile((p) => ({ ...p, ...patch })),
    reset: () => setProfile(emptyProfile()),
    answered: Object.values(profile).filter((v) => v !== null).length,
  }), [profile]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const c = useContext(ProfileContext);
  if (!c) throw new Error('useProfile outside ProfileProvider');
  return c;
}
