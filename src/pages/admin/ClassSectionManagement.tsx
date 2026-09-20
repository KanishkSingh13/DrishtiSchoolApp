import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { adminService } from '../../services/adminService'
import { SchoolClass, SchoolSection, SchoolSubject, TeacherProfile } from '../../types'
import { Layers, Plus, BookOpen, Users, UserCheck, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export const ClassSectionManagement: React.FC = () => {
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [sections, setSections] = useState<SchoolSection[]>([])
  const [subjects, setSubjects] = useState<SchoolSubject[]>([])
  const [teachers, setTeachers] = useState<TeacherProfile[]>([])

  // Modal states
  const [isAssignTeacherOpen, setIsAssignTeacherOpen] = useState(false)
  const [isAssignSubjectTeacherOpen, setIsAssignSubjectTeacherOpen] = useState(false)
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false)

  // Assignment form states
  const [selectedClassName, setSelectedClassName] = useState('Class X')
  const [selectedSectionName, setSelectedSectionName] = useState('A')
  const [selectedTeacherId, setSelectedTeacherId] = useState('t-201')
  const [selectedSubjectName, setSelectedSubjectName] = useState('Mathematics')

  // Add subject state
  const [newSubjectName, setNewSubjectName] = useState('')
  const [newSubjectCode, setNewSubjectCode] = useState('')

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    const [cls, secs, subs, tchs] = await Promise.all([
      adminService.getClasses(),
      adminService.getSections(),
      adminService.getSubjects(),
      adminService.getTeachers(),
    ])
    setClasses(cls)
    setSections(secs)
    setSubjects(subs)
    setTeachers(tchs)
  }

  const handleAssignClassTeacher = async (e: React.FormEvent) => {
    e.preventDefault()
    await adminService.assignClassTeacher(selectedClassName, selectedSectionName, selectedTeacherId)
    const teacher = teachers.find((t) => t.id === selectedTeacherId)
    toast.success('Class Teacher Assigned!', {
      description: `${teacher?.name} is now the official Class Teacher of ${selectedClassName}-${selectedSectionName}. Attendance & homework permissions updated.`,
    })
    setIsAssignTeacherOpen(false)
    loadAll()
  }

  const handleAssignSubjectTeacher = async (e: React.FormEvent) => {
    e.preventDefault()
    await adminService.assignSubjectTeacher(
      selectedTeacherId,
      selectedSubjectName,
      selectedClassName,
      selectedSectionName
    )
    const teacher = teachers.find((t) => t.id === selectedTeacherId)
    toast.success('Subject Faculty Assigned!', {
      description: `${teacher?.name} has been assigned to teach ${selectedSubjectName} to ${selectedClassName}-${selectedSectionName}.`,
    })
    setIsAssignSubjectTeacherOpen(false)
    loadAll()
  }

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubjectName || !newSubjectCode) return
    const newSub: SchoolSubject = {
      id: `sub-${Date.now()}`,
      name: newSubjectName,
      code: newSubjectCode,
      category: 'Core',
    }
    setSubjects([...subjects, newSub])
    toast.success(`Subject "${newSubjectName}" added to curriculum.`)
    setIsAddSubjectOpen(false)
    setNewSubjectName('')
    setNewSubjectCode('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes, Sections & Faculty Allocation"
        subtitle="Manage academic sections, assign designated class teachers, and configure subject allocations"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAssignSubjectTeacherOpen(true)}
              leftIcon={<BookOpen className="h-4 w-4 text-brand-500" />}
            >
              Assign Subject Teacher
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAssignTeacherOpen(true)}
              leftIcon={<UserCheck className="h-4 w-4" />}
            >
              Assign Class Teacher
            </Button>
          </div>
        }
      />

      {/* Classes & Sections Matrix */}
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">Academic Sections Roster</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((sec) => (
            <Card key={sec.id} className="p-4 sm:p-5 space-y-3 hover:border-brand-200 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-lg font-black text-slate-900">
                    {sec.className} - Section {sec.sectionName}
                  </h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>{sec.studentCount} Students Active</span>
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700">
                  {sec.className.split(' ')[1]}-{sec.sectionName}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Designated Class Teacher
                </span>
                <p className="text-sm font-bold text-brand-600 flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-brand-500" />
                  <span>{sec.classTeacherName || 'Not Assigned'}</span>
                </p>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-slate-400">Curriculum: CBSE Core</span>
                <button
                  onClick={() => {
                    setSelectedClassName(sec.className)
                    setSelectedSectionName(sec.sectionName)
                    setIsAssignTeacherOpen(true)
                  }}
                  className="font-bold text-brand-600 hover:underline"
                >
                  Change Teacher
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Curriculum Subjects */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">Registered Curriculum Subjects</h3>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAddSubjectOpen(true)}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Subject
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {subjects.map((sub) => (
            <div key={sub.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">{sub.code}</span>
              <p className="text-sm font-bold text-slate-900">{sub.name}</p>
              <span className="inline-block text-[10px] font-semibold text-slate-600 bg-slate-200/70 px-1.5 py-0.2 rounded">
                {sub.category}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Assign Class Teacher Modal */}
      <Modal
        isOpen={isAssignTeacherOpen}
        onClose={() => setIsAssignTeacherOpen(false)}
        title="Assign Class Teacher"
        description="Designate class teacher for section attendance and daily homework management"
        size="md"
      >
        <form onSubmit={handleAssignClassTeacher} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Class</label>
              <select
                value={selectedClassName}
                onChange={(e) => setSelectedClassName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="Class IX">Class IX</option>
                <option value="Class X">Class X</option>
                <option value="Class XI">Class XI</option>
                <option value="Class XII">Class XII</option>
              </select>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Section</label>
              <select
                value={selectedSectionName}
                onChange={(e) => setSelectedSectionName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Faculty Educator
            </label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.teacherId}) - {t.subjectAssignments[0]?.subject || 'Faculty'}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
            Assigning a teacher as Class Teacher automatically bestows attendance-marking rights and homework-posting access for this section.
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAssignTeacherOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Confirm Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Subject Teacher Modal */}
      <Modal
        isOpen={isAssignSubjectTeacherOpen}
        onClose={() => setIsAssignSubjectTeacherOpen(false)}
        title="Assign Subject Faculty"
        description="Allocate subject teachers to classes and sections"
        size="md"
      >
        <form onSubmit={handleAssignSubjectTeacher} className="space-y-4 pt-1">
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Faculty Teacher</label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.teacherId})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Subject</label>
            <select
              value={selectedSubjectName}
              onChange={(e) => setSelectedSubjectName(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Class</label>
              <select
                value={selectedClassName}
                onChange={(e) => setSelectedClassName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="Class IX">Class IX</option>
                <option value="Class X">Class X</option>
                <option value="Class XI">Class XI</option>
                <option value="Class XII">Class XII</option>
              </select>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Section</label>
              <select
                value={selectedSectionName}
                onChange={(e) => setSelectedSectionName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAssignSubjectTeacherOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Assign Subject
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Subject Modal */}
      <Modal
        isOpen={isAddSubjectOpen}
        onClose={() => setIsAddSubjectOpen(false)}
        title="Add Curriculum Subject"
        size="sm"
      >
        <form onSubmit={handleAddSubject} className="space-y-4 pt-1">
          <Input
            label="Subject Title"
            placeholder="e.g. Environmental Studies"
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            required
          />
          <Input
            label="Subject Code"
            placeholder="e.g. EVS-108"
            value={newSubjectCode}
            onChange={(e) => setNewSubjectCode(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAddSubjectOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Add Subject
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
