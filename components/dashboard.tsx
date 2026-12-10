'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { addDays, addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from 'date-fns'
import { CalendarCheck, Check, ChevronLeft, ChevronRight, LogOut, Plus, UserRound } from 'lucide-react'
import Link from 'next/link'
import { LanguagePicker, useLanguage } from '@/components/language'
import { createClient } from '@/lib/supabase/client'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import NotificationBell from './notification-bell'
import './planner.css'

const dateKey = (day: Date) => format(day, 'yyyy-MM-dd')
type Task = { id: string; title: string; description: string | null; due_date: string | null; completed: boolean }

export default function Dashboard() {
  const { lang, tr } = useLanguage()
  const [view, setView] = useState<'week' | 'month'>('week')
  const [day, select] = useState(() => new Date())
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<'load' | 'save' | null>(null)
  const [busy, setBusy] = useState(false)
  const [editor, edit] = useState<Task | 'new' | null>(null)
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(day.getFullYear(), i, 1).toLocaleString(lang, { month: 'long' }),
  )
  const start = startOfWeek(day, { weekStartsOn: 1 })
  const week = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const month = eachDayOfInterval({
    start: startOfWeek(startOfMonth(day), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(day), { weekStartsOn: 1 }),
  })
  const calendarDays = view === 'month' ? month : week
  function movePeriod(step: number) {
    select(view === 'month' ? addMonths(day, step) : addWeeks(day, step))
  }
  const activeDate = dateKey(day)
  const activeTasks = tasks.filter(task => task.due_date === activeDate)
  const unscheduled = tasks.filter(task => !task.due_date)
  const fullDate = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' })

  useEffect(() => {
    fetch('/api/todos')
      .then(async response => {
        if (!response.ok) throw new Error('Could not load tasks')
        setTasks(await response.json())
      })
      .catch(() => setError('load'))
      .finally(() => setLoading(false))
  }, [])

  async function change(method: 'POST' | 'PATCH' | 'DELETE', id?: string, fields?: object) {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const response = await fetch(id ? '/api/todos/' + id : '/api/todos', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      if (!response.ok) throw new Error('Could not save task')
      if (method === 'DELETE') {
        setTasks(list => list.filter(task => task.id !== id))
      } else {
        const saved: Task = await response.json()
        setTasks(list => method === 'POST' ? [...list, saved] : list.map(task => task.id === id ? saved : task))
      }
      edit(null)
    } catch {
      setError('save')
    } finally {
      setBusy(false)
    }
  }

  function card(task: Task) {
    return (
      <div key={task.id} className={'task-card tone-' + (task.id.charCodeAt(0) % 4)}>
        <button
          type="button"
          disabled={busy}
          className="tick"
          aria-label={task.title + tr(' holati', ' status', ' — статус')}
          aria-pressed={task.completed}
          onClick={() => change('PATCH', task.id, { completed: !task.completed })}
        >
          {task.completed && <Check size={13} aria-hidden="true" />}
        </button>
        <button type="button" className={task.completed ? 'done' : ''} onClick={() => edit(task)}>
          {task.title}
        </button>
      </div>
    )
  }

  const selected = editor && editor !== 'new' ? editor : null
  function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    change(selected ? 'PATCH' : 'POST', selected?.id, {
      title: data.get('title'),
      description: data.get('description') || null,
      due_date: data.get('date') || null,
    })
  }

  const errorMessage = error === 'load'
    ? tr('Vazifalarni yuklab bo‘lmadi.', 'Could not load tasks.', 'Не удалось загрузить задачи.')
    : tr('O‘zgarish saqlanmadi. Qayta urinib ko‘ring.', 'Could not save. Try again.', 'Не удалось сохранить. Попробуйте ещё раз.')

  return (
    <main className="planner">
      <header className="planner-header">
        <h1><CalendarCheck aria-hidden="true" />{tr('Haftalik reja', 'Weekly planner', 'План на неделю')}</h1>
        <div className="planner-actions">
          <button type="button" className="today-button" onClick={() => select(new Date())}>
            {tr('Bugun', 'Today', 'Сегодня')}
          </button>
          <NotificationBell todos={tasks} />
          <Link className="planner-icon-button" aria-label={tr('Profil', 'Profile', 'Профиль')} href="/profile">
            <UserRound size={19} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="planner-icon-button"
            aria-label={tr('Chiqish', 'Sign out', 'Выйти')}
            onClick={async () => { await createClient().auth.signOut(); location.assign('/') }}
          >
            <LogOut size={19} aria-hidden="true" />
          </button>
        </div>
        <LanguagePicker />
      </header>

      <div className="planner-toolbar">
        <div className="period">
          <button type="button" className="planner-icon-button" aria-label={tr('Oldingi davr', 'Previous period', 'Предыдущий период')} onClick={() => movePeriod(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <strong aria-live="polite">{months[day.getMonth()]} {day.getFullYear()}</strong>
          <button type="button" className="planner-icon-button" aria-label={tr('Keyingi davr', 'Next period', 'Следующий период')} onClick={() => movePeriod(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="calendar-view" role="group" aria-label={tr('Kalendar ko‘rinishi', 'Calendar view', 'Вид календаря')}>
          <button type="button" aria-pressed={view === 'week'} onClick={() => setView('week')}>{tr('Hafta', 'Week', 'Неделя')}</button>
          <button type="button" aria-pressed={view === 'month'} onClick={() => setView('month')}>{tr('Oy', 'Month', 'Месяц')}</button>
        </div>
        <button type="button" className="gold" onClick={() => edit('new')}>
          <Plus size={18} aria-hidden="true" />{tr('Vazifa', 'Task', 'Задача')}
        </button>
      </div>

      {(loading || (error && !editor)) && (
        <p className="planner-status" role={error ? 'alert' : 'status'}>
          {error ? errorMessage : tr('Yuklanmoqda…', 'Loading…', 'Загрузка…')}
        </p>
      )}

      <div className={view === 'month' ? 'board month-board' : 'board'}>
        <aside aria-label={tr('Oylar', 'Months', 'Месяцы')}>
          {months.map((month, i) => (
            <button type="button" key={month} aria-pressed={i === day.getMonth()} onClick={() => select(new Date(day.getFullYear(), i, 1))}>
              {month}
            </button>
          ))}
        </aside>
        <div className="week">
          {view === 'month' && week.map(date => (
            <span className="month-weekday" key={dateKey(date)}>{date.toLocaleDateString(lang, { weekday: 'short' })}</span>
          ))}
          {calendarDays.map(date => {
            const id = dateKey(date)
            const dayTasks = tasks.filter(task => task.due_date === id)
            const classes = [activeDate === id && 'chosen', date.getMonth() !== day.getMonth() && 'outside-month'].filter(Boolean).join(' ')
            return (
              <section key={id} className={classes}>
                <button type="button" className="date" aria-label={fullDate.format(date)} aria-pressed={activeDate === id} onClick={() => select(date)}>
                  <span className="weekday-long">{date.toLocaleDateString(lang, { weekday: 'long' })}</span>
                  <span className="weekday-short">{date.toLocaleDateString(lang, { weekday: 'short' })}</span>
                  <b>{date.getDate()}</b>
                  {dayTasks.length > 0 && <span className="day-marker" aria-hidden="true" />}
                </button>
                <div className="cards">{dayTasks.map(card)}</div>
              </section>
            )
          })}
        </div>
      </div>

      <section className="mobile-list">
        <h2>{fullDate.format(day)}</h2>
        {activeTasks.map(card)}
        {!loading && !error && activeTasks.length === 0 && (
          <p>{tr('Bu kun uchun vazifa yo‘q.', 'No tasks for this day.', 'На этот день задач нет.')}</p>
        )}
      </section>
      {unscheduled.length > 0 && (
        <details className="unscheduled">
          <summary>{tr('Sanasiz vazifalar', 'Unscheduled tasks', 'Задачи без даты')}</summary>
          {unscheduled.map(card)}
        </details>
      )}

      <Dialog open={!!editor} onOpenChange={open => { if (!open && !busy) edit(null) }}>
        <DialogContent>
          <DialogTitle>{selected ? tr('Vazifani tahrirlash', 'Edit task', 'Изменить задачу') : tr('Yangi vazifa', 'New task', 'Новая задача')}</DialogTitle>
          <DialogDescription>{tr('Vazifa nomi va sanasini kiriting.', 'Enter a title and choose a date.', 'Введите название и выберите дату.')}</DialogDescription>
          <form className="task-form" onSubmit={saveTask}>
            <label>{tr('Nomi', 'Title', 'Название')}<input autoFocus required name="title" maxLength={300} defaultValue={selected?.title} /></label>
            <label>{tr('Sana', 'Date', 'Дата')}<input type="date" name="date" defaultValue={selected ? selected.due_date ?? '' : activeDate} /></label>
            <label>{tr('Izoh', 'Notes', 'Заметки')}<textarea name="description" maxLength={8000} defaultValue={selected?.description ?? ''} /></label>
            {error && <p role="alert">{errorMessage}</p>}
            <button disabled={busy} className="gold">{tr('Saqlash', 'Save', 'Сохранить')}</button>
            {selected && (
              <button type="button" disabled={busy} onClick={() => change('DELETE', selected.id)}>
                {tr('O‘chirish', 'Delete', 'Удалить')}
              </button>
            )}
          </form>
        </DialogContent>
      </Dialog>
    </main>
  )
}
