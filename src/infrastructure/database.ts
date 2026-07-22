import * as SQLite from 'expo-sqlite';
import { DaySummary, DEFAULT_SETTINGS, HydrationEntry, Settings, localDateKey, startAndEndOfLocalDay } from '@/domain/hydration';

export type SorvoDatabase = SQLite.SQLiteDatabase;

export async function openDatabase(): Promise<SorvoDatabase> {
  const db = await SQLite.openDatabaseAsync('sorvo.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      unit TEXT NOT NULL,
      weight_kg REAL,
      sex TEXT,
      default_goal_ml INTEGER NOT NULL,
      reminder_enabled INTEGER NOT NULL,
      reminder_start_minute INTEGER NOT NULL,
      reminder_end_minute INTEGER NOT NULL,
      onboarding_completed INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS hydration_entries (
      id TEXT PRIMARY KEY,
      volume_ml INTEGER NOT NULL CHECK (volume_ml > 0),
      consumed_at TEXT NOT NULL,
      timezone_offset_minutes INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS hydration_entries_consumed_at
      ON hydration_entries(consumed_at);
    CREATE TABLE IF NOT EXISTS daily_goals (
      local_date TEXT PRIMARY KEY,
      goal_ml INTEGER NOT NULL,
      calculation_method TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const current = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM settings');
  if (!current?.count) await saveSettings(db, DEFAULT_SETTINGS);
  return db;
}

export async function loadSettings(db: SorvoDatabase): Promise<Settings> {
  const row = await db.getFirstAsync<any>('SELECT * FROM settings WHERE id = 1');
  if (!row) return DEFAULT_SETTINGS;
  return {
    unit: row.unit,
    weightKg: row.weight_kg,
    sex: row.sex,
    defaultGoalMl: row.default_goal_ml,
    reminderEnabled: Boolean(row.reminder_enabled),
    reminderStartMinute: row.reminder_start_minute,
    reminderEndMinute: row.reminder_end_minute,
    onboardingCompleted: Boolean(row.onboarding_completed),
  };
}

export async function saveSettings(db: SorvoDatabase, settings: Settings): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO settings
      (id, unit, weight_kg, sex, default_goal_ml, reminder_enabled,
       reminder_start_minute, reminder_end_minute, onboarding_completed, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    settings.unit,
    settings.weightKg,
    settings.sex,
    settings.defaultGoalMl,
    Number(settings.reminderEnabled),
    settings.reminderStartMinute,
    settings.reminderEndMinute,
    Number(settings.onboardingCompleted),
    new Date().toISOString(),
  );
}

export async function ensureTodayGoal(db: SorvoDatabase, goalMl: number): Promise<void> {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO daily_goals
      (local_date, goal_ml, calculation_method, created_at, updated_at)
     VALUES (?, ?, 'settings', ?, ?)
     ON CONFLICT(local_date) DO UPDATE SET
       goal_ml = excluded.goal_ml,
       updated_at = excluded.updated_at`,
    localDateKey(new Date()), goalMl, now, now,
  );
}

export async function addEntry(db: SorvoDatabase, volumeMl: number): Promise<void> {
  const now = new Date();
  await db.runAsync(
    `INSERT INTO hydration_entries
      (id, volume_ml, consumed_at, timezone_offset_minutes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    `${now.getTime()}-${Math.random().toString(36).slice(2)}`, volumeMl, now.toISOString(), -now.getTimezoneOffset(),
    now.toISOString(), now.toISOString(),
  );
}

export async function deleteEntry(db: SorvoDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM hydration_entries WHERE id = ?', id);
}

export async function listTodayEntries(db: SorvoDatabase): Promise<HydrationEntry[]> {
  const [start, end] = startAndEndOfLocalDay();
  const rows = await db.getAllAsync<any>(
    `SELECT id, volume_ml, consumed_at, timezone_offset_minutes
     FROM hydration_entries WHERE consumed_at >= ? AND consumed_at < ?
     ORDER BY consumed_at DESC`, start, end,
  );
  return rows.map((row) => ({
    id: row.id,
    volumeMl: row.volume_ml,
    consumedAt: row.consumed_at,
    timezoneOffsetMinutes: row.timezone_offset_minutes,
  }));
}

export async function listWeek(db: SorvoDatabase, defaultGoalMl: number): Promise<DaySummary[]> {
  const result: DaySummary[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const localDate = localDateKey(date);
    const [start, end] = startAndEndOfLocalDay(date);
    const total = await db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(volume_ml), 0) AS total FROM hydration_entries
       WHERE consumed_at >= ? AND consumed_at < ?`, start, end,
    );
    const goal = await db.getFirstAsync<{ goal_ml: number }>(
      'SELECT goal_ml FROM daily_goals WHERE local_date = ?', localDate,
    );
    result.push({ localDate, totalMl: total?.total ?? 0, goalMl: goal?.goal_ml ?? defaultGoalMl });
  }
  return result;
}
