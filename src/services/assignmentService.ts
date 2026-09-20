import { Assignment, AssignmentStatus } from '../types'
import { mockAssignments } from '../data/mock/assignments'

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

export const assignmentService = {
  async getAssignments(statusFilter?: AssignmentStatus | 'ALL'): Promise<Assignment[]> {
    await new Promise((resolve) => setTimeout(resolve, 180))
    const list = getStoredAssignments()
    if (!statusFilter || statusFilter === 'ALL') {
      return list
    }
    return list.filter((a) => a.status === statusFilter)
  },

  async getAssignmentById(id: string): Promise<Assignment | null> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    const list = getStoredAssignments()
    return list.find((a) => a.id === id) || null
  },

  async submitAssignment(assignmentId: string, submission: { fileName: string; remarks?: string }): Promise<Assignment> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    const list = getStoredAssignments()
    const index = list.findIndex((a) => a.id === assignmentId)
    if (index === -1) throw new Error('Assignment not found')

    const updated: Assignment = {
      ...list[index],
      status: 'SUBMITTED',
      submissionDate: new Date().toISOString().split('T')[0],
      studentSubmission: {
        fileName: submission.fileName,
        submittedAt: new Date().toLocaleString(),
        remarks: submission.remarks,
      },
    }

    list[index] = updated
    saveAssignments(list)
    return updated
  },

  async createAssignment(newAssignment: Omit<Assignment, 'id' | 'uploadedDate' | 'status'> & { isDraft?: boolean }): Promise<Assignment> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    const list = getStoredAssignments()
    const created: Assignment = {
      ...newAssignment,
      id: `asg-${Date.now()}`,
      uploadedDate: new Date().toISOString().split('T')[0],
      status: 'PENDING',
    }
    list.unshift(created)
    saveAssignments(list)
    return created
  },
}
