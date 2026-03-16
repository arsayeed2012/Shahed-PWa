import { openDB, DBSchema, IDBPDatabase } from 'idb';

export type Language = 'en' | 'ar' | 'nl';

export interface UserSettings {
  id: 'settings';
  name: string;
  language: Language;
  darkMode: boolean;
  amReminderTime: string;
  pmReminderTime: string;
  backgroundPhoto: string | null;
  hasSeenEidSurprise: boolean;
}

export interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 'radiant' | 'calm' | 'okay' | 'tired' | 'low';
  timestamp: number;
}

export interface RoutineItem {
  id: string;
  period: 'am' | 'pm';
  category: 'face' | 'hair' | 'nails' | 'outfit' | 'custom';
  title: string;
  product?: string;
  completed: boolean;
  date: string; // YYYY-MM-DD for daily reset
  order: number;
}

export interface StreakData {
  id: 'streak';
  currentStreak: number;
  lastCompletedDate: string;
  longestStreak: number;
}

export interface Destination {
  id: string;
  city: string;
  country: string;
  emoji?: string;
  startDate?: string;
  endDate?: string;
  interests: string[];
  notes: string;
  coverGradient: string;
  createdAt: number;
  updatedAt: number;
}

export interface PlanItem {
  id: string;
  destinationId: string;
  title: string;
  category: 'food' | 'sight' | 'stay' | 'shop' | 'nature' | 'culture' | 'custom';
  note: string;
  done: boolean;
  order: number;
  createdAt: number;
}

interface ShahedDB extends DBSchema {
  settings: {
    key: string;
    value: UserSettings;
  };
  moods: {
    key: string;
    value: MoodEntry;
    indexes: { 'by-date': string };
  };
  routine: {
    key: string;
    value: RoutineItem;
    indexes: { 'by-period': string; 'by-date': string };
  };
  streak: {
    key: string;
    value: StreakData;
  };
  destinations: {
    key: string;
    value: Destination;
  };
  planItems: {
    key: string;
    value: PlanItem;
    indexes: { 'by-destination': string };
  };
}

let dbPromise: Promise<IDBPDatabase<ShahedDB>> | null = null;

export function getDB() {
  if (typeof window === 'undefined') return null;
  if (!dbPromise) {
    dbPromise = openDB<ShahedDB>('shahed-db', 2, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('settings', { keyPath: 'id' });

          const moodStore = db.createObjectStore('moods', { keyPath: 'id' });
          moodStore.createIndex('by-date', 'date');

          const routineStore = db.createObjectStore('routine', { keyPath: 'id' });
          routineStore.createIndex('by-period', 'period');
          routineStore.createIndex('by-date', 'date');

          db.createObjectStore('streak', { keyPath: 'id' });

          db.createObjectStore('destinations', { keyPath: 'id' });

          const planStore = db.createObjectStore('planItems', { keyPath: 'id' });
          planStore.createIndex('by-destination', 'destinationId');
        }
      },
    });
  }
  return dbPromise;
}

// ---- Settings ----
export async function getSettings(): Promise<UserSettings> {
  const db = await getDB();
  if (!db) return defaultSettings();
  const settings = await db.get('settings', 'settings');
  return settings ?? defaultSettings();
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.put('settings', settings);
}

function defaultSettings(): UserSettings {
  return {
    id: 'settings',
    name: 'Shahed',
    language: 'en',
    darkMode: false,
    amReminderTime: '07:30',
    pmReminderTime: '21:00',
    backgroundPhoto: null,
    hasSeenEidSurprise: false,
  };
}

// ---- Mood ----
export async function saveMood(mood: MoodEntry['mood']): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const today = getTodayString();
  const entry: MoodEntry = {
    id: today,
    date: today,
    mood,
    timestamp: Date.now(),
  };
  await db.put('moods', entry);
}

export async function getTodayMood(): Promise<MoodEntry | undefined> {
  const db = await getDB();
  if (!db) return undefined;
  return db.get('moods', getTodayString());
}

// ---- Routine ----
export async function getRoutineItems(period: 'am' | 'pm'): Promise<RoutineItem[]> {
  const db = await getDB();
  if (!db) return [];
  const all = await db.getAllFromIndex('routine', 'by-period', period);
  return all.sort((a, b) => a.order - b.order);
}

export async function saveRoutineItem(item: RoutineItem): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.put('routine', item);
}

export async function deleteRoutineItem(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.delete('routine', id);
}

export async function toggleRoutineItem(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const item = await db.get('routine', id);
  if (item) {
    item.completed = !item.completed;
    item.date = getTodayString();
    await db.put('routine', item);
  }
}

