import React from 'react'
import { Card } from '../ui/Card'
import { StudentProfile } from '../../types'
import { Phone, Calendar, MoreVertical, Edit2, Trash2 } from 'lucide-react'

interface StudentCardProps {
  student: StudentProfile
  onEdit?: (student: StudentProfile) => void
  onDelete?: (student: StudentProfile) => void
  onClick?: () => void
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onEdit, onDelete, onClick }) => {
  return (
    <Card hoverable={!!onClick} onClick={onClick} className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={student.avatar}
            alt={student.name}
            className="h-12 w-12 rounded-2xl object-cover shrink-0 border border-slate-200 shadow-xs"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                Roll #{student.rollNo}
              </span>
              <span className="text-xs text-slate-400">• {student.className}-{student.section}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">{student.name}</h4>
            <p className="text-xs text-slate-500 truncate">ID: {student.studentId}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
              student.attendanceRate >= 85
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : student.attendanceRate >= 75
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {student.attendanceRate}% Attn
          </span>
          {(onEdit || onDelete) && (
            <div className="flex items-center gap-1 mt-1">
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onEdit(student)
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100"
                  aria-label="Edit student"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(student)
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  aria-label="Delete student"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
          <Phone className="h-3 w-3 text-slate-400" />
          <span>{student.parentPhone}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
          <Calendar className="h-3 w-3" /> DOB: {student.dob}
        </span>
      </div>
    </Card>
  )
}
