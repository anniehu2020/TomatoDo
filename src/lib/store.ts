import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Task, Category, Settings, TimerMode, TimerStatus, TimerPhase } from "./types";
import { DEFAULT_SETTINGS } from "./types";

// 任务Store
interface TaskState {
  tasks: Task[];
  selectedCategoryId: string | null;
  viewMode: "list" | "kanban";
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  setSelectedCategoryId: (id: string | null) => void;
  setViewMode: (mode: "list" | "kanban") => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      selectedCategoryId: null,
      viewMode: "list",
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),
      setSelectedCategoryId: (id) => set({ selectedCategoryId: id }),
      setViewMode: (mode) => set({ viewMode: mode }),
    }),
    {
      name: "focus-todo-tasks",
    }
  )
);

// 分类Store
interface CategoryState {
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set) => ({
      categories: [],
      setCategories: (categories) => set({ categories }),
      addCategory: (category) =>
        set((state) => ({ categories: [...state.categories, category] })),
      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),
    }),
    {
      name: "focus-todo-categories",
    }
  )
);

// 计时器Store
interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  phase: TimerPhase;
  currentTaskId: string | null;
  timeRemaining: number;
  totalTime: number;
  pomodorosCompleted: number;
  startedAt: Date | null;
  setMode: (mode: TimerMode) => void;
  setStatus: (status: TimerStatus) => void;
  setPhase: (phase: TimerPhase) => void;
  setCurrentTaskId: (id: string | null) => void;
  setTimeRemaining: (time: number) => void;
  setTotalTime: (time: number) => void;
  incrementPomodoros: () => void;
  setStartedAt: (date: Date | null) => void;
  reset: () => void;
}

const initialTimerState = {
  mode: "pomodoro" as TimerMode,
  status: "idle" as TimerStatus,
  phase: "work" as TimerPhase,
  currentTaskId: null,
  timeRemaining: 25 * 60,
  totalTime: 25 * 60,
  pomodorosCompleted: 0,
  startedAt: null,
};

export const useTimerStore = create<TimerState>()(
  persist(
    (set) => ({
      ...initialTimerState,
      setMode: (mode) => set({ mode }),
      setStatus: (status) => set({ status }),
      setPhase: (phase) => set({ phase }),
      setCurrentTaskId: (id) => set({ currentTaskId: id }),
      setTimeRemaining: (time) => set({ timeRemaining: time }),
      setTotalTime: (time) => set({ totalTime: time, timeRemaining: time }),
      incrementPomodoros: () =>
        set((state) => ({ pomodorosCompleted: state.pomodorosCompleted + 1 })),
      setStartedAt: (date) => set({ startedAt: date }),
      reset: () => set(initialTimerState),
    }),
    {
      name: "focus-todo-timer",
      partialize: (state) => ({
        mode: state.mode,
        pomodorosCompleted: state.pomodorosCompleted,
      }),
    }
  )
);

// 设置Store
interface SettingsState {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
    }),
    {
      name: "focus-todo-settings",
    }
  )
);

// 导航Store
interface NavState {
  currentPage: "tasks" | "focus" | "stats" | "settings";
  setCurrentPage: (page: "tasks" | "focus" | "stats" | "settings") => void;
}

export const useNavStore = create<NavState>()(
  persist(
    (set) => ({
      currentPage: "tasks",
      setCurrentPage: (page) => set({ currentPage: page }),
    }),
    {
      name: "focus-todo-nav",
    }
  )
);
