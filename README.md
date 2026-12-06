# Drishti — School Management Portal (`drishti-app`)

Comprehensive technical reference, architecture audit, deployment guide, Android (Capacitor) readiness assessment, and developer handover documentation for the **Drishti** repository.

> **Documentation Scope & Verification Policy**
> All statements in this document were verified directly by inspecting the repository source code, configuration files, `package.json`, `supabase/schema.sql`, and running read-only build/lint/audit checks (`npm run build`, `npm run lint`, `npm audit --json`). Items that rely on hosted dashboard settings outside the repository (e.g., Supabase project billing tier, deployed DNS/hosting settings, or Play Console status) are explicitly marked **Unknown / Needs verification**.

---

## 1. Project Overview

- **Project Name:** Drishti (`drishti-app`)
- **Tagline / Portal Brand:** *Drishti School • Learning to Excel*
- **Purpose of the Application:** A multi-role web portal (designed mobile-first for future WebView/Capacitor wrapping) to digitize daily school operations across **Students**, **Teachers**, and **School Administrators**.
- **Problem It Solves:** Replaces paper registers, fragmented WhatsApp circulars, manual roll-number management, and static datesheet handouts with a unified digital workspace supporting class-teacher permission boundaries, CBSE curriculum exam schedules (including Class X & XII Pre-Boards), downloadable assignments/notices, and daily attendance tracking.

### Target Users
1. **Students (`STUDENT`)** (and Parents/Guardians using the student portal): View daily timetable, check attendance calendar and stats, mark daily homework completion locally, view and download teacher-uploaded assignment PDFs, inspect class-specific examination datesheets and past results, read/download circulars and register for events, and view personal/guardian profile details.
2. **Teachers (`TEACHER`)**: Differentiated into **Class Teachers** (granted section attendance marking, daily homework publishing, and notice publishing) and **Subject Teachers** (view assigned rosters, upload assignment PDFs, enter assessment marks).
3. **School Administrators (`ADMIN`)**: Manage student admissions/credentials/avatars, recruit and manage faculty with Class Teacher vs. Subject Teacher assignments, manage classes/sections/Senior Secondary streams (`Non-Med`, `Med`, `Humanities`, `Commerce`), toggle per-teacher permission flags, publish/edit/delete notices with file attachments, audit section-by-section attendance, and schedule examinations (Unit Tests, Mid-Terms, Class X & XII Pre-Boards, Final Exams, Practicals).

### Current Development Status
- **Stage:** Working frontend MVP connected to a Supabase PostgreSQL backend via `@supabase/supabase-js` with browser `localStorage` and static mock data fallbacks (`src/data/mock/*`).
- **Implemented vs. Partial vs. Planned Features:**

| Feature Area | Implementation Status | Details Observed in Codebase |
| :--- | :--- | :--- |
| **Role-Based UI & Routing** | Implemented (Client-side) | Separate `/student/*`, `/teacher/*`, `/admin/*` route trees protected by `ProtectedRoute.tsx` reading Zustand/`localStorage`. |
| **Database-Backed Login & Demo Switcher** | Implemented (Prototype Auth) | `authService.ts` queries Supabase `profiles` directly by `login_id` and compares plaintext `password`; includes 1-click demo switcher in `LoginPage.tsx` and `AppHeader.tsx`. |
| **Student CRUD & Credentials** | Implemented | `StudentManagement.tsx` + `adminService.ts` manage students, `profiles` login credentials, roll-number sorting, and avatar uploads in Supabase + `localStorage`. |
| **Teacher CRUD & Class Teacher Perks** | Implemented | `TeacherManagement.tsx` + `adminService.ts` manage faculty, Class Teacher vs. multi-section Subject Teacher mappings, and automatic permission grants. |
| **Classes, Sections & Streams** | Implemented | `ClassSectionManagement.tsx` dynamically manages Classes I–XII, sections, custom streams, and live enrolled student counts. |
| **Permissions Matrix** | Implemented | `PermissionManagement.tsx` toggles 5/6 flags (`canMarkAttendance`, `canUploadAssignment`, `canUploadExamMarks`, `canUploadHomework`, `canPublishNotice`) synced to Supabase `teachers` & `profiles`. |
| **Notices & Attachments** | Partially Cloud-Synced | Metadata syncs to Supabase `notices` (`createNotice`, `updateNotice`, `deleteNotice`, `applyToNotice`). Uploaded binary file payloads are stored **only in `localStorage`** (`drishti_notice_file_<id>`), not cloud storage. |
| **Assignments (View & Download)** | Partially Cloud-Synced | Submission workflow removed. Teachers upload PDFs locally; metadata syncs to Supabase `assignments`, while uploaded file binaries live **only in `localStorage`** (`drishti_assignment_file_<id>`). Fallback valid PDF generated on-the-fly for mock/DB entries lacking local binaries. |
| **Daily Homework** | Partially Implemented | `TeacherHomework.tsx` writes to Supabase `daily_homework`, while `StudentHomework.tsx` and `StudentDashboard.tsx` read `mockHomework` directly (`toggleTaskDone` is local-only). |
| **Attendance Marking & Audit** | Partially Implemented | `TeacherAttendance.tsx` upserts to Supabase `attendance`; `AdminAttendanceExams.tsx` displays live sections/students merged with `attendanceService.getClassRoster`; `StudentAttendance.tsx` currently displays static `mockAttendanceStats` & calendar mock data rather than live DB rows. |
| **Exams & Pre-Board Scheduling** | Implemented (Schedules) / Partial (Marks) | Admin schedules exams (including Class X & XII Pre-Boards) to Supabase `exams` with `DD/MM/YYYY` inputs; `StudentExams.tsx` & `StudentDashboard.tsx` read live exams & `exam_results`. `TeacherExamMarks.tsx` saves marks to `exam_results` using `mockStudents` instead of live DB students. |
| **Timetables & Institutional Settings** | Placeholder / Local-Only | Timetables (`mockStudentTimetable`, `mockTeacherTimetable`) are static mocks (no UI reads `timetable_slots`). `AdminSettings.tsx` only displays a toast and keeps values in React component state. |
| **Password Reset (`Forgot password?`)** | UI Placeholder Only | `LoginPage.tsx` modal displays a confirmation message without sending an email or calling a backend. |
| **Server-Side Auth, Cloud File Storage & Tests** | Planned / Not Implemented | No Supabase Auth JWT, no strict RLS, no Supabase Storage buckets, no automated tests. |

---

## 2. Technology Stack

Every package listed below was verified in `package.json`, configuration files, and `src/` imports.

| Category | Technology | Version (`package.json`) | Purpose | Where Used |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | `^19.2.8` | Component-based UI rendering | Entire `src/` |
| **Language** | TypeScript | `~6.0.2` | Static typing across components, services, and data models | `tsconfig.json`, `tsconfig.app.json`, `src/**/*.ts(x)` |
| **Build Tool & Dev Server** | Vite | `^8.3.0` | Fast HMR dev server and production bundler | `vite.config.ts`, `package.json` |
| **Vite React Plugin** | `@vitejs/plugin-react` | `^6.1.1` | React JSX transform & Fast Refresh (via Oxc in Vite 8) | `vite.config.ts` |
| **CSS Framework** | Tailwind CSS | `^3.4.19` | Utility-first styling, brand theme tokens (`#FF5722`), safe-area helpers | `tailwind.config.js`, `postcss.config.js`, `src/index.css` |
| **CSS Class Utilities** | `clsx` / `tailwind-merge` | `^2.1.1` / `^3.7.0` | Conditional class merging (`cn()` helper) | `src/lib/utils.ts` |
| **UI Primitives** | `@radix-ui/react-dialog` | `^1.1.23` | Accessible modal/bottom-sheet dialog primitive | `src/components/ui/Modal.tsx` |
| **Unused Radix Packages** | `@radix-ui/react-dropdown-menu`, `react-select`, `react-slot`, `react-tabs` | `^2.1.24`, `^2.3.7`, `^1.3.3`, `^1.1.21` | Installed in `dependencies` (currently unused in `src/`) | `package.json` only |
| **Icons** | `lucide-react` | `^1.47.0` | Vector UI icons across navigation, cards, and modals | All pages and components |
| **Notifications / Toasts** | `sonner` | `^2.0.8` | Toast notifications (`Toaster` + `toast.*`) | `src/layouts/MainLayout.tsx`, pages |
| **Routing** | `react-router-dom` | `^7.18.4` | Client-side SPA routing (`BrowserRouter`, `Routes`, `Navigate`, `Outlet`) | `src/App.tsx`, `src/routes/*` |
| **Client State Management** | `zustand` | `^5.0.15` | Global authentication, active role, permissions, and active section state | `src/store/useAuthStore.ts` |
| **Server State / Caching** | `@tanstack/react-query` | `^5.103.1` | QueryClient provider & partial query hooks (`useNotices`, `useAttendance`, `useAssignments`) | `src/lib/queryClient.ts`, `src/hooks/*` |
| **Unused Table Library** | `@tanstack/react-table` | `^9.2.4` | Installed in `dependencies` (standard HTML `<table>` used instead) | `package.json` only |
| **Forms & Validation** | `react-hook-form`, `@hookform/resolvers`, `zod` | `^7.88.0`, `^5.9.1`, `^3.25.76` | Schema-based login form validation (`loginSchema`); other forms use controlled `useState` | `src/pages/auth/LoginPage.tsx` |
| **Charts & Visualization** | `recharts` | `^3.10.1` | Area chart (admin attendance trend) & Bar charts (student attendance/exam scores) | `AdminDashboard.tsx`, `StudentAttendance.tsx`, `StudentExams.tsx` |
| **Date Utilities** | `date-fns` | `^4.4.0` | Installed in `dependencies` (currently unused; custom `DD/MM/YYYY` helpers in `src/lib/utils.ts` are used instead) | `package.json` only |
| **Backend / Database Client** | `@supabase/supabase-js` | `^2.117.3` | PostgREST database queries (`supabase.from(...)`) from browser | `src/lib/supabase.ts`, `src/services/*` |
| **Database** | Supabase PostgreSQL | Managed PostgreSQL (CLI temp `v2.121.0`) | Relational + JSONB storage with RLS policies | `supabase/schema.sql` |
| **Authentication** | Custom table-backed auth + `localStorage` | N/A | Queries `profiles` table directly; offline fallback to `mockUsers` | `src/services/authService.ts`, `src/store/useAuthStore.ts` |
| **File / Image Storage** | Browser `localStorage` + Data URLs | N/A | Base64 Data URLs for avatars (in DB `avatar` TEXT) and notice/assignment files (in `localStorage` only) | `AvatarUpload.tsx`, `noticeService.ts`, `assignmentService.ts` |
| **External Integrations** | Google Fonts (`Plus Jakarta Sans`), Unsplash URLs | N/A | Typography in `index.html`; default/mock avatar image URLs in services/mocks | `index.html`, `src/data/mock/*`, `src/services/*` |
| **AI Integrations** | **None** | N/A | No AI/LLM SDKs or API calls exist in the codebase | — |
| **Linter & PostCSS** | `oxlint`, `autoprefixer`, `postcss`, `@tailwindcss/postcss` | `^1.81.0`, `^10.6.1`, `^8.5.28`, `^4.3.3` | Static linting (`npm run lint`) and CSS vendor prefixing | `.oxlintrc.json`, `postcss.config.js` |

