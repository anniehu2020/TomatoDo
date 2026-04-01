"use client";

import { useSettingsStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Volume2, Bell, Timer, Coffee } from "lucide-react";

export function SettingsPage() {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-xl font-bold mb-6">设置</h1>

      {/* 番茄钟设置 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#FF6B6B]" />
            番茄钟设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">工作时长</p>
              <p className="text-sm text-gray-500">每个番茄钟的工作时间</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={settings.pomodoroDuration}
                onChange={(e) =>
                  updateSettings({ pomodoroDuration: parseInt(e.target.value) || 25 })
                }
                className="w-20 text-center"
                min={1}
                max={60}
              />
              <span className="text-gray-500">分钟</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">短休息时长</p>
              <p className="text-sm text-gray-500">番茄钟之间的休息时间</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={settings.shortBreakDuration}
                onChange={(e) =>
                  updateSettings({ shortBreakDuration: parseInt(e.target.value) || 5 })
                }
                className="w-20 text-center"
                min={1}
                max={30}
              />
              <span className="text-gray-500">分钟</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">长休息时长</p>
              <p className="text-sm text-gray-500">多个番茄钟后的休息时间</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={settings.longBreakDuration}
                onChange={(e) =>
                  updateSettings({ longBreakDuration: parseInt(e.target.value) || 15 })
                }
                className="w-20 text-center"
                min={1}
                max={60}
              />
              <span className="text-gray-500">分钟</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">长休息间隔</p>
              <p className="text-sm text-gray-500">完成多少个番茄后进入长休息</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={settings.pomodorosUntilLongBreak}
                onChange={(e) =>
                  updateSettings({ pomodorosUntilLongBreak: parseInt(e.target.value) || 4 })
                }
                className="w-20 text-center"
                min={1}
                max={10}
              />
              <span className="text-gray-500">个番茄</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 提醒设置 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#FF6B6B]" />
            提醒设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">声音提醒</p>
              <p className="text-sm text-gray-500">计时结束时播放提醒音</p>
            </div>
            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className={cn(
                "w-12 h-6 rounded-full transition-colors relative",
                settings.soundEnabled ? "bg-[#FF6B6B]" : "bg-gray-200"
              )}
            >
              <span
                className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                  settings.soundEnabled ? "right-1" : "left-1"
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">音量</p>
              <p className="text-sm text-gray-500">提醒音的音量大小</p>
            </div>
            <div className="flex items-center gap-3">
              <Volume2 className="w-4 h-4 text-gray-400" />
              <input
                type="range"
                min={0}
                max={100}
                value={settings.soundVolume}
                onChange={(e) => updateSettings({ soundVolume: parseInt(e.target.value) })}
                className="w-24 accent-[#FF6B6B]"
              />
              <span className="text-sm text-gray-500 w-8">{settings.soundVolume}%</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">桌面通知</p>
              <p className="text-sm text-gray-500">计时结束时显示系统通知</p>
            </div>
            <button
              onClick={() => updateSettings({ notificationEnabled: !settings.notificationEnabled })}
              className={cn(
                "w-12 h-6 rounded-full transition-colors relative",
                settings.notificationEnabled ? "bg-[#FF6B6B]" : "bg-gray-200"
              )}
            >
              <span
                className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                  settings.notificationEnabled ? "right-1" : "left-1"
                )}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* 关于 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">关于</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500 text-sm">
            <p>番茄待办 FocusTodo v1.0.0</p>
            <p className="mt-1">Developed by Qiangge</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
