import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { UpcomingExamCard, ExamResultCard } from '../../components/cards/ExamCard'
import { Card } from '../../components/ui/Card'
import { mockUpcomingExams, mockPastResults } from '../../data/mock/exams'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Award, Calendar, BarChart3, TrendingUp } from 'lucide-react'

export const StudentExams: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'UPCOMING' | 'RESULTS'>('UPCOMING')

  // Performance data for chart
  const performanceData = mockPastResults.map((r) => ({
    subject: r.subject.split(' ')[0], // short name
    percentage: r.percentage,
    marks: r.marksObtained,
  }))

  const averagePercentage = Math.round(
    mockPastResults.reduce((acc, curr) => acc + curr.percentage, 0) / mockPastResults.length
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examinations & Assessments"
        subtitle="Official timetable datesheets, syllabus notifications, and published term results"
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('UPCOMING')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'UPCOMING'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Upcoming Date-Sheets ({mockUpcomingExams.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('RESULTS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'RESULTS'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Past Results & Transcripts ({mockPastResults.length})</span>
        </button>
      </div>

      {activeTab === 'UPCOMING' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-start gap-3">
            <Calendar className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Admit Cards & Reporting Time</p>
              <p className="mt-0.5 leading-relaxed">
                Students must arrive at the examination hall by 08:30 AM sharp in full school uniform. Admit cards with roll numbers will be distributed by your Class Teacher on October 3, 2026.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockUpcomingExams.map((exam) => (
              <UpcomingExamCard key={exam.id} exam={exam} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'RESULTS' && (
        <div className="space-y-6">
          {/* Performance Overview Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 bg-gradient-to-br from-brand-500 to-orange-600 text-white">
              <span className="text-xs uppercase font-bold text-orange-100">Cumulative Term Average</span>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-3xl font-black">{averagePercentage}%</p>
                <span className="text-xs text-orange-100">Grade A1 Category</span>
              </div>
              <p className="text-[11px] text-orange-200 mt-1">Class Rank: 4th in Section X-A</p>
            </Card>

            <Card className="p-4 bg-white border-slate-200 md:col-span-2 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-brand-500" />
                  <h3 className="text-sm font-bold text-slate-900">Subject-wise Score Distribution</h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">Unit Test 1 (July 2026)</span>
              </div>
              <div className="h-36 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performanceData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="subject" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(val: any) => [`${val}%`, 'Score']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    />
                    <Bar dataKey="percentage" fill="#FF5722" radius={[6, 6, 0, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Individual Result Cards */}
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-slate-900">Periodic Assessment Transcripts</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockPastResults.map((result) => (
                <ExamResultCard key={result.id} result={result} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