---

## 3. Complete Project Architecture

Drishti currently uses a **Serverless / Backend-as-a-Service (BaaS) Single-Page Application (SPA)** architecture with **no custom backend server**:

- **Frontend Architecture:** Vite-bundled React 19 SPA using `BrowserRouter` for URL routing, Tailwind CSS + Radix Dialog for UI, Zustand for session/role state, and a `src/services/*` layer that encapsulates all Supabase queries and `localStorage`/mock fallbacks.
- **Backend Architecture:** There is no Node.js/Express/Edge Function backend. The browser communicates directly with Supabase's auto-generated PostgREST HTTP API using the `VITE_SUPABASE_ANON_KEY` publishable key. One PL/pgSQL helper function (`assign_class_teacher`) exists in `supabase/schema.sql`, though the frontend currently implements class-teacher assignment via multi-step client queries in `adminService.ts`.
- **Database Architecture:** 13 PostgreSQL tables defined in `supabase/schema.sql` combining relational IDs with `JSONB` columns (`sections`, `streams`, `permissions`, `class_teacher_of`, `subject_assignments`, `target_audience`, `items`, `subjects`, `student_submission`).
- **Authentication Flow:** The login form posts `loginId`, `password`, and `role` to `authService.login()`, which queries `public.profiles` directly over PostgREST, verifies the plaintext `password` in client JS, hydrates student/teacher metadata, and persists the serialized `User` object into `localStorage` (`drishti_current_user`).
- **File Upload and Download Flow:**
  - *Avatars:* `AvatarUpload.tsx` converts selected images (<4 MB) to Base64 Data URLs via `FileReader` and writes the string directly into `students.avatar` / `profiles.avatar` (`TEXT` columns).
  - *Notice & Assignment Attachments:* Teachers/Admins pick local files via `<input type="file">`. `FileReader.readAsDataURL()` stores the binary file in browser `localStorage` (`drishti_notice_file_<id>`, `drishti_assignment_file_<id>`), while only the filename (`attachment_name`) and size (`attachment_size`) are saved to Supabase. Downloads read from `localStorage` on the same browser or generate a fallback text/PDF Blob on other browsers.

```mermaid
flowchart TB
    subgraph Client["Client Browser / Mobile WebView (React 19 + Vite SPA)"]
        UI["Pages & Components\n(Student / Teacher / Admin)"]
        Store["Zustand Store\n(useAuthStore)"]
        RQ["TanStack Query\n(QueryClient)"]
        Services["Service Layer\n(auth, admin, notice, assignment, attendance, exam, homework)"]
        LS[("Browser localStorage\n- drishti_current_user\n- entity caches\n- base64 files (notices/assignments)")]
    end

    subgraph Cloud["Supabase Cloud (BaaS)"]
        API["Supabase PostgREST API\n(HTTPS + VITE_SUPABASE_ANON_KEY)"]
        PG[("PostgreSQL Database\n13 Tables + RLS (Currently Permissive)")]
    end

    subgraph External["External Assets"]
        Fonts["Google Fonts\n(Plus Jakarta Sans)"]
        Images["Unsplash CDN\n(Sample Avatars)"]
    end

    UI --> Store
    UI --> RQ --> Services
    UI --> Services
    Services <-->|"Direct Client Queries"| API
    API <--> PG
    Services <-->|"Offline Fallback & Binary File Cache"| LS
    Store <--> LS
    UI -.-> Fonts
    UI -.-> Images
```

---

## 4. Frontend Structure

### Folder Structure (`src/`)
```text
src/
├── App.tsx                     # Root QueryClientProvider + BrowserRouter + AppRoutes
├── main.tsx                    # ReactDOM entry point mounting App into #root
├── index.css                   # Tailwind directives, CSS variables (#FF5722), safe-area classes (.pb-safe, .pt-safe)
├── App.css                     # Template CSS file
├── assets/                     # drishti-logo.png, hero.png, react.svg, vite.svg
├── components/
│   ├── cards/                  # Domain cards: AssignmentCard, ExamCard, HomeworkCard, NoticeCard, StudentCard, TeacherClassCard, TimetableCard
│   ├── common/                 # Reusable UI patterns: AvatarUpload, ConfirmDialog, EmptyState, ErrorState, FilterBar, LoadingState, PermissionBadge, PriorityBadge, SearchBar, StatCard, StatusBadge
│   ├── layout/                 # AppHeader, DesktopSidebar, MobileBottomNav, PageHeader
│   └── ui/                     # Base primitives: Button, Card, DateInput (DD/MM/YYYY), Input, Modal (Radix Dialog)
├── data/mock/                  # Static fallback datasets (assignments, attendance, classes, exams, homework, notices, students, teachers, timetable)
├── hooks/                      # React Query hooks (useAssignments, useAttendance, useNotices) — partially adopted
├── layouts/MainLayout.tsx      # Responsive shell: DesktopSidebar + AppHeader + <Outlet /> + MobileBottomNav + Sonner Toaster
├── lib/
│   ├── queryClient.ts          # React Query defaults (5 min staleTime, retry: 1, refetchOnWindowFocus: false)
│   ├── supabase.ts             # Supabase client initialization from import.meta.env
│   └── utils.ts                # cn(), formatDateDDMMYYYY(), parseDDMMYYYYToISO()
├── pages/
│   ├── auth/                   # LoginPage, AccessDeniedPage, NotFoundPage
│   ├── student/                # StudentDashboard, StudentAttendance, StudentHomework, StudentAssignments, StudentExams, StudentNotices, StudentProfile
│   ├── teacher/                # TeacherDashboard, TeacherClasses, TeacherAttendance, TeacherAssignments, TeacherExamMarks, TeacherNotices, TeacherHomework, TeacherProfile
│   └── admin/                  # AdminDashboard, StudentManagement, TeacherManagement, ClassSectionManagement, PermissionManagement, NoticeManagement, AdminAttendanceExams, AdminSettings
├── routes/
│   ├── AppRoutes.tsx           # Route definitions and RootRedirect
│   └── ProtectedRoute.tsx      # Auth & Role guard rendering <Navigate to="/login" /> or <AccessDeniedPage />
├── services/                   # Data access & localStorage fallback layer (admin, assignment, attendance, auth, exam, homework, notice, student, teacher)
├── store/useAuthStore.ts       # Zustand global auth & activeClassSection store
└── types/index.ts              # Shared TypeScript interfaces and union types
```

### Complete Application Routes

