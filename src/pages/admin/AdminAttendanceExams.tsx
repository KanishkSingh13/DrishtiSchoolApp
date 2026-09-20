import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { mockSections } from '../../data/mock/classes'
import { mockUpcomingExams } from '../../data/mock/exams'
import { CalendarCheck, Award, TrendingUp, CheckCircle2 } from 'lucide-react'

export const AdminAttendanceExams: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Attendance & Examination Oversight"
        subtitle="Global audit logs for classroom attendance compliance and examination assessments"
      />

      {/* Attendance Metrics Across Sections */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">
              Class Section Attendance Compliance (Today)
            </h3>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            School Average: 92.4%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Class Teacher</th>
                <th className="px-4 py-3">Students</th>
                <th className="px-4 py-3">Present</th>
                <th className="px-4 py-3">Absent / Leave</th>
                <th className="px-4 py-3">Attendance Rate</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockSections.map((sec, idx) => {
                const rate = idx === 0 ? 94.2 : idx === 1 ? 92.5 : idx === 2 ? 89.8 : 93.1
                const present = Math.round((rate / 100) * sec.studentCount)
                const absent = sec.studentCount - present

                return (
                  <tr key={sec.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {sec.className}-{sec.sectionName}
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{sec.classTeacherName}</td>
                    <td className="px-4 py-3 text-slate-600 font-semibold">{sec.studentCount}</td>
                    <td className="px-4 py-3 text-emerald-600 font-bold">{present}</td>
                    <td className="px-4 py-3 text-rose-600 font-medium">{absent}</td>
                    <td className="px-4 py-3 font-black text-slate-900">{rate}%</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" /> Submitted
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Examination Schedules */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Award className="h-5 w-5 text-brand-500" />
          <h3 className="text-base font-extrabold text-slate-900">Registered Examination Term Schedules</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockUpcomingExams.map((exam) => (
            <div key={exam.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                  {exam.examType}
                </span>
                <span className="text-xs text-slate-500 font-semibold">{exam.className}</span>
              </div>
              <h4 className="text-base font-bold text-slate-900">{exam.title}</h4>
              <p className="text-xs text-slate-500">
                Window: {exam.startDate} to {exam.endDate} • {exam.subjects.length} Subjects Registered
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
