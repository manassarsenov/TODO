'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import TodoItem from '@/components/todo-item'
import { Plus } from 'lucide-react'

interface Todo {
  id: string
  title: string
  description?: string | null
  due_date?: string
  completed: boolean
  created_at: string
  updated_at: string
}

interface TodoListProps {
  todos: Todo[]
  allTodos: Todo[]
  setTodos: (todos: Todo[]) => void
  selectedDate: Date
  loading: boolean
}

export default function TodoList({
  todos,
  allTodos,
  setTodos,
  selectedDate,
  loading,
}: TodoListProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const selectedDateStr = selectedDate.toISOString().split('T')[0]

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) return

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description: description.trim() || null,
          due_date: selectedDateStr,
        }),
      })

      if (response.ok) {
        const newTodo = await response.json()
        setTodos([...allTodos, newTodo])
        setTitle('')
        setDescription('')
        setIsAdding(false)
      }
    } catch (error) {
      console.error('Error adding todo:', error)
    }
  }

  const handleDeleteTodo = async (id: string) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setTodos(allTodos.filter((todo) => todo.id !== id))
      }
    } catch (error) {
      console.error('Error deleting todo:', error)
    }
  }

  const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (response.ok) {
        const updatedTodo = await response.json()
        setTodos(
          allTodos.map((todo) => {
            if (todo.id === id) {
              return { ...todo, ...updatedTodo, completed: updatedTodo.completed }
            }
            return todo
          })
        )
      }
    } catch (error) {
      console.error('Error updating todo:', error)
    }
  }

  const formattedDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Card className="p-4 md:p-6 bg-white shadow-lg border border-gray-100">
      <div className="space-y-4 md:space-y-6">
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">{formattedDate}</h2>
          <p className="text-sm text-gray-600 mt-1">
            {todos.length} {todos.length === 1 ? 'task' : 'tasks'} for this day
          </p>
        </div>

        {/* Add Todo Form */}
        {!isAdding ? (
          <Button
            onClick={() => setIsAdding(true)}
            className="w-full gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-2 text-sm md:text-base"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            Add New Task
          </Button>
        ) : (
          <form onSubmit={handleAddTodo} className="space-y-2 p-2 md:p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <Input
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              className="border-blue-300 text-sm"
              size={1}
            />
            <Textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border-blue-300 resize-none text-sm"
              rows={2}
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={!title.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-xs md:text-sm py-1"
              >
                Add
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setIsAdding(false)
                  setTitle('')
                  setDescription('')
                }}
                variant="outline"
                className="flex-1 text-xs md:text-sm py-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Todo Items */}
        <div className="space-y-2">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading tasks...</div>
          ) : todos.length === 0 ? (
            <div className="text-center py-8 md:py-12 text-gray-500">
              <div className="text-4xl mb-2">📋</div>
              <p className="text-sm md:text-base font-medium">No tasks for {formattedDate}</p>
              <p className="text-xs md:text-sm mt-1">Create one to get started!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onDelete={handleDeleteTodo}
                onUpdate={handleUpdateTodo}
              />
            ))
          )}
        </div>
      </div>
    </Card>
  )
}
