import React from 'react'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useNavigate } from 'react-router-dom'
import { Role } from '../../types'

interface AccessDeniedPageProps {
  attemptedRole?: Role
  currentRole?: Role
}

export const AccessDeniedPage: React.FC<AccessDeniedPageProps> = ({ attemptedRole, currentRole }) => {
  const navigate = useNavigate()

  const dashboardUrl =
    currentRole === 'STUDENT'
      ? '/student/dashboard'
      : currentRole === 'TEACHER'
      ? '/teacher/dashboard'
      : '/admin/dashboard'

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-100 text-rose-600 mb-6 shadow-sm">
        <ShieldAlert className="h-10 w-10" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 mb-2">
        Error 403 • Restricted Access
      </span>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight max-w-md">
        Access Restricted
      </h1>

      <p className="text-sm text-slate-600 max-w-md mt-2 mb-6 leading-relaxed">
        You are currently signed in as <span className="font-bold text-slate-900">{currentRole}</span>. You do not have permission to view {attemptedRole ? `${attemptedRole.toLowerCase()} areas` : 'this page'}.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Button
          variant="primary"
          onClick={() => navigate(dashboardUrl)}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Return to My Dashboard
        </Button>
        <Button variant="outline" onClick={() => navigate('/login')}>
          Switch Account
        </Button>
      </div>
    </div>
  )
}