| Route | Page / Component | Intended Role | Authentication & Guard Requirement |
| :--- | :--- | :--- | :--- |
| `/login` | `LoginPage` | Public | Public (`useEffect` redirects if `isAuthenticated` is already true) |
| `/` | `RootRedirect` | All | Redirects to `/login` or `/{role}/dashboard` |
| `/student` | Redirect -> `/student/dashboard` | `STUDENT` | `ProtectedRoute allowedRoles={['STUDENT']}` + `MainLayout` |
| `/student/dashboard` | `StudentDashboard` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/student/attendance` | `StudentAttendance` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/student/homework` | `StudentHomework` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/student/assignments` | `StudentAssignments` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/student/exams` | `StudentExams` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/student/notices` | `StudentNotices` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/student/profile` | `StudentProfile` | `STUDENT` | `ProtectedRoute` (`STUDENT`) |
| `/teacher` | Redirect -> `/teacher/dashboard` | `TEACHER` | `ProtectedRoute allowedRoles={['TEACHER']}` + `MainLayout` |
| `/teacher/dashboard` | `TeacherDashboard` | `TEACHER` | `ProtectedRoute` (`TEACHER`) |
| `/teacher/classes` | `TeacherClasses` | `TEACHER` | `ProtectedRoute` (`TEACHER`) |
| `/teacher/attendance` | `TeacherAttendance` | `TEACHER` | `ProtectedRoute` (`TEACHER`) + UI check `canMarkAttendance` |
| `/teacher/assignments` | `TeacherAssignments` | `TEACHER` | `ProtectedRoute` (`TEACHER`) |
| `/teacher/exams` | `TeacherExamMarks` | `TEACHER` | `ProtectedRoute` (`TEACHER`) |
| `/teacher/notices` | `TeacherNotices` | `TEACHER` | `ProtectedRoute` (`TEACHER`) + UI check `canPublishNotice` |
| `/teacher/homework` | `TeacherHomework` | `TEACHER` | `ProtectedRoute` (`TEACHER`) + UI check `canUploadHomework` |
| `/teacher/profile` | `TeacherProfile` | `TEACHER` | `ProtectedRoute` (`TEACHER`) |
| `/admin` | Redirect -> `/admin/dashboard` | `ADMIN` | `ProtectedRoute allowedRoles={['ADMIN']}` + `MainLayout` |
| `/admin/dashboard` | `AdminDashboard` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/students` | `StudentManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/teachers` | `TeacherManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/classes` | `ClassSectionManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/sections` | `ClassSectionManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) (Alias) |
| `/admin/subjects` | `ClassSectionManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) (Alias) |
| `/admin/assignments` | `TeacherAssignments` | `ADMIN` | `ProtectedRoute` (`ADMIN`) (Reuses Teacher component) |
| `/admin/attendance` | `AdminAttendanceExams` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/exams` | `AdminAttendanceExams` | `ADMIN` | `ProtectedRoute` (`ADMIN`) (Alias) |
| `/admin/homework` | `StudentHomework` | `ADMIN` | `ProtectedRoute` (`ADMIN`) (Reuses Student view) |
| `/admin/notices` | `NoticeManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/permissions` | `PermissionManagement` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/admin/settings` | `AdminSettings` | `ADMIN` | `ProtectedRoute` (`ADMIN`) |
| `/403` | `AccessDeniedPage` | Any | Rendered directly by `ProtectedRoute` on role mismatch or via `/403` |
| `*` | `NotFoundPage` | Any | Catch-all 404 screen |

### State Management, Error Handling, Loading & Responsive Design
- **State Management:** Zustand (`useAuthStore.ts`) manages `user`, `role`, `isAuthenticated`, `isLoading`, and `activeClassSection`, initialized synchronously from `localStorage.getItem('drishti_current_user')`. Feature pages mostly use local React `useState` + `useEffect` calling `src/services/*`, though `QueryClientProvider` and three unused/lightly used React Query hooks (`useNotices`, `useAttendance`, `useAssignments`) exist.
- **Error Handling & Loading States:** Service methods wrap `supabase` calls in `try/catch` and fall back to `localStorage` or `mock*` arrays (except critical mutations like `createExam`, `deleteExam`, `addStudent`, `updateStudent`, `deleteStudent` which propagate errors for toast feedback). `LoadingState.tsx`, `ErrorState.tsx`, and `EmptyState.tsx` exist in `src/components/common/`, though most pages use inline text loading messages and `sonner` `toast.error` / `toast.success`.
- **Responsive Design:** Desktop layout shows a sticky left sidebar (`DesktopSidebar.tsx`, `hidden lg:flex w-64`). Mobile/tablet viewports hide the sidebar and render a fixed bottom navigation bar (`MobileBottomNav.tsx`, `lg:hidden`) with a "More" Radix bottom-sheet modal (`rounded-t-3xl sm:rounded-2xl` in `Modal.tsx`) and `pb-safe`/`pt-safe` viewport insets in `src/index.css`.

---

## 5. Backend Structure

**No separate backend server exists in this repository.** There is no Express, Fastify, NestJS, Python, or Supabase Edge Functions directory.

Backend operations are currently handled through **direct browser-to-Supabase PostgREST calls** via `@supabase/supabase-js` (`src/lib/supabase.ts`), supplemented by client-side `localStorage` persistence:

### Logical Data Operations Executed by the Client Service Layer

| Domain / Service | Operations Executed | Underlying Supabase Table(s) | Client-Side Enforcement / Auth Status |
| :--- | :--- | :--- | :--- |
| `authService.ts` | `POST` equivalent (`SELECT` on `profiles`, `students`, `teachers`) | `profiles`, `students`, `teachers` | Public anon key; verifies plaintext password in browser |
| `adminService.ts` | Student CRUD, credential fetch/update, avatar upload, Teacher CRUD, Class/Section/Stream/Subject CRUD, Class Teacher & Permission sync | `students`, `teachers`, `profiles`, `classes`, `sections`, `subjects`, `attendance`, `exam_results` | Admin UI routes only; **no DB-level role enforcement** |
| `noticeService.ts` | Fetch, Create, Update, Delete, Event Apply (`applicant_count`) | `notices` | Binary attachment stored only in `localStorage` |
| `assignmentService.ts` | Fetch, Create, Delete, Local PDF Download | `assignments` | Binary PDF stored only in `localStorage` |
| `attendanceService.ts` | Fetch daily roster, Upsert daily attendance (`onConflict: 'student_id,date'`) | `attendance` | Permission check only in `TeacherAttendance.tsx` / sidebar |
| `homeworkService.ts` | Fetch daily homework, Insert/Update daily items | `daily_homework` | Permission check only in `TeacherHomework.tsx` / sidebar |
| `examService.ts` | Fetch exams, Create exam (validates Pre-Board -> Class X/XII), Delete exam, Fetch/Insert exam results | `exams`, `exam_results` | Board-class validation in JS + `schema.sql` check constraint |

---

## 6. Database Architecture

Database structure is defined in `supabase/schema.sql` (target: Supabase PostgreSQL). Note that the live Supabase instance inspected during development (`exams`, `notices`, `classes`, `assignments`) also showed slight schema drift in `classes.sections` (storing `{ sections: [...], availableStreams: [...] }` JSON objects for senior classes as written by `adminService.ts`).

### Entity Relationship Diagram

```mermaid
erDiagram
    profiles ||--o| students : "user_id -> id (ON DELETE SET NULL)"
    profiles ||--o| teachers : "user_id -> id (ON DELETE SET NULL)"
    classes ||--o{ sections : "logical class_name match"
    teachers ||--o{ sections : "logical class_teacher_id"
    students ||--o{ attendance : "logical student_id"
    students ||--o{ exam_results : "logical student_id"

    profiles {
        uuid id PK
        text login_id UK
        text name
        text email
        text phone
        text password
        text role
        text avatar
        jsonb permissions
        timestamptz created_at
    }
    classes {
        text id PK
        text name
        int grade_level
        jsonb sections
        jsonb streams
    }
    sections {
        text id PK
        text class_name
        text section_name
        text class_teacher_name
        text class_teacher_id
        int student_count
        jsonb streams
    }
    subjects {
        text id PK
        text name
        text code
        text category
    }
    students {
        text id PK
        uuid user_id FK
        text student_id UK
        text name
        text roll_no
        text class_name
        text section
        date dob
        text gender
        text parent_name
        text parent_phone
        text parent_email
        text address
        text blood_group
        numeric attendance_rate
        text avatar
        timestamptz created_at
    }
    teachers {
        text id PK
        uuid user_id FK
        text teacher_id UK
        text name
        text email
        text phone
        boolean is_class_teacher
        jsonb class_teacher_of
        jsonb subject_assignments
        text avatar
        text status
        jsonb permissions
        timestamptz created_at
    }
    attendance {
        uuid id PK
        text student_id
        text roll_no
        text name
        text class_name
        text section
        date date
        text status
        text note
        timestamptz created_at
    }
    notices {
        text id PK
        text title
        text description
        date published_date
        text published_by
        text publisher_role
        text type
        text priority
        jsonb target_audience
        date deadline
        text attachment_name
        text enrollment_status
        int applicant_count
        timestamptz created_at
    }
    assignments {
        text id PK
        text title
        text subject
        text teacher_name
        text class_name
        text section
        text description
        date uploaded_date
        date due_date
        text attachment_name
        text attachment_size
        text status
        date submission_date
        jsonb student_submission
        timestamptz created_at
    }
    daily_homework {
        text id PK
        date date
        text class_name
        text section
        text teacher_name
        jsonb items
        timestamptz created_at
    }
    exams {
        text id PK
        text title
        text exam_type
        date start_date
        date end_date
        text class_name
        jsonb subjects
        timestamptz created_at
    }
    exam_results {
        text id PK
        text student_id
        text exam_name
        text subject
        date date
        numeric marks_obtained
        numeric total_marks
        numeric percentage
        text grade
        text remarks
        timestamptz created_at
    }
    timetable_slots {
        text id PK
        text role_type
        int period
        text start_time
        text end_time
        text subject
        text teacher_name
        text room
        text class_name
        text section
    }
```

### Table-by-Table Reference

1. **`profiles`** — Stores login credentials, role, contact info, avatar, and teacher permissions.
   - **Columns:** `id` (`UUID` PK, default `gen_random_uuid()`), `login_id` (`TEXT` UNIQUE NOT NULL), `name` (`TEXT` NOT NULL), `email` (`TEXT`), `phone` (`TEXT`), `password` (`TEXT`, has a hardcoded SQL default value), `role` (`TEXT` NOT NULL `CHECK (role IN ('STUDENT','TEACHER','ADMIN'))`), `avatar` (`TEXT`), `permissions` (`JSONB`), `created_at` (`TIMESTAMPTZ`).
   - **Security Issue:** Plaintext `password` column exposed to anonymous `SELECT` queries via public RLS policy.

2. **`classes`** — Academic grade levels (`Class I`–`Class XII`) and section/stream metadata.
   - **Columns:** `id` (`TEXT` PK), `name` (`TEXT` NOT NULL), `grade_level` (`INT` NOT NULL), `sections` (`JSONB` NOT NULL default `'[]'`), `streams` (`JSONB` default `'[]'`).
   - **Note:** `adminService.ts` writes `{ sections: [...], availableStreams: [...] }` into `sections` for Grades >= 11.

3. **`sections`** — Individual class-section instances, assigned class teacher, and headcount.
   - **Columns:** `id` (`TEXT` PK), `class_name` (`TEXT` NOT NULL), `section_name` (`TEXT` NOT NULL), `class_teacher_name` (`TEXT`), `class_teacher_id` (`TEXT`), `student_count` (`INT` default `0`), `streams` (`JSONB` default `'[]'`).

4. **`subjects`** — Master subject catalog.
   - **Columns:** `id` (`TEXT` PK), `name` (`TEXT` NOT NULL), `code` (`TEXT` NOT NULL), `category` (`TEXT` NOT NULL `CHECK (category IN ('Core','Elective','Language'))`).

5. **`students`** — Student academic and parent contact directory.
   - **Columns:** `id` (`TEXT` PK), `user_id` (`UUID` FK -> `profiles(id)` `ON DELETE SET NULL`), `student_id` (`TEXT` UNIQUE NOT NULL), `name` (`TEXT` NOT NULL), `roll_no` (`TEXT` NOT NULL), `class_name` (`TEXT` NOT NULL), `section` (`TEXT` NOT NULL), `dob` (`DATE`), `gender` (`TEXT`), `parent_name`, `parent_phone`, `parent_email`, `address`, `blood_group` (`TEXT`), `attendance_rate` (`NUMERIC` default `0`), `avatar` (`TEXT`), `created_at` (`TIMESTAMPTZ`).

6. **`teachers`** — Faculty directory, Class Teacher assignment, multi-class subject loads, and permissions.
   - **Columns:** `id` (`TEXT` PK), `user_id` (`UUID` FK -> `profiles(id)` `ON DELETE SET NULL`), `teacher_id` (`TEXT` UNIQUE NOT NULL), `name` (`TEXT` NOT NULL), `email` (`TEXT`), `phone` (`TEXT`), `is_class_teacher` (`BOOLEAN` default `false`), `class_teacher_of` (`JSONB`), `subject_assignments` (`JSONB` default `'[]'`), `avatar` (`TEXT`), `status` (`TEXT` default `'Active'`), `permissions` (`JSONB`), `created_at` (`TIMESTAMPTZ`).

7. **`attendance`** — Daily student attendance roster logs.
   - **Columns:** `id` (`UUID` PK, `gen_random_uuid()`), `student_id` (`TEXT` NOT NULL), `roll_no`, `name`, `class_name` (`TEXT` NOT NULL), `section` (`TEXT` NOT NULL), `date` (`DATE` NOT NULL), `status` (`TEXT` NOT NULL `CHECK (status IN ('PRESENT','ABSENT','LEAVE','HOLIDAY'))`), `note` (`TEXT`), `created_at` (`TIMESTAMPTZ`), `UNIQUE(student_id, date)`.

8. **`notices`** — School circulars and event/enrollment announcements.
   - **Columns:** `id` (`TEXT` PK), `title`, `description`, `published_date` (`DATE` default `CURRENT_DATE`), `published_by`, `publisher_role`, `type` (`TEXT` default `'NORMAL'`), `priority` (`TEXT` default `'NORMAL'`), `target_audience` (`JSONB` default `'["All Classes"]'`), `deadline` (`DATE`), `attachment_name` (`TEXT`), `enrollment_status` (`TEXT`), `applicant_count` (`INT` default `0`), `created_at` (`TIMESTAMPTZ`).

9. **`assignments`** — Teacher-uploaded subject worksheets.
   - **Columns:** `id` (`TEXT` PK), `title`, `subject`, `teacher_name`, `class_name`, `section`, `description`, `uploaded_date` (`DATE` default `CURRENT_DATE`), `due_date` (`DATE` NOT NULL), `attachment_name`, `attachment_size`, `status` (`TEXT` default `'PENDING'`), `submission_date` (`DATE`), `student_submission` (`JSONB`), `created_at` (`TIMESTAMPTZ`). *(Note: `status`, `submission_date`, and `student_submission` remain in SQL even though submission UI was removed.)*

10. **`daily_homework`** — Per-class daily homework entries grouped in `items` JSONB array.
    - **Columns:** `id` (`TEXT` PK), `date` (`DATE` NOT NULL), `class_name` (`TEXT` NOT NULL), `section` (`TEXT` NOT NULL), `teacher_name` (`TEXT` NOT NULL), `items` (`JSONB` default `'[]'`), `created_at` (`TIMESTAMPTZ`).

11. **`exams`** — Institutional examination timetables (including Class X & XII Pre-Boards).
    - **Columns:** `id` (`TEXT` PK), `title`, `exam_type` (`TEXT` NOT NULL `CHECK (exam_type IN ('Unit Test','Mid Term','Pre-Board','Final Exam','Practical'))`), `start_date` (`DATE`), `end_date` (`DATE`), `class_name` (`TEXT`), `subjects` (`JSONB` default `'[]'`), `created_at` (`TIMESTAMPTZ`).
    - **Constraint:** `CONSTRAINT chk_preboard_board_classes CHECK (exam_type != 'Pre-Board' OR class_name IN ('Class X', 'Class XII', 'Class X & XII (CBSE Board)'))`. *(Note: Verified that the hosted Supabase `exams` table accepts `'Pre-Board'`, though whether the updated `CHECK` constraints from `schema.sql` have been re-executed in the hosted SQL Editor is **Unknown / Needs verification**.)*

12. **`exam_results`** — Per-student subject marks and grades.
    - **Columns:** `id` (`TEXT` PK), `student_id` (`TEXT`), `exam_name`, `subject`, `date` (`DATE`), `marks_obtained` (`NUMERIC`), `total_marks` (`NUMERIC`), `percentage` (`NUMERIC`), `grade` (`TEXT`), `remarks` (`TEXT`), `created_at` (`TIMESTAMPTZ`).

13. **`timetable_slots`** — Period schedule slots.
    - **Columns:** `id` (`TEXT` PK), `role_type` (`TEXT` default `'STUDENT'`), `period` (`INT`), `start_time`, `end_time`, `subject`, `teacher_name`, `room`, `class_name`, `section`. *(Currently unused by frontend.)*

### Functions, Triggers, Views, Enums, Storage, and RLS
- **Functions:** `assign_class_teacher(p_teacher_id TEXT, p_class_name TEXT, p_section_name TEXT)` (`PL/pgSQL`) in `supabase/schema.sql` — atomically clears previous class teacher, assigns section, grants permissions, and syncs `profiles`. *(Unused by frontend; `adminService.ts` performs individual queries instead.)*
- **Triggers / Views / Custom Enums:** **None.**
- **Storage Buckets:** **None configured** in SQL or frontend code. (Supabase Storage is not used yet.)
- **Row Level Security (RLS):** Enabled on all 13 tables, **HOWEVER every table has an open policy**:
  `CREATE POLICY "Public read/write <table_name>" ON <table_name> FOR ALL USING (true) WITH CHECK (true);`
  This allows full unauthenticated read/write/delete access to any client with the public anon key.

### Database Architectural Risks & Anomalies Found
- **Critical RLS & Auth Gap:** All 13 tables allow `FOR ALL USING (true) WITH CHECK (true)` to the `anon` role.
- **Missing Indexes:** Beyond PKs and `UNIQUE` constraints (`profiles.login_id`, `students.student_id`, `teachers.teacher_id`, `attendance(student_id, date)`), there are **no explicit indexes** on frequently queried/sorted columns: `students(class_name, section)`, `sections(class_name, section_name)`, `notices(published_date, created_at)`, `exams(start_date, class_name)`, `exam_results(student_id, date)`, or `daily_homework(date, class_name, section)`.
- **Weak Relational Integrity:** Most cross-table links use denormalized `TEXT` names (`class_name`, `section`, `teacher_name`) instead of foreign keys (`sections.class_teacher_id`, `attendance.student_id`, `exam_results.student_id`, `sections.class_name`). Deleting a student in `adminService.deleteStudent` manually cascades deletes to `attendance`, `exam_results`, and `profiles`; deleting a teacher or class does not cascade cleanly to `sections` or `assignments`.
- **Potential Duplicate Data:** `permissions` JSONB is duplicated in both `profiles` and `teachers`; `class_name` + `section` + `streams` are duplicated across `classes` and `sections`; `roll_no` and `name` are duplicated in `attendance`.
- **Uniqueness Gap:** `classes.name` and `(sections.class_name, sections.section_name)` lack `UNIQUE` constraints, allowing duplicate rows on concurrent inserts.

---

## 7. Authentication and User Roles

### Authentication & Session Flow
1. **Login:** User chooses a portal tab (`STUDENT`, `TEACHER`, `ADMIN`) in `LoginPage.tsx` and enters `loginId` + `password` (validated via Zod: `loginId` non-empty, `password >= 4` chars), OR clicks one of four **1-Click Demo Logins** (`student1`, `teacher1`, `teacher2`, `admin1`).
2. **Database Lookup / Demo Fallback:** `authService.login()` queries `profiles` where `login_id = cleanId`. If Supabase responds with no profile, login throws; if a profile matches, it checks `profile.password === password` (plaintext) and verifies `profile.role === role`. If Supabase is unreachable (network/missing env), it falls back to hardcoded `mockUsers`.
3. **Session Persistence:** The resolved `User` object is saved to `localStorage.setItem('drishti_current_user', JSON.stringify(user))` and held in Zustand (`useAuthStore`). There are **no JWT tokens, no Supabase Auth sessions, and no session expiration**.
4. **Account Registration:** Self-signup does not exist. Only **Admins** create student and teacher accounts (`adminService.addStudent`, `adminService.addTeacher`) which insert rows into `profiles` and `students`/`teachers`.
5. **Password Reset:** The "Forgot password?" modal in `LoginPage.tsx` is a non-functional UI mock; password updates can only be performed by Admins via `StudentManagement.tsx` (`adminService.updateStudentCredentials`).

### Role-Permission Matrix

| Capability / Module | `STUDENT` | `TEACHER` (Subject Teacher) | `TEACHER` (Class Teacher) | `ADMIN` | Enforcement Layer |
| :--- | :---: | :---: | :---: | :---: | :--- |
| View Own Dashboard, Timetable, Attendance, Homework, Exams | Yes | — | — | Partial (Admin views `/admin/homework`) | Frontend Routes Only |
| View & Download Assignments / Notices | Yes | Yes | Yes | Yes | Frontend Only |
| Register for Enrollment Notices | Yes | No | No | No (Views applicant count) | Frontend Only |
| Mark Section Daily Attendance | No | Configurable (`false` default) | Yes (`true` auto-granted) | Views & Audits All Sections | Frontend Sidebar/Page Check Only |
| Upload Daily Section Homework | No | Configurable (`false` default) | Yes (`true` auto-granted) | No | Frontend Sidebar/Page Check Only |
| Publish Official Notices | No | Configurable (`false` default) | Yes (`true` auto-granted) | Full CRUD (Create/Edit/Delete) | Frontend Sidebar/Page Check Only |
| Upload Assignment PDFs & Enter Exam Marks | No | Yes (`true` default) | Yes (`true` default) | Upload Assignments (`/admin/assignments`) | Frontend Only |
| Schedule Exams & Pre-Boards (X & XII) | No | No | No | Yes | Frontend + JS + SQL Check Constraint |
| Manage Students, Teachers, Classes, Permissions | No | No | No | Yes (Except `canManageClasses` toggleable) | Frontend Routes Only |
| **1-Click Demo Role Switcher (`AppHeader.tsx`)** | Exposed in Header | Exposed in Header | Exposed in Header | Exposed in Header | **Unauthenticated client role switch!** |

> **CRITICAL AUTHORIZATION FINDING:** All role-based access control (`ProtectedRoute.tsx`, `DesktopSidebar.tsx`, `MobileBottomNav.tsx`, `TeacherAttendance.tsx`, `TeacherHomework.tsx`, `TeacherNotices.tsx`) exists **solely in client-side React code**. Anyone can edit `drishti_current_user` in `localStorage`, use the Demo Role Switcher in `AppHeader.tsx`, or call Supabase PostgREST directly with the anon key to read/modify Admin data.

---

## 8. Environment Variables and Configuration

Inspected `.env.example`, `.env` (presence verified; values never disclosed), and `src/lib/supabase.ts`.

| Variable Name | Purpose | Required / Optional | Scope | Where Consumed |
| :--- | :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Base HTTPS URL of the Supabase project | Required for live DB (falls back to mock data if omitted) | Frontend (bundled at build time via Vite) | `src/lib/supabase.ts` (`import.meta.env.VITE_SUPABASE_URL`) |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon/publishable API key | Required for live DB (falls back to mock data if omitted) | Frontend (bundled into client JS) | `src/lib/supabase.ts` (`import.meta.env.VITE_SUPABASE_ANON_KEY`) |

### Project Scripts (`package.json`)
- **Development Server:** `npm run dev` (`vite`) — serves on `http://localhost:5173`
- **Production Build:** `npm run build` (`tsc -b && vite build`) — outputs compiled static bundle to `dist/`
- **Lint Check:** `npm run lint` (`oxlint`)
- **Preview Production Build:** `npm run preview` (`vite preview`)

---

## 9. Installation and Local Development

### Prerequisites
- **Node.js:** Verified working on `v24.12.0` (Vite 8 / TypeScript 6 / `@types/node` v24; Node >= 20.19+ or 22+ recommended by Vite 8).
- **Package Manager:** `npm` (verified on `v11.6.2`; `package-lock.json` is committed).
- **Supabase Account:** Required for persistent database operations (optional only for offline mock demo mode).

### Exact Setup Steps
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the project root and populate your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
   Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` inside `.env`.
3. **Provision Supabase Database:**
   Open your Supabase project's **SQL Editor**, paste the entire contents of `supabase/schema.sql`, and execute it to create all 13 tables, policies, seed data, and the `assign_class_teacher` helper function.
4. **Start Development Server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.
5. **Verify Types & Production Bundle:**
   ```bash
   npm run build
   npm run lint
   ```

### Common Errors & Solutions
- **`Supabase environment variables missing!` console warning / empty live changes:** Ensure `.env` exists in the project root with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then restart `npm run dev`.
- **Vite build warning about chunk size > 500 kB:** `dist/assets/index-*.js` is ~1.45 MB uncompressed (~392 kB gzipped). This is a non-fatal Vite warning because route-level `React.lazy()` code-splitting is not yet configured.
- **Uploaded PDF/Attachment opens a fallback summary instead of original file on another browser/PC:** Attachment binaries are currently saved in browser `localStorage`, not Supabase Storage. Clearing browser site data or logging in from a student's separate device prevents downloading the original teacher-uploaded binary.

---

## 10. Current Deployment Readiness

### Technical Readiness Evaluation
- **Production Build (`npm run build`):** Passes (`tsc -b && vite build` exited with code `0`, producing `dist/`).
- **Environment Variable Config:** Uses standard `import.meta.env.VITE_*` baked into `dist/` during `vite build`. Must be defined in hosting provider build env settings.
- **API URL & CORS:** Calls Supabase HTTPS endpoint directly; Supabase handles CORS for browser origins by default, though custom Supabase Auth redirect URLs are not yet applicable because Supabase Auth is not used.
- **SPA Routing Fallback (BLOCKER):** `BrowserRouter` uses clean history paths (`/student/dashboard`, `/admin/classes`, `/login`). **There is currently no `vercel.json`, `_redirects`, or `netlify.toml` rewrite rule** (`/* -> /index.html`). Refreshing any sub-route in production will return a `404` error unless configured on the host.
- **Security & Demo Controls (CRITICAL BLOCKERS):**
  1. Permissive RLS (`USING (true)`) exposes all database tables to anyone extracting `VITE_SUPABASE_ANON_KEY` from the JS bundle.
  2. Plaintext passwords in `profiles` and client-side password verification.
  3. **1-Click Demo Login buttons** on `LoginPage.tsx` and the **Demo Role Switcher dropdown** in `AppHeader.tsx` allow any visitor to become `ADMIN` without credentials.
- **Cloud File Storage (BLOCKER):** Teacher-uploaded PDFs and Notice attachments exist only in the uploader's browser `localStorage` and cannot reach students on other devices.
- **Error Logging & Monitoring:** Console warnings only (`console.warn` / `console.error`). No Sentry, LogRocket, or structured telemetry.
- **Performance:** Bundle size is `1,453.58 kB` (`392.64 kB` gzipped); React Query is initialized but bypassed by most pages (`useEffect` fetches full lists repeatedly on navigation).

### Hosting Compatibility Matrix

| Platform | Compatibility | Notes & Required Setup |
| :--- | :---: | :--- |
| **Vercel** | High (Recommended for SPA) | Set Framework Preset = Vite, Build = `npm run build`, Output = `dist`, add `VITE_SUPABASE_*` env vars, and add `vercel.json` SPA rewrite to `/index.html`. |
| **Netlify** | High | Build = `npm run build`, Publish = `dist`, add env vars, and add `public/_redirects` (`/* /index.html 200`). |
| **Render (Static Site)** | High | Build = `npm run build`, Publish = `dist`, add rewrite rule `/* -> /index.html`, and set env vars. |
| **Supabase Hosting / Services** | Database Active / Auth & Storage Unused | PostgreSQL is active. Must migrate to Supabase Auth, strict RLS policies, and Supabase Storage buckets (`notices`, `assignments`, `avatars`) before real users onboard. |

---

## 11. Android Application Readiness (Capacitor)

Drishti's UI is **well-suited for Capacitor wrapping** from a layout standpoint (`viewport-fit=cover`, `#FF5722` theme color, `MobileBottomNav`, `.pb-safe` / `.pt-safe` CSS safe-area padding, and mobile bottom-sheet `Modal.tsx`), **but several browser APIs will break or degrade in an Android WebView without native plugins or adjustments**:

| Area | Current Behavior | Android WebView Compatibility & Required Adjustments |
| :--- | :--- | :--- |
| **Responsive Layout & Safe Areas** | `MobileBottomNav`, `.pb-safe`, `.pt-safe`, `max-h-[90vh]` modals | **Ready** — note `user-scalable=no` in `index.html` limits accessibility zoom (worth reviewing for Play Store accessibility). |
| **Routing (`BrowserRouter`)** | Uses `BrowserRouter` with root-relative paths | **Works in Capacitor** (serves from `https://localhost` on Android), provided `capacitor.config.ts` keeps default local asset serving; test Android hardware **Back button** via `@capacitor/app` so pressing Back navigates React history instead of immediately closing the app. |
| **File Downloads (`<a download>`)** | `noticeService` & `assignmentService` use `<a href="blob:..." download>` / `data:` URLs | **Fails / Inconsistent in Android WebView!** Android WebView often blocks programmatic `<a download>` of `blob:` and `data:` URLs. Files should be stored in **Supabase Storage** (HTTPS URLs) and opened/saved using `@capacitor/browser`, `@capacitor/filesystem`, and `@capacitor/share` (or Android DownloadManager). |
| **Local File & Photo Uploads** | `<input type="file">` + `FileReader.readAsDataURL()` (`AvatarUpload.tsx`, `NoticeManagement.tsx`, `TeacherAssignments.tsx`) | Works on modern Android WebView (`WebChromeClient.onShowFileChooser`), **but** base64 strings in `localStorage` hit WebView storage limits fast (~5 MB) and will fail silently or crash on large PDFs. Migrate uploads to Supabase Storage and optionally use `@capacitor/camera` for avatars. |
| **`DateInput` (`showPicker()`)** | Uses `input.showPicker()` fallback to `.click()` on hidden `<input type="date">` | Works on modern Android System WebView, though manual `DD/MM/YYYY` typing + calendar icon should be tested on Android 10–14 keyboards (`inputMode="numeric"`). |
| **Push Notifications** | None (In-app bell dropdown only) | Not implemented; requires `@capacitor/push-notifications` + Firebase Cloud Messaging (FCM) + Supabase Edge Function trigger. |
| **Authentication & Deep Linking** | Custom `localStorage` session | Survives WebView restarts unless app data is cleared, but lacks real token refresh. If adding Supabase Auth / OAuth / Password Reset links later, configure `@capacitor/app` + Android App Links (`assetlinks.json`) and custom URL scheme. |

### Recommended Capacitor Packages (Not Yet Installed)
- Core: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`
- Essential Native Plugins for Drishti:
  - `@capacitor/app` (hardware Back button handling + App Links/deep linking)
  - `@capacitor/status-bar` & `@capacitor/splash-screen` (status bar styling matching `#FF5722` / slate theme)
  - `@capacitor/filesystem` & `@capacitor/share` / `@capacitor/browser` (reliable PDF download & viewing)
  - `@capacitor/camera` (direct camera/gallery access for student avatars, requires `CAMERA` / media permissions in `AndroidManifest.xml`)
  - `@capacitor/push-notifications` (future notice/attendance alerts)
- Recommended `capacitor.config.ts` settings: `appId` (e.g. `in.edu.drishti.portal`), `appName: "Drishti School"`, `webDir: "dist"`, `android.allowMixedContent: false`.

---

## 12. Security Audit

This preliminary code-level audit reflects what was directly observed in the repository and `npm audit --json`.

| Severity | Finding | Location | Risk & Remediation |
| :---: | :--- | :--- | :--- |
| **CRITICAL** | **Permissive RLS Policies (`FOR ALL USING (true)`)** | `supabase/schema.sql` (lines 224–236) | Anyone with `VITE_SUPABASE_ANON_KEY` (public in browser bundle) can read, alter, or wipe all 13 tables including `profiles`, `students`, `exam_results`, and `attendance`. Replace with `auth.uid()`-scoped RLS policies per role. |
| **CRITICAL** | **Plaintext Passwords & Client-Side Login Check** | `supabase/schema.sql` (`profiles.password`), `src/services/authService.ts` (line 85) | Passwords are stored in plaintext and fetched directly to the client browser during login (`SELECT * FROM profiles`). Migrate immediately to **Supabase Auth** (`supabase.auth.signInWithPassword`) or server-side bcrypt/Argon2 verification. |
| **CRITICAL** | **Unauthenticated 1-Click Role Switcher & Demo Bypass** | `src/components/layout/AppHeader.tsx` (lines 66–133), `src/pages/auth/LoginPage.tsx` (lines 233–273) | Any logged-in user (including a student) can open the Header dropdown and switch immediately to `ADMIN` (`quickLoginAs('admin1')`). Remove demo switchers and mock fallback before any production or pilot deployment. |
| **HIGH** | **Client-Side-Only Authorization & Session Spoofing** | `src/routes/ProtectedRoute.tsx`, `src/store/useAuthStore.ts` | Session role and teacher permissions are trusted directly from `localStorage` (`drishti_current_user`) with zero JWT validation. Enforce roles and permissions in PostgreSQL RLS policies via Supabase Auth JWT claims. |
| **HIGH** | **Plaintext Credential Fetch & Password Exposure in Admin UI** | `src/services/adminService.ts` (`getStudentCredentials`, `updateStudentCredentials`), `src/pages/admin/StudentManagement.tsx` | Admin UI reads and overwrites student plaintext passwords directly on `profiles`. Replace with Supabase Admin Auth API behind a secure Edge Function (password reset / invite flow). |
| **HIGH** | **Dependency Vulnerabilities (`npm audit --json`)** | `package.json` / `package-lock.json` | Observed **6 vulnerabilities (5 High, 1 Moderate)**: `react-router` / `react-router-dom` `<=7.18.4` (High: prototype pollution & DoS), `zod <4.6.6` (High: memory exhaustion), `vite 8.3.0` (High/Mod: dev-server file exposure/Windows `launch-editor`), `source-map-js` (High), `postcss-selector-parser` (Moderate). Update `react-router-dom`, `vite`, and `zod` cleanly before release. |
| **MEDIUM** | **Arbitrary Unvalidated File Uploads (`accept="*/*"`)** | `src/pages/admin/NoticeManagement.tsx`, `src/pages/teacher/TeacherAssignments.tsx` | No MIME allowlist or file-size limit on notice/assignment file uploads (unlike `AvatarUpload.tsx` which enforces `image/*` and `<4 MB`). Enforce strict MIME/extension allowlists and size caps in both UI and Supabase Storage policies. |
| **MEDIUM** | **Sensitive Student/Guardian PII Exposed to Public Queries** | `students` table, `attendance` table | Full student names, DOB, addresses, blood groups, and parent phone numbers/emails are readable without authentication due to `USING (true)`. Restrict via RLS so students only see own profile and teachers only see assigned sections. |
| **LOW** | **Insecure `login_id` Email Synthesis & Missing Server Input Validation** | `src/services/adminService.ts`, forms using controlled `useState` | Only `LoginPage.tsx` uses Zod validation; Admin/Teacher forms rely on HTML `required` attributes and simple `.trim()` checks. Add Zod schemas and DB constraints across mutations. |

