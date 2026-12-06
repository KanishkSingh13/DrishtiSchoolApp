import React from 'react'
import { Card } from '../ui/Card'
import { StudentProfile } from '../../types'
import { Phone, Calendar, MoreVertical, Edit2, Trash2, Camera } from 'lucide-react'
import { formatDateDDMMYYYY } from '../../lib/utils'

interface StudentCardProps {
  student: StudentProfile
  onEdit?: (student: StudentProfile) => void
  onDelete?: (student: StudentProfile) => void
  onEditAvatar?: (student: StudentProfile) => void
  onClick?: () => void
}

export const StudentCard: React.FC<StudentCardProps> = ({ student, onEdit, onDelete, onEditAvatar, onClick }) => {
  return (
    <Card hoverable={!!onClick} onClick={onClick} className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <img
              src={student.avatar || '/default-avatar.png'}
              alt={student.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/default-avatar.png'
              }}
              className="h-12 w-12 rounded-2xl object-cover shrink-0 border border-slate-200 shadow-xs"
            />
            {onEditAvatar && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onEditAvatar(student)
                }}
                className="absolute -bottom-1 -right-1 p-1 rounded-full bg-white text-slate-600 border border-slate-200 shadow-xs hover:bg-brand-50 hover:text-brand-600 transition-all cursor-pointer"
                title="Change student photo"
              >
                <Camera className="h-3 w-3" />
              </button>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                Roll #{student.rollNo}
              </span>
              {(() => {
                const shortClass = student.className.replace(/^Class\s+/i, '')
                const isSenior =
                  student.className === 'Class XI' ||
                  student.className === 'Class XII' ||
                  shortClass === 'XI' ||
                  shortClass === 'XII'
                const displayCode = isSenior
                  ? `${shortClass}-${student.section.replace(/\s+/g, '-')}`
                  : `${shortClass}-${student.section}`
                return <span className="text-xs text-slate-400">• {displayCode}</span>
              })()}
            </div>
            <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">{student.name}</h4>
            <div className="flex items-center gap-2 truncate">
              <p className="text-xs text-slate-500 truncate">ID: {student.studentId}</p>
              {student.loginId && (
                <span className="text-[10px] font-semibold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded border border-brand-100">
                  @{student.loginId}
                </span>
              )}
            </div>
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
          <Calendar className="h-3 w-3" /> DOB: {formatDateDDMMYYYY(student.dob)}
        </span>
      </div>
    </Card>
  )
}
