// 任务状态
export type TaskStatus = "todo" | "in_progress" | "completed";

// 任务优先级
export type TaskPriority = "high" | "medium" | "low";

// 任务数据模型
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  categoryId: string;
  tags: string[];
  dueDate?: Date;
  repeat?: "daily" | "weekly" | "monthly";
  pomodoroCount: number;
  totalFocusTime: number;
  createdAt: Date;
  completedAt?: Date;
}

// 分类
export interface Category {
  id: string;
  name: string;
  color: string;
  order: number;
}

// 计时模式
export type TimerMode = "pomodoro" | "stopwatch";

// 计时器状态
export type TimerStatus = "idle" | "running" | "paused";

// 计时阶段
export type TimerPhase = "work" | "short_break" | "long_break";

// 番茄记录
export interface PomodoroRecord {
  id: string;
  taskId: string;
  type: "work" | "short_break" | "long_break";
  duration: number;
  completedAt: Date;
  isCompleted: boolean;
}

// 每日统计
export interface DailyStats {
  date: string;
  completedTasks: number;
  totalPomodoros: number;
  totalFocusTime: number;
}

// 设置
export interface Settings {
  pomodoroDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  pomodorosUntilLongBreak: number;
  soundEnabled: boolean;
  soundVolume: number;
  selectedSound: string;
  notificationEnabled: boolean;
}

// 默认分类
export const DEFAULT_CATEGORIES: Category[] = [
  { id: "work", name: "工作", color: "#3B82F6", order: 0 },
  { id: "study", name: "学习", color: "#10B981", order: 1 },
  { id: "life", name: "生活", color: "#F59E0B", order: 2 },
];

// 默认设置
export const DEFAULT_SETTINGS: Settings = {
  pomodoroDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  pomodorosUntilLongBreak: 4,
  soundEnabled: true,
  soundVolume: 80,
  selectedSound: "bell",
  notificationEnabled: true,
};
