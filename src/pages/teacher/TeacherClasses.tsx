import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { SearchBar } from '../../components/common/SearchBar'
import { StudentCard } from '../../components/cards/StudentCard'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { mockStudents } from '../../data/mock/students'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { useAuthStore } from '../../store/useAuthStore'
import { StudentProfile } from '../../types'
import { Users, Phone, Mail, Calendar, MapPin, Heart, Shield, BookOpen } from 'lucide-react'

export const TeacherClasses: React.FC = () => {
  const { user } = useAuthStore()
  const teacher = user?.teacherDetails

  const assignedSections = teacher?.subjectAssignments || [
    { className: 'Class X', section: 'A', subject: 'Mathematics' },
    { className: 'Class X', section: 'B', subject: 'Mathematics' },
    { className: 'Class IX', section: 'C', subject: 'Mathematics' },
  ]

  const [selectedSectionIdx, setSelectedSectionIdx] = useState(0)
  const [search, setSearch] = useState('')
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(null)

  const currentSection = assignedSections[selectedSectionIdx] || assignedSections[0]

  const filteredStudents = mockStudents.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNo.includes(search) ||
      s.studentId.toLowerCase().includes(search.toLowerCase())
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Class Rosters & Students"
        subtitle="Manage student directories, contact guardians, and review attendance records"
      />

      {/* Section Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {assignedSections.map((sec, idx) => {
          const isSelected = idx === selectedSectionIdx
          return (
            <button
              key={idx}
              onClick={() => setSelectedSectionIdx(idx)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                isSelected
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>{sec.className}-{sec.section}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {sec.subject}
              </span>
            </button>
          )
        })}
      </div>

      {/* Section Summary Strip */}
      <Card className="p-4 bg-gradient-to-r from-slate-50 to-orange-50/30 border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900">
              {currentSection.className} - Section {currentSection.section}
            </h3>
            {teacher?.classTeacherOf?.className === currentSection.className &&
              teacher?.classTeacherOf?.section === currentSection.section && (
                <span className="text-[10px] font-extrabold uppercase bg-brand-500 text-white px-2 py-0.5 rounded-full">
                  You are Class Teacher
                </span>
              )}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Subject Taught: <span className="text-slate-800 font-bold">{currentSection.subject}</span> • Class Teacher: <span className="text-slate-800 font-bold">{teacher?.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800 shadow-xs">
            {filteredStudents.length} Students Enrolled
          </span>
        </div>
      </Card>

      {/* Search Input */}
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder={`Search student name or roll number in ${currentSection.className}-${currentSection.section}...`}
      />

      {/* Student Cards Roster */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredStudents.map((student) => (
          <StudentCard
            key={student.id}
            student={student}
            onClick={() => setActiveStudent(student)}
          />
        ))}
      </div>

      {/* Student Details Dialog */}
      {activeStudent && (
        <Modal
          isOpen={!!activeStudent}
          onClose={() => setActiveStudent(null)}
          title="Student Roster Information"
          size="md"
        >
          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-4 pb-3 border-b border-slate-100">
              <img
                src={activeStudent.avatar}
                alt={activeStudent.name}
                className="h-16 w-16 rounded-2xl object-cover border border-slate-200 shadow-sm"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                    Roll #{activeStudent.rollNo}
                  </span>
                  <span className="text-xs text-slate-400">ID: {activeStudent.studentId}</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">{activeStudent.name}</h3>
                <p className="text-xs text-slate-500">
                  {activeStudent.className} • Section {activeStudent.section}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-slate-400 font-semibold text-[11px]">Guardian Name</span>
                <p className="font-bold text-slate-900 text-sm">{activeStudent.parentName}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-slate-400 font-semibold text-[11px]">Primary Phone</span>
                <p className="font-bold text-slate-900 text-sm flex items-center gap-1">
                  <Phone className="h-3 w-3 text-slate-400" /> {activeStudent.parentPhone}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-slate-400 font-semibold text-[11px]">Attendance Rate</span>
                <p className="font-bold text-emerald-600 text-sm">{activeStudent.attendanceRate}%</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-slate-400 font-semibold text-[11px]">Date of Birth</span>
                <p className="font-bold text-slate-900 text-sm flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-slate-400" /> {formatDateDDMMYYYY(activeStudent.dob)}
                </p>
              </div>
            </div>

            {activeStudent.address && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs space-y-1">
                <span className="text-slate-400 font-semibold text-[11px] flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> Address
                </span>
                <p className="text-slate-700 leading-relaxed">{activeStudent.address}</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setActiveStudent(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  window.location.href = `tel:${activeStudent.parentPhone}`
                }}
                leftIcon={<Phone className="h-4 w-4" />}
              >
                Call Guardian
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
