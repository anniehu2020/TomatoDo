"use client";

import { useState, useEffect } from "react";
import { useTaskStore, useCategoryStore } from "@/lib/store";
import { cn, generateId, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";
import { DEFAULT_CATEGORIES } from "@/lib/types";
import {
  Plus,
  LayoutList,
  LayoutGrid,
  CheckCircle2,
  Pencil,
  Trash2,
  Clock,
  Flame,
} from "lucide-react";

const priorityColors = {
  high: { bg: "bg-red-100", text: "text-red-600", label: "P 高" },
  medium: { bg: "bg-yellow-100", text: "text-yellow-600", label: "P 中" },
  low: { bg: "bg-green-100", text: "text-green-600", label: "P 低" },
};

const statusConfig = {
  todo: { label: "待处理", color: "border border-gray-300 text-gray-600" },
  in_progress: { label: "进行中", color: "bg-blue-500 text-white" },
  completed: { label: "已完成", color: "bg-green-500 text-white" },
};

const columns: { id: TaskStatus; title: string; color: string; bgColor: string }[] = [
  { id: "todo", title: "待办", color: "text-blue-500", bgColor: "bg-blue-500" },
  { id: "in_progress", title: "进行中", color: "text-orange-500", bgColor: "bg-orange-500" },
  { id: "completed", title: "已完成", color: "text-green-500", bgColor: "bg-green-500" },
];

export function TaskPage() {
  const { tasks, addTask, updateTask, deleteTask, selectedCategoryId, setSelectedCategoryId, viewMode, setViewMode } =
    useTaskStore();
  const { categories, setCategories } = useCategoryStore();
  
  // 确保分类数据存在
  const displayCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  
  // 初始化分类数据
  useEffect(() => {
    if (categories.length === 0) {
      setCategories(DEFAULT_CATEGORIES);
    }
  }, [categories.length, setCategories]);
  
  // 状态
  const [quickAddTitle, setQuickAddTitle] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    priority: "medium" as TaskPriority,
    categoryId: "work",
  });
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [kanbanQuickAdd, setKanbanQuickAdd] = useState("");
  const [activeColumn, setActiveColumn] = useState<TaskStatus | null>(null);

  const filteredTasks = selectedCategoryId
    ? tasks.filter((t) => t.categoryId === selectedCategoryId)
    : tasks;

  // 快速添加任务（列表视图顶部输入框）
  const handleQuickAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && quickAddTitle.trim()) {
      const task: Task = {
        id: generateId(),
        title: quickAddTitle.trim(),
        status: "todo",
        priority: "medium",
        categoryId: "work",
        tags: [],
        pomodoroCount: 0,
        totalFocusTime: 0,
        createdAt: new Date(),
      };
      addTask(task);
      setQuickAddTitle("");
    }
  };

  // 弹窗添加任务
  const handleAddTask = () => {
    if (!newTask.title.trim()) return;
    const task: Task = {
      id: generateId(),
      title: newTask.title.trim(),
      status: "todo",
      priority: newTask.priority,
      categoryId: newTask.categoryId,
      tags: [],
      pomodoroCount: 0,
      totalFocusTime: 0,
      createdAt: new Date(),
    };
    addTask(task);
    setNewTask({ title: "", priority: "medium", categoryId: "work" });
    setShowAddModal(false);
  };

  // 更新任务状态
  const handleStatusChange = (task: Task) => {
    const statusOrder: Array<TaskStatus> = ["todo", "in_progress", "completed"];
    const currentIndex = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIndex + 1) % 3];
    updateTask(task.id, {
      status: nextStatus,
      completedAt: nextStatus === "completed" ? new Date() : undefined,
    });
  };

  // 看板拖拽
  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== status) {
      updateTask(draggedTask.id, {
        status,
        completedAt: status === "completed" ? new Date() : undefined,
      });
    }
    setDraggedTask(null);
  };

  // 看板快速添加
  const handleKanbanQuickAdd = (e: React.KeyboardEvent<HTMLInputElement>, status: TaskStatus) => {
    if (e.key === "Enter" && kanbanQuickAdd.trim()) {
      const task: Task = {
        id: generateId(),
        title: kanbanQuickAdd.trim(),
        status,
        priority: "medium",
        categoryId: "work",
        tags: [],
        pomodoroCount: 0,
        totalFocusTime: 0,
        createdAt: new Date(),
        completedAt: status === "completed" ? new Date() : undefined,
      };
      addTask(task);
      setKanbanQuickAdd("");
      setActiveColumn(null);
    }
  };

  const getTaskCountByCategory = (categoryId: string) =>
    tasks.filter((t) => t.categoryId === categoryId).length;

  const getTasksByStatus = (status: TaskStatus) =>
    filteredTasks.filter((t) => t.status === status);

  const getCategoryById = (categoryId: string) =>
    displayCategories.find((c) => c.id === categoryId);

  // 空状态
  if (tasks.length === 0) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <CheckCircle2 className="w-16 h-16 text-gray-300 mb-4" />
          <p className="text-gray-400 mb-4">暂无任务</p>
          <Button onClick={() => setShowAddModal(true)}>创建第一个任务</Button>
        </div>

        {/* Add Task Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-[400px] p-6">
              <h2 className="text-lg font-bold mb-4">新建任务</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">任务标题</label>
                  <Input
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="输入任务标题..."
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">优先级</label>
                  <div className="flex gap-2">
                    {(["high", "medium", "low"] as TaskPriority[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => setNewTask({ ...newTask, priority: p })}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-sm",
                          newTask.priority === p
                            ? `${priorityColors[p].bg} ${priorityColors[p].text}`
                            : "bg-gray-100 text-gray-600"
                        )}
                      >
                        {priorityColors[p].label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">分类</label>
                  <div className="flex gap-2 flex-wrap">
                    {displayCategories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setNewTask({ ...newTask, categoryId: cat.id })}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5",
                          newTask.categoryId === cat.id
                            ? "bg-gray-100"
                            : "hover:bg-gray-50"
                        )}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>
                  取消
                </Button>
                <Button onClick={handleAddTask}>创建</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">任务列表</h1>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setViewMode("list")}
            title="列表视图"
          >
            <LayoutList className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "kanban" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setViewMode("kanban")}
            title="看板视图"
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" />
            新建任务
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <button
          onClick={() => setSelectedCategoryId(null)}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm border transition-all",
            selectedCategoryId === null
              ? "border-[#FF6B6B] text-[#FF6B6B] bg-[#FFF5F5]"
              : "border-gray-200 text-gray-600 hover:border-gray-300"
          )}
        >
          全部 {tasks.length}
        </button>
        {displayCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm flex items-center gap-1.5 transition-all",
              selectedCategoryId === cat.id
                ? "bg-gray-100"
                : "hover:bg-gray-50"
            )}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: cat.color }}
            />
            {cat.name} {getTaskCountByCategory(cat.id)}
          </button>
        ))}
      </div>

      {/* Quick Add (List View) */}
      {viewMode === "list" && (
        <div className="mb-6">
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-3 hover:border-gray-300 transition-colors">
            <Input
              placeholder="+ 快速添加任务..."
              value={quickAddTitle}
              onChange={(e) => setQuickAddTitle(e.target.value)}
              onKeyDown={handleQuickAdd}
              className="border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        </div>
      )}

      {/* List View */}
      {viewMode === "list" && (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const category = getCategoryById(task.categoryId);
            return (
              <Card key={task.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      onClick={() => handleStatusChange(task)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium transition-all",
                        task.status === "todo" && "border border-gray-300 text-gray-600",
                        task.status === "in_progress" && "bg-blue-500 text-white",
                        task.status === "completed" && "bg-green-500 text-white"
                      )}
                    >
                      {statusConfig[task.status].label}
                    </button>
                    <span
                      className={cn(
                        "font-medium",
                        task.status === "completed" && "line-through text-gray-400"
                      )}
                    >
                      {task.title}
                    </span>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-xs",
                        priorityColors[task.priority].bg,
                        priorityColors[task.priority].text
                      )}
                    >
                      {priorityColors[task.priority].label}
                    </span>
                    {category && (
                      <span
                        className="px-2 py-0.5 rounded text-xs text-white"
                        style={{ backgroundColor: category.color }}
                      >
                        {category.name}
                      </span>
                    )}
                    {task.pomodoroCount > 0 && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Flame className="w-3 h-3" />
                        {task.pomodoroCount} 番茄
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-gray-100 rounded">
                      <Pencil className="w-4 h-4 text-gray-400" />
                    </button>
                    <button
                      className="p-1.5 hover:bg-red-50 rounded"
                      onClick={() => deleteTask(task.id)}
                    >
                      <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Kanban View */}
      {viewMode === "kanban" && (
        <div className="flex gap-4 h-[calc(100vh-220px)]">
          {columns.map((column) => (
            <div
              key={column.id}
              className="flex-1 min-w-[280px] bg-gray-50 rounded-xl p-4 flex flex-col"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${column.bgColor}`} />
                  <span className={`font-medium ${column.color}`}>{column.title}</span>
                  <span className="text-gray-400 text-sm">
                    {getTasksByStatus(column.id).length}
                  </span>
                </div>
                <button
                  onClick={() => setActiveColumn(activeColumn === column.id ? null : column.id)}
                  className="w-6 h-6 flex items-center justify-center text-gray-400 hover:bg-gray-200 rounded"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Add Input */}
              {activeColumn === column.id && (
                <div className="mb-3">
                  <Input
                    placeholder="输入任务标题，回车创建..."
                    value={kanbanQuickAdd}
                    onChange={(e) => setKanbanQuickAdd(e.target.value)}
                    onKeyDown={(e) => handleKanbanQuickAdd(e, column.id)}
                    onBlur={() => {
                      setTimeout(() => {
                        setActiveColumn(null);
                        setKanbanQuickAdd("");
                      }, 200);
                    }}
                    className="text-sm"
                    autoFocus
                  />
                </div>
              )}

              {/* Tasks */}
              <div className="flex-1 overflow-auto space-y-3">
                {getTasksByStatus(column.id).map((task) => {
                  const category = getCategoryById(task.categoryId);
                  return (
                    <Card
                      key={task.id}
                      className="p-3 cursor-move hover:shadow-md transition-shadow"
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                    >
                      <h3 className="font-medium text-sm mb-2 line-clamp-2">
                        {task.title}
                      </h3>

                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded text-xs",
                            priorityColors[task.priority].bg,
                            priorityColors[task.priority].text
                          )}
                        >
                          {priorityColors[task.priority].label}
                        </span>
                        {category && (
                          <span
                            className="px-2 py-0.5 rounded text-xs text-white"
                            style={{ backgroundColor: category.color }}
                          >
                            {category.name}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => handleStatusChange(task)}
                          className={cn(
                            "px-3 py-1 rounded-lg text-xs font-medium transition-all",
                            task.status === "todo" && "border border-gray-300 text-gray-600",
                            task.status === "in_progress" && "bg-blue-500 text-white",
                            task.status === "completed" && "bg-green-500 text-white"
                          )}
                        >
                          {statusConfig[task.status].label}
                        </button>
                        <div className="flex items-center gap-1">
                          {task.pomodoroCount > 0 && (
                            <span className="flex items-center gap-1 text-xs text-orange-500 mr-2">
                              <Flame className="w-3 h-3" />
                              {task.pomodoroCount}
                            </span>
                          )}
                          <button className="p-1 hover:bg-gray-100 rounded">
                            <Pencil className="w-3.5 h-3.5 text-gray-400" />
                          </button>
                          <button
                            className="p-1 hover:bg-red-50 rounded"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
                          </button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-[400px] p-6">
            <h2 className="text-lg font-bold mb-4">新建任务</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">任务标题</label>
                <Input
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="输入任务标题..."
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">优先级</label>
                <div className="flex gap-2">
                  {(["high", "medium", "low"] as TaskPriority[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setNewTask({ ...newTask, priority: p })}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-sm",
                        newTask.priority === p
                          ? `${priorityColors[p].bg} ${priorityColors[p].text}`
                          : "bg-gray-100 text-gray-600"
                      )}
                    >
                      {priorityColors[p].label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">分类</label>
                <div className="flex gap-2 flex-wrap">
                  {displayCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setNewTask({ ...newTask, categoryId: cat.id })}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5",
                        newTask.categoryId === cat.id
                          ? "bg-gray-100"
                          : "hover:bg-gray-50"
                      )}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                取消
              </Button>
              <Button onClick={handleAddTask}>创建</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
