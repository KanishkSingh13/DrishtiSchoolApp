import React, { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/layout/PageHeader'
import { attendanceService } from '../../services/attendanceService'
import { mockAttendanceStats, mockMonthlyTrend, attendanceRules } from '../../data/mock/attendance'
import { formatDateDDMMYYYY } from '../../lib/utils'
import {
  ChevronLeft,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle,
  CalendarCheck,
  TrendingUp,
} from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

export const StudentAttendance: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 8, 1)) // September 2026
  const [isRulesOpen, setIsRulesOpen] = useState(false)
  const [selectedDayRecord, setSelectedDayRecord] = useState<{ date: string; status: string; reason?: string } | null>(null)

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  // Days calculations
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayIndex = new Date(year, month, 1).getDay() // 0 = Sunday

  const records = mockAttendanceStats.monthlyRecords

  // Format date helper: YYYY-MM-DD
  const getDateKey = (day: number) => {
    const m = String(month + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${year}-${m}-${d}`
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Attendance"
        subtitle="Track your classroom participation, leaves, and board eligibility"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsRulesOpen(true)}
            leftIcon={<Info className="h-4 w-4 text-brand-500" />}
          >
            Attendance Rules
          </Button>
        }
      />

      {/* 1. Metric Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Overall Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-200" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1">{mockAttendanceStats.overallPercentage}%</p>
          <p className="text-[11px] text-emerald-100 mt-0.5">Eligibility: Verified (≥ 75%)</p>
        </Card>

        <Card className="p-4 bg-white border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Present</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{mockAttendanceStats.presentCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Out of {mockAttendanceStats.totalClasses} classes</p>
        </Card>

        <Card className="p-4 bg-white border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Absent</span>
            <span className="h-2 w-2 rounded-full bg-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{mockAttendanceStats.absentCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Unexcused classes</p>
        </Card>

        <Card className="p-4 bg-white border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Leave (L)</span>
            <span className="h-2 w-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{mockAttendanceStats.leaveCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Medical / Approved</p>
        </Card>
      </div>

      {/* 2. Monthly Interactive Calendar */}
      <Card className="p-4 sm:p-6 space-y-4">
        {/* Month Header & Navigator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              {monthNames[month]} {year}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
              Academic Term 1
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 py-2 border-y border-slate-100">
          <div className="flex items-center gap-1.5">
            <span className="flex h-3 w-3 items-center justify-center rounded-full bg-emerald-500" />
            <span>Present</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-3 w-3 items-center justify-center rounded-full bg-rose-500" />
            <span>Absent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-[10px] font-black border border-amber-300">
              L
            </span>
            <span>Leave</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-3 w-3 items-center justify-center rounded-full bg-slate-200" />
            <span>No Class / Sunday</span>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-slate-400">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
          {/* Empty cells before month start */}
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} className="h-12 sm:h-16 rounded-xl bg-slate-50/50" />
          ))}

          {/* Month days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dateKey = getDateKey(day)
            const record = records[dateKey]
            const dayOfWeek = new Date(year, month, day).getDay()
            const isSunday = dayOfWeek === 0

            let bgStyle = 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            let indicator = null

            if (isSunday || record?.status === 'HOLIDAY') {
              bgStyle = 'bg-slate-50/70 text-slate-400'
              indicator = <span className="text-[10px] text-slate-400">Off</span>
            } else if (record?.status === 'PRESENT') {
              bgStyle = 'bg-emerald-50/80 border border-emerald-200 text-emerald-900 font-bold hover:bg-emerald-100'
              indicator = (
                <div className="flex items-center justify-center gap-0.5 text-[10px] text-emerald-700">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  <span className="hidden sm:inline">P</span>
                </div>
              )
            } else if (record?.status === 'ABSENT') {
              bgStyle = 'bg-rose-50 border border-rose-200 text-rose-900 font-bold hover:bg-rose-100'
              indicator = (
                <div className="flex items-center justify-center gap-0.5 text-[10px] text-rose-700">
                  <XCircle className="h-3 w-3 text-rose-600" />
                  <span className="hidden sm:inline">A</span>
                </div>
              )
            } else if (record?.status === 'LEAVE') {
              bgStyle = 'bg-amber-50 border border-amber-200 text-amber-900 font-bold hover:bg-amber-100'
              indicator = (
                <div className="flex items-center justify-center gap-0.5 text-[10px] font-extrabold text-amber-700">
                  <span className="h-3.5 w-3.5 rounded-full bg-amber-200 flex items-center justify-center text-[10px]">
                    L
                  </span>
                  <span className="hidden sm:inline">Leave</span>
                </div>
              )
            }

            return (
              <button
                key={day}
                onClick={() => {
                  if (record) {
                    setSelectedDayRecord({ date: dateKey, status: record.status, reason: record.reason })
                  }
                }}
                className={`flex flex-col items-center justify-between p-1.5 sm:p-2 h-12 sm:h-16 rounded-xl sm:rounded-2xl transition-all ${bgStyle}`}
              >
                <span className="text-xs sm:text-sm">{day}</span>
                {indicator}
              </button>
            )
          })}
        </div>

        {/* Attendance Summary Text */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <p>
            Current Record: <span className="font-bold text-slate-900">35 / 40 classes attended</span>
          </p>
          <p className="font-extrabold text-brand-600">87.5% Cumulative Attendance</p>
        </div>
      </Card>

      {/* 3. Monthly Attendance Trend Visualization */}
      <Card className="p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Monthly Attendance Trend</h3>
            <p className="text-xs text-slate-500">Historical performance across academic months</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
            Target ≥ 75%
          </span>
        </div>

        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockMonthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                formatter={(value: any) => [`${value}% Attendance`, 'Rate']}
              />
              <Bar dataKey="percentage" fill="#FF5722" radius={[8, 8, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Attendance Rules Modal */}
      <Modal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
        title="School Attendance Rules & Guidelines"
        description="Official policy as mandated by the Directorate of Education and CBSE"
        size="md"
      >
        <div className="space-y-3 pt-2">
          {attendanceRules.map((rule, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <span className="h-5 w-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-extrabold shrink-0">
                  {idx + 1}
                </span>
                {rule.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed pl-6.5">{rule.description}</p>
            </div>
          ))}

          <Button variant="primary" size="sm" onClick={() => setIsRulesOpen(false)} className="w-full mt-3">
            I Understand
          </Button>
        </div>
      </Modal>

      {/* Day Details Modal */}
      {selectedDayRecord && (
        <Modal
          isOpen={!!selectedDayRecord}
          onClose={() => setSelectedDayRecord(null)}
          title={`Attendance Record: ${formatDateDDMMYYYY(selectedDayRecord.date)}`}
          size="sm"
        >
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-semibold text-slate-600">Status</span>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                  selectedDayRecord.status === 'PRESENT'
                    ? 'bg-emerald-100 text-emerald-800'
                    : selectedDayRecord.status === 'ABSENT'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {selectedDayRecord.status}
              </span>
            </div>

            {selectedDayRecord.reason && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Remarks / Reason</span>
                <p className="text-xs text-slate-700">{selectedDayRecord.reason}</p>
              </div>
            )}

            <Button variant="outline" size="sm" onClick={() => setSelectedDayRecord(null)} className="w-full">
              Close
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
