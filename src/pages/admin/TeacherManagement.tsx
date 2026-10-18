import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SearchBar } from '../../components/common/SearchBar'
import { adminService } from '../../services/adminService'
import { TeacherProfile, SchoolSection } from '../../types'
import {
  Plus,
  Mail,
  Phone,
  BookOpen,
  Edit2,
  Trash2,
  ShieldCheck,
  Crown,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Users,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export const formatSectionShort = (className: string, sectionName: string): string => {
  const shortClass = className.replace(/^Class\s+/i, '')
  return `${shortClass}-${sectionName}`
}

export const TeacherManagement: React.FC = () => {
  const navigate = useNavigate()
  const [teachers, setTeachers] = useState<TeacherProfile[]>([])
  const [sections, setSections] = useState<SchoolSection[]>([])
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'ALL' | 'CLASS_TEACHER' | 'SUBJECT_TEACHER'>('ALL')

  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null>(null)
  const [deactivatingTeacher, setDeactivatingTeacher] = useState<TeacherProfile | null>(null)

  // Form fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [primarySubject, setPrimarySubject] = useState('Mathematics')
  const [classTeacherSelection, setClassTeacherSelection] = useState<string>('none') // 'none' or `${className}|${sectionName}`

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [teacherList, sectionList] = await Promise.all([
      adminService.getTeachers(),
      adminService.getSections(),
    ])
    setTeachers(teacherList)
    setSections(sectionList)
  }

  const handleOpenAdd = () => {
    setName('')
    setEmail('')
    setPhone('')
    setPrimarySubject('Mathematics')
    setClassTeacherSelection('none')
    setIsAddModalOpen(true)
  }

  const handleOpenEdit = (t: TeacherProfile) => {
    setEditingTeacher(t)
    setName(t.name)
    setEmail(t.email)
    setPhone(t.phone)
    setPrimarySubject(t.subjectAssignments[0]?.subject || 'Mathematics')
    if (t.isClassTeacher && t.classTeacherOf) {
      setClassTeacherSelection(`${t.classTeacherOf.className}|${t.classTeacherOf.section}`)
    } else {
      setClassTeacherSelection('none')
    }
  }

  const isClassTeacherSelected = classTeacherSelection !== 'none'
  const selectedSectionParts = isClassTeacherSelected ? classTeacherSelection.split('|') : []
  const selectedClassName = selectedSectionParts[0] || ''
  const selectedSectionName = selectedSectionParts[1] || ''
  const selectedShortCode = isClassTeacherSelected
    ? formatSectionShort(selectedClassName, selectedSectionName)
    : ''

  // Check if chosen section currently has another class teacher assigned
  const currentlyAssignedSection = isClassTeacherSelected
    ? sections.find(
        (s) =>
          s.className === selectedClassName &&
          s.sectionName === selectedSectionName &&
          s.classTeacherId &&
          s.classTeacherId !== editingTeacher?.id
      )
    : null

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !phone.trim()) {
      toast.error('Please enter name, email, and phone number')
      return
    }

    const isCT = classTeacherSelection !== 'none'
    let classTeacherOf: { className: string; section: string } | undefined = undefined
    if (isCT) {
      const [cls, sec] = classTeacherSelection.split('|')
      classTeacherOf = { className: cls, section: sec }
    }

    if (editingTeacher) {
      await adminService.updateTeacher(editingTeacher.id, {
        name,
        email,
        phone,
        isClassTeacher: isCT,
        classTeacherOf: isCT ? classTeacherOf : undefined,
        subjectAssignments: isCT && classTeacherOf
          ? [
              { subject: primarySubject, className: classTeacherOf.className, section: classTeacherOf.section },
              ...editingTeacher.subjectAssignments.filter(
                (s) =>
                  !(
                    s.className === classTeacherOf!.className &&
                    s.section === classTeacherOf!.section
                  )
              ),
            ]
          : editingTeacher.subjectAssignments,
      })
      toast.success('Teacher details & role updated successfully.', {
        description: isCT
          ? `${name} updated as Class Teacher for ${formatSectionShort(
              classTeacherOf!.className,
              classTeacherOf!.section
            )} with active perks.`
          : `${name} updated as Subject Teacher.`,
      })
      setEditingTeacher(null)
    } else {
      await adminService.addTeacher({
        teacherId: `TCH-2026-0${teachers.length + 1}`,
        name,
        email,
        phone,
        isClassTeacher: isCT,
        classTeacherOf: isCT ? classTeacherOf : undefined,
        subjectAssignments: [
          {
            subject: primarySubject,
            className: isCT ? classTeacherOf!.className : 'Class X',
            section: isCT ? classTeacherOf!.section : 'A',
          },
        ],
        avatar:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        status: 'Active',
        permissions: {
          canMarkAttendance: isCT,
          canUploadAssignment: true,
          canUploadExamMarks: true,
          canUploadHomework: isCT,
          canPublishNotice: isCT,
        },
      })
      toast.success('Faculty Member Registered!', {
        description: isCT
          ? `${name} registered as Class Teacher for ${formatSectionShort(
              classTeacherOf!.className,
              classTeacherOf!.section
            )} with daily attendance & homework perks enabled.`
          : `${name} registered as Subject Teacher.`,
      })
      setIsAddModalOpen(false)
    }
    loadData()
  }

  const handleDeactivate = async () => {
    if (!deactivatingTeacher) return
    await adminService.deleteTeacher(deactivatingTeacher.id)
    toast.success('Teacher account deactivated and removed from active roster.')
    loadData()
    setDeactivatingTeacher(null)
  }

  const filtered = teachers.filter((t) => {
    const q = search.toLowerCase()
    const matchesSearch =
      t.name.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.teacherId.toLowerCase().includes(q) ||
      (t.classTeacherOf &&
        formatSectionShort(t.classTeacherOf.className, t.classTeacherOf.section)
          .toLowerCase()
          .includes(q))

    if (!matchesSearch) return false

    if (filterType === 'CLASS_TEACHER') return t.isClassTeacher
    if (filterType === 'SUBJECT_TEACHER') return !t.isClassTeacher
    return true
  })

  const classTeacherCount = teachers.filter((t) => t.isClassTeacher).length
  const subjectTeacherCount = teachers.filter((t) => !t.isClassTeacher).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty & Teacher Directory"
        subtitle="Manage teaching staff roster, assign designated class teachers (X-A, IX-B), and configure role permissions"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Faculty Member
          </Button>
        }
      />

      {/* Admin Notice Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-brand-50/50 to-orange-50/40 border border-purple-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">Administrator Authority Controls</h3>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-200/80 text-purple-800">
                Admin Only
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              Class teacher designations and class-specific privileges (attendance rosters, section homework) are managed exclusively by Administrators and synchronised in the Supabase database.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-purple-700 shadow-xs">
            {classTeacherCount} Designated Class Teachers
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search teachers by name, email, staff ID or class section (e.g. X-A)..."
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl self-start sm:self-auto shrink-0">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({teachers.length})
          </button>
          <button
            onClick={() => setFilterType('CLASS_TEACHER')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'CLASS_TEACHER'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-purple-700 hover:bg-purple-50'
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            Class Teachers ({classTeacherCount})
          </button>
          <button
            onClick={() => setFilterType('SUBJECT_TEACHER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'SUBJECT_TEACHER'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Subject Teachers ({subjectTeacherCount})
          </button>
        </div>
      </div>

      {/* Teachers Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((t) => {
          const shortCode = t.classTeacherOf
            ? formatSectionShort(t.classTeacherOf.className, t.classTeacherOf.section)
            : ''

          return (
            <Card
              key={t.id}
              className={`p-4 sm:p-5 space-y-3 transition-all ${
                t.isClassTeacher
                  ? 'border-purple-200 hover:border-purple-300 bg-gradient-to-br from-white via-white to-purple-50/20'
                  : 'hover:border-brand-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="h-12 w-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    {t.isClassTeacher && (
                      <span
                        title={`Class Teacher of ${shortCode}`}
                        className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-white ring-2 ring-white shadow-xs"
                      >
                        <Crown className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                        {t.teacherId}
                      </span>
                      {t.isClassTeacher && t.classTeacherOf && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                          <Crown className="h-2.5 w-2.5 text-purple-700" />
                          {shortCode}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">{t.name}</h4>
                    <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                      <BookOpen className="h-3 w-3 text-slate-400" />
                      <span>{t.subjectAssignments[0]?.subject || 'Core Department'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(t)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors"
                    aria-label="Edit teacher"
                    title="Edit teacher & class assignment"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeactivatingTeacher(t)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label="Deactivate teacher"
                    title="Deactivate teacher"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Class Teacher Perks Badge Indicator */}
              {t.isClassTeacher && t.classTeacherOf ? (
                <div className="p-2 rounded-xl bg-purple-50/80 border border-purple-100 text-[11px] font-semibold text-purple-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 truncate">
                    <Sparkles className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                    <span>Class Teacher Perks Active ({shortCode})</span>
                  </div>
                  <span className="text-[10px] uppercase font-black bg-purple-200 text-purple-900 px-1.5 py-0.2 rounded">
                    Privileged
                  </span>
                </div>
              ) : (
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Subject Faculty Only (No section perks)</span>
                </div>
              )}

              <div className="space-y-1 text-xs text-slate-500 pt-1 border-t border-slate-100">
                <p className="flex items-center gap-1.5 truncate">
                  <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                  <span>{t.email}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                  <span>{t.phone}</span>
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Status: {t.status}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin/permissions')}
                  className="text-xs text-brand-600 p-0 h-auto font-bold"
                >
                  Permissions Matrix →
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
          <p className="text-sm font-bold text-slate-700">No teachers found matching your search</p>
          <p className="text-xs text-slate-400 mt-1">Try searching by a different name, staff ID, or class section like "X-A".</p>
        </div>
      )}

      {/* Add / Edit Teacher Modal */}
      <Modal
        isOpen={isAddModalOpen || !!editingTeacher}
        onClose={() => {
          setIsAddModalOpen(false)
          setEditingTeacher(null)
        }}
        title={editingTeacher ? 'Edit Faculty Member & Responsibilities' : 'Register New Faculty Member'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4 pt-1">
          <Input
            label="Full Name"
            placeholder="e.g. Ms. Anita Sharma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="email"
              label="Staff Email"
              placeholder="anita.sharma@drishti.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Contact Phone"
              placeholder="+91 98111 22334"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Primary Academic Department
            </label>
            <select
              value={primarySubject}
              onChange={(e) => setPrimarySubject(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="English Language & Lit">English Language & Lit</option>
              <option value="Social Science">Social Science</option>
              <option value="Hindi Course-A">Hindi Course-A</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Art & Design">Art & Design</option>
            </select>
          </div>

          {/* Class Teacher Designation Dropdown (X-A, IX-B, none, etc.) */}
          <div className="space-y-1.5 text-left pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Crown className="h-4 w-4 text-purple-600" />
                Class Teacher Responsibility
              </label>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                Admin Exclusive
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Designating a teacher as Class Teacher automatically unlocks class teacher perks (daily attendance roster marking & section homework publishing) for that section.
            </p>

            <select
              value={classTeacherSelection}
              onChange={(e) => setClassTeacherSelection(e.target.value)}
              className="h-11 w-full rounded-xl border border-purple-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-xs"
            >
              <option value="none">none — Not a Class Teacher (Subject Teacher Only)</option>
              {sections.map((sec) => {
                const shortCode = formatSectionShort(sec.className, sec.sectionName)
                const isCurrentlyAssigned =
                  sec.classTeacherName &&
                  (!editingTeacher || sec.classTeacherId !== editingTeacher.id)

                return (
                  <option
                    key={sec.id}
                    value={`${sec.className}|${sec.sectionName}`}
                  >
                    {shortCode} ({sec.className} - Section {sec.sectionName})
                    {isCurrentlyAssigned ? ` — Currently: ${sec.classTeacherName}` : ''}
                  </option>
                )
              })}
            </select>
          </div>

          {/* Live Class Teacher Perks Preview Banner */}
          {isClassTeacherSelected ? (
            <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 via-white to-brand-50/40 p-4 space-y-2.5 shadow-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-purple-800 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-purple-600" />
                  Class Teacher Perks Granted for {selectedShortCode}
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-600 text-white">
                  Perks Active
                </span>
              </div>

              <ul className="text-xs text-slate-700 space-y-1.5 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Daily Classroom Attendance:</strong> Authorized to take, edit and submit student attendance rosters for section {selectedShortCode}.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Daily Section Homework:</strong> Exclusive rights to post day-to-day notebook homework and announcements for {selectedShortCode}.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Official Circulars & Notices:</strong> Authority to publish announcements & school circulars.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Database Synchronization:</strong> Automatically written to Supabase <code className="font-mono text-purple-700 font-bold">teachers</code>, <code className="font-mono text-purple-700 font-bold">sections</code>, and <code className="font-mono text-purple-700 font-bold">profiles</code> tables.
                  </span>
                </li>
              </ul>

              {currentlyAssignedSection && (
                <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <span className="font-bold">Reassignment Alert:</span> Section {selectedShortCode} is currently assigned to <strong>{currentlyAssignedSection.classTeacherName}</strong>. Saving this will transfer class teacher leadership & privileges to {name || 'this teacher'}.
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-slate-400 shrink-0" />
              <span>Standard Subject Teacher permissions will be applied (Attendance & Section Homework restricted).</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => {
                setIsAddModalOpen(false)
                setEditingTeacher(null)
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {editingTeacher ? 'Save Changes & Perks' : 'Complete Staff Registration'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        isOpen={!!deactivatingTeacher}
        onClose={() => setDeactivatingTeacher(null)}
        onConfirm={handleDeactivate}
        title="Deactivate Faculty Account"
        message={`Are you sure you want to deactivate ${deactivatingTeacher?.name}? Their access credentials will be revoked immediately.`}
        confirmLabel="Deactivate Faculty"
        isDestructive={true}
      />
    </div>
  )
}
