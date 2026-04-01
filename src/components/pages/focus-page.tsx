"use client";

import { useState, useEffect, useRef } from "react";
import { useTaskStore, useTimerStore, useSettingsStore } from "@/lib/store";
import { cn, formatTime, generateId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Task } from "@/lib/types";
import {
  Play,
  Pause,
  X,
  Check,
  Flame,
  Target,
  ChevronDown,
} from "lucide-react";

// 环形进度条组件
function CircularProgress({
  progress,
  time,
  size = 280,
  strokeWidth = 12,
}: {
  progress: number;
  time: string;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - progress * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#f3f4f6"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#gradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#FFA07A" />
          </linearGradient>
        </defs>
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-[#FF6B6B]">{time}</span>
      </div>
    </div>
  );
}

export function FocusPage() {
  const { tasks, addTask, updateTask } = useTaskStore();
  const { settings } = useSettingsStore();
  const {
    mode,
    status,
    timeRemaining,
    totalTime,
    pomodorosCompleted,
    currentTaskId,
    setMode,
    setStatus,
    setTimeRemaining,
    setTotalTime,
    incrementPomodoros,
    setCurrentTaskId,
    reset,
  } = useTimerStore();

  const [selectedDuration, setSelectedDuration] = useState(settings.pomodoroDuration);
  const [showTaskSelect, setShowTaskSelect] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentTask = tasks.find((t) => t.id === currentTaskId);

  // 计时器逻辑
  useEffect(() => {
    if (status === "running" && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
    } else if (timeRemaining === 0 && status === "running") {
      // 计时结束
      handleTimerComplete();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [status, timeRemaining]);

  const handleTimerComplete = () => {
    setStatus("idle");
    incrementPomodoros();

    // 更新任务番茄数
    if (currentTaskId) {
      const task = tasks.find((t) => t.id === currentTaskId);
      if (task) {
        updateTask(task.id, {
          pomodoroCount: task.pomodoroCount + 1,
          totalFocusTime: task.totalFocusTime + totalTime / 60,
        });
      }
    }

    // 播放提醒音
    if (settings.soundEnabled) {
      playNotificationSound();
    }

    // 显示通知
    if (settings.notificationEnabled && "Notification" in window) {
      new Notification("番茄钟完成！", {
        body: `恭喜完成 ${selectedDuration} 分钟专注`,
      });
    }
  };

  const playNotificationSound = () => {
    const audio = new Audio("/sounds/bell.mp3");
    audio.volume = settings.soundVolume / 100;
    audio.play().catch(() => {});
  };

  const handleStart = () => {
    if (status === "idle") {
      setTotalTime(selectedDuration * 60);
    }
    setStatus("running");
  };

  const handlePause = () => {
    setStatus("paused");
  };

  const handleResume = () => {
    setStatus("running");
  };

  const handleCancel = () => {
    reset();
  };

  const handleComplete = () => {
    setTimeRemaining(0);
    handleTimerComplete();
  };

  const handleSelectTask = (taskId: string | null) => {
    setCurrentTaskId(taskId);
    setShowTaskSelect(false);
  };

  const handleQuickAddTask = () => {
    if (!quickTaskTitle.trim()) return;
    const task: Task = {
      id: generateId(),
      title: quickTaskTitle.trim(),
      status: "in_progress",
      priority: "medium",
      categoryId: "work",
      tags: [],
      pomodoroCount: 0,
      totalFocusTime: 0,
      createdAt: new Date(),
    };
    addTask(task);
    setCurrentTaskId(task.id);
    setQuickTaskTitle("");
    setShowTaskSelect(false);
  };

  const progress = totalTime > 0 ? (totalTime - timeRemaining) / totalTime : 0;

  // 计时页面
  if (status === "running" || status === "paused") {
    return (
      <div className="h-full bg-gradient-to-br from-[#FFE5E5] to-[#FFF0E5] flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8 text-center">
          {/* 标签 */}
          <div className="flex justify-center mb-4">
            <span className="px-4 py-1.5 rounded-full border-2 border-[#FF6B6B] text-[#FF6B6B] text-sm font-medium flex items-center gap-2">
              <Flame className="w-4 h-4" />
              番茄钟
            </span>
          </div>

          {/* 当前任务 */}
          {currentTask && (
            <div className="mb-6">
              <p className="text-sm text-gray-500 mb-1">当前任务</p>
              <p className="font-medium text-lg">{currentTask.title}</p>
            </div>
          )}

          {/* 环形计时器 */}
          <div className="flex justify-center mb-6">
            <CircularProgress
              progress={progress}
              time={formatTime(timeRemaining)}
            />
          </div>

          {/* 番茄数 */}
          <div className="flex items-center justify-center gap-2 mb-6 text-gray-500">
            <Flame className="w-5 h-5 text-orange-400" />
            <span>{pomodorosCompleted} 个番茄</span>
          </div>

          {/* 控制按钮 */}
          <div className="flex justify-center gap-3">
            <Button
              variant="outline"
              onClick={status === "running" ? handlePause : handleResume}
              className="w-24"
            >
              {status === "running" ? (
                <>
                  <Pause className="w-4 h-4" />
                  暂停
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  继续
                </>
              )}
            </Button>
            <Button variant="danger" onClick={handleCancel} className="w-24">
              <X className="w-4 h-4" />
              放弃
            </Button>
            <Button variant="success" onClick={handleComplete} className="w-24">
              <Check className="w-4 h-4" />
              完成
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 设置页面
  return (
    <div className="h-full bg-gradient-to-br from-[#F5F7FF] to-[#E6ECFF] p-6 overflow-auto">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Target className="w-12 h-12 text-[#FF6B6B]" />
          </div>
          <h1 className="text-2xl font-bold mb-2">开始专注</h1>
          <p className="text-gray-500">选择任务，设定时间，进入心流状态</p>
        </div>

        {/* 计时模式 */}
        <Card className="p-4 mb-4">
          <p className="text-sm text-gray-500 mb-3">计时模式</p>
          <div className="flex gap-2">
            <button
              onClick={() => setMode("pomodoro")}
              className={cn(
                "flex-1 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                mode === "pomodoro"
                  ? "bg-white shadow text-gray-700"
                  : "text-gray-400"
              )}
            >
              🍅 番茄钟
            </button>
            <button
              onClick={() => setMode("stopwatch")}
              className={cn(
                "flex-1 py-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                mode === "stopwatch"
                  ? "bg-white shadow text-gray-700"
                  : "text-gray-400"
              )}
            >
              ⏱️ 正计时
            </button>
          </div>
        </Card>

        {/* 选择任务 */}
        <Card className="p-4 mb-4">
          <p className="text-sm text-gray-500 mb-3">选择任务</p>
          <button
            onClick={() => setShowTaskSelect(!showTaskSelect)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <span className={currentTask ? "text-gray-700" : "text-gray-400"}>
              {currentTask ? currentTask.title : "选择一个任务..."}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {showTaskSelect && (
            <div className="mt-2 border rounded-lg overflow-hidden">
              <div className="max-h-48 overflow-auto">
                {tasks.filter((t) => t.status !== "completed").map((task) => (
                  <button
                    key={task.id}
                    onClick={() => handleSelectTask(task.id)}
                    className={cn(
                      "w-full p-3 text-left hover:bg-gray-50 transition-colors border-b last:border-b-0",
                      currentTaskId === task.id && "bg-[#FFF5F5]"
                    )}
                  >
                    {task.title}
                  </button>
                ))}
              </div>
              {/* 快速添加 */}
              <div className="p-2 border-t bg-gray-50">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="快速添加任务..."
                    value={quickTaskTitle}
                    onChange={(e) => setQuickTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleQuickAddTask()}
                    className="flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF6B6B]/20"
                  />
                  <Button size="sm" onClick={handleQuickAddTask}>
                    添加
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* 专注时长 */}
        <Card className="p-4 mb-4">
          <p className="text-sm text-gray-500 mb-3">专注时长（分钟）</p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-20 px-3 py-2 text-center text-lg font-medium border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF6B6B]/20"
              min={1}
              max={120}
            />
            <div className="flex gap-2 flex-wrap">
              {[15, 25, 45, 60].map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDuration(d)}
                  className={cn(
                    "w-12 h-10 rounded-full text-sm font-medium transition-all",
                    selectedDuration === d
                      ? "bg-[#FF6B6B] text-white"
                      : "bg-white border text-gray-600 hover:border-[#FF6B6B]"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* 开始按钮 */}
        <Button
          className="w-full h-12 text-base bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
          onClick={handleStart}
        >
          <Play className="w-5 h-5" />
          开始 {selectedDuration} 分钟专注
        </Button>

        {/* 今日统计 */}
        {pomodorosCompleted > 0 && (
          <Card className="p-4 mt-4">
            <div className="flex items-center gap-3">
              <div className="w-1 h-12 bg-orange-400 rounded-full" />
              <div>
                <p className="font-medium">今日专注</p>
                <p className="text-sm text-gray-500">
                  已完成 {pomodorosCompleted} 个番茄 • 专注 {pomodorosCompleted * selectedDuration} 分钟
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