*Note: Server-side Postgres configuration, Supabase dashboard network restrictions, and TLS/DNS settings outside the repository could not be verified.*

---

## 13. Backup and Recovery Architecture

### Current State
- **Database Backups:** **None configured in the repository.** Relying solely on default Supabase project persistence (Supabase Free tier does not include automated daily backups; Pro tier includes daily backups / PITR — **Unknown / Needs verification** on your hosted Supabase plan).
- **File Backups:** **Non-existent for notices & assignments** because binary files are stored in individual users' browser `localStorage` rather than a central server or Supabase Storage.
- **School NAS / Local Hard Disk Sync:** **Not implemented.**

### Gap Between Current State & Intended Architecture
1. **Primary Cloud Database (Supabase):** Needs automated daily `pg_dump` (or Supabase Pro PITR) + migration tracking (`supabase/migrations/*` instead of destructive `DROP TABLE` in `schema.sql`).
2. **Cloud File Storage:** Uploaded PDFs, notice attachments, and student photos must move out of `localStorage`/base64 columns into **Supabase Storage** buckets so all uploaded files exist centrally and can be backed up.
3. **Secondary Destination (School Server / NAS / Local Hard Disk):**
   - Implement a scheduled nightly cron job / script on the school server (or Windows Task Scheduler on an admin PC) using `pg_dump` against Supabase's direct Postgres connection string (encrypted `.sql.gz` dump) + `rclone` / Supabase Storage sync script to mirror all uploaded PDFs/images onto the school NAS/external drive.
   - Maintain 7 daily + 4 weekly + 12 monthly encrypted snapshots off-cloud.
