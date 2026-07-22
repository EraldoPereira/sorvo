export type Sex = 'woman' | 'man' | 'prefer_not_to_say';

export type Settings = {
  unit: 'ml' | 'fl_oz';
  weightKg: number | null;
  sex: Sex | null;
  defaultGoalMl: number;
  reminderEnabled: boolean;
  reminderStartMinute: number;
  reminderEndMinute: number;
  onboardingCompleted: boolean;
};

export type HydrationEntry = {
  id: string;
  volumeMl: number;
  consumedAt: string;
  timezoneOffsetMinutes: number;
};

export type DaySummary = {
  localDate: string;
  totalMl: number;
  goalMl: number;
};

export const DEFAULT_SETTINGS: Settings = {
  unit: 'ml',
  weightKg: null,
  sex: null,
  defaultGoalMl: 2000,
  reminderEnabled: false,
  reminderStartMinute: 8 * 60,
  reminderEndMinute: 22 * 60,
  onboardingCompleted: false,
};

export function calculateSuggestedGoal(weightKg: number, sex: Sex | null): number {
  if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) {
    throw new Error('Peso deve estar entre 30 e 250 kg.');
  }

  const base = weightKg * 35;
  const adjusted = sex === 'woman' ? base * 0.93 : base;
  return Math.round(adjusted / 50) * 50;
}

export function progress(totalMl: number, goalMl: number) {
  const percentage = goalMl > 0 ? (totalMl / goalMl) * 100 : 0;
  return {
    percentage,
    remainingMl: Math.max(0, goalMl - totalMl),
    completed: totalMl >= goalMl,
  };
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function startAndEndOfLocalDay(date = new Date()): [string, string] {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return [start.toISOString(), end.toISOString()];
}

export function formatVolume(ml: number, unit: Settings['unit']): string {
  if (unit === 'fl_oz') return `${(ml / 29.5735).toFixed(1)} fl oz`;
  return `${Math.round(ml)} ml`;
}

export function minuteToTime(value: number): string {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function timeToMinute(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}
