import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

import { z } from 'zod'

const todoCreate = z.object({
  title: z.string().trim().min(1).max(300),
  description: z.string().max(8000).nullish(),
  due_date: z.string().date().nullish(),
}).strict()

// GET all todos for the user
export async function GET(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('user_id', user.id)
    .order('due_date', { ascending: true })

  if (error) {
    return NextResponse.json({ error: 'Database request failed' }, { status: 500 })
  }

  return NextResponse.json(data)
}

// POST create a new todo
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = todoCreate.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid task' }, { status: 400 })
  const { title, description, due_date } = parsed.data

  const { data, error } = await supabase
    .from('todos')
    .insert({
      user_id: user.id,
      title,
      description: description || null,
      due_date: due_date || null,
    })
    .select()

  if (error) {
    return NextResponse.json({ error: 'Database request failed' }, { status: 500 })
  }

  return NextResponse.json(data[0], { status: 201 })
}