4. **Recovery & Restoration Procedure (To Be Tested):** Document and dry-run restoring a `.sql.gz` dump into a staging Supabase project (`psql` / `pg_restore`) + re-uploading mirrored Storage buckets, verifying row counts and checksums before switching production env keys.

---

## 14. Integrations and External Services

| Service Name | Purpose | Integration Location | Configuration Requirements | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase (PostgreSQL + PostgREST)** | Primary cloud database & REST data API | `src/lib/supabase.ts`, `src/services/*`, `supabase/schema.sql` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | **Active** |
| **Google Fonts (`Plus Jakarta Sans`)** | Application UI typography | `index.html` (`fonts.googleapis.com`) | Public stylesheet link (no key) | **Active** (Requires internet on first load unless bundled locally for offline Android APK) |
| **Unsplash Image URLs** | Default/placeholder student & teacher avatar photos | `src/services/authService.ts`, `adminService.ts`, `src/data/mock/*`, `supabase/schema.sql` | External HTTPS URLs (`images.unsplash.com`) | **Active (Fallbacks)** |
| **Supabase Auth / Storage / Edge Functions** | Real auth, file buckets, server workflows | None | Not configured | **Unused / Planned** |
| **FCM / Email / SMS Gateways** | Push notifications, password reset emails, absent SMS | UI copy references only (`LoginPage`, `TeacherAttendance`) | Not integrated | **Unused / Placeholder** |

