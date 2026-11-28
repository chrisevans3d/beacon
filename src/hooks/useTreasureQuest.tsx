import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { FamilyMember } from '../types/family';

export const questCategories = [
  { id: 'bedtime', name: 'Bedtime Hero' },
  { id: 'school', name: 'School Champion' },
  { id: 'room', name: 'Room Builder' },
] as const;

type Category = typeof questCategories[number]['id'];
export interface StarCell {
  memberId: string;
  date: string;
  category: Category;
}

interface QuestSnapshot {
  revision: number;
  participants: string[];
  starsPerTreasure: number;
  balances: Record<string, number>;
  awards: StarCell[];
}

type QuestAction =
  | ({ type: 'award'; earned: boolean } & StarCell)
  | { type: 'participation'; memberId: string; enabled: boolean }
  | { type: 'claim'; memberId: string };

async function request(body?: QuestAction & { revision: number }): Promise<QuestSnapshot> {
  const url = './beacon-action/treasure-quest';
  const response = await fetch(url, body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  } : undefined);
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('Treasure Quest needs the Beacon server for shared storage.');
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Treasure Quest could not be loaded.');
  return data;
}

function useQuestState() {
  const [snapshot, setSnapshot] = useState<QuestSnapshot>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);

  const accept = useCallback((next: QuestSnapshot) => {
    setSnapshot(current => current && current.revision > next.revision ? current : next);
  }, []);

  const refresh = useCallback(async () => {
    try {
      accept(await request());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load Treasure Quest.');
    }
  }, [accept]);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => { if (!saving.current) void refresh(); }, 15_000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  async function mutate(action: QuestAction) {
    if (!snapshot || saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      accept(await request({ ...action, revision: snapshot.revision }));
      setError('');
    } catch (err) {
      await refresh();
      throw err;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return { snapshot, error, busy, mutate, refresh };
}

const Context = createContext<(ReturnType<typeof useQuestState> & {
  members: FamilyMember[];
  openChild: (id: string) => void;
}) | null>(null);

export function TreasureQuestProvider({ members, openChild, children }: {
  members: FamilyMember[];
  openChild: (id: string) => void;
  children: ReactNode;
}) {
  const state = useQuestState();
  return <Context.Provider value={{ ...state, members, openChild }}>{children}</Context.Provider>;
}

export function useTreasureQuest() {
  const context = useContext(Context);
  if (!context) throw new Error('TreasureQuestProvider is required');
  return context;
}
