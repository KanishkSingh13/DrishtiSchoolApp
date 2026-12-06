import { Assignment } from '../types'
import { mockAssignments } from '../data/mock/assignments'
import { supabase } from '../lib/supabase'
import { formatDateDDMMYYYY } from '../lib/utils'

const STORAGE_KEY = 'drishti_assignments'
const ATTACHMENT_PREFIX = 'drishti_assignment_file_'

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
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Generates a minimal valid single-page PDF blob for fallback seeded assignments
 * that do not have an uploaded local binary file in browser storage.
 */
function buildFallbackPdfBlob(assignment: Assignment): Blob {
  const escapePdfText = (text: string) =>
    text
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')

  const wrapLines = (text: string, maxLen = 82): string[] => {
    const words = text.split(/\s+/)
    const lines: string[] = []
    let current = ''
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxLen) {
        if (current) lines.push(current)
        current = word
      } else {
        current = (current + ' ' + word).trim()
      }
    }
    if (current) lines.push(current)
    return lines
  }

  const lines: string[] = [
    'DRISHTI SCHOOL - ASSIGNMENT WORKSHEET',
    '-----------------------------------------------------------------',
    `Title: ${assignment.title}`,
    `Subject: ${assignment.subject}`,
    `Class & Section: ${assignment.className} - ${assignment.section}`,
    `Uploaded By: ${assignment.teacherName}`,
    `Uploaded Date: ${formatDateDDMMYYYY(assignment.uploadedDate)}`,
    `Target Date: ${formatDateDDMMYYYY(assignment.dueDate)}`,
    '-----------------------------------------------------------------',
    'Instructions:',
    ...wrapLines(assignment.description),
  ]

  const streamOps = [
    'BT',
    '/F1 11 Tf',
    '50 760 Td',
    '16 TL',
    ...lines.map((line, i) => `${i === 0 ? '' : 'T* '}(${escapePdfText(line)}) Tj`),
    'ET',
  ].join('\n')

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  for (const obj of objects) {
    offsets.push(pdf.length)
    pdf += obj
  }
  const xrefPos = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`

  return new Blob([pdf], { type: 'application/pdf' })
}

export const assignmentService = {
  async getAssignments(): Promise<Assignment[]> {
    try {
      const { data, error } = await supabase
        .from('assignments')
        .select('*')
        .order('uploaded_date', { ascending: false })
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        const list = data.map(mapDbAssignment)
        saveAssignments(list)
        return list
      }
    } catch (err) {
      console.warn('Failed to load assignments from Supabase, using local fallback:', err)
    }

    return getStoredAssignments()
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

  async createAssignment(
    newAssignment: Omit<Assignment, 'id' | 'uploadedDate'>,
    attachmentFile?: { name: string; size: string; dataUrl: string }
  ): Promise<Assignment> {
    const id = `asg-${Date.now()}`
    const uploadedDate = new Date().toISOString().split('T')[0]
    const attachmentName = attachmentFile?.name || newAssignment.attachmentName || undefined
    const attachmentSize = attachmentFile?.size || newAssignment.attachmentSize || undefined
    const dueDate = newAssignment.dueDate || uploadedDate

    try {
      const { error } = await supabase.from('assignments').insert({
        id,
        title: newAssignment.title,
        subject: newAssignment.subject,
        teacher_name: newAssignment.teacherName,
        class_name: newAssignment.className,
        section: newAssignment.section,
        description: newAssignment.description,
        uploaded_date: uploadedDate,
        due_date: dueDate,
        attachment_name: attachmentName || null,
        attachment_size: attachmentSize || null,
        status: 'PENDING',
      })
      if (error) {
        console.warn('Supabase assignment insert error:', error.message)
      }
    } catch (err) {
      console.warn('Failed to create assignment in Supabase:', err)
    }

    if (attachmentFile?.dataUrl) {
      try {
        localStorage.setItem(`${ATTACHMENT_PREFIX}${id}`, attachmentFile.dataUrl)
      } catch (e) {
        console.warn('Could not cache full assignment file in localStorage:', e)
      }
    }

    const list = getStoredAssignments()
    const created: Assignment = {
      ...newAssignment,
      id,
      uploadedDate,
      dueDate,
      attachmentName,
      attachmentSize,
    }
    list.unshift(created)
    saveAssignments(list)
    return created
  },

  async deleteAssignment(id: string): Promise<void> {
    try {
      await supabase.from('assignments').delete().eq('id', id)
    } catch (err) {
      console.warn('Failed to delete assignment from Supabase:', err)
    }

    localStorage.removeItem(`${ATTACHMENT_PREFIX}${id}`)
    const list = getStoredAssignments().filter((a) => a.id !== id)
    saveAssignments(list)
  },

  downloadAssignmentAttachment(assignment: Assignment): void {
    const fileName = assignment.attachmentName || `${assignment.title.replace(/\s+/g, '_')}.pdf`
    const storedDataUrl = localStorage.getItem(`${ATTACHMENT_PREFIX}${assignment.id}`)

    if (storedDataUrl) {
      const link = document.createElement('a')
      link.href = storedDataUrl
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return
    }

    const blob = buildFallbackPdfBlob(assignment)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName.toLowerCase().endsWith('.pdf') ? fileName : `${fileName}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  },
}
