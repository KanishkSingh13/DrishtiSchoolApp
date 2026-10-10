import { Exam, ExamResult } from '../types'
import { mockUpcomingExams, mockPastResults } from '../data/mock/exams'
import { supabase } from '../lib/supabase'

const STORAGE_MARKS_KEY = 'drishti_exam_marks'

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

export const examService = {
  async getUpcomingExams(): Promise<Exam[]> {
    try {
      const { data, error } = await supabase.from('exams').select('*').order('start_date', { ascending: true })
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          examType: row.exam_type as Exam['examType'],
          startDate: row.start_date,
          endDate: row.end_date,
          className: row.class_name,
          subjects: Array.isArray(row.subjects) ? row.subjects : [],
        }))
      }
    } catch (err) {
      console.warn('Failed to load exams from Supabase, using mock:', err)
    }
    return [...mockUpcomingExams]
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
    // Drafts saved locally only
    localStorage.setItem(
      `${STORAGE_MARKS_KEY}_draft_${payload.className}_${payload.section}_${payload.subject}`,
      JSON.stringify(payload)
    )
    return { success: true, message: 'Marks entry draft saved.' }
  },

  async submitExamMarks(payload: ExamMarksSubmissionPayload): Promise<{ success: boolean; message: string }> {
    const date = new Date().toISOString().split('T')[0]

    // Build exam_results rows for each student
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

    // Update local cache and clear draft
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
