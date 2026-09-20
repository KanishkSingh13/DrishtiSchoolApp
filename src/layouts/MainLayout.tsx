import React from 'react'
import { Outlet } from 'react-router-dom'
import { DesktopSidebar } from '../components/layout/DesktopSidebar'
import { AppHeader } from '../components/layout/AppHeader'
import { MobileBottomNav } from '../components/layout/MobileBottomNav'
import { Toaster } from 'sonner'

export const MainLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar */}
      <DesktopSidebar />

      {/* Main Content Viewport */}
      <div className="flex flex-1 flex-col min-w-0">
        <AppHeader />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-28 lg:pb-8 animate-fade-in">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

      {/* Toast Notifications */}
      <Toaster position="top-center" richColors closeButton />
    </div>
  )
}
