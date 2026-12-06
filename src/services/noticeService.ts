import { Notice, NoticeType, NoticePriority } from '../types'
import { mockNotices } from '../data/mock/notices'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'drishti_notices'
const ATTACHMENT_PREFIX = 'drishti_notice_file_'

const ROMAN_GRADES: Record<string, number> = {
  i: 1,
  ii: 2,
  iii: 3,
  iv: 4,
  v: 5,
  vi: 6,
  vii: 7,
  viii: 8,
  ix: 9,
  x: 10,
  xi: 11,
  xii: 12,
}

function parseGradeNumber(className: string): number | null {
  const match = className.trim().toLowerCase().match(/class\s+([ivx]+|\d+)/i)
  if (!match) return null
  const token = match[1].toLowerCase()
  if (ROMAN_GRADES[token]) return ROMAN_GRADES[token]
  const num = parseInt(token, 10)
  return isNaN(num) ? null : num
}

export function doesNoticeMatchAudience(targetAudience: string[] | undefined, studentClass?: string): boolean {
  if (!targetAudience || targetAudience.length === 0 || !studentClass) return true
  const cleanStudent = studentClass.trim().toLowerCase()
  const studentGrade = parseGradeNumber(studentClass)

  return targetAudience.some((aud) => {
    const cleanAud = aud.trim().toLowerCase()
    if (cleanAud === 'all classes' || cleanAud === 'all') return true
    if (cleanAud === cleanStudent) return true

    const rangeMatch = cleanAud.match(/class\s+([ivx]+|\d+)\s+to\s+([ivx]+|\d+)/i)
    if (rangeMatch && studentGrade !== null) {
      const start = ROMAN_GRADES[rangeMatch[1]] ?? parseInt(rangeMatch[1], 10)
      const end = ROMAN_GRADES[rangeMatch[2]] ?? parseInt(rangeMatch[2], 10)
      if (start && end) {
        return studentGrade >= start && studentGrade <= end
      }
    }
    return false
  })
}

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
      let query = supabase
        .from('notices')
        .select('*')
        .order('published_date', { ascending: false })
        .order('created_at', { ascending: false })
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

  async createNotice(
    data: Omit<Notice, 'id' | 'publishedDate'>,
    attachmentFile?: { name: string; dataUrl: string }
  ): Promise<Notice> {
    const id = `not-${Date.now()}`
    const publishedDate = new Date().toISOString().split('T')[0]
    const effectiveAttachmentName = attachmentFile?.name || data.attachmentName || null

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
        attachment_name: effectiveAttachmentName,
        enrollment_status: data.type === 'ENROLLMENT' ? 'NOT_APPLIED' : null,
        applicant_count: data.type === 'ENROLLMENT' ? 0 : 0,
      })
    } catch (err) {
      console.warn('Failed to insert notice in Supabase:', err)
    }

    if (attachmentFile && attachmentFile.dataUrl) {
      try {
        localStorage.setItem(`${ATTACHMENT_PREFIX}${id}`, attachmentFile.dataUrl)
      } catch (e) {
        console.warn('Could not store full attachment file in local cache:', e)
      }
    }

    const list = getStoredNotices()
    const created: Notice = {
      ...data,
      id,
      publishedDate,
      attachmentName: effectiveAttachmentName || undefined,
      enrollmentStatus: data.type === 'ENROLLMENT' ? 'NOT_APPLIED' : undefined,
      applicantCount: data.type === 'ENROLLMENT' ? 0 : undefined,
    }
    list.unshift(created)
    saveNotices(list)
    return created
  },

  async updateNotice(
    id: string,
    data: Partial<Notice>,
    attachmentFile?: { name: string; dataUrl: string }
  ): Promise<Notice> {
    const dbUpdate: any = {}
    if (data.title !== undefined) dbUpdate.title = data.title
    if (data.description !== undefined) dbUpdate.description = data.description
    if (data.type !== undefined) dbUpdate.type = data.type
    if (data.priority !== undefined) dbUpdate.priority = data.priority
    if (data.targetAudience !== undefined) dbUpdate.target_audience = data.targetAudience
    if (data.deadline !== undefined) dbUpdate.deadline = data.deadline || null
    if (attachmentFile) {
      dbUpdate.attachment_name = attachmentFile.name
    } else if (data.attachmentName !== undefined) {
      dbUpdate.attachment_name = data.attachmentName || null
    }

    try {
      await supabase.from('notices').update(dbUpdate).eq('id', id)
    } catch (err) {
      console.warn('Failed to update notice in Supabase:', err)
    }

    if (attachmentFile && attachmentFile.dataUrl) {
      try {
        localStorage.setItem(`${ATTACHMENT_PREFIX}${id}`, attachmentFile.dataUrl)
      } catch (e) {
        console.warn('Failed to store attachment file:', e)
      }
    } else if (data.attachmentName === null || data.attachmentName === '') {
      localStorage.removeItem(`${ATTACHMENT_PREFIX}${id}`)
    }

    const list = getStoredNotices()
    const idx = list.findIndex((n) => n.id === id)
    if (idx === -1) throw new Error('Notice not found')

    const updated: Notice = {
      ...list[idx],
      ...data,
      attachmentName: attachmentFile ? attachmentFile.name : data.attachmentName !== undefined ? data.attachmentName : list[idx].attachmentName,
    }
    list[idx] = updated
    saveNotices(list)
    return updated
  },

  async deleteNotice(noticeId: string): Promise<void> {
    try {
      await supabase.from('notices').delete().eq('id', noticeId)
    } catch (err) {
      console.warn('Failed to delete notice from Supabase:', err)
    }

    localStorage.removeItem(`${ATTACHMENT_PREFIX}${noticeId}`)
    const list = getStoredNotices().filter((n) => n.id !== noticeId)
    saveNotices(list)
  },

  downloadNoticeAttachment(notice: Notice): void {
    if (!notice.attachmentName) return

    const storedDataUrl = localStorage.getItem(`${ATTACHMENT_PREFIX}${notice.id}`)
    if (storedDataUrl) {
      const link = document.createElement('a')
      link.href = storedDataUrl
      link.download = notice.attachmentName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return
    }

    // Fallback: generate a clean file blob with notice metadata so user can download
    const content = `DRISHTI SCHOOL OFFICIAL NOTICE ATTACHMENT
---------------------------------------------
Notice Title: ${notice.title}
Published By: ${notice.publishedBy} (${notice.publisherRole})
Date: ${notice.publishedDate}
Audience: ${notice.targetAudience.join(', ')}
Priority: ${notice.priority}

Circular Content:
${notice.description}
`
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = notice.attachmentName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  },
}
