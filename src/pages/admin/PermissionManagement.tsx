import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { PermissionBadge } from '../../components/common/PermissionBadge'
import { adminService } from '../../services/adminService'
import { useAuthStore } from '../../store/useAuthStore'
import { TeacherProfile, TeacherPermissions } from '../../types'
import { ShieldCheck, Check, X, User, BookOpen, Layers, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

export const PermissionManagement: React.FC = () => {
  const { updateTeacherPermissions: syncStorePermissions } = useAuthStore()
  const [teachers, setTeachers] = useState<TeacherProfile[]>([])
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('t-201')

  useEffect(() => {
    adminService.getTeachers().then((list) => {
      setTeachers(list)
      if (list.length > 0 && !selectedTeacherId) {
        setSelectedTeacherId(list[0].id)
      }
    })
  }, [])

  const selectedTeacher = teachers.find((t) => t.id === selectedTeacherId) || teachers[0]

  const handleTogglePermission = async (key: keyof TeacherPermissions) => {
    if (!selectedTeacher) return

    const updatedPermissions: TeacherPermissions = {
      ...selectedTeacher.permissions,
      [key]: !selectedTeacher.permissions[key],
    }

    const updatedTeacher = await adminService.updateTeacherPermissions(
      selectedTeacher.id,
      updatedPermissions
    )

    setTeachers((prev) =>
      prev.map((t) => (t.id === updatedTeacher.id ? updatedTeacher : t))
    )

    syncStorePermissions(updatedPermissions)

    toast.success('Permission Policy Updated', {
      description: `${key} is now ${
        updatedPermissions[key] ? 'GRANTED' : 'REVOKED'
      } for ${selectedTeacher.name}.`,
    })
  }

  if (!selectedTeacher) {
    return <div className="p-8 text-center text-slate-400">Loading permission policies...</div>
  }

  const permissionItems: Array<{
    key: keyof TeacherPermissions
    label: string
    description: string
  }> = [
    {
      key: 'canMarkAttendance',
      label: 'Mark Daily Attendance',
      description: 'Authorized to register classroom attendance, submit student rosters, and log leaves.',
    },
    {
      key: 'canUploadAssignment',
      label: 'Upload Student Assignments',
      description: 'Permitted to assign subject worksheets, exercises, deadlines, and download submissions.',
    },
    {
      key: 'canUploadExamMarks',
      label: 'Enter Assessment & Exam Marks',
      description: 'Granted access to input unit test and periodic assessment scores for grade compilation.',
    },
    {
      key: 'canUploadHomework',
      label: 'Upload Daily Section Homework',
      description: 'Restricted action to post day-to-day notebook tasks for the assigned section.',
    },
    {
      key: 'canPublishNotice',
      label: 'Publish Official Notices & Circulars',
      description: 'Authority to broadcast circulars, event registrations, and notices to student feeds.',
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Access & Permissions Matrix"
        subtitle="Configure role-based action privileges and feature visibility for school teachers"
      />

      {/* Teacher Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {teachers.map((t) => {
          const isSelected = t.id === selectedTeacherId
          return (
            <button
              key={t.id}
              onClick={() => setSelectedTeacherId(t.id)}
              className={`flex items-center gap-3 p-2.5 sm:px-4 sm:py-3 rounded-2xl transition-all shrink-0 border ${
                isSelected
                  ? 'bg-brand-500 text-white border-brand-500 shadow-md'
                  : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <img
                src={t.avatar}
                alt={t.name}
                className="h-8 w-8 rounded-xl object-cover border border-white/40 shrink-0"
              />
              <div className="text-left">
                <p className="text-xs sm:text-sm font-extrabold truncate">{t.name}</p>
                <p className={`text-[10px] ${isSelected ? 'text-orange-100' : 'text-slate-400'}`}>
                  {t.teacherId}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected Teacher Overview Card */}
      <Card className="p-5 sm:p-6 bg-gradient-to-r from-slate-50 to-orange-50/20 border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={selectedTeacher.avatar}
              alt={selectedTeacher.name}
              className="h-16 w-16 rounded-2xl object-cover border-2 border-slate-200 shadow-sm"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">{selectedTeacher.name}</h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                  {selectedTeacher.teacherId}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {selectedTeacher.email} • {selectedTeacher.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedTeacher.isClassTeacher ? (
              <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
                Class Teacher of {selectedTeacher.classTeacherOf?.className}-{selectedTeacher.classTeacherOf?.section}
              </span>
            ) : (
              <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600">
                Subject Teacher Only
              </span>
            )}
          </div>
        </div>

        {/* Assigned Classes */}
        <div className="pt-3 border-t border-slate-200/80">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Subject Teaching Assignments:
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedTeacher.subjectAssignments.map((sub, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800"
              >
                <BookOpen className="h-3.5 w-3.5 text-brand-500" />
                <span>{sub.subject} → {sub.className}-{sub.section}</span>
              </span>
            ))}
          </div>
        </div>
      </Card>

      {/* Permission Toggles Matrix */}
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">Configured Module Privileges</h3>

        <div className="grid grid-cols-1 gap-3">
          {permissionItems.map((item) => {
            const isGranted = selectedTeacher.permissions[item.key]

            return (
              <Card
                key={item.key}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-brand-200 transition-all"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">{item.label}</h4>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        isGranted
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {isGranted ? 'Granted' : 'Revoked'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 max-w-xl">{item.description}</p>
                </div>

                {/* Toggle Button */}
                <button
                  type="button"
                  onClick={() => handleTogglePermission(item.key)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${
                    isGranted ? 'bg-brand-500' : 'bg-slate-200'
                  }`}
                  role="switch"
                  aria-checked={isGranted}
                  aria-label={`Toggle ${item.label}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      isGranted ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
