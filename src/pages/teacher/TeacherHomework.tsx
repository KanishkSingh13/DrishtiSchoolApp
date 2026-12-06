import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DateInput } from '../../components/ui/DateInput'
import { Modal } from '../../components/ui/Modal'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { HomeworkCard } from '../../components/cards/HomeworkCard'
import { homeworkService } from '../../services/homeworkService'
import { mockHomework } from '../../data/mock/homework'
import { useAuthStore } from '../../store/useAuthStore'
import { DailyHomework } from '../../types'
import { Plus, Lock, Calendar } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

export const TeacherHomework: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails

  const isClassTeacher = teacher?.isClassTeacher || user?.permissions?.canUploadHomework

  const [homeworkList, setHomeworkList] = useState<DailyHomework[]>(mockHomework)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Form State
  const [date, setDate] = useState('2026-09-21')
  const [subject, setSubject] = useState('Mathematics')
  const [task, setTask] = useState('')
  const [attachmentName, setAttachmentName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isClassTeacher) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 mb-4 shadow-sm">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Class Teacher Authorization Required</h2>
        <p className="text-sm text-slate-500 max-w-md mt-1 mb-6">
          Daily Section Homework is uploaded exclusively by designated Class Teachers for their assigned section. Subject teachers submit subject assignments via the Assignments module.
        </p>
        <Button variant="primary" onClick={() => navigate('/teacher/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    )
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!task.trim()) {
      toast.error('Please enter the homework task description')
      return
    }

    setIsSubmitting(true)
    try {
      const updatedDaily = await homeworkService.uploadHomework({
        date,
        className: teacher?.classTeacherOf?.className || 'Class X',
        section: teacher?.classTeacherOf?.section || 'A',
        teacherName: teacher?.name || user?.name || 'Class Teacher',
        items: [
          {
            subject,
            task,
            attachmentName: attachmentName ? `${attachmentName}.pdf` : undefined,
          },
        ],
      })

      // Update UI list
      setHomeworkList((prev) => {
        const idx = prev.findIndex((h) => h.date === date)
        if (idx >= 0) {
          const updated = [...prev]
          updated[idx] = updatedDaily
          return updated
        }
        return [updatedDaily, ...prev]
      })

      setIsModalOpen(false)
      setTask('')
      setAttachmentName('')
      toast.success('Homework Posted!', {
        description: `Task for ${subject} added to section ${teacher?.classTeacherOf?.className}-${teacher?.classTeacherOf?.section} on ${date}.`,
      })
    } catch (err: any) {
      toast.error('Failed to upload homework', { description: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Class Daily Homework"
        subtitle={`Class Teacher Console • ${teacher?.classTeacherOf?.className || 'Class X'}-${teacher?.classTeacherOf?.section || 'A'}`}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Upload Daily Homework
          </Button>
        }
      />

      {/* Class Section Info Banner */}
      <Card className="p-4 bg-gradient-to-r from-orange-50 to-brand-50/40 border-brand-200 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700 bg-brand-100 px-2 py-0.5 rounded-full">
            Class Teacher Responsibility
          </span>
          <h3 className="text-base font-extrabold text-slate-900 mt-1">
            {teacher?.classTeacherOf?.className} - Section {teacher?.classTeacherOf?.section}
          </h3>
          <p className="text-xs text-slate-600">
            You compile and publish daily homework tasks for all subjects to students and parents.
          </p>
        </div>
      </Card>

      {/* Date-Grouped Homework View */}
      <div className="space-y-6">
        {homeworkList.map((day) => (
          <div key={day.date} className="space-y-3">
            <div className="flex items-center justify-between bg-slate-100/80 px-4 py-2.5 rounded-2xl border border-slate-200/60">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-brand-500" />
                <span className="text-sm font-extrabold text-slate-900">{formatDateDDMMYYYY(day.date)}</span>
                <span className="text-xs text-slate-500">• {day.items.length} Subject Tasks</span>
              </div>
            </div>

            <div className="space-y-2">
              {day.items.map((item) => (
                <HomeworkCard key={item.id} item={item} readOnly={true} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Upload Homework Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload Daily Homework"
        description={`For ${teacher?.classTeacherOf?.className}-${teacher?.classTeacherOf?.section}`}
        size="md"
      >
        <form onSubmit={handleUpload} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DateInput
              label="Homework Date"
              value={date}
              onChange={setDate}
              required
            />

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English Language & Lit">English Language & Lit</option>
                <option value="Social Science">Social Science</option>
                <option value="Hindi Course-A">Hindi Course-A</option>
                <option value="Information Technology">Information Technology</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Homework Description & Questions
            </label>
            <textarea
              rows={4}
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g. Complete Exercise 4.2 questions 1 to 6 in homework notebook..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              required
            />
          </div>

          <Input
            label="Reference Attachment File Name (Optional)"
            placeholder="e.g. Chapter_4_Formula_Sheet"
            value={attachmentName}
            onChange={(e) => setAttachmentName(e.target.value)}
            rightIcon={<span className="text-xs text-slate-400">.pdf</span>}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
              Publish to Section
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
