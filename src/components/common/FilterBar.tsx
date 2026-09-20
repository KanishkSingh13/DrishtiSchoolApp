import React from 'react'
import { cn } from '../../lib/utils'

export interface FilterOption {
  label: string
  value: string
  count?: number
}

interface FilterBarProps {
  options: FilterOption[]
  selected: string
  onSelect: (value: string) => void
  className?: string
}

export const FilterBar: React.FC<FilterBarProps> = ({ options, selected, onSelect, className }) => {
  return (
    <div className={cn('flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar', className)}>
      {options.map((opt) => {
        const isSelected = selected === opt.value
        return (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0',
              isSelected
                ? 'bg-brand-500 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            )}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={cn(
                  'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
                  isSelected ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
