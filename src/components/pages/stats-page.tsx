"use client";

import { useTaskStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { CheckCircle2, Clock, Flame, TrendingUp } from "lucide-react";

export function StatsPage() {
  const { tasks } = useTaskStore();

  // 计算统计数据
  const today = new Date().toDateString();
  const todayTasks = tasks.filter(
    (t) => t.completedAt && new Date(t.completedAt).toDateString() === today
  );
  const completedTasks = tasks.filter((t) => t.status === "completed");
  const totalPomodoros = tasks.reduce((sum, t) => sum + t.pomodoroCount, 0);
  const totalFocusTime = tasks.reduce((sum, t) => sum + t.totalFocusTime, 0);

  // 最近7天数据
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toDateString();
    const dayTasks = tasks.filter(
      (t) => t.completedAt && new Date(t.completedAt).toDateString() === dateStr
    );
    return {
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      tasks: dayTasks.length,
      pomodoros: dayTasks.reduce((sum, t) => sum + t.pomodoroCount, 0),
    };
  });

  // 分类统计
  const categoryData = [
    { name: "工作", value: tasks.filter((t) => t.categoryId === "work").length, color: "#3B82F6" },
    { name: "学习", value: tasks.filter((t) => t.categoryId === "study").length, color: "#10B981" },
    { name: "生活", value: tasks.filter((t) => t.categoryId === "life").length, color: "#F59E0B" },
  ].filter((d) => d.value > 0);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-6">数据统计</h1>

      {/* 今日概览 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">今日完成</p>
              <p className="text-2xl font-bold">{todayTasks.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">番茄数</p>
              <p className="text-2xl font-bold">{totalPomodoros}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">专注时长</p>
              <p className="text-2xl font-bold">{Math.round(totalFocusTime)}分钟</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">总任务</p>
              <p className="text-2xl font-bold">{completedTasks.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-2 gap-6">
        {/* 每日统计 */}
        <Card className="p-4">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-base">每日完成情况</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#FF6B6B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 分类统计 */}
        <Card className="p-4">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-base">任务分类</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[200px] flex items-center justify-center">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400">暂无数据</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 番茄趋势 */}
        <Card className="p-4 col-span-2">
          <CardHeader className="p-0 mb-4">
            <CardTitle className="text-base">番茄趋势</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="pomodoros"
                    stroke="#FF6B6B"
                    strokeWidth={2}
                    dot={{ fill: "#FF6B6B" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
