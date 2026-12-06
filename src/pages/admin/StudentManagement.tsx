import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DateInput } from '../../components/ui/DateInput'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SearchBar } from '../../components/common/SearchBar'
import { StudentCard } from '../../components/cards/StudentCard'
import { EmptyState } from '../../components/common/EmptyState'
import { AvatarUpload } from '../../components/common/AvatarUpload'
import { adminService } from '../../services/adminService'
import { StudentProfile, SchoolClass, SchoolSection } from '../../types'
import { Plus, Users, KeyRound, Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

// Returns only the initialised sections for a class.
// For senior classes (XI & XII), returns the stream-section combo (e.g. ['Non-Med A'])
export const getAvailableSectionsForClass = (
  targetClassName: string,
  classes: SchoolClass[],
  allSections: SchoolSection[]
): string[] => {
  const isSenior = targetClassName === 'Class XI' || targetClassName === 'Class XII'
  const matchingSections = allSections.filter((s) => s.className === targetClassName)

  if (matchingSections.length > 0) {
    if (isSenior) {
      return matchingSections.map((s) =>
        s.stream ? `${s.stream} ${s.sectionName}` : s.sectionName
      )
    }
    return matchingSections.map((s) => s.sectionName)
  }

  // Fallback to class configuration if allSections is not yet populated
  const cls = classes.find((c) => c.name === targetClassName)
  if (!cls) return []
  return cls.sections || []
}

// Generates the next sequential unique student ID without collisions
export const generateNextStudentId = (existingStudents: StudentProfile[]): string => {
  let maxNum = 105
  existingStudents.forEach((s) => {
    const match = s.studentId?.match(/STU-\d+-(\d+)/i)
    if (match) {
      const num = parseInt(match[1], 10)
      if (num > maxNum) maxNum = num
    }
  })
  return `STU-2026-${maxNum + 1}`
}

// Computes the next available roll number in a specific class and section (no limit)
export const getNextRollForClassSection = (
  targetClass: string,
  targetSection: string,
  existingStudents: StudentProfile[]
): string => {
  const classSecStudents = existingStudents.filter(
    (s) => s.className === targetClass && s.section === targetSection
  )
  let maxRoll = 0
  classSecStudents.forEach((s) => {
    const num = parseInt(s.rollNo, 10)
    if (!isNaN(num) && num > maxRoll) maxRoll = num
  })
  return `${maxRoll + 1}`
}

export const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<StudentProfile[]>([])
  const [availableClasses, setAvailableClasses] = useState<SchoolClass[]>([])
  const [availableSections, setAvailableSections] = useState<SchoolSection[]>([])
  const [search, setSearch] = useState('')
  const [selectedClass, setSelectedClass] = useState('ALL')
  const [selectedSection, setSelectedSection] = useState('ALL')

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<StudentProfile | null>(null)
  const [deletingStudent, setDeletingStudent] = useState<StudentProfile | null>(null)

  // Form fields
  const [name, setName] = useState('')
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('student123')
  const [showPassword, setShowPassword] = useState(false)
  const [credentialsLoading, setCredentialsLoading] = useState(false)
  const [avatar, setAvatar] = useState('/default-avatar.png')
  const [avatarModalStudent, setAvatarModalStudent] = useState<StudentProfile | null>(null)
  const [quickAvatar, setQuickAvatar] = useState('/default-avatar.png')
  const [rollNo, setRollNo] = useState('')
  const [className, setClassName] = useState('Class X')
  const [section, setSection] = useState('A')
  const [dob, setDob] = useState('2010-05-12')
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [parentName, setParentName] = useState('')
  const [parentPhone, setParentPhone] = useState('')
  const [address, setAddress] = useState('')

  useEffect(() => {
    loadStudents()
  }, [])

  const loadStudents = async () => {
    const [list, classList, sectionList] = await Promise.all([
      adminService.getStudents(),
      adminService.getClasses(),
      adminService.getSections(),
    ])
    setStudents(list)
    setAvailableClasses(classList)
    setAvailableSections(sectionList)
  }

  const handleOpenAdd = () => {
    const defaultCls = selectedClass !== 'ALL'
      ? selectedClass
      : (availableClasses.find((c) => c.name === 'Class X')?.name || availableClasses[0]?.name || 'Class X')
    const isSenior = defaultCls === 'Class XI' || defaultCls === 'Class XII'
    const initialSecs = getAvailableSectionsForClass(defaultCls, availableClasses, availableSections)
    const defaultSec = selectedSection !== 'ALL'
      ? selectedSection
      : (initialSecs[0] ?? (isSenior ? 'Non-Med A' : 'A'))

    const nextRoll = getNextRollForClassSection(defaultCls, defaultSec, students)
    const nextLogin = `student_${Date.now().toString().slice(-5)}`

    setName('')
    setRollNo(nextRoll)
    setLoginId(nextLogin)
    setPassword('student123')
    setAvatar('/default-avatar.png')
    setClassName(defaultCls)
    setSection(defaultSec)
    setDob('2010-05-12')
    setGender('Male')
    setParentName('')
    setParentPhone('')
    setAddress('')
    setIsAddModalOpen(true)
  }

  const handleOpenEdit = async (student: StudentProfile) => {
    setEditingStudent(student)
    setName(student.name)
    setLoginId(student.loginId || '')
    setPassword(student.password || '')
    setShowPassword(false)
    setAvatar(student.avatar || '/default-avatar.png')
    setRollNo(student.rollNo)
    setClassName(student.className)
    setSection(student.section)
    setDob(student.dob)
    setGender(student.gender)
    setParentName(student.parentName)
    setParentPhone(student.parentPhone)
    setAddress(student.address || '')

    // Fetch actual credentials from Supabase
    setCredentialsLoading(true)
    try {
      const creds = await adminService.getStudentCredentials(student.id)
      if (creds) {
        setLoginId(creds.loginId || student.loginId || '')
        setPassword(creds.password || '')
      }
    } catch {
      // fallback to local values already set
    } finally {
      setCredentialsLoading(false)
    }
  }

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !parentName.trim() || !parentPhone.trim()) {
      toast.error('Please fill in student name, parent name, and contact phone.')
      return
    }

    const finalLoginId = (loginId || name.toLowerCase().replace(/[^a-z0-9]/g, '') || `student_${Date.now()}`).trim()
    const finalPassword = password.trim() || 'student123'
    const finalAvatar = avatar || '/default-avatar.png'

    if (editingStudent) {
      try {
        await adminService.updateStudent(editingStudent.id, {
          name,
          rollNo,
          className,
          section,
          dob,
          gender,
          parentName,
          parentPhone,
          address,
          avatar: finalAvatar,
          loginId: finalLoginId,
          password: finalPassword,
        })
        toast.success('Student Profile Updated in Database!', {
          description: `Login ID: ${finalLoginId} | Changes saved to Supabase.`,
        })
        setEditingStudent(null)
        await loadStudents()
      } catch (err: any) {
        toast.error(err?.message || 'Failed updating student in database.')
      }
    } else {
      try {
        const studentId = generateNextStudentId(students)
        await adminService.addStudent({
          studentId,
          loginId: finalLoginId,
          password: finalPassword,
          name,
          rollNo,
          className,
          section,
          dob,
          gender,
          parentName,
          parentPhone,
          address,
          avatar: finalAvatar,
        })
        toast.success('New Student Admitted & Enrolled in Database!', {
          description: `Portal Login: @${finalLoginId} | ID: ${studentId}`,
        })
        setIsAddModalOpen(false)
        await loadStudents()
      } catch (err: any) {
        toast.error(err?.message || 'Failed enrolling student into database.')
      }
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingStudent) return
    await adminService.deleteStudent(deletingStudent.id)
    toast.success('Student Permanently Deleted', {
      description: `${deletingStudent.name} (Roll #${deletingStudent.rollNo}) and all their data have been removed from Supabase.`,
    })
    setDeletingStudent(null)
    loadStudents()
  }

  const filtered = students.filter((s) => {
    if (selectedClass !== 'ALL' && s.className !== selectedClass) return false
    if (selectedSection !== 'ALL') {
      const match =
        s.section === selectedSection ||
        s.section.endsWith(` ${selectedSection}`) ||
        s.section.endsWith(`-${selectedSection}`) ||
        selectedSection.endsWith(` ${s.section}`) ||
        selectedSection.endsWith(`-${s.section}`)
      if (!match) return false
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      return s.name.toLowerCase().includes(q) || s.rollNo.includes(q) || s.studentId.toLowerCase().includes(q)
    }
    return true
  }).sort((a, b) => {
    // Sort according to their roll number in each class and section
    if (a.className !== b.className) {
      return a.className.localeCompare(b.className, undefined, { numeric: true })
    }
    if (a.section !== b.section) {
      return a.section.localeCompare(b.section, undefined, { numeric: true })
    }
    const numA = parseInt(a.rollNo, 10)
    const numB = parseInt(b.rollNo, 10)
    if (!isNaN(numA) && !isNaN(numB)) {
      return numA - numB
    }
    return a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Admissions & Directory"
        subtitle="Manage student enrollment rosters, roll numbers, and parent contacts"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenAdd}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Admit New Student
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-white border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by student name, roll number, or admission ID..."
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value)
              setSelectedSection('ALL')
            }}
            className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Classes</option>
            {availableClasses.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          {/* Section dropdown — only initialised sections */}
          {(() => {
            const isSenior = selectedClass === 'Class XI' || selectedClass === 'Class XII'
            const secs = selectedClass !== 'ALL'
              ? getAvailableSectionsForClass(selectedClass, availableClasses, availableSections)
              : []
            return (
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
              >
                <option value="ALL">All Sections</option>
                {selectedClass === 'ALL' ? (
                  <option disabled value="">Select a class first</option>
                ) : secs.length > 0 ? (
                  secs.map((s) => (
                    <option key={s} value={s}>
                      {isSenior ? s : `Section ${s}`}
                    </option>
                  ))
                ) : (
                  <option disabled value="">No sections initialised</option>
                )}
              </select>
            )
          })()}
        </div>
      </Card>

      {/* Roster Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filtered.length > 0 ? (
            filtered.map((student) => (
              <StudentCard
                key={student.id}
                student={student}
                onEdit={handleOpenEdit}
                onDelete={(s) => setDeletingStudent(s)}
                onEditAvatar={(s) => {
                  setAvatarModalStudent(s)
                  setQuickAvatar(s.avatar || '/default-avatar.png')
                }}
              />
            ))
          ) : null}
        </div>
      ) : (
        <EmptyState
          title="No student records match"
          description="Try changing your search keywords or class section filters."
          icon={<Users className="h-8 w-8" />}
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('')
            setSelectedClass('ALL')
            setSelectedSection('ALL')
          }}
        />
      )}

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isAddModalOpen || !!editingStudent}
        onClose={() => {
          setIsAddModalOpen(false)
          setEditingStudent(null)
        }}
        title={editingStudent ? 'Edit Student Details' : 'Admit & Register Student'}
        size="md"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4 pt-1">
          {/* Avatar Upload */}
          <AvatarUpload
            currentAvatar={avatar}
            onChange={setAvatar}
            label="Student Profile Picture"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Assigned Roll Number"
              placeholder="e.g. 15"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Class</label>
              <select
                value={className}
                onChange={(e) => {
                  const val = e.target.value
                  setClassName(val)
                  // Reset section to first available initialised option for the new class
                  const isSenior = val === 'Class XI' || val === 'Class XII'
                  const secs = getAvailableSectionsForClass(val, availableClasses, availableSections)
                  const newSec = secs[0] ?? (isSenior ? 'Non-Med A' : 'A')
                  setSection(newSec)
                  if (!editingStudent) {
                    setRollNo(getNextRollForClassSection(val, newSec, students))
                  }
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                {availableClasses.length > 0 ? (
                  availableClasses.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))
                ) : (
                  <option disabled value="">No classes initialised — go to Classes &amp; Sections first</option>
                )}
              </select>
            </div>

            {/* Section — only initialised sections */}
            {(() => {
              const isSenior = className === 'Class XI' || className === 'Class XII'
              const secs = getAvailableSectionsForClass(className, availableClasses, availableSections)
              return (
                <div className="space-y-1 text-left">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Section</label>
                    {isSenior && (
                      <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">
                        Stream + Section
                      </span>
                    )}
                  </div>
                  <select
                    value={section}
                    onChange={(e) => {
                      const newSec = e.target.value
                      setSection(newSec)
                      if (!editingStudent) {
                        setRollNo(getNextRollForClassSection(className, newSec, students))
                      }
                    }}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
                  >
                    {secs.length > 0 ? (
                      secs.map((s) => (
                        <option key={s} value={s}>
                          {isSenior ? s : `Section ${s}`}
                        </option>
                      ))
                    ) : (
                      <option disabled value="">No sections initialised for this class</option>
                    )}
                  </select>
                </div>
              )
            })()}

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DateInput
              label="Date of Birth"
              value={dob}
              onChange={setDob}
              required
            />
            <Input
              label="Primary Parent Phone"
              placeholder="+91 98765 43210"
              value={parentPhone}
              onChange={(e) => setParentPhone(e.target.value)}
              required
            />
          </div>

          <Input
            label="Parent / Guardian Name"
            placeholder="e.g. Ramesh Sharma"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            required
          />

          <Input
            label="Residential Address"
            placeholder="Street address, colony, and PIN code"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          {/* Student Portal Login Credentials */}
          <div className="rounded-2xl border border-brand-200/80 bg-brand-50/40 p-3.5 space-y-3 mt-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-brand-100 text-brand-700 shrink-0">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 tracking-tight">
                  Student Portal Login Credentials
                </h4>
                <p className="text-[11px] text-slate-500">
                  {editingStudent
                    ? 'Current credentials fetched from database — edit and save to update in Supabase'
                    : 'Credentials for student to log in at /login (Role: STUDENT)'}
                </p>
              </div>
            </div>

            {credentialsLoading && (
              <div className="flex items-center gap-2 text-xs text-brand-600 font-semibold">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading current credentials from Supabase…
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Portal Login ID"
                placeholder="e.g. rahul12 or student5"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                required
              />
              <div className="space-y-1 text-left">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {editingStudent ? 'Current Password' : 'Initial Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="e.g. student123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required={!editingStudent}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pr-10 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                    title={showPassword ? 'Hide password' : 'Reveal password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => {
                setIsAddModalOpen(false)
                setEditingStudent(null)
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {editingStudent ? 'Save Changes' : 'Confirm Admission'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete / Deactivate Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDeleteConfirm}
        title="Permanently Delete Student"
        message={`This will PERMANENTLY delete ${deletingStudent?.name} (Admission ID: ${deletingStudent?.studentId}) from Supabase — including their login credentials, attendance records, and exam results. This cannot be undone.`}
        confirmLabel="Delete Permanently"
        isDestructive={true}
      />

      {/* Quick Change Avatar Modal */}
      {avatarModalStudent && (
        <Modal
          isOpen={!!avatarModalStudent}
          onClose={() => setAvatarModalStudent(null)}
          title={`Update Photo: ${avatarModalStudent.name}`}
          size="sm"
        >
          <div className="space-y-4 pt-1">
            <AvatarUpload
              currentAvatar={quickAvatar}
              onChange={setQuickAvatar}
              size="lg"
              label="Choose Student Photo"
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setAvatarModalStudent(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  await adminService.updateStudentAvatar(avatarModalStudent.id, quickAvatar)
                  toast.success(`Profile picture updated for ${avatarModalStudent.name}`)
                  setAvatarModalStudent(null)
                  loadStudents()
                }}
              >
                Save Photo
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
