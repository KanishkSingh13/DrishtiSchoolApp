import React from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Users, BookOpen, CheckSquare, FileText, Award } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface TeacherClassCardProps {
  className: string
  section: string
  subject: string
  studentCount: number
  isClassTeacher?: boolean
  canMarkAttendance?: boolean
}

export const TeacherClassCard: React.FC<TeacherClassCardProps> = ({
  className,
  section,
  subject,
  studentCount,
  isClassTeacher = false,
  canMarkAttendance = false,
}) => {
  const navigate = useNavigate()

  return (
    <Card className="p-4 sm:p-5 space-y-4 hover:border-brand-200 transition-all">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              {className} - Section {section}
            </h3>
            {isClassTeacher && (
              <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-brand-500 text-white shadow-xs">
                Class Teacher
              </span>
            )}
          </div>
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mt-1">
            <BookOpen className="h-3.5 w-3.5 text-brand-500" />
            <span>Subject: {subject}</span>
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
          <Users className="h-3.5 w-3.5 text-slate-500" />
          <span>{studentCount} Students</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-100">
        {canMarkAttendance && isClassTeacher && (
          <Button
            size="sm"
            variant="soft"
            onClick={() => navigate('/teacher/attendance')}
            leftIcon={<CheckSquare className="h-3.5 w-3.5" />}
            className="text-xs w-full"
          >
            Attendance
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigate('/teacher/assignments')}
          leftIcon={<FileText className="h-3.5 w-3.5" />}
          className="text-xs w-full"
        >
          Assignments
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigate('/teacher/exams')}
          leftIcon={<Award className="h-3.5 w-3.5" />}
          className="text-xs w-full"
        >
          Exam Marks
        </Button>
      </div>
    </Card>
  )
}
