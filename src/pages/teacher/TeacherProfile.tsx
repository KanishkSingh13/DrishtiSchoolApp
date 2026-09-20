import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { PermissionBadge } from '../../components/common/PermissionBadge'
import { useAuthStore } from '../../store/useAuthStore'
import { mockTeachers } from '../../data/mock/teachers'
import { User, Phone, Mail, BookOpen, ShieldCheck, School, Layers } from 'lucide-react'

export const TeacherProfile: React.FC = () => {
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails || mockTeachers[0]
  const perms = user?.permissions || teacher.permissions

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Profile"
        subtitle="Staff credentials, assigned subject faculties, and administrative permissions"
      />

      {/* Main Staff Header */}
      <Card className="p-6 bg-gradient-to-br from-white via-slate-50 to-orange-50/20 border-slate-200">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <img
            src={teacher.avatar}
            alt={teacher.name}
            className="h-24 w-24 rounded-3xl object-cover border-4 border-white shadow-md shadow-slate-200"
          />
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                Staff ID #{teacher.teacherId}
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {teacher.status}
              </span>
              {teacher.isClassTeacher && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                  Class Teacher ({teacher.classTeacherOf?.className}-{teacher.classTeacherOf?.section})
                </span>
              )}
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{teacher.name}</h2>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-400" /> {teacher.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-slate-400" /> {teacher.phone}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Permissions Matrix Card */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShieldCheck className="h-5 w-5 text-brand-500" />
          <h3 className="text-base font-extrabold text-slate-900">Active Module Permissions</h3>
        </div>
        <p className="text-xs text-slate-500">
          The permissions below are configured by the School Administrator and govern which actions you are authorized to perform.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <PermissionBadge label="Mark Attendance" isGranted={perms.canMarkAttendance} />
          <PermissionBadge label="Upload Assignments" isGranted={perms.canUploadAssignment} />
          <PermissionBadge label="Upload Exam Marks" isGranted={perms.canUploadExamMarks} />
          <PermissionBadge label="Upload Daily Homework" isGranted={perms.canUploadHomework} />
          <PermissionBadge label="Publish School Notices" isGranted={perms.canPublishNotice} />
          <PermissionBadge label="Manage Class Rosters" isGranted={!!perms.canManageClasses} />
        </div>
      </Card>

      {/* Assigned Subjects & Sections */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Layers className="h-5 w-5 text-brand-500" />
          <h3 className="text-base font-extrabold text-slate-900">Teaching Subject Assignments</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {teacher.subjectAssignments.map((assignment, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">
                  {assignment.subject}
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {assignment.className}-{assignment.section}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Regular Curriculum Period</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
