import { Exam, ExamResult } from '../types'
import { mockUpcomingExams, mockPastResults } from '../data/mock/exams'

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

export const examService = {
  async getUpcomingExams(): Promise<Exam[]> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    return [...mockUpcomingExams]
  },

  async getPastResults(): Promise<ExamResult[]> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    return [...mockPastResults]
  },

  async saveExamMarksDraft(payload: ExamMarksSubmissionPayload): Promise<{ success: boolean; message: string }> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    localStorage.setItem(
      `${STORAGE_MARKS_KEY}_draft_${payload.className}_${payload.section}_${payload.subject}`,
      JSON.stringify(payload)
    )
    return { success: true, message: 'Marks entry draft saved.' }
  },

  async submitExamMarks(payload: ExamMarksSubmissionPayload): Promise<{ success: boolean; message: string }> {
    await new Promise((resolve) => setTimeout(resolve, 350))
    localStorage.setItem(
      `${STORAGE_MARKS_KEY}_${payload.className}_${payload.section}_${payload.subject}`,
      JSON.stringify(payload)
    )
    return {
      success: true,
      message: `Marks for ${payload.subject} (${payload.className}-${payload.section}) submitted successfully!`,
    }
  },
}
