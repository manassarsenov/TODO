'use client'
import { useLanguage } from '@/components/language'

import { useState } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Todo {
  id: string
  title: string
  due_date?: string
  completed: boolean
}

interface NotificationBellProps {
  todos: Todo[]
}

export default function NotificationBell({ todos }: NotificationBellProps) {
  const { lang, tr } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)

  const getUpcomingTodos = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const fiveDaysLater = new Date(today)
    fiveDaysLater.setDate(fiveDaysLater.getDate() + 5)

    return todos.filter((todo) => {
      if (!todo.due_date || todo.completed) return false

      const dueDate = new Date(todo.due_date)
      return dueDate >= today && dueDate <= fiveDaysLater
    }).sort((a, b) => {
      if (!a.due_date || !b.due_date) return 0
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    })
  }

  const upcomingTodos = getUpcomingTodos()

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (date.getTime() === today.getTime()) return tr("Bugun", "Today", "Сегодня")

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    if (date.getTime() === tomorrow.getTime()) return tr("Ertaga", "Tomorrow", "Завтра")

    return date.toLocaleDateString(lang, { month: 'short', day: 'numeric' })
  }

  return (
    <div className="relative">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        className="gap-2 relative text-blue-700 hover:text-blue-800"
      >
        <Bell aria-label={tr("Eslatmalar","Reminders","Напоминания")} className={`w-4 h-4 ${upcomingTodos.length > 0 ? 'animate-bounce text-red-600' : ''}`} />
        {upcomingTodos.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
            {upcomingTodos.length > 9 ? '9+' : upcomingTodos.length}
          </span>
        )}
      </Button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 overflow-hidden">
          <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-4 flex items-center gap-2">
            <Bell aria-label={tr("Eslatmalar","Reminders","Напоминания")} className="w-5 h-5 animate-bounce" />
            <h3 className="font-bold text-lg">{tr("Keyingi 5 kun", "Next 5 Days", "Ближайшие 5 дней")}</h3>
            {upcomingTodos.length > 0 && (
              <span className="ml-auto bg-white text-red-600 text-xs font-bold px-2.5 py-1 rounded-full">
                {upcomingTodos.length}
              </span>
            )}
          </div>

          <div className="overflow-y-auto max-h-80">
            {upcomingTodos.length === 0 ? (
              <div className="p-6 text-center">
                <div className="text-3xl mb-2">✓</div>
                <p className="text-sm text-gray-600">{tr("Yaqin kunlarda vazifalar yo‘q", "No upcoming tasks", "Ближайших задач нет")}</p>
                <p className="text-xs text-gray-400 mt-1">{tr("Barchasi bajarildi!", "You're all caught up!", "Всё выполнено!")}</p>
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {upcomingTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-300 hover:border-red-500 hover:shadow-md transition-all"
                  >
                    <p className="text-sm font-semibold text-red-900 break-words line-clamp-2">
                      🔴 {todo.title}
                    </p>
                    <p className="text-xs text-red-600 mt-1 font-bold">
                      📅 {formatDate(todo.due_date || '')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Close on outside click */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}
