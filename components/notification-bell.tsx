'use client'

import { addDays, format, parseISO } from 'date-fns'
import { Bell } from 'lucide-react'
import { useLanguage } from '@/components/language'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface Todo {
  id: string
  title: string
  due_date: string | null
  completed: boolean
}

export default function NotificationBell({ todos }: { todos: Todo[] }) {
  const { lang, tr } = useLanguage()
  const now = new Date()
  const today = format(now, 'yyyy-MM-dd')
  const tomorrow = format(addDays(now, 1), 'yyyy-MM-dd')
  const through = format(addDays(now, 5), 'yyyy-MM-dd')
  const upcoming = todos
    .flatMap(todo => {
      const date = todo.due_date
      return date && !todo.completed && date >= today && date <= through
        ? [{ ...todo, due_date: date }]
        : []
    })
    .sort((a, b) => a.due_date.localeCompare(b.due_date))

  function formatDate(date: string) {
    if (date === today) return tr('Bugun', 'Today', 'Сегодня')
    if (date === tomorrow) return tr('Ertaga', 'Tomorrow', 'Завтра')
    return parseISO(date).toLocaleDateString(lang, { month: 'short', day: 'numeric' })
  }

  const heading = tr('Eslatmalar', 'Reminders', 'Напоминания')
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="planner-icon-button reminders-trigger" aria-label={heading}>
          <Bell size={19} aria-hidden="true" />
          {upcoming.length > 0 && (
            <span className="reminder-count" aria-hidden="true">{upcoming.length > 9 ? '9+' : upcoming.length}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="reminders-panel" align="end" sideOffset={8} collisionPadding={12} aria-label={heading}>
        <h2>{tr('Keyingi 5 kun', 'Next 5 days', 'Ближайшие 5 дней')}</h2>
        {upcoming.length > 0 ? (
          <ul>
            {upcoming.map(todo => (
              <li key={todo.id}>
                <span>{todo.title}</span>
                <time dateTime={todo.due_date}>{formatDate(todo.due_date)}</time>
              </li>
            ))}
          </ul>
        ) : (
          <p>{tr('Yaqin kunlarda vazifalar yo‘q', 'No upcoming tasks', 'Ближайших задач нет')}</p>
        )}
      </PopoverContent>
    </Popover>
  )
}
