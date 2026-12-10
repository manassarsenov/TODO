'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Todo {
  id: string
  due_date?: string
  completed: boolean
  title?: string
}

interface CalendarProps {
  todos: Todo[]
  selectedDate: Date
  onDateSelect: (date: Date) => void
}

export default function Calendar({
  todos,
  selectedDate,
  onDateSelect,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const getTodosForDate = (day: number) => {
    const dateStr = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    )
      .toISOString()
      .split('T')[0]
    return todos.filter((todo) => todo.due_date === dateStr)
  }

  const daysInMonth = getDaysInMonth(currentMonth)
  const firstDay = getFirstDayOfMonth(currentMonth)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i)

  const monthName = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const isSelectedDate = (day: number) => {
    return (
      selectedDate.getFullYear() === currentMonth.getFullYear() &&
      selectedDate.getMonth() === currentMonth.getMonth() &&
      selectedDate.getDate() === day
    )
  }

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    )
  }

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    )
  }

  return (
    <Card className="p-6 bg-white shadow-lg border border-gray-100">
      <div className="space-y-6">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-gray-900">{monthName}</h2>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrevMonth}
              className="h-10 w-10 p-0 hover:bg-blue-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleNextMonth}
              className="h-10 w-10 p-0 hover:bg-blue-50"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              className="text-center text-sm font-bold text-gray-700 py-3 bg-gray-50 rounded-lg"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {emptyDays.map((i) => (
            <div key={`empty-${i}`} className="aspect-square md:aspect-auto md:h-20" />
          ))}
          {days.map((day) => {
            const dayTodos = getTodosForDate(day)
            const isSelected = isSelectedDate(day)
            const hasCompletedTodos = dayTodos.some(t => t.completed)
            const hasIncompleteTodos = dayTodos.some(t => !t.completed)

            return (
              <button
                key={day}
                onClick={() =>
                  onDateSelect(
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth(),
                      day
                    )
                  )
                }
                className={`rounded-lg p-2 md:p-3 lg:p-4 transition-all flex flex-col text-left min-h-24 md:min-h-32 lg:min-h-40 overflow-hidden ${
                  isSelected
                    ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg scale-105'
                    : 'bg-gray-50 text-gray-900 hover:bg-blue-50 border border-gray-200 hover:border-blue-300'
                }`}
              >
                <span className="font-semibold text-lg md:text-xl flex-shrink-0">{day}</span>
                
                {dayTodos.length > 0 && (
                  <div className="mt-1 flex-1 min-w-0 overflow-y-auto pr-1">
                    <div className="space-y-1">
                      {dayTodos.slice(0, 3).map((todo) => (
                        <div
                          key={todo.id}
                          className={`text-xs md:text-xs lg:text-sm px-2 py-1 rounded font-medium line-clamp-1 ${
                            todo.completed
                              ? isSelected
                                ? 'bg-blue-300 text-white line-through opacity-70'
                                : 'bg-green-200 text-green-900 line-through'
                              : isSelected
                              ? 'bg-blue-300 text-white'
                              : 'bg-red-200 text-red-900'
                          }`}
                          title={todo.title}
                        >
                          {todo.completed ? '✓' : '•'} {todo.title}
                        </div>
                      ))}
                      {dayTodos.length > 3 && (
                        <div className={`text-xs px-2 py-1 font-semibold ${isSelected ? 'text-blue-200' : 'text-blue-600'}`}>
                          +{dayTodos.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {dayTodos.length === 0 && (
                  <div className={`flex-1 flex items-center justify-center text-xs ${isSelected ? 'text-blue-200' : 'text-gray-400'}`}>
                    —
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
