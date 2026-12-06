import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { UpcomingExamCard, ExamResultCard } from '../../components/cards/ExamCard'
import { Card } from '../../components/ui/Card'
import { mockPastResults } from '../../data/mock/exams'
import { examService, doesExamMatchClass } from '../../services/examService'
import { useAuthStore } from '../../store/useAuthStore'
import { Exam, ExamResult } from '../../types'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Award, Calendar, BarChart3, AlertCircle } from 'lucide-react'

export const StudentExams: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'UPCOMING' | 'RESULTS'>('UPCOMING')
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([])
  const [pastResults, setPastResults] = useState<ExamResult[]>(mockPastResults)
  const [isLoading, setIsLoading] = useState(true)

  const { user } = useAuthStore()
  const studentClass = user?.studentDetails?.className || 'Class X'

  useEffect(() => {
    loadExams()
  }, [studentClass])

  const loadExams = async () => {
    setIsLoading(true)
    try {
      const [allExams, results] = await Promise.all([
        examService.getUpcomingExams(),
        examService.getPastResults(),
      ])
      // Filter exams accurately matching the student's class (including board & Pre-Board groupings)
      const matched = allExams.filter((e) => doesExamMatchClass(e.className, studentClass))
      setUpcomingExams(matched)
      if (results && results.length > 0) {
        setPastResults(results)
      }
    } catch (err) {
      console.warn('Failed to load exams:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Performance data for chart
  const performanceData = pastResults.map((r) => ({
    subject: r.subject.split(' ')[0], // short name
    percentage: r.percentage,
    marks: r.marksObtained,
  }))

  const averagePercentage =
    pastResults.length > 0
      ? Math.round(pastResults.reduce((acc, curr) => acc + curr.percentage, 0) / pastResults.length)
      : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examinations & Assessments"
        subtitle={`Official timetable datesheets for ${studentClass}, syllabus notifications, and published term results`}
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
          <span>Upcoming Date-Sheets ({upcomingExams.length})</span>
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
          <span>Past Results & Transcripts ({pastResults.length})</span>
        </button>
      </div>

      {activeTab === 'UPCOMING' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-start gap-3">
            <Calendar className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Admit Cards & Reporting Time</p>
              <p className="mt-0.5 leading-relaxed">
                Students must arrive at the examination hall by 08:30 AM sharp in full school uniform. Admit cards with roll numbers will be distributed by your Class Teacher prior to examination dates.
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-500 font-semibold">
              Loading scheduled examinations...
            </div>
          ) : upcomingExams.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2">
              <AlertCircle className="h-8 w-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No scheduled examinations found for {studentClass}</p>
              <p className="text-xs text-slate-500">
                Upcoming assessment timetables will appear here once published by school administration.
              </p>
            </div>
          ) : (
            <div className="flex flex-col space-y-5">
              {upcomingExams.map((exam, idx) => (
                <UpcomingExamCard key={exam.id} exam={exam} isLatest={idx === 0} />
              ))}
            </div>
          )}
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
              <p className="text-[11px] text-orange-200 mt-1">Class Rank: 4th in {studentClass}</p>
            </Card>

            <Card className="p-4 bg-white border-slate-200 md:col-span-2 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-brand-500" />
                  <h3 className="text-sm font-bold text-slate-900">Subject-wise Score Distribution</h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {pastResults[0]?.examName || 'Latest Assessment'}
                </span>
              </div>
              <div className="h-36 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performanceData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                        fontWeight: 'bold',
                      }}
                    />
                    <Bar dataKey="percentage" fill="#FF5722" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Past Results Cards List */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Evaluated Assessment Cards
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {pastResults.map((result) => (
                <ExamResultCard key={result.id} result={result} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
