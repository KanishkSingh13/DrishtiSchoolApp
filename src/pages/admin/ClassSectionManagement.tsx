import React, { useState, useEffect } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { adminService } from '../../services/adminService'
import { SchoolClass, SchoolSection, SchoolSubject, TeacherProfile } from '../../types'
import { ALL_STANDARD_CLASSES, StandardClassMeta } from '../../data/mock/classes'
import {
  Layers,
  Plus,
  BookOpen,
  Users,
  UserCheck,
  CheckCircle2,
  Sparkles,
  Check,
  School,
  AlertCircle,
  Trash2,
  X,
  PlusCircle,
  Settings2,
} from 'lucide-react'
import { toast } from 'sonner'

export const DEFAULT_SENIOR_SECONDARY_STREAMS = [
  { name: 'Non-Med', label: 'Non-Medical (PCM)', color: 'bg-blue-50 text-blue-700 border-blue-200', desc: 'Physics, Chemistry, Mathematics' },
  { name: 'Med', label: 'Medical (PCB)', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', desc: 'Physics, Chemistry, Biology' },
  { name: 'Humanities', label: 'Humanities (Arts)', color: 'bg-purple-50 text-purple-700 border-purple-200', desc: 'History, Pol Science, Psychology' },
  { name: 'Commerce', label: 'Commerce', color: 'bg-amber-50 text-amber-700 border-amber-200', desc: 'Accountancy, Business Studies, Economics' },
]

export const ClassSectionManagement: React.FC = () => {
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [sections, setSections] = useState<SchoolSection[]>([])
  const [subjects, setSubjects] = useState<SchoolSubject[]>([])
  const [teachers, setTeachers] = useState<TeacherProfile[]>([])
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL')

  // Modal states
  const [isAddClassOpen, setIsAddClassOpen] = useState(false)
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false)
  const [isAssignStreamOpen, setIsAssignStreamOpen] = useState(false)
  const [isAssignTeacherOpen, setIsAssignTeacherOpen] = useState(false)
  const [isAssignSubjectTeacherOpen, setIsAssignSubjectTeacherOpen] = useState(false)
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false)

  // Quick Add Section modal state
  const [addSectionClassName, setAddSectionClassName] = useState<string>('Class X')
  const [newSingleSectionName, setNewSingleSectionName] = useState<string>('')

  // Assign Stream to Section modal state
  const [streamAssignClassName, setStreamAssignClassName] = useState<string>('Class XI')
  const [streamAssignSectionName, setStreamAssignSectionName] = useState<string>('A')
  const [streamAssignSelectedStream, setStreamAssignSelectedStream] = useState<string>('Non-Med')
  const [newStreamModalInput, setNewStreamModalInput] = useState<string>('')
  const [isSubmittingStream, setIsSubmittingStream] = useState(false)

  // Add / Configure Academic Class state
  const [selectedStandardClass, setSelectedStandardClass] = useState<StandardClassMeta>(ALL_STANDARD_CLASSES[0])
  const [isCustomClassMode, setIsCustomClassMode] = useState(false)
  const [customClassNameInput, setCustomClassNameInput] = useState('')
  const [customGradeLevelInput, setCustomGradeLevelInput] = useState<number>(1)
  const [newClassSections, setNewClassSections] = useState<string[]>(['A', 'B', 'C', 'D'])
  const [newSectionCustomInput, setNewSectionCustomInput] = useState('')
  const [newClassStreams, setNewClassStreams] = useState<string[]>(['Non-Med', 'Med', 'Humanities', 'Commerce'])
  const [newStreamCustomInput, setNewStreamCustomInput] = useState('')
  const [isSubmittingClass, setIsSubmittingClass] = useState(false)

  // Assignment form states
  const [selectedClassName, setSelectedClassName] = useState('Class X')
  const [selectedSectionName, setSelectedSectionName] = useState('A')
  const [selectedTeacherId, setSelectedTeacherId] = useState('t-201')
  const [selectedSubjectName, setSelectedSubjectName] = useState('Mathematics')

  // Add subject state
  const [newSubjectName, setNewSubjectName] = useState('')
  const [newSubjectCode, setNewSubjectCode] = useState('')

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    const [cls, secs, subs, tchs] = await Promise.all([
      adminService.getClasses(),
      adminService.getSections(),
      adminService.getSubjects(),
      adminService.getTeachers(),
    ])
    setClasses(cls)
    setSections(secs)
    setSubjects(subs)
    setTeachers(tchs)

    if (cls.length > 0) {
      if (!cls.some((c) => c.name === selectedClassName)) {
        setSelectedClassName(cls[0].name)
        setSelectedSectionName(cls[0].sections[0] || 'A')
      }
      if (!cls.some((c) => c.name === addSectionClassName)) {
        setAddSectionClassName(cls[0].name)
      }
    }
    if (tchs.length > 0 && !selectedTeacherId) {
      setSelectedTeacherId(tchs[0].id)
    }
  }

  // Determine if a class is Senior Secondary (XI or XII)
  const isSeniorSecondary = (name: string, grade?: number) => {
    return name === 'Class XI' || name === 'Class XII' || (grade !== undefined && grade >= 11)
  }

  const getStreamBadgeColor = (streamName?: string) => {
    if (!streamName) return 'bg-slate-100 text-slate-600 border-slate-200'
    const lower = streamName.toLowerCase()
    if (lower.includes('non-med') || lower.includes('pcm')) {
      return 'bg-blue-50 text-blue-700 border-blue-200'
    }
    if (lower.includes('med') || lower.includes('pcb')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
    if (lower.includes('humanities') || lower.includes('arts')) {
      return 'bg-purple-50 text-purple-700 border-purple-200'
    }
    if (lower.includes('commerce')) {
      return 'bg-amber-50 text-amber-700 border-amber-200'
    }
    return 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }

  // Open modal to configure or add a class
  const handleOpenAddClass = (initialClassMeta?: StandardClassMeta) => {
    setIsCustomClassMode(false)
    setCustomClassNameInput('')
    setCustomGradeLevelInput(1)
    const targetMeta = initialClassMeta || ALL_STANDARD_CLASSES[0]
    handleSelectClassPreset(targetMeta)
    setIsAddClassOpen(true)
  }

  // Selecting a class level automatically configures defaults without typing class title or grade level
  const handleSelectClassPreset = (meta: StandardClassMeta) => {
    setIsCustomClassMode(false)
    setSelectedStandardClass(meta)
    const existing = classes.find((c) => c.name.toLowerCase() === meta.name.toLowerCase())

    if (existing && existing.sections && existing.sections.length > 0) {
      setNewClassSections([...existing.sections])
      setNewClassStreams(
        existing.streams && existing.streams.length > 0
          ? [...existing.streams]
          : ['Non-Med', 'Med', 'Humanities', 'Commerce']
      )
    } else {
      if (meta.gradeLevel >= 11) {
        // Classes XI and XII: default sections till B (A, B)
        setNewClassSections(['A', 'B'])
        setNewClassStreams(['Non-Med', 'Med', 'Humanities', 'Commerce'])
      } else {
        // Classes I to X: default sections till D (A, B, C, D)
        setNewClassSections(['A', 'B', 'C', 'D'])
        setNewClassStreams(['Non-Med', 'Med', 'Humanities', 'Commerce'])
      }
    }
    setNewSectionCustomInput('')
    setNewStreamCustomInput('')
  }

  // Toggle checkbox / pill for a section
  const toggleSectionChoice = (sec: string) => {
    if (newClassSections.includes(sec)) {
      if (newClassSections.length <= 1) {
        toast.error('A class must have at least one section.')
        return
      }
      setNewClassSections(newClassSections.filter((s) => s !== sec))
    } else {
      setNewClassSections([...newClassSections, sec].sort())
    }
  }

  // Add more sections (e.g. E, F, G, H, etc.)
  const handleAddCustomSection = (presetLetter?: string) => {
    const raw = presetLetter || newSectionCustomInput
    const letter = raw.trim().toUpperCase()
    if (!letter) {
      toast.error('Please enter a section name/letter (e.g. E, F, G).')
      return
    }
    if (newClassSections.includes(letter)) {
      toast.info(`Section ${letter} is already in the list.`)
      return
    }
    setNewClassSections([...newClassSections, letter].sort())
    setNewSectionCustomInput('')
    toast.success(`Section ${letter} added!`)
  }

  // Add more custom streams for Senior Secondary (string input)
  const handleAddCustomStream = () => {
    const str = newStreamCustomInput.trim()
    if (!str) {
      toast.error('Please enter a stream name (e.g. Vocational, Fine Arts, Legal Studies).')
      return
    }
    if (newClassStreams.some((s) => s.toLowerCase() === str.toLowerCase())) {
      toast.info(`Stream "${str}" already exists.`)
      return
    }
    setNewClassStreams([...newClassStreams, str])
    setNewStreamCustomInput('')
    toast.success(`Stream "${str}" added!`)
  }

  const handleRemoveStream = (streamName: string) => {
    if (newClassStreams.length <= 1) {
      toast.error('At least one stream is recommended for senior secondary.')
      return
    }
    setNewClassStreams(newClassStreams.filter((s) => s !== streamName))
  }

  // Save class with sections and streams to database
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newClassSections.length === 0) {
      toast.error('Please select or add at least one section.')
      return
    }

    const classNameToSave = isCustomClassMode
      ? customClassNameInput.trim()
      : selectedStandardClass.name

    if (!classNameToSave) {
      toast.error('Please enter a valid class name.')
      return
    }

    const gradeLevelToSave = isCustomClassMode
      ? customGradeLevelInput
      : selectedStandardClass.gradeLevel

    const isSenior = gradeLevelToSave >= 11
    setIsSubmittingClass(true)
    try {
      await adminService.addClass({
        name: classNameToSave,
        gradeLevel: gradeLevelToSave,
        sections: newClassSections,
        streams: isSenior ? newClassStreams : undefined,
      })

      toast.success('Academic Class & Sections Saved in Database!', {
        description: `${classNameToSave} configured with sections ${newClassSections.join(
          ', '
        )}${isSenior ? ` and ${newClassStreams.length} stream(s)` : ''}.`,
      })

      setIsAddClassOpen(false)
      await loadAll()
    } catch (err: any) {
      toast.error(err?.message || 'Failed saving to database.')
    } finally {
      setIsSubmittingClass(false)
    }
  }

  // Quick single section adder modal
  const handleOpenAddSectionModal = (targetClass?: string) => {
    const clsName = targetClass || (classes[0]?.name ?? 'Class X')
    setAddSectionClassName(clsName)
    const targetObj = classes.find((c) => c.name === clsName)
    const existing = targetObj ? targetObj.sections : []
    const nextCharCode = existing.length > 0 ? Math.max(...existing.map((s) => s.charCodeAt(0))) + 1 : 65
    const nextSuggested = String.fromCharCode(nextCharCode <= 90 ? nextCharCode : 65)
    setNewSingleSectionName(existing.includes(nextSuggested) ? '' : nextSuggested)
    setIsAddSectionOpen(true)
  }

  const handleCreateSingleSection = async (e: React.FormEvent) => {
    e.preventDefault()
    const sec = newSingleSectionName.trim().toUpperCase()
    if (!sec) {
      toast.error('Please specify a section name.')
      return
    }
    try {
      await adminService.addSectionToClass(addSectionClassName, sec)
      toast.success('Section Created in Database!', {
        description: `Section ${sec} successfully added to ${addSectionClassName}.`,
      })
      setIsAddSectionOpen(false)
      setNewSingleSectionName('')
      await loadAll()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add section.')
    }
  }

  const handleDeleteSection = async (className: string, sectionName: string) => {
    if (!confirm(`Are you sure you want to remove Section ${sectionName} from ${className}? This will update the database.`)) {
      return
    }
    try {
      await adminService.deleteSectionFromClass(className, sectionName)
      toast.success(`Section ${sectionName} removed from ${className} in database.`)
      await loadAll()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to remove section.')
    }
  }

  const handleDeleteClass = async (className: string) => {
    if (!confirm(`Are you sure you want to delete entire ${className} and all its sections? This will update the database.`)) {
      return
    }
    try {
      await adminService.deleteClass(className)
      toast.success(`${className} and its sections deleted successfully from database.`)
      if (selectedClassFilter === className) {
        setSelectedClassFilter('ALL')
      }
      await loadAll()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete class.')
    }
  }

  // Open Assign Stream Modal (e.g. XI-A Non med)
  const handleOpenAssignStream = (className?: string, sectionName?: string) => {
    const seniorClasses = classes.filter((c) => isSeniorSecondary(c.name, c.gradeLevel))
    const defaultCls = className || (seniorClasses.length > 0 ? seniorClasses[0].name : 'Class XI')
    setStreamAssignClassName(defaultCls)

    const clsObj = classes.find((c) => c.name === defaultCls)
    const availableSections = clsObj && clsObj.sections.length > 0 ? clsObj.sections : ['A', 'B']
    const defaultSec = sectionName || availableSections[0] || 'A'
    setStreamAssignSectionName(defaultSec)

    const secObj = sections.find((s) => s.className === defaultCls && s.sectionName === defaultSec)
    const availableStreams =
      clsObj?.streams && clsObj.streams.length > 0
        ? clsObj.streams
        : ['Non-Med', 'Med', 'Humanities', 'Commerce']

    setStreamAssignSelectedStream(secObj?.stream || availableStreams[0] || 'Non-Med')
    setNewStreamModalInput('')
    setIsAssignStreamOpen(true)
  }

  const handleAddNewStreamToModal = async () => {
    const trimmed = newStreamModalInput.trim()
    if (!trimmed) {
      toast.error('Please enter a stream name (e.g. Vocational, Computer Science).')
      return
    }

    try {
      await adminService.addStreamToClass(streamAssignClassName, trimmed)
      toast.success(`Stream "${trimmed}" added to ${streamAssignClassName} in Database!`)
      setStreamAssignSelectedStream(trimmed)
      setNewStreamModalInput('')
      await loadAll()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add stream.')
    }
  }

  const handleAssignStreamSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!streamAssignSelectedStream) {
      toast.error('Please select a stream.')
      return
    }

    setIsSubmittingStream(true)
    try {
      await adminService.assignSectionStream(
        streamAssignClassName,
        streamAssignSectionName,
        streamAssignSelectedStream
      )
      toast.success('Stream Allocated in Database!', {
        description: `${streamAssignClassName} - Section ${streamAssignSectionName} is now assigned to ${streamAssignSelectedStream}.`,
      })
      setIsAssignStreamOpen(false)
      await loadAll()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to assign stream.')
    } finally {
      setIsSubmittingStream(false)
    }
  }

  const handleAssignClassTeacher = async (e: React.FormEvent) => {
    e.preventDefault()
    await adminService.assignClassTeacher(selectedClassName, selectedSectionName, selectedTeacherId)
    const teacher = teachers.find((t) => t.id === selectedTeacherId)
    toast.success('Class Teacher Assigned in Database!', {
      description: `${teacher?.name} is now the official Class Teacher of ${selectedClassName}-${selectedSectionName}.`,
    })
    setIsAssignTeacherOpen(false)
    loadAll()
  }

  const handleAssignSubjectTeacher = async (e: React.FormEvent) => {
    e.preventDefault()
    await adminService.assignSubjectTeacher(
      selectedTeacherId,
      selectedSubjectName,
      selectedClassName,
      selectedSectionName
    )
    const teacher = teachers.find((t) => t.id === selectedTeacherId)
    toast.success('Subject Faculty Assigned in Database!', {
      description: `${teacher?.name} assigned to teach ${selectedSubjectName} to ${selectedClassName}-${selectedSectionName}.`,
    })
    setIsAssignSubjectTeacherOpen(false)
    loadAll()
  }

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubjectName || !newSubjectCode) return
    await adminService.addSubject({
      id: `sub-${Date.now()}`,
      name: newSubjectName,
      code: newSubjectCode,
      category: 'Core',
    })
    toast.success(`Subject "${newSubjectName}" added in database.`)
    setIsAddSubjectOpen(false)
    setNewSubjectName('')
    setNewSubjectCode('')
    loadAll()
  }

  // Active class for teacher modal
  const activeClassObj = classes.find((c) => c.name === selectedClassName)
  const availableSectionsForSelectedClass = activeClassObj
    ? activeClassObj.sections
    : ['A', 'B']

  // Filter sections by class if selected
  const displayedSections =
    selectedClassFilter === 'ALL'
      ? sections
      : sections.filter((s) => s.className === selectedClassFilter)

  // Compute suggestions for sections to add
  const nextAlphabeticalSuggestions = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].filter(
    (letter) => !newClassSections.includes(letter)
  )

  // Stream modal active class sections & streams
  const streamModalClassObj = classes.find((c) => c.name === streamAssignClassName)
  const streamModalAvailableSections =
    streamModalClassObj && streamModalClassObj.sections.length > 0
      ? streamModalClassObj.sections
      : ['A', 'B']

  const streamModalAvailableStreams =
    streamModalClassObj && streamModalClassObj.streams && streamModalClassObj.streams.length > 0
      ? streamModalClassObj.streams
      : ['Non-Med', 'Med', 'Humanities', 'Commerce']

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes, Sections & Academic Allocations"
        subtitle="Manage academic classes, configure sections, allocate streams, and designate faculty teachers"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAssignSubjectTeacherOpen(true)}
              leftIcon={<BookOpen className="h-4 w-4 text-brand-500" />}
            >
              Assign Subject Teacher
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAssignTeacherOpen(true)}
              leftIcon={<UserCheck className="h-4 w-4 text-purple-600" />}
            >
              Assign Class Teacher
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenAssignStream()}
              leftIcon={<Sparkles className="h-4 w-4 text-purple-600" />}
              className="border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              Assign Stream (XI & XII)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenAddSectionModal(selectedClassFilter !== 'ALL' ? selectedClassFilter : undefined)}
              leftIcon={<PlusCircle className="h-4 w-4 text-emerald-600" />}
            >
              + Add Section
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleOpenAddClass()}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add / Configure Class
            </Button>
          </div>
        }
      />

      {/* Class Filter & Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedClassFilter('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              selectedClassFilter === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            All Classes ({classes.length})
          </button>
          {classes.map((cls) => {
            const isSenior = isSeniorSecondary(cls.name, cls.gradeLevel)
            const isSelected = selectedClassFilter === cls.name

            return (
              <div
                key={cls.id}
                className="inline-flex items-center rounded-xl shrink-0 group relative"
              >
                <button
                  type="button"
                  onClick={() => setSelectedClassFilter(cls.name)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                    isSelected
                      ? 'bg-brand-500 text-white border-brand-500 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>{cls.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cls.sections.length} {cls.sections.length === 1 ? 'Sec' : 'Secs'}
                  </span>
                  {isSenior && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded-full font-extrabold uppercase ${
                        isSelected ? 'bg-white/25 text-white' : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      Senior Sec
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeleteClass(cls.name)
                  }}
                  className={`ml-0.5 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600 transition-all text-slate-400 ${
                    isSelected ? 'opacity-80 text-rose-500 bg-white/20' : ''
                  }`}
                  title={`Delete ${cls.name}`}
                  aria-label={`Delete ${cls.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleOpenAssignStream(selectedClassFilter !== 'ALL' ? selectedClassFilter : undefined)}
            className="text-xs font-bold text-purple-700 border-purple-200 hover:bg-purple-50"
            leftIcon={<Sparkles className="h-3.5 w-3.5 text-purple-600" />}
          >
            Allocate Stream
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleOpenAddSectionModal(selectedClassFilter !== 'ALL' ? selectedClassFilter : undefined)}
            className="text-xs font-bold text-brand-600 border-brand-200 hover:bg-brand-50"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Section
          </Button>
          <span className="text-xs font-bold text-slate-500">
            {displayedSections.length} Sections Active
          </span>
        </div>
      </div>

      {/* Academic Sections Grid */}
      <div className="space-y-4">
        {displayedSections.length === 0 ? (
          <Card className="p-8 text-center space-y-3">
            <School className="h-10 w-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No sections found for this selection</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              You can create sections for any class using the Add Section or Configure Class buttons above.
            </p>
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleOpenAddClass()}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add / Configure Class
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedSections.map((sec) => {
              const isSenior = isSeniorSecondary(sec.className)
              const classObj = classes.find((c) => c.name === sec.className)

              return (
                <Card
                  key={sec.id}
                  className={`p-4 sm:p-5 space-y-3.5 transition-all relative ${
                    isSenior
                      ? 'border-purple-200/90 hover:border-purple-400 bg-gradient-to-br from-white via-white to-purple-50/20'
                      : 'hover:border-brand-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-black text-slate-900 tracking-tight">
                          {isSenior && sec.stream
                            ? `${sec.className} - ${sec.stream} ${sec.sectionName}`
                            : `${sec.className} - Section ${sec.sectionName}`}
                        </h4>
                        {isSenior && (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 border border-purple-200">
                            Senior Sec
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>{sec.studentCount} Students Enrolled</span>
                      </p>
                    </div>

                    <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                      {isSenior
                        ? `${sec.className.replace(/^Class\s+/i, '')}-${sec.stream ? `${sec.stream}-` : ''}${sec.sectionName}`
                        : `${sec.className.replace(/^Class\s+/i, '')}-${sec.sectionName}`}
                    </span>
                  </div>

                  {/* Allocated Stream Display for Senior Secondary Section (e.g. XI-Non-Med-A) */}
                  {isSenior && (
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-50/80 to-white border border-purple-200/90 space-y-1.5 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-purple-800 flex items-center gap-1">
                          <Sparkles className="h-3 w-3 text-purple-600" /> Allocated Discipline Stream
                        </span>
                        <button
                          onClick={() => handleOpenAssignStream(sec.className, sec.sectionName)}
                          className="text-[11px] font-bold text-purple-700 hover:text-purple-900 hover:underline"
                        >
                          Change Stream →
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-black px-2.5 py-1 rounded-xl border ${getStreamBadgeColor(
                            sec.stream
                          )}`}
                        >
                          {sec.stream
                            ? `${sec.className.replace(/^Class\s+/i, '')}-${sec.stream}-${sec.sectionName}`
                            : 'No Stream Assigned Yet'}
                        </span>
                        {!sec.stream && (
                          <span className="text-[10px] text-slate-400 italic">
                            (click Change Stream to assign e.g. Non-Med)
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Designated Class Teacher Block */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Designated Class Teacher
                    </span>
                    <p className="text-sm font-bold text-brand-600 flex items-center gap-1.5">
                      <UserCheck className="h-4 w-4 text-brand-500 shrink-0" />
                      <span className="truncate">{sec.classTeacherName || 'Not Assigned Yet'}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleDeleteSection(sec.className, sec.sectionName)}
                      className="text-slate-400 hover:text-rose-600 font-semibold flex items-center gap-1 transition-colors"
                      title="Delete this section from database"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedClassName(sec.className)
                        setSelectedSectionName(sec.sectionName)
                        setIsAssignTeacherOpen(true)
                      }}
                      className="font-bold text-brand-600 hover:text-brand-700 hover:underline"
                    >
                      Assign / Change Teacher →
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Curriculum Subjects */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">Registered Curriculum Subjects</h3>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAddSubjectOpen(true)}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Subject
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {subjects.map((sub) => (
            <div key={sub.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">{sub.code}</span>
              <p className="text-sm font-bold text-slate-900 truncate">{sub.name}</p>
              <span className="inline-block text-[10px] font-semibold text-slate-600 bg-slate-200/70 px-1.5 py-0.2 rounded">
                {sub.category}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* ========================================================== */}
      {/* 1. Add / Configure Academic Class Modal                   */}
      {/* ========================================================== */}
      <Modal
        isOpen={isAddClassOpen}
        onClose={() => setIsAddClassOpen(false)}
        title="Add & Configure Academic Class"
        description="Select a class level to configure sections and streams. All changes will be saved to the database."
        size="lg"
      >
        <form onSubmit={handleCreateClass} className="space-y-5 pt-1">
          {/* Class Level Selector (Class I to XII) - NO manual Class Title / Grade Level input needed */}
          <div className="space-y-2.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center justify-between">
              <span>Select Class Level (Class I to XII)</span>
              <span className="text-[11px] font-semibold text-slate-400 lowercase">
                click to switch class
              </span>
            </label>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Primary & Middle School (Classes I to VIII)
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {ALL_STANDARD_CLASSES.slice(0, 8).map((meta) => {
                  const isSelected = selectedStandardClass.name === meta.name
                  const exists = classes.some((c) => c.name.toLowerCase() === meta.name.toLowerCase())
                  return (
                    <button
                      key={meta.name}
                      type="button"
                      onClick={() => handleSelectClassPreset(meta)}
                      className={`px-2 py-2 rounded-xl text-xs font-bold transition-all border text-center relative ${
                        isSelected
                          ? 'bg-brand-500 text-white border-brand-500 shadow-xs ring-2 ring-brand-300'
                          : exists
                          ? 'bg-brand-50 text-brand-800 border-brand-200 hover:bg-brand-100'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-black">{meta.roman}</div>
                      <div className="text-[10px] opacity-80">Grade {meta.gradeLevel}</div>
                    </button>
                  )
                })}
              </div>

              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-1">
                Secondary & Senior Secondary (Classes IX to XII)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {ALL_STANDARD_CLASSES.slice(8).map((meta) => {
                  const isSelected = !isCustomClassMode && selectedStandardClass.name === meta.name
                  const exists = classes.some((c) => c.name.toLowerCase() === meta.name.toLowerCase())
                  const isSenior = meta.gradeLevel >= 11
                  return (
                    <button
                      key={meta.name}
                      type="button"
                      onClick={() => handleSelectClassPreset(meta)}
                      className={`px-2 py-2 rounded-xl text-xs font-bold transition-all border text-center ${
                        isSelected
                          ? isSenior
                            ? 'bg-purple-600 text-white border-purple-600 shadow-xs ring-2 ring-purple-300'
                            : 'bg-brand-500 text-white border-brand-500 shadow-xs ring-2 ring-brand-300'
                          : exists
                          ? 'bg-brand-50 text-brand-800 border-brand-200 hover:bg-brand-100'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-black">{meta.name}</div>
                      <div className="text-[10px] opacity-80">
                        {isSenior ? 'Senior Sec' : `Grade ${meta.gradeLevel}`}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Or Create Custom / Other Class */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomClassMode(true)
                    if (!customClassNameInput) {
                      setCustomClassNameInput('Pre-Primary')
                    }
                  }}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${
                    isCustomClassMode
                      ? 'bg-brand-50 border-brand-500 text-brand-700 ring-2 ring-brand-300'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Or define a Custom Class (e.g. Pre-Primary, Nursery, KG, Class XIII)</span>
                  </span>
                  {isCustomClassMode && (
                    <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded bg-brand-200 text-brand-900">
                      Active
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Active Class Highlight Banner */}
          {isCustomClassMode ? (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-600" />
                  Custom Class Details
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-200 text-amber-900">
                  {newClassSections.length} Sections Selected
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Class Name"
                  placeholder="e.g. Nursery, KG, Class Prep, Class XIII"
                  value={customClassNameInput}
                  onChange={(e) => setCustomClassNameInput(e.target.value)}
                  required
                />
                <Input
                  type="number"
                  label="Grade Level (Numeric)"
                  placeholder="0, 1, 13..."
                  value={customGradeLevelInput}
                  onChange={(e) => setCustomGradeLevelInput(parseInt(e.target.value, 10) || 0)}
                  required
                />
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand-500 text-white flex items-center justify-center font-black text-sm">
                  {selectedStandardClass.roman}
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    {selectedStandardClass.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Grade Level: <span className="font-bold text-slate-700">{selectedStandardClass.gradeLevel}</span> •{' '}
                    {selectedStandardClass.gradeLevel >= 11 ? 'Senior Secondary Curriculum' : 'General Academic Curriculum'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-brand-100 text-brand-800">
                {newClassSections.length} Sections Selected
              </span>
            </div>
          )}

          {/* Sections Configuration Block */}
          <div className="space-y-3 text-left pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-brand-500" />
                  Sections to Register for {selectedStandardClass.name}
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedStandardClass.gradeLevel <= 10
                    ? 'Default sections A, B, C, D are ticked. You can untick to make till C or B, or add more sections (E, F, G, H).'
                    : 'Default sections A, B are ticked. You can untick to make till A, or add more sections (C, D, E, F, G, H).'}
                </p>
              </div>
            </div>

            {/* Active Ticked Sections */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {newClassSections.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSectionChoice(sec)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all bg-brand-500 text-white border border-brand-500 shadow-xs hover:bg-brand-600"
                    title="Click to untick/remove this section"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Section {sec}</span>
                  </button>
                ))}
              </div>

              {/* Quick suggestions for next alphabetical sections */}
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
                  Quick Add Additional Sections:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {nextAlphabeticalSuggestions.slice(0, 6).map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleAddCustomSection(letter)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors"
                    >
                      <Plus className="h-3 w-3 text-slate-500" />
                      <span>Section {letter}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Section Input Box */}
              <div className="flex items-center gap-2 pt-1 max-w-sm">
                <Input
                  placeholder="Custom section (e.g. E, F, G)"
                  value={newSectionCustomInput}
                  onChange={(e) => setNewSectionCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddCustomSection()
                    }
                  }}
                  className="text-xs h-9"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddCustomSection()}
                  className="shrink-0 h-9"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add Section
                </Button>
              </div>
            </div>
          </div>

          {/* Senior Secondary Streams Section (Classes XI & XII) */}
          {selectedStandardClass.gradeLevel >= 11 && (
            <div className="space-y-3 text-left pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-purple-600" />
                    Senior Secondary Academic Streams
                  </label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    The 4 CBSE disciplines are default. You can use the add option below to add more custom streams.
                  </p>
                </div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                  {newClassStreams.length} Streams Active
                </span>
              </div>

              {/* Streams Pill Grid */}
              <div className="flex flex-wrap gap-2">
                {newClassStreams.map((st) => (
                  <div
                    key={st}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-bold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-purple-600" />
                    <span>{st}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveStream(st)}
                      className="ml-1 text-purple-400 hover:text-purple-700 transition-colors"
                      title="Remove stream"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add More Stream Input (String Input) */}
              <div className="flex items-center gap-2 pt-1 max-w-md">
                <Input
                  placeholder="New stream discipline (e.g. Computer Science, Vocational, Fine Arts)"
                  value={newStreamCustomInput}
                  onChange={(e) => setNewStreamCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddCustomStream()
                    }
                  }}
                  className="text-xs h-9"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddCustomStream}
                  className="shrink-0 h-9 border-purple-200 text-purple-700 hover:bg-purple-50"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add Stream
                </Button>
              </div>
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Changes will immediately update the database.
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setIsAddClassOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                disabled={isSubmittingClass}
                isLoading={isSubmittingClass}
              >
                Save Class & Sections
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* ========================================================== */}
      {/* 2. Quick Add Section Modal                                */}
      {/* ========================================================== */}
      <Modal
        isOpen={isAddSectionOpen}
        onClose={() => setIsAddSectionOpen(false)}
        title="Add Section to Class"
        description="Allocate an additional section to an existing class cohort. Updates the database immediately."
        size="sm"
      >
        <form onSubmit={handleCreateSingleSection} className="space-y-4 pt-1">
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Target Academic Class
            </label>
            <select
              value={addSectionClassName}
              onChange={(e) => {
                const newCls = e.target.value
                setAddSectionClassName(newCls)
                const targetObj = classes.find((c) => c.name === newCls)
                const existing = targetObj ? targetObj.sections : []
                const nextCharCode = existing.length > 0 ? Math.max(...existing.map((s) => s.charCodeAt(0))) + 1 : 65
                const nextSuggested = String.fromCharCode(nextCharCode <= 90 ? nextCharCode : 65)
                setNewSingleSectionName(existing.includes(nextSuggested) ? '' : nextSuggested)
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} (Current sections: {c.sections.join(', ')})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Section Letter / Name
            </label>
            <Input
              placeholder="e.g. D, E, F"
              value={newSingleSectionName}
              onChange={(e) => setNewSingleSectionName(e.target.value)}
              required
            />
            <p className="text-[11px] text-slate-400">
              Students will be able to enroll and faculty can be assigned to this section.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAddSectionOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Add Section to Database
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================== */}
      {/* 3. Assign Stream to Section Modal (XI & XII)               */}
      {/* ========================================================== */}
      <Modal
        isOpen={isAssignStreamOpen}
        onClose={() => setIsAssignStreamOpen(false)}
        title="Assign Academic Stream to Section"
        description="Allocate academic streams (e.g. XI-A Non-med) with section and stream dropdowns. Changes persist in the database."
        size="md"
      >
        <form onSubmit={handleAssignStreamSubmit} className="space-y-4 pt-1">
          {/* Class Selector */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Senior Secondary Class
            </label>
            <select
              value={streamAssignClassName}
              onChange={(e) => {
                const newCls = e.target.value
                setStreamAssignClassName(newCls)
                const clsObj = classes.find((c) => c.name === newCls)
                if (clsObj && clsObj.sections.length > 0) {
                  setStreamAssignSectionName(clsObj.sections[0])
                }
                const streams = clsObj?.streams || ['Non-Med', 'Med', 'Humanities', 'Commerce']
                if (!streams.includes(streamAssignSelectedStream)) {
                  setStreamAssignSelectedStream(streams[0] || 'Non-Med')
                }
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {classes
                .filter((c) => isSeniorSecondary(c.name, c.gradeLevel))
                .map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} (Grade {c.gradeLevel})
                  </option>
                ))}
              {classes.filter((c) => isSeniorSecondary(c.name, c.gradeLevel)).length === 0 && (
                <>
                  <option value="Class XI">Class XI</option>
                  <option value="Class XII">Class XII</option>
                </>
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Dropdown 1: Section Dropdown (Default A & B, plus added sections) */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                <span>Section (Dropdown 1)</span>
                <span className="text-[10px] text-slate-400 lowercase">A, B & added</span>
              </label>
              <select
                value={streamAssignSectionName}
                onChange={(e) => {
                  const newSec = e.target.value
                  setStreamAssignSectionName(newSec)
                  const secObj = sections.find(
                    (s) => s.className === streamAssignClassName && s.sectionName === newSec
                  )
                  if (secObj?.stream) {
                    setStreamAssignSelectedStream(secObj.stream)
                  }
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {streamModalAvailableSections.map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown 2: Stream Dropdown (Default 4 streams, plus added streams) */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                <span>Stream (Dropdown 2)</span>
                <span className="text-[10px] text-slate-400 lowercase">4 default + custom</span>
              </label>
              <select
                value={streamAssignSelectedStream}
                onChange={(e) => setStreamAssignSelectedStream(e.target.value)}
                className="h-11 w-full rounded-xl border border-purple-200 bg-purple-50/50 px-3 text-sm font-bold text-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {streamModalAvailableStreams.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Add New Stream String Input */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-left">
            <span className="text-[11px] font-bold text-slate-600 block">
              Want to add another stream option? (e.g. Vocational, Fine Arts)
            </span>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Enter new stream name..."
                value={newStreamModalInput}
                onChange={(e) => setNewStreamModalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddNewStreamToModal()
                  }
                }}
                className="text-xs h-9 bg-white"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddNewStreamToModal}
                className="shrink-0 h-9 border-purple-200 text-purple-700 hover:bg-purple-100"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                + Add Stream
              </Button>
            </div>
            <p className="text-[10px] text-slate-400">
              Any added stream will immediately appear in Dropdown 2 and be saved in the database.
            </p>
          </div>

          {/* Allocation Preview */}
          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-between">
            <span className="text-xs text-purple-900">
              Target Allocation: <strong>{streamAssignClassName}-{streamAssignSectionName}</strong>
            </span>
            <span
              className={`text-xs font-black px-2.5 py-0.5 rounded-lg border ${getStreamBadgeColor(
                streamAssignSelectedStream
              )}`}
            >
              {streamAssignSelectedStream}
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setIsAssignStreamOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              disabled={isSubmittingStream}
              isLoading={isSubmittingStream}
            >
              Assign Stream in Database
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================== */}
      {/* 4. Assign Class Teacher Modal                              */}
      {/* ========================================================== */}
      <Modal
        isOpen={isAssignTeacherOpen}
        onClose={() => setIsAssignTeacherOpen(false)}
        title="Assign Class Teacher"
        description="Designate class teacher for section attendance and daily homework management"
        size="md"
      >
        <form onSubmit={handleAssignClassTeacher} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Class</label>
              <select
                value={selectedClassName}
                onChange={(e) => {
                  const newCls = e.target.value
                  setSelectedClassName(newCls)
                  const targetObj = classes.find((c) => c.name === newCls)
                  if (targetObj && targetObj.sections.length > 0) {
                    setSelectedSectionName(targetObj.sections[0])
                  }
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Section</label>
              <select
                value={selectedSectionName}
                onChange={(e) => setSelectedSectionName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {availableSectionsForSelectedClass.map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Faculty Educator
            </label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.teacherId}) - {t.subjectAssignments[0]?.subject || 'Faculty'}
                  {t.isClassTeacher && t.classTeacherOf ? ` [Current CT: ${t.classTeacherOf.className}-${t.classTeacherOf.section}]` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
            Assigning a teacher as Class Teacher automatically bestows attendance-marking rights and homework-posting access for this section in the database.
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAssignTeacherOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Confirm Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================== */}
      {/* 5. Assign Subject Teacher Modal                            */}
      {/* ========================================================== */}
      <Modal
        isOpen={isAssignSubjectTeacherOpen}
        onClose={() => setIsAssignSubjectTeacherOpen(false)}
        title="Assign Subject Faculty"
        description="Allocate subject teachers to classes and sections"
        size="md"
      >
        <form onSubmit={handleAssignSubjectTeacher} className="space-y-4 pt-1">
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Faculty Teacher</label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.teacherId})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Subject</label>
            <select
              value={selectedSubjectName}
              onChange={(e) => setSelectedSubjectName(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Class</label>
              <select
                value={selectedClassName}
                onChange={(e) => {
                  const newCls = e.target.value
                  setSelectedClassName(newCls)
                  const targetObj = classes.find((c) => c.name === newCls)
                  if (targetObj && targetObj.sections.length > 0) {
                    setSelectedSectionName(targetObj.sections[0])
                  }
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 text-left">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Section</label>
              <select
                value={selectedSectionName}
                onChange={(e) => setSelectedSectionName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                {availableSectionsForSelectedClass.map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAssignSubjectTeacherOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Assign Subject
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================== */}
      {/* 6. Add Subject Modal                                       */}
      {/* ========================================================== */}
      <Modal
        isOpen={isAddSubjectOpen}
        onClose={() => setIsAddSubjectOpen(false)}
        title="Add Curriculum Subject"
        size="sm"
      >
        <form onSubmit={handleAddSubject} className="space-y-4 pt-1">
          <Input
            label="Subject Title"
            placeholder="e.g. Environmental Studies"
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            required
          />
          <Input
            label="Subject Code"
            placeholder="e.g. EVS-108"
            value={newSubjectCode}
            onChange={(e) => setNewSubjectCode(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAddSubjectOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Add Subject
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
