import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { HomeworkCard } from '../../components/cards/HomeworkCard'
import { FilterBar, FilterOption } from '../../components/common/FilterBar'
import { EmptyState } from '../../components/common/EmptyState'
import { homeworkService } from '../../services/homeworkService'
import { mockHomework } from '../../data/mock/homework'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { DailyHomework } from '../../types'
import { BookOpen, Calendar, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export const StudentHomework: React.FC = () => {
  const [homeworkList, setHomeworkList] = useState<DailyHomework[]>(mockHomework)
  const [selectedSubject, setSelectedSubject] = useState('ALL')
  const [selectedDate, setSelectedDate] = useState('ALL')

  const subjects = ['ALL', 'Mathematics', 'Science', 'English Language & Lit', 'Social Science', 'Hindi Course-A', 'Information Technology']

  const filterOptions: FilterOption[] = subjects.map((sub) => ({
    label: sub === 'ALL' ? 'All Subjects' : sub.split(' ')[0],
    value: sub,
  }))

  const handleToggleTask = async (taskId: string, isCompleted: boolean) => {
    await homeworkService.toggleTaskDone(taskId, isCompleted)

    setHomeworkList((prev) =>
      prev.map((day) => ({
        ...day,
        items: day.items.map((item) =>
          item.id === taskId ? { ...item, isCompleted } : item
        ),
      }))
    )

    toast.success(isCompleted ? 'Homework task marked done!' : 'Task status reset to pending')
  }

  // Filter items by subject and date
  const filteredList = homeworkList
    .map((day) => {
      if (selectedDate !== 'ALL' && day.date !== selectedDate) return null

      const matchingItems = day.items.filter((item) => {
        if (selectedSubject === 'ALL') return true
        return item.subject.toLowerCase().includes(selectedSubject.toLowerCase())
      })

      if (matchingItems.length === 0) return null

      return {
        ...day,
        items: matchingItems,
      }
    })
    .filter(Boolean) as DailyHomework[]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Class Homework"
        subtitle="Subject tasks, notebook exercises, and home revisions posted by your Class Teacher"
      />

      {/* Subject Filter Bar */}
      <div className="space-y-2">
        <FilterBar
          options={filterOptions}
          selected={selectedSubject}
          onSelect={setSelectedSubject}
        />
      </div>

      {/* Date-Grouped Homework Feed */}
      {filteredList.length > 0 ? (
        <div className="space-y-6">
          {filteredList.map((day) => {
            const completedCount = day.items.filter((i) => i.isCompleted).length
            const isAllCompleted = completedCount === day.items.length

            return (
              <div key={day.date} className="space-y-3">
                {/* Date Header Strip */}
                <div className="flex items-center justify-between bg-slate-100/80 px-4 py-2.5 rounded-2xl border border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-brand-500" />
                    <span className="text-sm font-extrabold text-slate-900">{formatDateDDMMYYYY(day.date)}</span>
                    <span className="text-xs text-slate-500 font-medium">• Class X-A</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isAllCompleted
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {completedCount} / {day.items.length} Done
                    </span>
                  </div>
                </div>

                {/* Items for this date */}
                <div className="space-y-2">
                  {day.items.map((item) => (
                    <HomeworkCard
                      key={item.id}
                      item={item}
                      onToggleComplete={handleToggleTask}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyState
          title="No homework tasks found"
          description="There are no homework tasks for the selected subject and date criteria."
          icon={<BookOpen className="h-8 w-8" />}
          actionLabel="Clear Subject Filter"
          onAction={() => setSelectedSubject('ALL')}
        />
      )}
    </div>
  )
}
