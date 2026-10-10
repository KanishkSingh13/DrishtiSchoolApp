import { DailyHomework } from '../types'
import { mockHomework } from '../data/mock/homework'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'drishti_homework'

function getStoredHomework(): DailyHomework[] {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch {
      // fallback
    }
  }
  return [...mockHomework]
}

function saveHomework(list: DailyHomework[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export const homeworkService = {
  async getHomeworkList(selectedDate?: string): Promise<DailyHomework[]> {
    try {
      let query = supabase.from('daily_homework').select('*').order('date', { ascending: false })
      if (selectedDate) {
        query = query.eq('date', selectedDate)
      }
      const { data, error } = await query
      if (!error && data && data.length > 0) {
        const list: DailyHomework[] = data.map((row) => ({
          date: row.date,
          className: row.class_name,
          section: row.section,
          teacherName: row.teacher_name,
          items: Array.isArray(row.items) ? row.items : [],
        }))
        saveHomework(list)
        return list
      }
    } catch (err) {
      console.warn('Failed to load homework from Supabase, using local fallback:', err)
    }

    const list = getStoredHomework()
    if (!selectedDate) return list
    return list.filter((h) => h.date === selectedDate)
  },

  async toggleTaskDone(taskId: string, isCompleted: boolean): Promise<void> {
    // Toggle is a student-side local action, no need to persist to DB
    const list = getStoredHomework()
    for (const day of list) {
      const item = day.items.find((i) => i.id === taskId)
      if (item) {
        item.isCompleted = isCompleted
        break
      }
    }
    saveHomework(list)
  },

  async uploadHomework(entry: {
    date: string
    className: string
    section: string
    teacherName: string
    items: Array<{ subject: string; task: string; attachmentName?: string }>
  }): Promise<DailyHomework> {
    const id = `hw-${Date.now()}`
    const newDaily: DailyHomework = {
      date: entry.date,
      className: entry.className,
      section: entry.section,
      teacherName: entry.teacherName,
      items: entry.items.map((i, idx) => ({
        id: `${id}-${idx}`,
        subject: i.subject,
        task: i.task,
        attachmentName: i.attachmentName,
        isCompleted: false,
      })),
    }

    try {
      // Upsert: if homework already exists for this date+class+section, replace it
      const { data: existing } = await supabase
        .from('daily_homework')
        .select('id')
        .eq('date', entry.date)
        .eq('class_name', entry.className)
        .eq('section', entry.section)
        .maybeSingle()

      if (existing?.id) {
        await supabase
          .from('daily_homework')
          .update({
            teacher_name: entry.teacherName,
            items: newDaily.items,
          })
          .eq('id', existing.id)
      } else {
        await supabase.from('daily_homework').insert({
          id,
          date: entry.date,
          class_name: entry.className,
          section: entry.section,
          teacher_name: entry.teacherName,
          items: newDaily.items,
        })
      }
    } catch (err) {
      console.warn('Failed to upload homework to Supabase:', err)
    }

    const list = getStoredHomework()
    const existingIdx = list.findIndex(
      (h) => h.date === entry.date && h.className === entry.className && h.section === entry.section
    )
    if (existingIdx >= 0) {
      list[existingIdx] = newDaily
    } else {
      list.unshift(newDaily)
    }
    saveHomework(list)
    return newDaily
  },
}
