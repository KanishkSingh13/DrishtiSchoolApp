import React, { useState, useEffect, useRef } from 'react'
import { Calendar } from 'lucide-react'
import { cn, formatDateDDMMYYYY, parseDDMMYYYYToISO } from '../../lib/utils'

interface DateInputProps {
  label?: string
  value: string // YYYY-MM-DD
  onChange: (isoDate: string) => void
  className?: string
  required?: boolean
  placeholder?: string
}

/**
 * Locale-independent DD/MM/YYYY date input backed by YYYY-MM-DD values
 * and a native calendar picker trigger.
 */
export const DateInput: React.FC<DateInputProps> = ({
  label,
  value,
  onChange,
  className,
  required,
  placeholder = 'DD/MM/YYYY',
}) => {
  const [textValue, setTextValue] = useState(() => formatDateDDMMYYYY(value))
  const pickerRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setTextValue(formatDateDDMMYYYY(value))
  }, [value])

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    setTextValue(raw)
    if (!raw.trim() && !required) {
      onChange('')
      return
    }
    const parsed = parseDDMMYYYYToISO(raw)
    if (parsed) {
      onChange(parsed)
    }
  }

  const handleBlur = () => {
    if (!textValue.trim() && !required) {
      onChange('')
      return
    }
    const parsed = parseDDMMYYYYToISO(textValue)
    if (parsed) {
      onChange(parsed)
    } else {
      // Revert to last valid formatted date if incomplete/invalid
      setTextValue(formatDateDDMMYYYY(value))
    }
  }

  const openPicker = () => {
    const picker = pickerRef.current as (HTMLInputElement & { showPicker?: () => void }) | null
    if (!picker) return
    if (typeof picker.showPicker === 'function') {
      try {
        picker.showPicker()
        return
      } catch {
        // Fallback below if showPicker fails
      }
    }
    picker.focus()
    picker.click()
  }

  const inputBox = (
    <div
      className={cn(
        'relative flex items-center rounded-xl border border-slate-200 bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20',
        label && !className?.includes('h-') ? 'h-11 w-full' : '',
        className
      )}
    >
      <input
        type="text"
        inputMode="numeric"
        maxLength={10}
        placeholder={placeholder}
        value={textValue}
        onChange={handleTextChange}
        onBlur={handleBlur}
        required={required}
        className="h-full w-full min-w-0 bg-transparent pl-2.5 pr-7 text-xs font-medium text-slate-800 focus:outline-none"
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="Open calendar"
        className="absolute right-1.5 flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-brand-600 transition-colors"
      >
        <Calendar className="h-3.5 w-3.5 pointer-events-none" />
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          value={value || ''}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value)
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </button>
    </div>
  )

  if (!label) return inputBox

  return (
    <div className="space-y-1 text-left w-full">
      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</label>
      {inputBox}
    </div>
  )
}
