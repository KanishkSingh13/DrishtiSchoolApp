import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SearchBar } from '../../components/common/SearchBar'
import { adminService } from '../../services/adminService'
import { TeacherProfile } from '../../types'
import { Plus, School, Mail, Phone, BookOpen, Edit2, Trash2, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export const TeacherManagement: React.FC = () => {
  const navigate = useNavigate()
  const [teachers, setTeachers] = useState<TeacherProfile[]>([])
  const [search, setSearch] = useState('')

  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null>(null)
  const [deactivatingTeacher, setDeactivatingTeacher] = useState<TeacherProfile | null>(null)

  // Form fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [primarySubject, setPrimarySubject] = useState('Mathematics')

  useEffect(() => {
    loadTeachers()
  }, [])

  const loadTeachers = async () => {
    const list = await adminService.getTeachers()
    setTeachers(list)
  }

  const handleOpenAdd = () => {
    setName('')
    setEmail('')
    setPhone('')
    setPrimarySubject('Mathematics')
    setIsAddModalOpen(true)
  }

  const handleOpenEdit = (t: TeacherProfile) => {
    setEditingTeacher(t)
    setName(t.name)
    setEmail(t.email)
    setPhone(t.phone)
    setPrimarySubject(t.subjectAssignments[0]?.subject || 'Mathematics')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !phone.trim()) {
      toast.error('Please enter name, email, and phone number')
      return
    }

    if (editingTeacher) {
      await adminService.updateTeacher(editingTeacher.id, {
        name,
        email,
        phone,
      })
      toast.success('Teacher details updated successfully.')
      setEditingTeacher(null)
    } else {
      await adminService.addTeacher({
        teacherId: `TCH-2026-0${teachers.length + 1}`,
        name,
        email,
        phone,
        isClassTeacher: false,
        subjectAssignments: [{ subject: primarySubject, className: 'Class X', section: 'A' }],
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        status: 'Active',
        permissions: {
          canMarkAttendance: false,
          canUploadAssignment: true,
          canUploadExamMarks: true,
          canUploadHomework: false,
          canPublishNotice: false,
        },
      })
      toast.success('Faculty Member Registered!')
      setIsAddModalOpen(false)
    }
    loadTeachers()
  }

  const handleDeactivate = async () => {
    if (!deactivatingTeacher) return
    await adminService.deleteTeacher(deactivatingTeacher.id)
    toast.success('Teacher account deactivated and removed from active roster.')
    loadTeachers()
    setDeactivatingTeacher(null)
  }

  const filtered = teachers.filter((t) => {
    const q = search.toLowerCase()
    return t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) || t.teacherId.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty & Teacher Directory"
        subtitle="School teaching staff, departments, assigned subjects, and contact records"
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

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search teachers by name, email or faculty ID..."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((t) => (
          <Card key={t.id} className="p-4 sm:p-5 space-y-3 hover:border-brand-200 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="h-12 w-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                      {t.teacherId}
                    </span>
                    {t.isClassTeacher && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-50 text-purple-700">
                        {t.classTeacherOf?.className}-{t.classTeacherOf?.section}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">{t.name}</h4>
                  <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                    <BookOpen className="h-3 w-3 text-slate-400" />
                    <span>{t.subjectAssignments[0]?.subject || 'Core Subject'}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(t)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100"
                  aria-label="Edit teacher"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDeactivatingTeacher(t)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  aria-label="Deactivate teacher"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-500 pt-2 border-t border-slate-100">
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
                Permissions →
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Add / Edit Teacher Modal */}
      <Modal
        isOpen={isAddModalOpen || !!editingTeacher}
        onClose={() => {
          setIsAddModalOpen(false)
          setEditingTeacher(null)
        }}
        title={editingTeacher ? 'Edit Faculty Member' : 'Register New Faculty Member'}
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
              {editingTeacher ? 'Save Changes' : 'Complete Staff Registration'}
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
