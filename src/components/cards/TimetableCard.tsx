import React from 'react'
import { TimetableSlot } from '../../types'
import { Clock, MapPin, User } from 'lucide-react'
import { cn } from '../../lib/utils'

interface TimetableCardProps {
  slot: TimetableSlot
  isCurrentPeriod?: boolean
  className?: string
}

export const TimetableCard: React.FC<TimetableCardProps> = ({ slot, isCurrentPeriod = false, className }) => {
  return (
    <div
      className={cn(
        'relative flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-all duration-200',
        isCurrentPeriod
          ? 'bg-gradient-to-r from-brand-50 to-orange-50/40 border-brand-300 shadow-sm'
          : 'bg-white border-slate-200/80 hover:border-slate-300'
      )}
    >
      {isCurrentPeriod && (
        <span className="absolute -top-2.5 right-4 bg-brand-600 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-sm tracking-wider">
          Ongoing Now
        </span>
      )}

      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl font-bold text-xs',
            isCurrentPeriod ? 'bg-brand-500 text-white shadow-sm' : 'bg-slate-100 text-slate-700'
          )}
        >
          <span className="text-[10px] uppercase text-opacity-80">Period</span>
          <span className="text-sm font-extrabold">{slot.period}</span>
        </div>

        <div className="space-y-0.5 min-w-0">
          <h4 className="text-sm font-bold text-slate-900 truncate">{slot.subject}</h4>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
              <Clock className="h-3 w-3 text-slate-400" />
              <span>{slot.startTime} - {slot.endTime}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="h-3 w-3 text-slate-400" />
              <span className="truncate max-w-[130px]">{slot.teacherName}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="shrink-0 text-right pl-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
          <MapPin className="h-3 w-3 text-slate-400" />
          <span>{slot.room}</span>
        </span>
      </div>
    </div>
  )
}
