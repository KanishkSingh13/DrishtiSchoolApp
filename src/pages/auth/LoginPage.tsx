import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '../../store/useAuthStore'
import { Role } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { GraduationCap, Users, Shield, Lock, User as UserIcon, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import drishtiLogo from '../../assets/drishti-logo.png'

const loginSchema = z.object({
  loginId: z.string().min(1, 'Login ID is required'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  rememberMe: z.boolean().optional(),
})

type LoginFormValues = z.infer<typeof loginSchema>

export const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, login, quickLoginAs, isLoading } = useAuthStore()
  const [selectedRole, setSelectedRole] = useState<Role>('STUDENT')
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [isForgotSubmitted, setIsForgotSubmitted] = useState(false)

  // If already authenticated with saved credentials, automatically direct to their dashboard
  useEffect(() => {
    if (isAuthenticated && user?.role) {
      if (user.role === 'STUDENT') {
        navigate('/student/dashboard', { replace: true })
      } else if (user.role === 'TEACHER') {
        navigate('/teacher/dashboard', { replace: true })
      } else if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true })
      }
    }
  }, [isAuthenticated, user, navigate])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      loginId: 'student1',
      password: 'password123',
      rememberMe: true,
    },
  })

  // When role tab changes, set default login id for quick preview convenience
  const handleRoleChange = (role: Role) => {
    setSelectedRole(role)
    if (role === 'STUDENT') {
      setValue('loginId', 'student1')
    } else if (role === 'TEACHER') {
      setValue('loginId', 'teacher1')
    } else if (role === 'ADMIN') {
      setValue('loginId', 'admin1')
    }
  }

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const user = await login(values.loginId, values.password, selectedRole)
      toast.success(`Welcome back, ${user.name}!`, {
        description: `Signed in as ${user.role}.`,
      })

      if (user.role === 'STUDENT') {
        navigate('/student/dashboard')
      } else if (user.role === 'TEACHER') {
        navigate('/teacher/dashboard')
      } else {
        navigate('/admin/dashboard')
      }
    } catch (err: any) {
      toast.error('Authentication Failed', {
        description: err.message || 'Please check your credentials.',
      })
    }
  }

  const handleQuickDemo = async (userKey: 'student1' | 'teacher1' | 'teacher2' | 'admin1') => {
    const user = await quickLoginAs(userKey)
    toast.success(`Quick Demo: Logged in as ${user.name}`, {
      description: `Role: ${user.role}`,
    })
    if (user.role === 'STUDENT') {
      navigate('/student/dashboard')
    } else if (user.role === 'TEACHER') {
      navigate('/teacher/dashboard')
    } else {
      navigate('/admin/dashboard')
    }
  }

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!forgotEmail) return
    setIsForgotSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-orange-50/20 to-slate-100 flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        {/* Brand Header */}
        <div className="flex justify-center">
          <img
            src={drishtiLogo}
            alt="Drishti School Logo"
            className="h-20 w-20 object-contain"
          />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Drishti School Portal
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Drishti School • Learning to Excel
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-6 px-5 sm:px-8 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-200/80 space-y-6">
          {/* 1. Role Selection Tabs */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Select User Portal
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => handleRoleChange('STUDENT')}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-bold transition-all ${
                  selectedRole === 'STUDENT'
                    ? 'bg-white text-brand-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="h-4 w-4 mb-1" />
                <span>Student</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('TEACHER')}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-bold transition-all ${
                  selectedRole === 'TEACHER'
                    ? 'bg-white text-brand-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="h-4 w-4 mb-1" />
                <span>Teacher</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('ADMIN')}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-bold transition-all ${
                  selectedRole === 'ADMIN'
                    ? 'bg-white text-brand-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="h-4 w-4 mb-1" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* 2. Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Login ID / Admission No."
              placeholder="e.g. student1, teacher1, admin1"
              leftIcon={<UserIcon className="h-4 w-4" />}
              error={errors.loginId?.message}
              {...register('loginId')}
            />

            <Input
              type="password"
              label="Password"
              placeholder="••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 font-medium">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded-md border-slate-300 text-brand-500 focus:ring-brand-500"
                  {...register('rememberMe')}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setIsForgotSubmitted(false)
                  setIsForgotModalOpen(true)
                }}
                className="font-bold text-brand-600 hover:text-brand-700 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full text-base font-bold shadow-md shadow-brand-500/20"
              isLoading={isLoading}
            >
              Sign In to {selectedRole} Portal
            </Button>
          </form>

          {/* 3. Fast Demo One-Click Access (Convenience Bar) */}
          <div className="pt-3 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center mb-2.5">
              1-Click Demo Logins
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemo('student1')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200/70 text-left transition-colors"
              >
                <p className="font-bold text-slate-800">Student</p>
                <p className="text-[10px] text-slate-400">Aarav Sharma (X-A)</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('teacher1')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200/70 text-left transition-colors"
              >
                <p className="font-bold text-slate-800">Class Teacher</p>
                <p className="text-[10px] text-slate-400">Ms. Anita (Full)</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('teacher2')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200/70 text-left transition-colors"
              >
                <p className="font-bold text-slate-800">Subject Teacher</p>
                <p className="text-[10px] text-slate-400">Mr. Rajesh (Partial)</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('admin1')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200/70 text-left transition-colors"
              >
                <p className="font-bold text-slate-800">Admin</p>
                <p className="text-[10px] text-slate-400">Dr. Sunita Rao</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        title="Reset Password"
        description="Enter your registered email address or Admission Number"
        size="sm"
      >
        {!isForgotSubmitted ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4 pt-1">
            <p className="text-xs text-slate-600">
              For security, students must obtain reset codes from their Class Teacher or the School IT Cell.
            </p>
            <Input
              type="email"
              label="Registered Email"
              placeholder="e.g. parent@example.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsForgotModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Send Reset Link
              </Button>
            </div>
          </form>
        ) : (
          <div className="py-4 text-center space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">Reset Instructions Sent</h4>
            <p className="text-xs text-slate-500">
              If an account is associated with <span className="font-semibold text-slate-800">{forgotEmail}</span>, password reset instructions have been dispatched.
            </p>
            <Button variant="primary" size="sm" onClick={() => setIsForgotModalOpen(false)} className="w-full mt-2">
              Back to Login
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
