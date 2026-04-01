"use client";

import { useEffect } from "react";
import { useNavStore, useTaskStore, useCategoryStore } from "@/lib/store";
import { Sidebar } from "@/components/layout/sidebar";
import { TaskPage } from "@/components/pages/task-page";
import { FocusPage } from "@/components/pages/focus-page";
import { StatsPage } from "@/components/pages/stats-page";
import { SettingsPage } from "@/components/pages/settings-page";
import { initializeDB } from "@/lib/db";

export default function HomePage() {
  const { currentPage } = useNavStore();
  const { setTasks } = useTaskStore();
  const { setCategories } = useCategoryStore();

  // 初始化数据库和加载本地存储的数据
  useEffect(() => {
    // 初始化 IndexedDB
    initializeDB().catch(console.error);

    // 从 localStorage 恢复数据 (zustand persist 会自动处理)
    // 这里确保分类数据初始化
    const storedCategories = localStorage.getItem("focus-todo-categories");
    if (storedCategories) {
      try {
        const parsed = JSON.parse(storedCategories);
        if (parsed?.state?.categories?.length > 0) {
          setCategories(parsed.state.categories);
        }
      } catch {
        // ignore
      }
    }

    // 初始化示例任务数据（仅在没有任务时）
    const storedTasks = localStorage.getItem("focus-todo-tasks");
    if (storedTasks) {
      try {
        const parsed = JSON.parse(storedTasks);
        if (!parsed?.state?.tasks || parsed.state.tasks.length === 0) {
          initDemoTasks();
        } else {
          setTasks(parsed.state.tasks);
        }
      } catch {
        initDemoTasks();
      }
    } else {
      initDemoTasks();
    }
  }, [setCategories, setTasks]);

  // 初始化示例任务
  const initDemoTasks = () => {
    const demoTasks = [
      {
        id: "demo-1",
        title: "完成番茄待办项目开发",
        status: "todo" as const,
        priority: "medium" as const,
        categoryId: "work",
        tags: [],
        pomodoroCount: 0,
        totalFocusTime: 0,
        createdAt: new Date(),
      },
      {
        id: "demo-2",
        title: "快速添加一个MVP任务",
        status: "in_progress" as const,
        priority: "medium" as const,
        categoryId: "study",
        tags: [],
        pomodoroCount: 1,
        totalFocusTime: 25,
        createdAt: new Date(),
      },
      {
        id: "demo-3",
        title: "这是我的第一个任务",
        status: "completed" as const,
        priority: "high" as const,
        categoryId: "study",
        tags: [],
        pomodoroCount: 2,
        totalFocusTime: 50,
        createdAt: new Date(),
        completedAt: new Date(),
      },
    ];
    setTasks(demoTasks);
  };

  // 渲染当前页面
  const renderPage = () => {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 ml-[72px] bg-white overflow-auto">
          {currentPage === "tasks" && <TaskPage />}
          {currentPage === "focus" && <FocusPage />}
          {currentPage === "stats" && <StatsPage />}
          {currentPage === "settings" && <SettingsPage />}
        </main>
      </div>
    );
  };

  return renderPage();
}
