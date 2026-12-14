const api = 'https://www.googleapis.com/calendar/v3/calendars/primary/events'
export const googleCallback = '/api/integrations/google/callback'
export const googleCookie = 'todo-google-oauth'

export function googleCredentials() {
  const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID
  const secret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET
  return clientId && secret ? { clientId, secret } : null
}

type Task = { id: string; title: string; description: string | null; due_date: string }
type Event = {
  id: string
  summary?: string
  description?: string
  start?: { date?: string }
  end?: { date?: string }
  extendedProperties?: { private?: Record<string, string> }
}

function nextDay(date: string) {
  const day = new Date(date + 'T00:00:00Z')
  day.setUTCDate(day.getUTCDate() + 1)
  return day.toISOString().slice(0, 10)
}

export async function syncCalendar(token: string, userId: string, tasks: Task[]) {
  async function request(url: string, method = 'GET', body?: object) {
    const response = await fetch(url, {
      method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(9000),
    })
    if (!response.ok && !(method === 'DELETE' && [404, 410].includes(response.status))) {
      throw new Error('Calendar API request failed')
    }
    return response
  }

  const entries = new Map<string, Event>()
  const stale: string[] = []
  let page: string | undefined
  do {
    const query = new URLSearchParams({ privateExtendedProperty: 'todoPlannerOwner=' + userId, maxResults: '250' })
    if (page) query.set('pageToken', page)
    const response = await request(api + '?' + query)
    const result: { items?: Event[]; nextPageToken?: string } = await response.json()
    for (const event of result.items ?? []) {
      const id = event.extendedProperties?.private?.todoPlannerTask
      if (!id) continue
      if (entries.has(id)) stale.push(event.id)
      else entries.set(id, event)
    }
    page = result.nextPageToken
  } while (page)

  for (const task of tasks) {
    const event = entries.get(task.id)
    const summary = task.title
    const description = task.description ?? ''
    const start = { date: task.due_date }
    const end = { date: nextDay(task.due_date) }
    if (!event || event.summary !== summary || (event.description ?? '') !== description ||
        event.start?.date !== start.date || event.end?.date !== end.date) {
      await request(event ? api + '/' + encodeURIComponent(event.id) : api, event ? 'PATCH' : 'POST', {
        summary, description, start, end,
        extendedProperties: { private: { todoPlannerOwner: userId, todoPlannerTask: task.id } },
      })
    }
    entries.delete(task.id)
  }
  stale.push(...Array.from(entries.values(), event => event.id))
  for (const id of stale) await request(api + '/' + encodeURIComponent(id), 'DELETE')
}
