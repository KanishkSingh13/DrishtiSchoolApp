import { Assignment, AssignmentStatus } from '../types'
import { mockAssignments } from '../data/mock/assignments'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'drishti_assignments'

function getStoredAssignments(): Assignment[] {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch {
      // fallback
    }
  }
  return [...mockAssignments]
}

function saveAssignments(list: Assignment[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

function mapDbAssignment(row: any): Assignment {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    teacherName: row.teacher_name || row.teacherName,
    className: row.class_name || row.className,
    section: row.section,
    description: row.description || '',
    uploadedDate: row.uploaded_date || row.uploadedDate,
    dueDate: row.due_date || row.dueDate,
    attachmentName: row.attachment_name || undefined,
    attachmentSize: row.attachment_size || undefined,
    status: (row.status as AssignmentStatus) || 'PENDING',
    submissionDate: row.submission_date || undefined,
    studentSubmission: row.student_submission || undefined,
  }
}

export const assignmentService = {
  async getAssignments(statusFilter?: AssignmentStatus | 'ALL'): Promise<Assignment[]> {
    try {
      let query = supabase.from('assignments').select('*').order('uploaded_date', { ascending: false })
      if (statusFilter && statusFilter !== 'ALL') {
        query = query.eq('status', statusFilter)
      }
      const { data, error } = await query
      if (!error && data && data.length > 0) {
        const list = data.map(mapDbAssignment)
        saveAssignments(list)
        return list
      }
    } catch (err) {
      console.warn('Failed to load assignments from Supabase, using local fallback:', err)
    }

    const list = getStoredAssignments()
    if (!statusFilter || statusFilter === 'ALL') return list
    return list.filter((a) => a.status === statusFilter)
  },

  async getAssignmentById(id: string): Promise<Assignment | null> {
    try {
      const { data, error } = await supabase.from('assignments').select('*').eq('id', id).maybeSingle()
      if (!error && data) return mapDbAssignment(data)
    } catch (err) {
      console.warn('Failed to fetch assignment from Supabase:', err)
    }
    const list = getStoredAssignments()
    return list.find((a) => a.id === id) || null
  },

  async submitAssignment(assignmentId: string, submission: { fileName: string; remarks?: string }): Promise<Assignment> {
    const now = new Date()
    const submissionDate = now.toISOString().split('T')[0]
    const dd = String(now.getDate()).padStart(2, '0')
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const yyyy = now.getFullYear()
    const hh = String(now.getHours()).padStart(2, '0')
    const min = String(now.getMinutes()).padStart(2, '0')
    const studentSubmission = {
      fileName: submission.fileName,
      submittedAt: `${dd}/${mm}/${yyyy} ${hh}:${min}`,
      remarks: submission.remarks,
    }

    try {
      await supabase
        .from('assignments')
        .update({
          status: 'SUBMITTED',
          submission_date: submissionDate,
          student_submission: studentSubmission,
        })
        .eq('id', assignmentId)
    } catch (err) {
      console.warn('Failed to submit assignment in Supabase:', err)
    }

    const list = getStoredAssignments()
    const index = list.findIndex((a) => a.id === assignmentId)
    if (index === -1) throw new Error('Assignment not found')

    const updated: Assignment = {
      ...list[index],
      status: 'SUBMITTED',
      submissionDate,
      studentSubmission,
    }
    list[index] = updated
    saveAssignments(list)
    return updated
  },

  async createAssignment(newAssignment: Omit<Assignment, 'id' | 'uploadedDate' | 'status'> & { isDraft?: boolean }): Promise<Assignment> {
    const id = `asg-${Date.now()}`
    const uploadedDate = new Date().toISOString().split('T')[0]

    try {
      await supabase.from('assignments').insert({
        id,
        title: newAssignment.title,
        subject: newAssignment.subject,
        teacher_name: newAssignment.teacherName,
        class_name: newAssignment.className,
        section: newAssignment.section,
        description: newAssignment.description,
        uploaded_date: uploadedDate,
        due_date: newAssignment.dueDate,
        attachment_name: newAssignment.attachmentName || null,
        attachment_size: newAssignment.attachmentSize || null,
        status: 'PENDING',
      })
    } catch (err) {
      console.warn('Failed to create assignment in Supabase:', err)
    }

    const list = getStoredAssignments()
    const created: Assignment = {
      ...newAssignment,
      id,
      uploadedDate,
      status: 'PENDING',
    }
    list.unshift(created)
    saveAssignments(list)
    return created
  },
}
