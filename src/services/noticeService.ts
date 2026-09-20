import { Notice } from '../types'
import { mockNotices } from '../data/mock/notices'

const STORAGE_KEY = 'drishti_notices'

function getStoredNotices(): Notice[] {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch {
      // fallback
    }
  }
  return [...mockNotices]
}

function saveNotices(list: Notice[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export const noticeService = {
  async getNotices(params?: { type?: string; priority?: string; search?: string }): Promise<Notice[]> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    let list = getStoredNotices()

    if (params?.type && params.type !== 'ALL') {
      list = list.filter((n) => n.type === params.type)
    }
    if (params?.priority && params.priority !== 'ALL') {
      list = list.filter((n) => n.priority === params.priority)
    }
    if (params?.search && params.search.trim()) {
      const q = params.search.toLowerCase()
      list = list.filter((n) => n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q))
    }

    return list
  },

  async applyToNotice(noticeId: string): Promise<Notice> {
    await new Promise((resolve) => setTimeout(resolve, 250))
    const list = getStoredNotices()
    const index = list.findIndex((n) => n.id === noticeId)
    if (index === -1) throw new Error('Notice not found')

    const notice = list[index]
    if (notice.type !== 'ENROLLMENT') throw new Error('Notice is not an enrollment event')

    const updated: Notice = {
      ...notice,
      enrollmentStatus: 'APPLIED',
      applicantCount: (notice.applicantCount || 0) + 1,
    }

    list[index] = updated
    saveNotices(list)
    return updated
  },

  async createNotice(data: Omit<Notice, 'id' | 'publishedDate'>): Promise<Notice> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    const list = getStoredNotices()
    const created: Notice = {
      ...data,
      id: `not-${Date.now()}`,
      publishedDate: new Date().toISOString().split('T')[0],
      enrollmentStatus: data.type === 'ENROLLMENT' ? 'NOT_APPLIED' : undefined,
      applicantCount: data.type === 'ENROLLMENT' ? 0 : undefined,
    }
    list.unshift(created)
    saveNotices(list)
    return created
  },

  async deleteNotice(noticeId: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const list = getStoredNotices().filter((n) => n.id !== noticeId)
    saveNotices(list)
  },
}
