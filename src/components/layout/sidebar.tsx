"use client";

import { useEffect, useState } from "react";
import { useNavStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  CheckSquare,
  Timer,
  BarChart3,
  Settings,
  Target,
} from "lucide-react";

const navItems = [
  { id: "tasks" as const, label: "任务", icon: CheckSquare },
  { id: "focus" as const, label: "专注", icon: Timer },
  { id: "stats" as const, label: "统计", icon: BarChart3 },
  { id: "settings" as const, label: "设置", icon: Settings },
];

export function Sidebar() {
  const { currentPage, setCurrentPage } = useNavStore();

  return (
    <aside className="w-[72px] bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0">
      {/* Logo */}
      <div className="h-16 flex flex-col items-center justify-center border-b border-gray-100">
        <Target className="w-6 h-6 text-[#FF6B6B]" />
        <span className="text-[10px] font-medium text-gray-600 mt-1">番茄待办</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        <ul className="flex flex-col items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentPage(item.id)}
                  className={cn(
                    "flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all",
                    isActive
                      ? "bg-[#FFE5E5] text-[#E74C3C]"
                      : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] mt-1">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="py-4 text-center border-t border-gray-100">
        <p className="text-[10px] text-gray-400">v1.0.0</p>
        <p className="text-[10px] text-gray-300 mt-1">by Qiangge</p>
      </div>
    </aside>
  );
}
