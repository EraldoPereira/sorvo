import React, { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DaySummary, DEFAULT_SETTINGS, HydrationEntry, Settings } from '@/domain/hydration';
import { addEntry, deleteEntry, ensureTodayGoal, listTodayEntries, listWeek, loadSettings, openDatabase, saveSettings, SorvoDatabase } from '@/infrastructure/database';
import { replaceReminderSchedule } from '@/infrastructure/notifications';

type SorvoContextValue = {
  ready: boolean;
  settings: Settings;
  entries: HydrationEntry[];
  week: DaySummary[];
  totalToday: number;
  addWater: (volumeMl: number) => Promise<void>;
  removeWater: (id: string) => Promise<void>;
  updateSettings: (settings: Settings) => Promise<void>;
  refresh: () => Promise<void>;
};

const SorvoContext = createContext<SorvoContextValue | null>(null);

export function SorvoProvider({ children }: PropsWithChildren) {
  const [db, setDb] = useState<SorvoDatabase | null>(null);
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [entries, setEntries] = useState<HydrationEntry[]>([]);
  const [week, setWeek] = useState<DaySummary[]>([]);

  const hydrate = useCallback(async (database: SorvoDatabase, nextSettings?: Settings) => {
    const loadedSettings = nextSettings ?? await loadSettings(database);
    await ensureTodayGoal(database, loadedSettings.defaultGoalMl);
    const [loadedEntries, loadedWeek] = await Promise.all([
      listTodayEntries(database),
      listWeek(database, loadedSettings.defaultGoalMl),
    ]);
    setSettings(loadedSettings);
    setEntries(loadedEntries);
    setWeek(loadedWeek);
    return { loadedSettings, loadedEntries };
  }, []);

  useEffect(() => {
    void (async () => {
      const database = await openDatabase();
      setDb(database);
      await hydrate(database);
      setReady(true);
    })();
  }, [hydrate]);

  const refresh = useCallback(async () => {
    if (db) await hydrate(db);
  }, [db, hydrate]);

  const reschedule = useCallback(async (nextSettings: Settings, nextEntries: HydrationEntry[]) => {
    const total = nextEntries.reduce((sum, item) => sum + item.volumeMl, 0);
    try {
      await replaceReminderSchedule(nextSettings, total);
    } catch {
      // O registro local continua válido mesmo quando o SO rejeita o agendamento.
    }
  }, []);

  const addWater = useCallback(async (volumeMl: number) => {
    if (!db) return;
    await addEntry(db, volumeMl);
    const result = await hydrate(db);
    await reschedule(result.loadedSettings, result.loadedEntries);
  }, [db, hydrate, reschedule]);

  const removeWater = useCallback(async (id: string) => {
    if (!db) return;
    await deleteEntry(db, id);
    const result = await hydrate(db);
    await reschedule(result.loadedSettings, result.loadedEntries);
  }, [db, hydrate, reschedule]);

  const updateSettings = useCallback(async (nextSettings: Settings) => {
    if (!db) return;
    await saveSettings(db, nextSettings);
    const result = await hydrate(db, nextSettings);
    await reschedule(result.loadedSettings, result.loadedEntries);
  }, [db, hydrate, reschedule]);

  const totalToday = useMemo(() => entries.reduce((sum, entry) => sum + entry.volumeMl, 0), [entries]);
  const value = useMemo(() => ({
    ready, settings, entries, week, totalToday, addWater, removeWater, updateSettings, refresh,
  }), [ready, settings, entries, week, totalToday, addWater, removeWater, updateSettings, refresh]);

  return <SorvoContext.Provider value={value}>{children}</SorvoContext.Provider>;
}

export function useSorvo(): SorvoContextValue {
  const context = useContext(SorvoContext);
  if (!context) throw new Error('useSorvo deve ser usado dentro de SorvoProvider.');
  return context;
}
