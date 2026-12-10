'use client'

import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import Calendar from '@/components/calendar'
import TodoList from '@/components/todo-list'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { LogOut, Settings } from 'lucide-react'
import Link from 'next/link'
import NotificationBell from '@/components/notification-bell'

interface Todo {
  id: string
  title: string
  description?: string | null
  due_date?: string
  completed: boolean
  created_at: string
  updated_at: string
}

export default function Dashboard({ user }: { user: User }) {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [calendarWidth, setCalendarWidth] = useState(50)
  const supabase = createClient()

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startWidth = calendarWidth

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const container = document.querySelector('[data-resize-container]')
      if (!container) return

      const deltaX = moveEvent.clientX - startX
      const containerWidth = container.clientWidth
      const newWidth = startWidth + (deltaX / containerWidth) * 100

      // Clamp between 30% and 70%
      if (newWidth >= 30 && newWidth <= 70) {
        setCalendarWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  // Fetch todos
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch('/api/todos')
        if (response.ok) {
          const data = await response.json()
          setTodos(data)
        }
      } catch (error) {
        console.error('Error fetching todos:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTodos()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  // Get todos for selected date
  const getSelectedDateTodos = () => {
    const dateStr = selectedDate.toISOString().split('T')[0]
    return todos.filter((todo) => todo.due_date === dateStr)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 border-b border-blue-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-white">My Tasks</h1>
            <p className="text-blue-100 text-xs md:text-sm mt-1 truncate">{user.email}</p>
          </div>
          <div className="flex gap-2 items-center">
            <NotificationBell todos={todos} />
            <Link href="/profile">
              <Button
                variant="outline"
                className="gap-1 md:gap-2 text-blue-700 hover:text-blue-800 text-sm md:text-base"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            </Link>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="gap-1 md:gap-2 text-blue-700 hover:text-blue-800 text-sm md:text-base"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="w-full py-8 h-[calc(100vh-200px)]" data-resize-container>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col lg:flex-row gap-0">
          {/* Calendar - Resizable on desktop */}
          <div className="hidden lg:flex lg:flex-col" style={{ width: `${calendarWidth}%` }}>
            <Calendar
              todos={todos}
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
            />
          </div>

          {/* Resizer Handle - Desktop only */}
          <div
            onMouseDown={handleMouseDown}
            className="hidden lg:flex w-1 bg-gradient-to-b from-transparent via-blue-300 to-transparent hover:via-blue-500 cursor-col-resize transition-colors group"
            title="Drag to resize"
          />

          {/* Todo List - Resizable on desktop */}
          <div className="w-full lg:flex-1 lg:overflow-auto" style={{ width: `${100 - calendarWidth}%` }}>
            <div className="px-0 lg:px-6">
              <TodoList
                todos={getSelectedDateTodos()}
                allTodos={todos}
                setTodos={setTodos}
                selectedDate={selectedDate}
                loading={loading}
              />
            </div>
          </div>

          {/* Mobile: Calendar shown full width then todo list */}
          <div className="lg:hidden w-full space-y-6">
            <div>
              <Calendar
                todos={todos}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
              />
            </div>
            <div>
              <TodoList
                todos={getSelectedDateTodos()}
                allTodos={todos}
                setTodos={setTodos}
                selectedDate={selectedDate}
                loading={loading}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