---

## 15. Known Issues and Technical Debt

- **TODO / FIXME Scan:** Zero `TODO`, `FIXME`, `XXX`, or `HACK` comments found in `src/`.
- **Lint Status (`npm run lint`):** Exits `0` with **58 warnings** (`oxlint`), including unused imports/variables across pages (`StudentAttendance.tsx`, `TeacherProfile.tsx`, `AdminAttendanceExams.tsx`, `ClassSectionManagement.tsx`) and React Compiler/hook dependency warnings (`useEffect` calling helper functions before declaration in `AdminAttendanceExams.tsx`, `ClassSectionManagement.tsx`, etc.).
- **Critical Functional/Data Mapping Debt:**
  1. **`authService.ts` (line 101–106):** Queries `students` row (`class_name`, `roll_no`, `student_id`) and assigns it directly to `user.studentDetails` **without snake_case-to-camelCase mapping**, unlike `adminService.mapDbStudentToProfile()`. Real database-authenticated students will have `studentDetails.className === undefined`!
  2. **Mock Data Instead of Live DB:**
     - `StudentHomework.tsx` & `StudentDashboard.tsx` read static `mockHomework` instead of `homeworkService.getHomeworkList()`.
     - `StudentAttendance.tsx` reads static `mockAttendanceStats`, `mockMonthlyTrend`, and local calendar state instead of Supabase `attendance`.
     - `TeacherExamMarks.tsx` saves marks for `mockStudents` instead of loading live students via `adminService.getStudents()`.
     - `teacherService.ts` & `studentService.ts` return mock data and appear largely bypassed.
     - `AdminDashboard.tsx` hardcodes `"36 class sections"`, `"Active Notices: 6"`, `"todayAttendanceRate: 92.4"`, and static `recentActivities` / `attendanceTrend`.
  3. **Duplicate / Unused Helpers & Packages:** Unused `dependencies` in `package.json` (`@tanstack/react-table`, `date-fns`, 4 unused `@radix-ui/*` packages). React Query hooks (`useNotices`, `useAttendance`, `useAssignments`) are mostly unused in favor of manual `useState` + `useEffect`.
  4. **Silent Fallback Masking Failures:** Several service methods (`noticeService`, `assignmentService`, `attendanceService`, `homeworkService`) log `console.warn` on Supabase failures and return `localStorage` success, which can give teachers/admins a false impression that data synced to the cloud when offline or errored.
  5. **Performance / Bundle Size:** Single `dist/assets/index-*.js` chunk is `1,453.58 kB` (`392.64 kB` gzipped) with no route lazy-loading (`React.lazy`).
  6. **Destructive Schema Script:** `supabase/schema.sql` begins with `DROP TABLE IF EXISTS ... CASCADE` and has no incremental migration history.

