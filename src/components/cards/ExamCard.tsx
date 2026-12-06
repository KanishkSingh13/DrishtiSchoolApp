import React from 'react'
import { Card } from '../ui/Card'
import { Exam, ExamResult } from '../../types'
import { Calendar, Award, FileSpreadsheet, Clock, MapPin, Sparkles } from 'lucide-react'
import { cn, formatDateDDMMYYYY } from '../../lib/utils'

interface UpcomingExamCardProps {
  exam: Exam
  isLatest?: boolean
}

function getWeekdayShort(isoDate?: string): string {
  if (!isoDate) return ''
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return ''
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })
}

export const UpcomingExamCard: React.FC<UpcomingExamCardProps> = ({ exam, isLatest = false }) => {
  const sortedSubjects = [...exam.subjects].sort((a, b) => (a.date || '').localeCompare(b.date || ''))

  return (
    <Card
      className={cn(
        'space-y-4 p-4 sm:p-6 transition-all',
        isLatest && 'border-brand-300 ring-1 ring-brand-500/15 shadow-sm'
      )}
    >
      {/* Exam Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200/70">
              {exam.examType}
            </span>
            {isLatest && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-500 text-white">
                <Sparkles className="h-3 w-3" />
                Latest Schedule
              </span>
            )}
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">{exam.title}</h3>
          <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-brand-500" />
              {formatDateDDMMYYYY(exam.startDate)} to {formatDateDDMMYYYY(exam.endDate)}
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-semibold text-slate-600">
              {sortedSubjects.length} {sortedSubjects.length === 1 ? 'Subject' : 'Subjects'}
            </span>
          </p>
        </div>

        <span className="self-start text-xs font-bold px-3 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
          {exam.className}
        </span>
      </div>

      {/* Tabular Date-Sheet Schedule */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Date-Sheet Timetable
          </h4>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 w-14 text-center">S.No.</th>
                <th className="px-4 py-3 min-w-[180px]">Subject</th>
                <th className="px-4 py-3 whitespace-nowrap">Exam Date</th>
                <th className="px-4 py-3 whitespace-nowrap">Timing</th>
                <th className="px-4 py-3 text-center whitespace-nowrap">Max Marks</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Venue / Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedSubjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                    No subject schedule entries available yet.
                  </td>
                </tr>
              ) : (
                sortedSubjects.map((sub, idx) => {
                  const weekday = getWeekdayShort(sub.date)
                  return (
                    <tr key={idx} className="hover:bg-orange-50/35 transition-colors">
                      <td className="px-4 py-3 text-center font-bold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 text-sm">
                        {sub.subject}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800">
                            {formatDateDDMMYYYY(sub.date)}
                          </span>
                          {weekday && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                              {weekday}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          {sub.time}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                          {sub.maxMarks} Marks
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-orange-50 text-brand-700 font-semibold border border-brand-200/70">
                          <MapPin className="h-3 w-3 text-brand-500 shrink-0" />
                          {sub.room}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  )
}

interface ExamResultCardProps {
  result: ExamResult
}

export const ExamResultCard: React.FC<ExamResultCardProps> = ({ result }) => {
  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (grade.startsWith('B')) return 'bg-sky-50 text-sky-700 border-sky-200'
    if (grade.startsWith('C')) return 'bg-amber-50 text-amber-700 border-amber-200'
    return 'bg-rose-50 text-rose-700 border-rose-200'
  }

  return (
    <Card className="p-4 sm:p-5 space-y-3 hover:border-brand-200 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-medium text-slate-400">{result.examName}</span>
          <h3 className="text-base font-bold text-slate-900">{result.subject}</h3>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold border',
            getGradeColor(result.grade)
          )}
        >
          <Award className="h-3.5 w-3.5" />
          <span>Grade {result.grade}</span>
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-slate-500">Marks Obtained</span>
          <span className="font-bold text-slate-900 text-sm">
            {result.marksObtained} <span className="text-slate-400 font-normal">/ {result.totalMarks}</span>
            <span className="text-brand-600 font-bold ml-1.5">({result.percentage}%)</span>
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-500"
            style={{ width: `${Math.min(100, result.percentage)}%` }}
          />
        </div>
      </div>

      {result.remarks && (
        <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
          "{result.remarks}"
        </p>
      )}

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span>Evaluated Date: {formatDateDDMMYYYY(result.date)}</span>
        <span className="inline-flex items-center gap-1 text-slate-500 hover:text-brand-600 cursor-pointer">
          <FileSpreadsheet className="h-3.5 w-3.5" /> View answer key
        </span>
      </div>
    </Card>
  )
}
