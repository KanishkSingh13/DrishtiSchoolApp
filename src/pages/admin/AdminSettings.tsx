import React, { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { School, Settings, Save, ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'

export const AdminSettings: React.FC = () => {
  const [schoolName, setSchoolName] = useState('Drishti Vidya Mandir')
  const [affiliationCode, setAffiliationCode] = useState('CBSE-DEL-2738491')
  const [academicSession, setAcademicSession] = useState('2026-2027')
  const [threshold, setThreshold] = useState('75')
  const [principalName, setPrincipalName] = useState('Dr. Sunita Rao')

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('School Settings Updated Successfully!')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Settings & Parameters"
        subtitle="School identity, affiliation codes, academic calendars, and attendance threshold policy"
      />

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <School className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">School Profile</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="School Name"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              required
            />
            <Input
              label="Affiliation Code / Registration No."
              value={affiliationCode}
              onChange={(e) => setAffiliationCode(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Principal / Head of Institution"
              value={principalName}
              onChange={(e) => setPrincipalName(e.target.value)}
              required
            />
            <Input
              label="Active Academic Session"
              value={academicSession}
              onChange={(e) => setAcademicSession(e.target.value)}
              required
            />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Settings className="h-5 w-5 text-brand-500" />
            <h3 className="text-base font-extrabold text-slate-900">Attendance & Policy Thresholds</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="number"
              label="Minimum Attendance Requirement (%)"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              min={50}
              max={100}
              helperText="Students below this percentage will be flagged during board exam verification."
              required
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button variant="primary" size="md" type="submit" leftIcon={<Save className="h-4 w-4" />}>
            Save Configuration
          </Button>
        </div>
      </form>
    </div>
  )
}
