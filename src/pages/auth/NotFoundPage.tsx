import React from 'react'
import { FileQuestion, Home } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate()
  const { role } = useAuthStore()

  const dashboardUrl =
    role === 'STUDENT'
      ? '/student/dashboard'
      : role === 'TEACHER'
      ? '/teacher/dashboard'
      : role === 'ADMIN'
      ? '/admin/dashboard'
      : '/login'

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100 text-slate-500 mb-6 shadow-sm">
        <FileQuestion className="h-10 w-10 text-brand-500" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 mb-2">
        Error 404
      </span>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight max-w-md">
        Page Not Found
      </h1>

      <p className="text-sm text-slate-500 max-w-md mt-2 mb-6">
        The requested screen does not exist or has been moved.
      </p>

      <Button
        variant="primary"
        onClick={() => navigate(dashboardUrl)}
        leftIcon={<Home className="h-4 w-4" />}
      >
        Go to Home
      </Button>
    </div>
  )
}
