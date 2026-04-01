import Dexie, { type Table } from "dexie";
import type { Task, Category, PomodoroRecord, Settings, DailyStats } from "./types";
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "./types";

export class FocusTodoDB extends Dexie {
  tasks!: Table<Task, string>;
  categories!: Table<Category, string>;
  pomodoroRecords!: Table<PomodoroRecord, string>;
  settings!: Table<Settings & { id: string }, string>;
  dailyStats!: Table<DailyStats, string>;

  constructor() {
    super("FocusTodoDB");
    this.version(1).stores({
      tasks: "id, status, priority, categoryId, createdAt, completedAt",
      categories: "id, order",
      pomodoroRecords: "id, taskId, completedAt",
      settings: "id",
      dailyStats: "date",
    });
  }
}

export const db = new FocusTodoDB();

// 初始化默认数据
export async function initializeDB() {
  const categoryCount = await db.categories.count();
  if (categoryCount === 0) {
    await db.categories.bulkAdd(DEFAULT_CATEGORIES);
  }

  const settingsCount = await db.settings.count();
  if (settingsCount === 0) {
    await db.settings.add({ ...DEFAULT_SETTINGS, id: "default" });
  }
}
