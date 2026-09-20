import { DailyHomework } from '../types'
import { mockHomework } from '../data/mock/homework'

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
    await new Promise((resolve) => setTimeout(resolve, 180))
    const list = getStoredHomework()
    if (!selectedDate) return list
    return list.filter((h) => h.date === selectedDate)
  },

  async toggleTaskDone(taskId: string, isCompleted: boolean): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100))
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
    await new Promise((resolve) => setTimeout(resolve, 300))
    const list = getStoredHomework()

    const newDaily: DailyHomework = {
      date: entry.date,
      className: entry.className,
      section: entry.section,
      teacherName: entry.teacherName,
      items: entry.items.map((i, idx) => ({
        id: `hw-${Date.now()}-${idx}`,
        subject: i.subject,
        task: i.task,
        attachmentName: i.attachmentName,
        isCompleted: false,
      })),
    }

    // Replace if date exists or prepend
    const existingIdx = list.findIndex((h) => h.date === entry.date && h.className === entry.className && h.section === entry.section)
    if (existingIdx >= 0) {
      list[existingIdx] = newDaily
    } else {
      list.unshift(newDaily)
    }

    saveHomework(list)
    return newDaily
  },
}