---

## 16. Testing

- **Existing Unit / Integration / E2E Tests:** **None.** Zero `*.test.*` or `*.spec.*` files exist in the repository.
- **Testing Framework:** None installed in `package.json` (no Vitest, Jest, React Testing Library, Playwright, or Cypress).
- **Test Commands:** None in `package.json` (`dev`, `build`, `lint`, `preview` only).
- **Current Coverage:** `0%`.
- **Critical Workflows Currently Lacking Automated Tests:**
  - Role-based authentication, `authService.login()` snake_case/camelCase student mapping, and `ProtectedRoute` guards.
  - Student CRUD, roll-number numerical sorting, and `profiles` credential creation/deletion.
  - Class Teacher assignment/unassignment permission toggling (`ClassSectionManagement`, `TeacherManagement`, `PermissionManagement`).
  - Pre-Board scheduling restriction (Class X & XII only), `DD/MM/YYYY` date parsing/formatting, and class-exact exam matching (`doesExamMatchClass`).
  - Notice audience filtering (`doesNoticeMatchAudience`) and assignment PDF upload/download flows.
  - Daily attendance upsert (`onConflict: 'student_id,date'`) and exam marks calculation/submission.

---

## 17. Production Launch Checklist

### A. Before Web Deployment
- [ ] Migrate authentication to **Supabase Auth** (`profiles` linked to `auth.users`), remove `profiles.password`, and remove plaintext password checks.
- [ ] Replace `FOR ALL USING (true)` RLS policies across all 13 tables with strict role- and ownership-based RLS policies (`auth.uid()`).
- [ ] Remove **1-Click Demo Logins** (`LoginPage.tsx`), **Demo Role Switcher** (`AppHeader.tsx`), and client `mockUsers` offline auth bypass.
- [ ] Provision **Supabase Storage** buckets (`avatars`, `notices`, `assignments`) with authenticated upload/download policies; migrate away from `localStorage` binary file storage and Base64 avatar DB strings.
- [ ] Fix `authService.ts` snake_case mapping for `students` (`class_name` -> `className`, `roll_no` -> `rollNo`, etc.) and wire `StudentHomework`, `StudentAttendance`, and `TeacherExamMarks` to live Supabase tables.
- [ ] Convert `supabase/schema.sql` into non-destructive `supabase/migrations/` files and add missing DB indexes (`students(class_name, section)`, `attendance(class_name, section, date)`, `exams(start_date)`, `notices(published_date)`).
- [ ] Upgrade vulnerable dependencies (`react-router-dom`, `vite`, `zod`) and verify `npm audit` and `npm run build`.
- [ ] Remove hardcoded/mock dashboard numbers (`AdminDashboard.tsx`, `AdminSettings.tsx`) and implement real `AdminSettings` persistence if needed.

### B. During Web Deployment
- [ ] Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in hosting provider (Vercel / Netlify / Render).
- [ ] Add SPA history fallback rewrite (`/* -> /index.html`, HTTP 200) for `BrowserRouter`.
- [ ] Enforce HTTPS-only access and configure security headers (CSP, `X-Frame-Options`, `Referrer-Policy`).
- [ ] Set up automated Supabase database backups + secondary NAS/local disk backup script.
- [ ] Verify error tracking (e.g., Sentry) and test live flows across all 3 roles (`STUDENT`, `TEACHER`, `ADMIN`) in incognito browsers.

### C. Before APK Generation (Capacitor)
- [ ] Install `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/app`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor/browser`, `@capacitor/status-bar`, `@capacitor/splash-screen`.
- [ ] Replace `<a download>` `blob:`/`data:` file downloads with Supabase Storage HTTPS URLs + Capacitor Filesystem/Browser/Share handlers so PDFs open reliably inside Android WebView.
- [ ] Implement Android hardware Back button handling via `@capacitor/app`.
- [ ] Self-host `Plus Jakarta Sans` font (instead of `fonts.googleapis.com` only) if offline styling resilience is required, and generate adaptive Android launcher icons & splash screen from `src/assets/drishti-logo.png`.
- [ ] Test `<input type="file">`, `AvatarUpload`, `DateInput` (`DD/MM/YYYY`), and safe-area insets on physical Android devices (Android 10–15).

### D. During School Pilot Testing
- [ ] Onboard a single pilot class/section (e.g., Class X-A) using real student/teacher accounts created via Admin.
- [ ] Verify cross-device workflows: Teacher uploads assignment PDF on laptop -> Student views and downloads exact PDF on Android APK; Admin publishes notice/Pre-Board schedule -> Student sees it immediately.
- [ ] Run at least one full database backup & restore drill onto a staging project.
- [ ] Monitor Supabase API latency, storage consumption, and client console/Sentry errors.

### E. Before Play Store Publishing
- [ ] Add an accessible **Privacy Policy** URL (mandatory for student/minor data and camera/storage permissions in Google Play Data Safety & Families/School policies).
- [ ] Review `user-scalable=no` in `index.html` against Google Play accessibility guidelines.
- [ ] Configure Android release signing keystore (never commit `.jks`/passwords to Git), build signed `.aab` (`./gradlew bundleRelease`), and enable Play App Signing.
- [ ] Complete Play Console Data Safety form accurately declaring Supabase cloud storage, user profiles, photos, and document uploads.
- [ ] Prepare Play Store listing assets (screenshots of Student/Teacher/Admin flows, feature graphic, app icon, test demo credentials for Google Play App Review if login-gated).

---

## 18. Architecture and Data Flow Diagrams

### A. Authentication Flow (Current vs. Recommended Production Note)
```mermaid
sequenceDiagram
    actor User
    participant Login as LoginPage.tsx
    participant Store as useAuthStore (Zustand)
    participant Auth as authService.ts
    participant DB as Supabase (profiles/students/teachers)
    participant LS as localStorage

    User->>Login: Enter loginId, password, select Role
    Login->>Store: login(loginId, password, role)
    Store->>Auth: authService.login(loginId, password, role)
    Auth->>DB: SELECT * FROM profiles WHERE login_id = cleanId
    alt Supabase Reachable
        DB-->>Auth: profile row (or null)
        Auth->>Auth: Compare plaintext profile.password == password & role match
        Auth->>DB: Fetch linked student or teacher row
        DB-->>Auth: details
    else Supabase Unreachable
        Auth->>Auth: Fallback to mockUsers[cleanId]
    end
    Auth->>LS: Save serialized User (drishti_current_user)
    Auth-->>Store: Return User
    Store-->>Login: Update isAuthenticated + role
    Login-->>User: Navigate to /{role}/dashboard
