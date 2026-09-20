import { TimetableSlot } from '../../types'

export const mockStudentTimetable: TimetableSlot[] = [
  { id: 'tt-1', period: 1, startTime: '08:00', endTime: '08:45', subject: 'Mathematics', teacherName: 'Ms. Anita Sharma', room: 'Room 102' },
  { id: 'tt-2', period: 2, startTime: '08:50', endTime: '09:35', subject: 'Science', teacherName: 'Mr. Rajesh Gupta', room: 'Physics Lab' },
  { id: 'tt-3', period: 3, startTime: '09:40', endTime: '10:25', subject: 'English Language', teacherName: 'Mrs. Sunita Verma', room: 'Room 102' },
  { id: 'tt-4', period: 4, startTime: '10:45', endTime: '11:30', subject: 'Social Science', teacherName: 'Mr. Vikram Singh', room: 'Room 102' },
  { id: 'tt-5', period: 5, startTime: '11:35', endTime: '12:20', subject: 'Hindi Course-A', teacherName: 'Mrs. Neha Kaushik', room: 'Room 102' },
  { id: 'tt-6', period: 6, startTime: '12:25', endTime: '01:10', subject: 'Information Technology', teacherName: 'Mr. Alok Roy', room: 'Computer Lab 2' },
  { id: 'tt-7', period: 7, startTime: '01:40', endTime: '02:25', subject: 'Physical Education & Games', teacherName: 'Coach Ranveer Singh', room: 'Ground' },
]

export const mockTeacherTimetable: TimetableSlot[] = [
  { id: 'tt-t1', period: 1, startTime: '08:00', endTime: '08:45', subject: 'Mathematics', teacherName: 'Ms. Anita Sharma', className: 'Class X', section: 'A', room: 'Room 102' },
  { id: 'tt-t2', period: 2, startTime: '08:50', endTime: '09:35', subject: 'Mathematics', teacherName: 'Ms. Anita Sharma', className: 'Class X', section: 'B', room: 'Room 105' },
  { id: 'tt-t3', period: 3, startTime: '09:40', endTime: '10:25', subject: 'Planning & Prep Period', teacherName: 'Ms. Anita Sharma', className: 'Staff Room', section: '-', room: 'Staff Room' },
  { id: 'tt-t4', period: 4, startTime: '10:45', endTime: '11:30', subject: 'Mathematics', teacherName: 'Ms. Anita Sharma', className: 'Class IX', section: 'C', room: 'Room 201' },
  { id: 'tt-t5', period: 5, startTime: '11:35', endTime: '12:20', subject: 'Class Teacher Advisory', teacherName: 'Ms. Anita Sharma', className: 'Class X', section: 'A', room: 'Room 102' },
  { id: 'tt-t6', period: 6, startTime: '12:25', endTime: '01:10', subject: 'Remedial Math Tutorial', teacherName: 'Ms. Anita Sharma', className: 'Class X', section: 'A', room: 'Room 102' },
]
