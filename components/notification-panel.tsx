'use client'

import { Card } from '@/components/ui/card'
import { Bell } from 'lucide-react'

interface Todo {
  id: string
  title: string
  due_date?: string
  completed: boolean
}

interface NotificationPanelProps {
  todos: Todo[]
}

export default function NotificationPanel({ todos }: NotificationPanelProps) {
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

    if (date.getTime() === today.getTime()) return 'Today'

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    if (date.getTime() === tomorrow.getTime()) return 'Tomorrow'

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <Card className="p-4 md:p-6 bg-white shadow-lg border border-gray-100">
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-red-200 pb-3">
          <Bell className="w-5 h-5 md:w-6 md:h-6 text-red-600 animate-bounce" />
          <h3 className="font-semibold text-sm md:text-base text-red-900">Next 5 Days</h3>
          {upcomingTodos.length > 0 && (
            <span className="ml-auto bg-red-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              {upcomingTodos.length}
            </span>
          )}
        </div>

        {upcomingTodos.length === 0 ? (
          <div className="text-center py-6 md:py-8">
            <div className="text-3xl mb-2">✓</div>
            <p className="text-xs md:text-sm text-gray-500">
              No upcoming tasks
            </p>
            <p className="text-xs text-gray-400 mt-1">You&apos;re all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {upcomingTodos.map((todo) => (
              <div
                key={todo.id}
                className="p-3 md:p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-300 hover:border-red-500 hover:shadow-lg hover:bg-red-50 transition-all"
              >
                <p className="text-xs md:text-sm font-semibold text-red-900 break-words line-clamp-2">
                  🔴 {todo.title}
                </p>
                <p className="text-xs md:text-sm text-red-600 mt-2 font-bold">
                  📅 {formatDate(todo.due_date || '')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