```

### B. Admin Pre-Board / Exam Scheduling -> Student Portal Flow
```mermaid
sequenceDiagram
    actor Admin
    participant AdminUI as AdminAttendanceExams.tsx
    participant ExamSvc as examService.ts
    participant DB as Supabase (exams)
    actor Student
    participant StudentUI as StudentExams.tsx

    Admin->>AdminUI: Select Exam Type = "Pre-Board"
    AdminUI->>AdminUI: Restrict Target Class to Class X / XII / Combined
    Admin->>AdminUI: Fill Title, DD/MM/YYYY Dates (DateInput), Subjects
    AdminUI->>ExamSvc: createExam(payload)
    ExamSvc->>ExamSvc: Validate isBoardClass(className)
    ExamSvc->>DB: INSERT INTO exams (ISO YYYY-MM-DD dates + JSONB subjects)
    DB-->>ExamSvc: 201 Created
    Student->>StudentUI: Open /student/exams
    StudentUI->>ExamSvc: getUpcomingExams()
    ExamSvc->>DB: SELECT * FROM exams ORDER BY start_date DESC, created_at DESC
    DB-->>StudentUI: Ordered exams (latest first)
    StudentUI->>StudentUI: Filter via doesExamMatchClass() & render table (DD/MM/YYYY)
```

### C. File Upload & Download Flow (Current `localStorage` Hybrid)
```mermaid
flowchart LR
    T["Teacher / Admin\n(TeacherAssignments / NoticeManagement)"] -->|"1. Select local PDF / file"| FR["FileReader.readAsDataURL()"]
    FR -->|"2a. Base64 Data URL"| LS["Browser localStorage\n(drishti_assignment_file_id /\ndrishti_notice_file_id)"]
    FR -->|"2b. attachment_name +\nattachment_size only"| DB[("Supabase PostgreSQL\n(assignments / notices)")]

    S["Student\n(StudentAssignments / StudentNotices)"] -->|"3. Fetch list"| DB
    S -->|"4. Click Download"| Check{"Data URL exists in\nthis browser's localStorage?"}
    Check -->|"Yes (Same Browser)"| DL1["Download exact uploaded file"]
    Check -->|"No (Different Device)"| DL2["Generate fallback PDF / text summary\nfrom DB metadata"]
```

---

## 19. AI Developer Handover

- **What Drishti Is:** A responsive React 19 + TypeScript + Vite + Tailwind school management SPA (`Student`, `Teacher`, `Admin` portals) styled in a `#FF5722` orange theme and backed by Supabase PostgreSQL (`supabase/schema.sql`).
- **How It Works:** Client services (`src/services/*`) communicate directly with Supabase PostgREST using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, falling back to `localStorage` caches and `src/data/mock/*` arrays if Supabase is offline.
- **Tech Stack & Commands:** React 19, TypeScript ~6, Vite 8, Tailwind 3, Radix Dialog, Zustand, TanStack Query, React Router 7, Recharts, Lucide, Sonner, Oxlint. Run `npm install`, `npm run dev`, `npm run build` (`tsc -b && vite build`), `npm run lint`.
- **Key Files:**
  - Routing & Guards: `src/routes/AppRoutes.tsx`, `src/routes/ProtectedRoute.tsx`
  - Auth & Session: `src/services/authService.ts`, `src/store/useAuthStore.ts`, `src/pages/auth/LoginPage.tsx`
  - Services & DB Schema: `src/lib/supabase.ts`, `src/services/*.ts`, `supabase/schema.sql`
  - Shared Helpers & Date Formatting: `src/lib/utils.ts` (`formatDateDDMMYYYY`), `src/components/ui/DateInput.tsx`
- **Current Development Status:** Frontend modules are feature-rich and visually cohesive across all three roles; `npm run build` compiles cleanly. However, it is currently an **authenticated-prototype / pre-production build** relying on public RLS, plaintext passwords, demo role switchers, local file storage, and some mock-backed student/teacher screens.
- **Top Immediate Next Steps for Production & APK:**
  1. Fix `authService.ts` student snake_case mapping & remove mock/demo auth shortcuts (`AppHeader.tsx`, `LoginPage.tsx`).
  2. Switch authentication to **Supabase Auth** and lock down all 13 tables with strict role-based **RLS policies**.
  3. Move notice/assignment attachments and student/teacher avatars into **Supabase Storage** buckets so files sync across devices and work in Capacitor Android WebView.
  4. Wire remaining mock pages (`StudentAttendance`, `StudentHomework`, `TeacherExamMarks`, `AdminDashboard`, `AdminSettings`) to live Supabase tables and add Vitest + Playwright tests.
  5. Configure SPA hosting rewrites (`vercel.json` / `_redirects`), wrap with Capacitor (`@capacitor/android` + native File/Share/App plugins), and set up automated `pg_dump` + storage backups to the school NAS/HDD.
- **Unanswered Questions (Not Determinable from Codebase):**
  - Which Supabase pricing tier is active (determines automated daily backups / PITR availability)?
  - Have the latest `CHECK` constraints in `supabase/schema.sql` (`exams.exam_type`, `chk_preboard_board_classes`) already been applied to the hosted Supabase instance?
  - Which hosting provider (Vercel, Netlify, Render, or self-hosted) and custom domain are planned for the web portal?
  - What school server / NAS hardware OS and schedule will host the secondary backup cron job?
  - Will multiple schools (multi-tenancy) ever share one deployment, or is this strictly single-tenant for Drishti School?
  - Are Google Play Store organization account, D-U-N-S (if organization), privacy policy URL, and Play App Signing keys already provisioned?

---

## 20. Project Inventory

### Top-Level Structure
```text
Drishti app/
├── .env                  # Local environment secrets (gitignored; values excluded from docs)
├── .env.example          # Environment variable template (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
├── .gitignore            # Ignores node_modules, dist, .env*, logs, editor files
├── .oxlintrc.json        # Oxlint rules (react, typescript, oxc)
├── index.html            # SPA HTML shell, mobile viewport-fit=cover, #FF5722 theme-color, Plus Jakarta Sans font
├── package.json          # Project manifest & npm scripts (dev, build, lint, preview)
├── package-lock.json     # Locked dependency graph
├── postcss.config.js     # PostCSS config (tailwindcss, autoprefixer)
├── public/               # Static assets: default-avatar.png, favicon.svg, icons.svg
├── README.md             # This technical documentation
├── src/                  # Application source code (88 files across components, data, hooks, layouts, lib, pages, routes, services, store, types)
├── supabase/
│   ├── .temp/cli-latest  # Supabase CLI temp metadata (v2.121.0)
│   └── schema.sql        # Full PostgreSQL schema, RLS policies, seed data, and assign_class_teacher() PL/pgSQL function
├── tailwind.config.js    # Tailwind config with custom brand (#FF5722) palette and animations
├── tsconfig.json         # Root TypeScript project references
├── tsconfig.app.json     # App TypeScript compiler options (ES2023, bundler resolution, `@/*` alias)
├── tsconfig.node.json    # Node/Vite config TypeScript compiler options (strict unused checks)
└── vite.config.ts        # Vite config with @vitejs/plugin-react and `@` path alias
```

### Inventory Summary
- **Configuration Files:** `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `.oxlintrc.json`, `.env.example`, `.gitignore`, `index.html`.
- **Database & SQL Files:** `supabase/schema.sql` (no separate migration files directory exists yet).
- **Deployment Configuration Files:** **None** (no `Dockerfile`, `vercel.json`, `netlify.toml`, `render.yaml`, `capacitor.config.ts`, or GitHub Actions workflows).
- **Existing Documentation:** `README.md` (previously contained only the default Vite React+TS template README; replaced by this document).
- **Test Files:** **None.**
