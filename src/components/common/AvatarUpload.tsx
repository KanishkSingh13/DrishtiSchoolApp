import React, { useRef } from 'react'
import { Camera, RotateCcw, Upload, Check } from 'lucide-react'
import { toast } from 'sonner'

interface AvatarUploadProps {
  currentAvatar?: string
  onChange: (avatarUrl: string) => void
  disabled?: boolean
  label?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({
  currentAvatar = '/default-avatar.png',
  onChange,
  disabled = false,
  label = "Student Profile Picture",
  className = '',
  size = 'md',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const sizeClasses = {
    sm: 'h-14 w-14 rounded-xl',
    md: 'h-20 w-20 rounded-2xl',
    lg: 'h-24 w-24 rounded-3xl',
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose a valid image file (JPG, PNG, WebP).')
      return
    }

    // Limit to 4MB
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image size must be under 4MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result)
        toast.success('Photo chosen successfully!')
      }
    }
    reader.onerror = () => {
      toast.error('Failed to read image file.')
    }
    reader.readAsDataURL(file)

    // Reset input so re-selecting same file works
    e.target.value = ''
  }

  const handleResetToDefault = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onChange('/default-avatar.png')
    toast.info('Profile picture reset to default avatar.')
  }

  const avatarSrc = currentAvatar || '/default-avatar.png'
  const isDefault = avatarSrc === '/default-avatar.png'

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          {label}
        </label>
      )}

      <div className="flex items-center gap-4 p-3 rounded-2xl border border-slate-200 bg-slate-50/70">
        <div className="relative group shrink-0">
          <img
            src={avatarSrc}
            alt="Avatar preview"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/default-avatar.png'
            }}
            className={`${sizeClasses[size]} object-cover border-2 border-white shadow-sm transition-all group-hover:brightness-90`}
          />

          {!disabled && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity text-white"
              title="Click to upload photo"
            >
              <Camera className="h-5 w-5" />
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={disabled}
          />
        </div>

        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-800 border border-slate-200 shadow-2xs hover:bg-slate-100 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-brand-600" />
              Choose Image
            </button>

            {!isDefault && !disabled && (
              <button
                type="button"
                onClick={handleResetToDefault}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-all cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-400">
            Supports JPG, PNG or WebP (max 4MB).
          </p>
        </div>
      </div>
    </div>
  )
}
