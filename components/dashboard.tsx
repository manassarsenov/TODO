'use client'
import { useLanguage } from '@/components/language'

import { useEffect, useState } from 'react'
import { addDays, addWeeks, format, startOfWeek } from 'date-fns'
import { CalendarCheck, Check, ChevronLeft, ChevronRight, LogOut, Plus, UserRound } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import NotificationBell from './notification-bell'
import './planner.css'

const key = (day: Date) => format(day, 'yyyy-MM-dd')
type Task = { id: string; title: string; description: string | null; due_date: string | null; completed: boolean }

export default function Dashboard() {
  const { lang, tr } = useLanguage()
  const months = Array.from({length:12}, (_,i)=>new Date(2026,i,1).toLocaleString(lang,{month:'long'}))
  const weekdays = Array.from({length:7}, (_,i)=>new Date(2026,0,5+i).toLocaleString(lang,{weekday:'long'}))
  const [day, select] = useState(new Date())
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [editor, edit] = useState<Task | 'new' | null>(null)
  const start = startOfWeek(day, {weekStartsOn: 1})
  const week = weekdays.map((_, i) => addDays(start, i))
  useEffect(() => {
    fetch('/api/todos').then(async r => {
      if (!r.ok) throw Error()
      setTasks(await r.json())
    }).catch(() => setError(tr("Vazifalarni yuklab bo‘lmadi.", "Could not load tasks.", "Не удалось загрузить задачи."))).finally(() => setLoading(false))
  }, [])
  async function change(method: string, id?: string, fields?: object) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/todos' + (id ? '/' + id : ''), { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(fields) })
      if (!r.ok) throw Error()
      const saved = await r.json()
      setTasks(list => method === 'POST' ? [...list,saved] : method === 'DELETE' ? list.filter(t => t.id !== id) : list.map(t => t.id === id ? saved : t))
      edit(null)
    } catch { setError(tr("O‘zgarish saqlanmadi. Qayta urinib ko‘ring.", "Could not save. Try again.", "Не удалось сохранить. Попробуйте ещё раз.")) }
    finally { setBusy(false) }
  }
  function card(t: Task) {
    return <div key={t.id} className={'task-card tone-' + (t.id.charCodeAt(0) % 4)}>
      <button disabled={busy} className="tick" aria-label={t.title + tr(' holati',' status',' — статус')} aria-pressed={t.completed} onClick={() => change('PATCH', t.id, {completed: !t.completed})}>{t.completed && <Check size={13}/>}</button>
      <button className={t.completed ? 'done' : ''} onClick={() => edit(t)}>{t.title}</button>
    </div>
  }
  const selected = editor && editor !== 'new' ? editor : null
  return <main className="planner"><section className="sheet">
    <header><h1><CalendarCheck/> {tr("Haftalik reja", "Weekly planner", "План на неделю")}</h1><div className="period"><button aria-label={tr("Oldingi hafta", "Previous week", "Предыдущая неделя")} onClick={() => select(addWeeks(day,-1))}><ChevronLeft/></button><strong>{months[day.getMonth()]} {day.getFullYear()}</strong><button aria-label={tr("Keyingi hafta", "Next week", "Следующая неделя")} onClick={() => select(addWeeks(day,1))}><ChevronRight/></button></div><button className="gold" onClick={() => edit('new')}><Plus/> {tr("Vazifa", "Task", "Задача")}</button></header>
    <div className="board"><aside>{months.map((m,i) => <button key={m} aria-pressed={i===day.getMonth()} onClick={() => select(new Date(day.getFullYear(),i,1))}>{m}</button>)}</aside>
    <div className="week">{week.map((d,i) => <section key={key(d)} className={key(day)===key(d)?'chosen':''}><button className="date" onClick={() => select(d)} aria-pressed={key(day)===key(d)}><b>{d.getDate()}</b><span>{months[d.getMonth()]}</span><small>{weekdays[i]}</small></button><div className="cards">{tasks.filter(t=>t.due_date===key(d)).map(card)}</div></section>)}</div></div>
    <div className="mobile-list"><h2>{weekdays[(day.getDay()+6)%7]}, {day.getDate()} {months[day.getMonth()]}</h2>{tasks.filter(t=>t.due_date===key(day)).map(card)}{!loading && !tasks.some(t=>t.due_date===key(day)) && <p>{tr("Bu kun uchun vazifa yo‘q.", "No tasks for this day.", "На этот день задач нет.")}</p>}</div>
    {tasks.some(t=>!t.due_date) && <details><summary>{tr("Sanasiz vazifalar", "Unscheduled tasks", "Задачи без даты")}</summary>{tasks.filter(t=>!t.due_date).map(card)}</details>}
    {loading && <p>{tr("Yuklanmoqda…", "Loading…", "Загрузка…")}</p>}{error && !editor && <p role="alert">{error}</p>}
    <footer><button onClick={()=>select(new Date())}>{tr("Bugun", "Today", "Сегодня")}</button><NotificationBell todos={tasks.map(t=>({...t,due_date:t.due_date ?? undefined}))}/><Link aria-label={tr("Profil", "Profile", "Профиль")} href="/profile"><UserRound size={19}/></Link><button aria-label={tr("Chiqish", "Sign out", "Выйти")} onClick={async()=>{await createClient().auth.signOut(); location.assign('/')}}><LogOut size={19}/></button></footer>
    <Dialog open={!!editor} onOpenChange={open=>{if(!open && !busy) edit(null)}}><DialogContent><DialogTitle>{selected?tr("Vazifani tahrirlash", "Edit task", "Изменить задачу"):tr("Yangi vazifa", "New task", "Новая задача")}</DialogTitle><DialogDescription>{tr("Vazifa nomi va sanasini kiriting.", "Enter a title and choose a date.", "Введите название и выберите дату.")}</DialogDescription>
    <form className="task-form" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);change(selected?'PATCH':'POST',selected?.id,{title:data.get('title'),description:data.get('description') || null,due_date:data.get('date') || null})}}>
    <label>{tr("Nomi", "Title", "Название")}<input autoFocus required name="title" maxLength={300} defaultValue={selected?.title}/></label><label>{tr("Sana", "Date", "Дата")}<input type="date" name="date" defaultValue={selected ? selected.due_date ?? '' : key(day)}/></label><label>{tr("Izoh", "Notes", "Заметки")}<textarea name="description" maxLength={8000} defaultValue={selected?.description ?? ''}/></label>
    {error && <p role="alert">{error}</p>}<button disabled={busy} className="gold">{tr("Saqlash", "Save", "Сохранить")}</button>{selected && <button type="button" disabled={busy} onClick={()=>change('DELETE',selected.id)}>{tr("O‘chirish", "Delete", "Удалить")}</button>}</form></DialogContent></Dialog>
  </section></main>
}
