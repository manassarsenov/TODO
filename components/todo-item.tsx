'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Trash2, Edit2, Check, X } from 'lucide-react'

interface Todo {
  id: string
  title: string
  description?: string | null
  due_date?: string
  completed: boolean
  created_at: string
  updated_at: string
}

interface TodoItemProps {
  todo: Todo
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Todo>) => void
}

export default function TodoItem({ todo, onDelete, onUpdate }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [editDescription, setEditDescription] = useState(todo.description || '')

  const handleToggleComplete = () => {
    onUpdate(todo.id, { completed: !todo.completed })
  }

  const handleSaveEdit = () => {
    if (editTitle.trim()) {
      onUpdate(todo.id, {
        title: editTitle,
        description: editDescription.trim() || null,
      })
      setIsEditing(false)
    }
  }

  const handleCancelEdit = () => {
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="p-3 md:p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 space-y-3">
        <Input
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="border-blue-300 font-medium text-sm md:text-base"
          autoFocus
        />
        <Textarea
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          className="border-blue-300 resize-none text-sm md:text-base"
          rows={2}
        />
        <div className="flex gap-2">
          <Button
            onClick={handleSaveEdit}
            disabled={!editTitle.trim()}
            className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-sm md:text-base"
          >
            <Check className="w-3 h-3 md:w-4 md:h-4" />
            Save
          </Button>
          <Button
            onClick={handleCancelEdit}
            variant="outline"
            className="flex-1 gap-2 text-sm md:text-base"
          >
            <X className="w-3 h-3 md:w-4 md:h-4" />
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex items-start gap-2 md:gap-3 p-3 md:p-4 rounded-lg border transition-all group ${
      todo.completed
        ? 'bg-green-50 border-green-200 hover:border-green-300'
        : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
    }`}>
      <Checkbox
        checked={todo.completed}
        onChange={handleToggleComplete}
        className="mt-1 md:mt-1.5"
      />
      <div className="flex-1 min-w-0">
        <h3
          className={`text-sm md:text-base font-medium ${
            todo.completed
              ? 'line-through text-gray-500 opacity-60'
              : 'text-gray-900'
          }`}
        >
          {todo.title}
        </h3>
        {todo.description && (
          <p
            className={`text-xs md:text-sm mt-1 ${
              todo.completed
                ? 'line-through text-gray-400 opacity-50'
                : 'text-gray-600'
            }`}
          >
            {todo.description}
          </p>
        )}
      </div>
      <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex-shrink-0">
        <Button
          onClick={() => setIsEditing(true)}
          variant="ghost"
          size="sm"
          className="h-8 w-8 md:h-8 md:w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
        >
          <Edit2 className="w-3 h-3 md:w-4 md:h-4" />
        </Button>
        <Button
          onClick={() => onDelete(todo.id)}
          variant="ghost"
          size="sm"
          className="h-8 w-8 md:h-8 md:w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
        </Button>
      </div>
    </div>
  )
}
