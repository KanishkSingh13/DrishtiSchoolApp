import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { adminService } from '../../services/adminService'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  School,
  Layers,
  CalendarCheck,
  Bell,
  ShieldCheck,
  TrendingUp,
  Activity,
  ArrowRight,
  Plus,
} from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate()
  const [metrics, setMetrics] = useState<any>(null)

  useEffect(() => {
    adminService.getDashboardMetrics().then(setMetrics)
  }, [])

  if (!metrics) {
    return <div className="p-8 text-center text-slate-400">Loading admin metrics...</div>
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrative Command Center"
        subtitle="Drishti Vidya Mandir • Real-time Institutional Overview"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/admin/permissions')}
              leftIcon={<ShieldCheck className="h-4 w-4 text-brand-500" />}
            >
              Staff Permissions
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/admin/students')}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Student
            </Button>
          </div>
        }
      />

      {/* High-Level Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <StatCard
          title="Total Students"
          value={metrics.totalStudents}
          subtitle="Across classes IX-XII"
          icon={<Users className="h-6 w-6" />}
          iconBgColor="bg-blue-50 text-blue-600"
          onClick={() => navigate('/admin/students')}
        />

        <StatCard
          title="Faculty Staff"
          value={metrics.totalTeachers}
          subtitle="Active educators"
          icon={<School className="h-6 w-6" />}
          iconBgColor="bg-purple-50 text-purple-600"
          onClick={() => navigate('/admin/teachers')}
        />

        <StatCard
          title="Classes & Secs"
          value={`${metrics.totalClasses} / ${metrics.totalSections}`}
          subtitle="36 class sections"
          icon={<Layers className="h-6 w-6" />}
          iconBgColor="bg-amber-50 text-amber-600"
          onClick={() => navigate('/admin/classes')}
        />

        <StatCard
          title="Today's Attendance"
          value={`${metrics.todayAttendanceRate}%`}
          subtitle="Target ≥ 75%"
          trend={{ value: '1.2%', isPositive: true }}
          icon={<CalendarCheck className="h-6 w-6" />}
          iconBgColor="bg-emerald-50 text-emerald-600"
          onClick={() => navigate('/admin/attendance')}
        />

        <StatCard
          title="Active Notices"
          value="6"
          subtitle="Broadcast circulars"
          icon={<Bell className="h-6 w-6" />}
          iconBgColor="bg-brand-50 text-brand-600"
          onClick={() => navigate('/admin/notices')}
        />
      </div>

      {/* Two Column Layout: Attendance Graph & System Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Attendance Trend Chart */}
        <Card className="p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Weekly School Attendance Trend</h3>
              <p className="text-xs text-slate-500">Consolidated attendance across all 36 sections</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              Avg: 92.4%
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.attendanceTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5722" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FF5722" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[80, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`${val}% Attendance`, 'Rate']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#FF5722"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#attendanceGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Live System Activity Feed */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-brand-500" />
              <h3 className="text-base font-extrabold text-slate-900">Recent School Actions</h3>
            </div>
          </div>

          <div className="space-y-3.5 divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {metrics.recentActivities.map((act: any) => (
              <div key={act.id} className="pt-3 first:pt-0 space-y-1">
                <p className="text-xs font-semibold text-slate-800 leading-snug">{act.text}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="capitalize">{act.type} event</span>
                  <span>{act.time}</span>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/attendance')}
            className="w-full text-xs text-brand-600 hover:text-brand-700"
          >
            Audit Logs
          </Button>
        </Card>
      </div>

      {/* Quick Administrative Management Cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Management Portals
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card
            hoverable
            onClick={() => navigate('/admin/students')}
            className="p-5 flex items-start gap-4 hover:border-brand-300 group"
          >
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-105 transition-transform">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Student Directory</h4>
              <p className="text-xs text-slate-500 mt-0.5">Enrolments, sections, guardian profiles</p>
            </div>
          </Card>

          <Card
            hoverable
            onClick={() => navigate('/admin/teachers')}
            className="p-5 flex items-start gap-4 hover:border-brand-300 group"
          >
            <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 group-hover:scale-105 transition-transform">
              <School className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Faculty Management</h4>
              <p className="text-xs text-slate-500 mt-0.5">Teachers, subject loads, assignments</p>
            </div>
          </Card>

          <Card
            hoverable
            onClick={() => navigate('/admin/permissions')}
            className="p-5 flex items-start gap-4 hover:border-brand-300 group"
          >
            <div className="p-3 rounded-2xl bg-brand-50 text-brand-600 group-hover:scale-105 transition-transform">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Permissions Matrix</h4>
              <p className="text-xs text-slate-500 mt-0.5">Attendance, marks, notice rights</p>
            </div>
          </Card>

          <Card
            hoverable
            onClick={() => navigate('/admin/classes')}
            className="p-5 flex items-start gap-4 hover:border-brand-300 group"
          >
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Classes & Sections</h4>
              <p className="text-xs text-slate-500 mt-0.5">Grades IX-XII, sections & subjects</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
