import { Exam, ExamResult } from '../types'
import { mockUpcomingExams, mockPastResults } from '../data/mock/exams'
import { supabase } from '../lib/supabase'

const STORAGE_MARKS_KEY = 'drishti_exam_marks'
const STORAGE_EXAMS_KEY = 'drishti_scheduled_exams'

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

export const BOARD_CLASSES = ['Class X', 'Class XII', 'Class X & XII (CBSE Board)'] as const

export function isBoardClass(className: string): boolean {
  const normalized = className.trim().toLowerCase()
  return (
    normalized === 'class x' ||
    normalized === 'class xii' ||
    normalized === 'class x & xii (cbse board)'
  )
}

function parseGradeNumber(className: string): number | null {
  const match = className.trim().toLowerCase().match(/class\s+([ivx]+|\d+)/i)
  if (!match) return null
  const token = match[1].toLowerCase()
  if (ROMAN_GRADES[token]) return ROMAN_GRADES[token]
  const num = parseInt(token, 10)
  return isNaN(num) ? null : num
}

export function doesExamMatchClass(examClassName: string, studentClass: string): boolean {
  if (!examClassName || examClassName.trim().toLowerCase() === 'all classes') return true

  const cleanExam = examClassName.trim().toLowerCase()
  const cleanStudent = studentClass.trim().toLowerCase()

  if (cleanExam === cleanStudent) return true

  if (cleanExam === 'class x & xii (cbse board)') {
    return cleanStudent === 'class x' || cleanStudent === 'class xii'
  }

  if (cleanExam === 'class i to ix (mid term)') {
    const grade = parseGradeNumber(studentClass)
    return grade !== null && grade >= 1 && grade <= 9
  }

  // Handle multi-class ranges like "Class IX to XII" or comma/"&"-separated class lists safely
  const rangeMatch = cleanExam.match(/class\s+([ivx]+|\d+)\s+to\s+([ivx]+|\d+)/i)
  if (rangeMatch) {
    const start = ROMAN_GRADES[rangeMatch[1]] ?? parseInt(rangeMatch[1], 10)
    const end = ROMAN_GRADES[rangeMatch[2]] ?? parseInt(rangeMatch[2], 10)
    const studentGrade = parseGradeNumber(studentClass)
    if (start && end && studentGrade) {
      return studentGrade >= start && studentGrade <= end
    }
  }

  return false
}

function getStoredExams(): Exam[] {
  const saved = localStorage.getItem(STORAGE_EXAMS_KEY)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch {
      // fallback
    }
  }
  return [...mockUpcomingExams]
}

function saveStoredExams(list: Exam[]) {
  localStorage.setItem(STORAGE_EXAMS_KEY, JSON.stringify(list))
}

function calcGrade(percentage: number): string {
  if (percentage >= 91) return 'A1'
  if (percentage >= 81) return 'A2'
  if (percentage >= 71) return 'B1'
  if (percentage >= 61) return 'B2'
  if (percentage >= 51) return 'C1'
  if (percentage >= 41) return 'C2'
  if (percentage >= 33) return 'D'
  return 'E'
}

export interface ExamMarksSubmissionPayload {
  examName: string
  className: string
  section: string
  subject: string
  totalMarks: number
  entries: Array<{
    studentId: string
    rollNo: string
    studentName: string
    marks: number
  }>
}

