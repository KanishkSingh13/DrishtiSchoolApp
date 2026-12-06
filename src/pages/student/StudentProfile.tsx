import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../store/useAuthStore'
import { mockStudents } from '../../data/mock/students'
import { formatDateDDMMYYYY } from '../../lib/utils'
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Heart,
  Shield,
  School,
  FileCheck,
  Download,
} from 'lucide-react'
import { toast } from 'sonner'

export const StudentProfile: React.FC = () => {
  const { user } = useAuthStore()
  const student = user?.studentDetails || mockStudents[0]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Profile"
        subtitle="Permanent academic records, guardian contact information, and enrollment details"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.success('Official Student ID Card PDF downloaded')}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Download ID Card
          </Button>
        }
      />

      {/* Main Profile Header Card */}
      <Card className="p-6 bg-gradient-to-br from-white via-slate-50 to-orange-50/20 border-slate-200">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <img
            src={student.avatar}
            alt={student.name}
            className="h-24 w-24 rounded-3xl object-cover border-4 border-white shadow-md shadow-slate-200"
          />
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                Admission #{student.studentId}
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active Student
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{student.name}</h2>
            <p className="text-sm font-semibold text-slate-600">
              {student.className} • Section {student.section} • Roll Number #{student.rollNo}
            </p>
          </div>
        </div>
      </Card>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Academic & School Info */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <School className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">Academic Information</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">School Name</span>
              <span className="font-bold text-slate-900">Drishti School</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Class Teacher</span>
              <span className="font-bold text-brand-600">Ms. Anita Sharma</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">House Category</span>
              <span className="font-bold text-slate-900">Tagore House (Red)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Academic Stream</span>
              <span className="font-bold text-slate-900">General Secondary (CBSE)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Attendance Record</span>
              <span className="font-bold text-emerald-600">{student.attendanceRate}% (Satisfactory)</span>
            </div>
          </div>
        </Card>

        {/* Guardian & Contact Info */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Shield className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">Parent / Guardian Details</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Guardian Name</span>
              <span className="font-bold text-slate-900">{student.parentName}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Primary Contact</span>
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <Phone className="h-3 w-3 text-slate-400" /> {student.parentPhone}
              </span>
            </div>
            {student.parentEmail && (
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">Email</span>
                <span className="font-bold text-slate-900 flex items-center gap-1">
                  <Mail className="h-3 w-3 text-slate-400" /> {student.parentEmail}
                </span>
              </div>
            )}
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Date of Birth</span>
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <Calendar className="h-3 w-3 text-slate-400" /> {formatDateDDMMYYYY(student.dob)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-semibold">Blood Group</span>
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <Heart className="h-3 w-3 text-rose-500" /> {student.bloodGroup || 'B+'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Address Card */}
      {student.address && (
        <Card className="p-5 space-y-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-500" />
            <h4 className="text-sm font-bold text-slate-900">Residential Address</h4>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 pl-6 leading-relaxed">{student.address}</p>
        </Card>
      )}
    </div>
  )
}
