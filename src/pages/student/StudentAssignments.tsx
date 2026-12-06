import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { AssignmentCard } from '../../components/cards/AssignmentCard'
import { FilterBar, FilterOption } from '../../components/common/FilterBar'
import { SearchBar } from '../../components/common/SearchBar'
import { EmptyState } from '../../components/common/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { assignmentService } from '../../services/assignmentService'
import { useAuthStore } from '../../store/useAuthStore'
import { formatDateDDMMYYYY } from '../../lib/utils'
import { Assignment } from '../../types'
import { FileText, Download, Calendar, User } from 'lucide-react'
import { toast } from 'sonner'

export const StudentAssignments: React.FC = () => {
  const { user } = useAuthStore()
  const studentClass = user?.studentDetails?.className || 'Class X'

  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('ALL')
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)

  useEffect(() => {
    loadAssignments()
  }, [studentClass])

  const loadAssignments = async () => {
    setIsLoading(true)
    try {
      const list = await assignmentService.getAssignments()
      // Show assignments matching the student's class (or all if className is unset)
      const matched = list.filter(
        (a) => !a.className || a.className.toLowerCase() === studentClass.toLowerCase()
      )
      setAssignments(matched.length > 0 ? matched : list)
    } catch (err) {
      console.warn('Failed to load assignments:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const subjects = Array.from(new Set(assignments.map((a) => a.subject)))
  const filterOptions: FilterOption[] = [
    { label: 'All Subjects', value: 'ALL', count: assignments.length },
    ...subjects.map((sub) => ({
      label: sub,
      value: sub,
      count: assignments.filter((a) => a.subject === sub).length,
    })),
  ]

  const filtered = assignments.filter((a) => {
    const matchesSubject = selectedSubject === 'ALL' || a.subject === selectedSubject
    const matchesSearch =
      !search.trim() ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase()) ||
      a.subject.toLowerCase().includes(search.toLowerCase()) ||
      a.teacherName.toLowerCase().includes(search.toLowerCase())
    return matchesSubject && matchesSearch
  })

  const handleDownload = (assignment: Assignment) => {
    assignmentService.downloadAssignmentAttachment(assignment)
    toast.success(`Downloading ${assignment.attachmentName || `${assignment.title}.pdf`}...`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments & Study Worksheets"
        subtitle={`View and download subject worksheets and assignments uploaded by your teachers for ${studentClass}`}
      />

      {/* Search & Subject Filter */}
      <div className="space-y-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search assignments by title, subject, or teacher..."
        />
        <FilterBar
          options={filterOptions}
          selected={selectedSubject}
          onSelect={setSelectedSubject}
        />
      </div>

      {/* Assignments List */}
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 font-semibold">
          Loading uploaded assignments...
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              onViewClick={(a) => setSelectedAssignment(a)}
              onDownloadClick={handleDownload}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No assignments found"
          description="There are no assignments matching your current search or subject filter."
          icon={<FileText className="h-8 w-8" />}
          actionLabel="View All"
          onAction={() => {
            setSelectedSubject('ALL')
            setSearch('')
          }}
        />
      )}

      {/* View Assignment Modal */}
      {selectedAssignment && (
        <Modal
          isOpen={!!selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
          title={selectedAssignment.title}
          size="md"
        >
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 border border-brand-200/70">
                {selectedAssignment.subject} • {selectedAssignment.className}-{selectedAssignment.section}
              </span>
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Uploaded: {formatDateDDMMYYYY(selectedAssignment.uploadedDate)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 py-2 border-y border-slate-100">
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Uploaded By</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {selectedAssignment.teacherName}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-400">Target Completion Date</p>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {formatDateDDMMYYYY(selectedAssignment.dueDate)}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Task Instructions</p>
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100 whitespace-pre-line">
                {selectedAssignment.description}
              </p>
            </div>

            {selectedAssignment.attachmentName && (
              <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-brand-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 min-w-0">
                  <FileText className="h-4 w-4 text-brand-500 shrink-0" />
                  <span className="truncate">{selectedAssignment.attachmentName}</span>
                  {selectedAssignment.attachmentSize && (
                    <span className="text-slate-400 font-normal shrink-0">
                      ({selectedAssignment.attachmentSize})
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => handleDownload(selectedAssignment)}
                >
                  Download PDF
                </Button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setSelectedAssignment(null)}>
                Close
              </Button>
              {selectedAssignment.attachmentName && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => handleDownload(selectedAssignment)}
                >
                  Download Assignment
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
