import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SearchBar } from '../../components/common/SearchBar'
import { StudentCard } from '../../components/cards/StudentCard'
import { EmptyState } from '../../components/common/EmptyState'
import { adminService } from '../../services/adminService'
import { StudentProfile } from '../../types'
import { Plus, Users, Search, Download } from 'lucide-react'
import { toast } from 'sonner'

export const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<StudentProfile[]>([])
  const [search, setSearch] = useState('')
  const [selectedClass, setSelectedClass] = useState('ALL')
  const [selectedSection, setSelectedSection] = useState('ALL')

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<StudentProfile | null>(null)
  const [deletingStudent, setDeletingStudent] = useState<StudentProfile | null>(null)

  // Form fields
  const [name, setName] = useState('')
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
    const list = await adminService.getStudents()
    setStudents(list)
  }

  const handleOpenAdd = () => {
    setName('')
    setRollNo(`${students.length + 1}`)
    setClassName('Class X')
    setSection('A')
    setDob('2010-05-12')
    setGender('Male')
    setParentName('')
    setParentPhone('')
    setAddress('')
    setIsAddModalOpen(true)
  }

  const handleOpenEdit = (student: StudentProfile) => {
    setEditingStudent(student)
    setName(student.name)
    setRollNo(student.rollNo)
    setClassName(student.className)
    setSection(student.section)
    setDob(student.dob)
    setGender(student.gender)
    setParentName(student.parentName)
    setParentPhone(student.parentPhone)
    setAddress(student.address || '')
  }

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !parentName.trim() || !parentPhone.trim()) {
      toast.error('Please fill in student name, parent name, and contact phone.')
      return
    }

    if (editingStudent) {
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
      })
      toast.success('Student Profile Updated!')
      setEditingStudent(null)
    } else {
      await adminService.addStudent({
        studentId: `STU-2026-${100 + students.length + 1}`,
        name,
        rollNo,
        className,
        section,
        dob,
        gender,
        parentName,
        parentPhone,
        address,
        avatar:
          gender === 'Female'
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      })
      toast.success('New Student Admitted & Enrolled!')
      setIsAddModalOpen(false)
    }
    loadStudents()
  }

  const handleDeleteConfirm = async () => {
    if (!deletingStudent) return
    await adminService.deleteStudent(deletingStudent.id)
    toast.success('Student Record Deactivated', {
      description: `${deletingStudent.name} (Roll #${deletingStudent.rollNo}) has been archived.`,
    })
    setDeletingStudent(null)
    loadStudents()
  }

  const filtered = students.filter((s) => {
    if (selectedClass !== 'ALL' && s.className !== selectedClass) return false
    if (selectedSection !== 'ALL' && s.section !== selectedSection) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return s.name.toLowerCase().includes(q) || s.rollNo.includes(q) || s.studentId.toLowerCase().includes(q)
    }
    return true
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
            onChange={(e) => setSelectedClass(e.target.value)}
            className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Classes</option>
            <option value="Class IX">Class IX</option>
            <option value="Class X">Class X</option>
            <option value="Class XI">Class XI</option>
            <option value="Class XII">Class XII</option>
          </select>

          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
            <option value="C">Section C</option>
          </select>
        </div>
      </Card>

      {/* Roster Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filtered.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onEdit={handleOpenEdit}
              onDelete={(s) => setDeletingStudent(s)}
            />
          ))}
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
                onChange={(e) => setClassName(e.target.value)}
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
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>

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
            <Input
              type="date"
              label="Date of Birth"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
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
        title="Deactivate Student Account"
        message={`Are you sure you want to deactivate the student profile for ${deletingStudent?.name} (Admission ID: ${deletingStudent?.studentId})? Their historical attendance and records will remain archived.`}
        confirmLabel="Deactivate Student"
        isDestructive={true}
      />
    </div>
  )
}