export async function seedDefaultRoutine(): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const existing = await db.count('routine');
  if (existing > 0) return;

  const items: RoutineItem[] = [
    // AM
    { id: 'am-face-1', period: 'am', category: 'face', title: 'Cleanser', completed: false, date: '', order: 0 },
    { id: 'am-face-2', period: 'am', category: 'face', title: 'Toner', completed: false, date: '', order: 1 },
    { id: 'am-face-3', period: 'am', category: 'face', title: 'Moisturizer', completed: false, date: '', order: 2 },
    { id: 'am-face-4', period: 'am', category: 'face', title: 'SPF', completed: false, date: '', order: 3 },
    { id: 'am-hair-1', period: 'am', category: 'hair', title: 'Brush', completed: false, date: '', order: 4 },
    { id: 'am-hair-2', period: 'am', category: 'hair', title: 'Style', completed: false, date: '', order: 5 },
    { id: 'am-nails-1', period: 'am', category: 'nails', title: 'Check & file', completed: false, date: '', order: 6 },
    { id: 'am-outfit-1', period: 'am', category: 'outfit', title: 'Choose outfit', completed: false, date: '', order: 7 },
    // PM
    { id: 'pm-face-1', period: 'pm', category: 'face', title: 'Makeup removal', completed: false, date: '', order: 0 },
    { id: 'pm-face-2', period: 'pm', category: 'face', title: 'Gentle cleanser', completed: false, date: '', order: 1 },
    { id: 'pm-face-3', period: 'pm', category: 'face', title: 'Serum', completed: false, date: '', order: 2 },
    { id: 'pm-face-4', period: 'pm', category: 'face', title: 'Night cream', completed: false, date: '', order: 3 },
    { id: 'pm-hair-1', period: 'pm', category: 'hair', title: 'Brush & oil', completed: false, date: '', order: 4 },
    { id: 'pm-nails-1', period: 'pm', category: 'nails', title: 'Cuticle oil', completed: false, date: '', order: 5 },
    { id: 'pm-outfit-1', period: 'pm', category: 'outfit', title: 'Lay out tomorrow', completed: false, date: '', order: 6 },
  ];

  const tx = db.transaction('routine', 'readwrite');
  for (const item of items) {
    await tx.store.put(item);
  }
  await tx.done;
}

// ---- Streak ----
export async function getStreak(): Promise<StreakData> {
  const db = await getDB();
  if (!db) return { id: 'streak', currentStreak: 0, lastCompletedDate: '', longestStreak: 0 };
  return (await db.get('streak', 'streak')) ?? { id: 'streak', currentStreak: 0, lastCompletedDate: '', longestStreak: 0 };
}

export async function updateStreak(): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const streak = await getStreak();
  const today = getTodayString();
  if (streak.lastCompletedDate === today) return;

  const yesterday = getYesterdayString();
  if (streak.lastCompletedDate === yesterday) {
    streak.currentStreak += 1;
  } else {
    streak.currentStreak = 1;
  }
  streak.lastCompletedDate = today;
  streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
  await db.put('streak', streak);
}

// ---- Destinations ----
export async function getDestinations(): Promise<Destination[]> {
  const db = await getDB();
  if (!db) return [];
  const all = await db.getAll('destinations');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveDestination(dest: Destination): Promise<void> {
  const db = await getDB();
  if (!db) return;
  dest.updatedAt = Date.now();
  await db.put('destinations', dest);
}

export async function deleteDestination(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  // Delete destination and all its plan items
  const planItems = await db.getAllFromIndex('planItems', 'by-destination', id);
  const tx = db.transaction(['destinations', 'planItems'], 'readwrite');
  await tx.objectStore('destinations').delete(id);
  for (const item of planItems) {
    await tx.objectStore('planItems').delete(item.id);
  }
  await tx.done;
}

export async function getDestination(id: string): Promise<Destination | undefined> {
  const db = await getDB();
  if (!db) return undefined;
  return db.get('destinations', id);
}

// ---- Plan Items ----
export async function getPlanItems(destinationId: string): Promise<PlanItem[]> {
  const db = await getDB();
  if (!db) return [];
  const items = await db.getAllFromIndex('planItems', 'by-destination', destinationId);
  return items.sort((a, b) => a.order - b.order);
}

export async function savePlanItem(item: PlanItem): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.put('planItems', item);
}

export async function deletePlanItem(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.delete('planItems', id);
}

export async function togglePlanItem(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const item = await db.get('planItems', id);
  if (item) {
    item.done = !item.done;
    await db.put('planItems', item);
  }
}

// ---- Export / Import ----
export async function exportAllData(): Promise<string> {
  const db = await getDB();
  if (!db) return '{}';
  const [settings, moods, routine, streak, destinations, planItems] = await Promise.all([
    db.getAll('settings'),
    db.getAll('moods'),
    db.getAll('routine'),
    db.getAll('streak'),
    db.getAll('destinations'),
    db.getAll('planItems'),
  ]);
  return JSON.stringify({ settings, moods, routine, streak, destinations, planItems, exportedAt: Date.now() }, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const data = JSON.parse(json);
  const stores = ['settings', 'moods', 'routine', 'streak', 'destinations', 'planItems'] as const;
  const tx = db.transaction(stores, 'readwrite');
  for (const store of stores) {
    await tx.objectStore(store).clear();
    if (data[store]) {
      for (const item of data[store]) {
        await tx.objectStore(store).put(item);
      }
    }
  }
  await tx.done;
}

export async function resetAllData(): Promise<void> {
  const db = await getDB();
  if (!db) return;
  const stores = ['settings', 'moods', 'routine', 'streak', 'destinations', 'planItems'] as const;
  const tx = db.transaction(stores, 'readwrite');
  for (const store of stores) {
    await tx.objectStore(store).clear();
  }
  await tx.done;
}

// ---- Helpers ----
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterdayString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const GRADIENT_PRESETS = [
  'from-rose-300 to-pink-200',
  'from-amber-300 to-yellow-200',
  'from-teal-300 to-cyan-200',
  'from-violet-300 to-purple-200',
  'from-sky-300 to-blue-200',
  'from-lime-300 to-green-200',
  'from-orange-300 to-amber-200',
  'from-indigo-300 to-violet-200',
];
