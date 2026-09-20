import React from 'react'
import { Card } from '../ui/Card'
import { Exam, ExamResult } from '../../types'
import { Calendar, Award, FileSpreadsheet } from 'lucide-react'
import { cn } from '../../lib/utils'

interface UpcomingExamCardProps {
  exam: Exam
}

export const UpcomingExamCard: React.FC<UpcomingExamCardProps> = ({ exam }) => {
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-brand-50 text-brand-700 mb-1">
            {exam.examType}
          </span>
          <h3 className="text-base font-bold text-slate-900">{exam.title}</h3>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{exam.startDate} to {exam.endDate}</span>
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
          {exam.className}
        </span>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date-Sheet Schedule</h4>
        <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
          {exam.subjects.map((sub, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3 bg-white hover:bg-slate-50/80 text-xs transition-colors"
            >
              <div className="font-bold text-slate-900 text-sm">{sub.subject}</div>
              <div className="flex flex-wrap items-center gap-3 text-slate-500">
                <span>{sub.date}</span>
                <span>•</span>
                <span>{sub.time}</span>
                <span>•</span>
                <span className="font-semibold text-slate-700">Max: {sub.maxMarks}m</span>
                <span>•</span>
                <span className="text-brand-600 font-medium">{sub.room}</span>
              </div>
            </div>
          ))}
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
        <span>Evaluated Date: {result.date}</span>
        <span className="inline-flex items-center gap-1 text-slate-500 hover:text-brand-600 cursor-pointer">
          <FileSpreadsheet className="h-3.5 w-3.5" /> View answer key
        </span>
      </div>
    </Card>
  )
}