export const examService = {
  async getUpcomingExams(): Promise<Exam[]> {
    try {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .order('start_date', { ascending: false })
        .order('created_at', { ascending: false })
      if (!error && data) {
        const list = data.map((row) => ({
          id: row.id,
          title: row.title,
          examType: row.exam_type as Exam['examType'],
          startDate: row.start_date,
          endDate: row.end_date,
          className: row.class_name,
          subjects: Array.isArray(row.subjects)
            ? [...row.subjects].sort((a, b) => (a.date || '').localeCompare(b.date || ''))
            : [],
        }))
        if (list.length > 0) {
          saveStoredExams(list)
          return list
        }
      }
    } catch (err) {
      console.warn('Failed to load exams from Supabase, using local fallback:', err)
    }
    return [...getStoredExams()].sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))
  },

  async createExam(data: Omit<Exam, 'id'>): Promise<Exam> {
    if (data.examType === 'Pre-Board' && !isBoardClass(data.className)) {
      throw new Error('Pre-Board examinations can only be scheduled for board classes (Class X and Class XII).')
    }

    const id = `ex-${Date.now()}`

    const { error } = await supabase.from('exams').insert({
      id,
      title: data.title,
      exam_type: data.examType,
      start_date: data.startDate,
      end_date: data.endDate,
      class_name: data.className,
      subjects: data.subjects,
    })

    if (error) {
      console.warn('Failed to insert exam in Supabase:', error)
      throw new Error(`Database error while saving exam: ${error.message}`)
    }

    const newExam: Exam = {
      ...data,
      id,
    }

    const current = getStoredExams()
    current.unshift(newExam)
    saveStoredExams(current)
    return newExam
  },

  async deleteExam(id: string): Promise<void> {
    const { error } = await supabase.from('exams').delete().eq('id', id)
    if (error) {
      console.warn('Failed to delete exam from Supabase:', error)
      throw new Error(`Database error while deleting exam: ${error.message}`)
    }

    const current = getStoredExams().filter((e) => e.id !== id)
    saveStoredExams(current)
  },

  async getPastResults(): Promise<ExamResult[]> {
    try {
      const { data, error } = await supabase.from('exam_results').select('*').order('date', { ascending: false })
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          examName: row.exam_name,
          subject: row.subject,
          date: row.date,
          marksObtained: Number(row.marks_obtained),
          totalMarks: Number(row.total_marks),
          percentage: Number(row.percentage),
          grade: row.grade,
          remarks: row.remarks || undefined,
        }))
      }
    } catch (err) {
      console.warn('Failed to load exam results from Supabase, using mock:', err)
    }
    return [...mockPastResults]
  },

  async saveExamMarksDraft(payload: ExamMarksSubmissionPayload): Promise<{ success: boolean; message: string }> {
    localStorage.setItem(
      `${STORAGE_MARKS_KEY}_draft_${payload.className}_${payload.section}_${payload.subject}`,
      JSON.stringify(payload)
    )
    return { success: true, message: 'Marks entry draft saved.' }
  },

  async submitExamMarks(payload: ExamMarksSubmissionPayload): Promise<{ success: boolean; message: string }> {
    const date = new Date().toISOString().split('T')[0]

    const rows = payload.entries.map((entry) => {
      const percentage = Math.round((entry.marks / payload.totalMarks) * 100)
      const grade = calcGrade(percentage)
      return {
        id: `res-${Date.now()}-${entry.studentId}`,
        student_id: entry.studentId,
        exam_name: payload.examName,
        subject: payload.subject,
        date,
        marks_obtained: entry.marks,
        total_marks: payload.totalMarks,
        percentage,
        grade,
        remarks: null,
      }
    })

    try {
      const { error } = await supabase.from('exam_results').insert(rows)
      if (error) {
        console.warn('Supabase exam_results insert error:', error.message)
      }
    } catch (err) {
      console.warn('Failed to submit exam marks to Supabase:', err)
    }

    localStorage.setItem(
      `${STORAGE_MARKS_KEY}_${payload.className}_${payload.section}_${payload.subject}`,
      JSON.stringify(payload)
    )
    localStorage.removeItem(
      `${STORAGE_MARKS_KEY}_draft_${payload.className}_${payload.section}_${payload.subject}`
    )

    return {
      success: true,
      message: `Marks for ${payload.subject} (${payload.className}-${payload.section}) submitted successfully!`,
    }
  },
}
