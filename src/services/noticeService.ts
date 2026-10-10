import { Notice, NoticeType, NoticePriority } from '../types'
import { mockNotices } from '../data/mock/notices'
import { supabase } from '../lib/supabase'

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

function mapDbNotice(row: any): Notice {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    publishedDate: row.published_date || row.publishedDate,
    publishedBy: row.published_by || row.publishedBy,
    publisherRole: row.publisher_role || row.publisherRole || 'ADMIN',
    type: (row.type as NoticeType) || 'NORMAL',
    priority: (row.priority as NoticePriority) || 'NORMAL',
    targetAudience: Array.isArray(row.target_audience) ? row.target_audience : ['All Classes'],
    deadline: row.deadline || undefined,
    attachmentName: row.attachment_name || undefined,
    enrollmentStatus: row.enrollment_status || undefined,
    applicantCount: row.applicant_count ?? 0,
  }
}

export const noticeService = {
  async getNotices(params?: { type?: string; priority?: string; search?: string }): Promise<Notice[]> {
    try {
      let query = supabase.from('notices').select('*').order('published_date', { ascending: false })
      if (params?.type && params.type !== 'ALL') {
        query = query.eq('type', params.type)
      }
      if (params?.priority && params.priority !== 'ALL') {
        query = query.eq('priority', params.priority)
      }

      const { data, error } = await query
      if (!error && data && data.length > 0) {
        let list = data.map(mapDbNotice)
        if (params?.search && params.search.trim()) {
          const q = params.search.toLowerCase()
          list = list.filter((n) => n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q))
        }
        saveNotices(list)
        return list
      }
    } catch (err) {
      console.warn('Failed to load notices from Supabase, using local fallback:', err)
    }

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
    try {
      const { data: notice } = await supabase.from('notices').select('*').eq('id', noticeId).single()
      if (notice) {
        const newCount = (notice.applicant_count || 0) + 1
        await supabase
          .from('notices')
          .update({
            enrollment_status: 'APPLIED',
            applicant_count: newCount,
          })
          .eq('id', noticeId)
      }
    } catch (err) {
      console.warn('Failed to update notice enrollment in Supabase:', err)
    }

    const list = getStoredNotices()
    const index = list.findIndex((n) => n.id === noticeId)
    if (index === -1) throw new Error('Notice not found')

    const notice = list[index]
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
    const id = `not-${Date.now()}`
    const publishedDate = new Date().toISOString().split('T')[0]

    try {
      await supabase.from('notices').insert({
        id,
        title: data.title,
        description: data.description,
        published_date: publishedDate,
        published_by: data.publishedBy,
        publisher_role: data.publisherRole,
        type: data.type,
        priority: data.priority,
        target_audience: data.targetAudience,
        deadline: data.deadline || null,
        attachment_name: data.attachmentName || null,
        enrollment_status: data.type === 'ENROLLMENT' ? 'NOT_APPLIED' : null,
        applicant_count: data.type === 'ENROLLMENT' ? 0 : 0,
      })
    } catch (err) {
      console.warn('Failed to insert notice in Supabase:', err)
    }

    const list = getStoredNotices()
    const created: Notice = {
      ...data,
      id,
      publishedDate,
      enrollmentStatus: data.type === 'ENROLLMENT' ? 'NOT_APPLIED' : undefined,
      applicantCount: data.type === 'ENROLLMENT' ? 0 : undefined,
    }
    list.unshift(created)
    saveNotices(list)
    return created
  },

  async deleteNotice(noticeId: string): Promise<void> {
    try {
      await supabase.from('notices').delete().eq('id', noticeId)
    } catch (err) {
      console.warn('Failed to delete notice from Supabase:', err)
    }

    const list = getStoredNotices().filter((n) => n.id !== noticeId)
    saveNotices(list)
  },
}
