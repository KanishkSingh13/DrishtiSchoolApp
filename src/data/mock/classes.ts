import { SchoolClass, SchoolSection, SchoolSubject } from '../../types'

export interface StandardClassMeta {
  name: string
  gradeLevel: number
  roman: string
}

export const ALL_STANDARD_CLASSES: StandardClassMeta[] = [
  { name: 'Class I', gradeLevel: 1, roman: 'I' },
  { name: 'Class II', gradeLevel: 2, roman: 'II' },
  { name: 'Class III', gradeLevel: 3, roman: 'III' },
  { name: 'Class IV', gradeLevel: 4, roman: 'IV' },
  { name: 'Class V', gradeLevel: 5, roman: 'V' },
  { name: 'Class VI', gradeLevel: 6, roman: 'VI' },
  { name: 'Class VII', gradeLevel: 7, roman: 'VII' },
  { name: 'Class VIII', gradeLevel: 8, roman: 'VIII' },
  { name: 'Class IX', gradeLevel: 9, roman: 'IX' },
  { name: 'Class X', gradeLevel: 10, roman: 'X' },
  { name: 'Class XI', gradeLevel: 11, roman: 'XI' },
  { name: 'Class XII', gradeLevel: 12, roman: 'XII' },
]

export const mockClasses: SchoolClass[] = [
  { id: 'cls-1', name: 'Class I', gradeLevel: 1, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-2', name: 'Class II', gradeLevel: 2, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-3', name: 'Class III', gradeLevel: 3, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-4', name: 'Class IV', gradeLevel: 4, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-5', name: 'Class V', gradeLevel: 5, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-6', name: 'Class VI', gradeLevel: 6, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-7', name: 'Class VII', gradeLevel: 7, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-8', name: 'Class VIII', gradeLevel: 8, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-9', name: 'Class IX', gradeLevel: 9, sections: ['A', 'B', 'C', 'D'] },
  { id: 'cls-10', name: 'Class X', gradeLevel: 10, sections: ['A', 'B', 'C', 'D'] },
  {
    id: 'cls-11',
    name: 'Class XI',
    gradeLevel: 11,
    sections: ['A', 'B'],
    streams: ['Non-Med', 'Med', 'Humanities', 'Commerce'],
  },
  {
    id: 'cls-12',
    name: 'Class XII',
    gradeLevel: 12,
    sections: ['A', 'B'],
    streams: ['Non-Med', 'Med', 'Humanities', 'Commerce'],
  },
]


export const mockSections: SchoolSection[] = [
  { id: 'sec-10a', className: 'Class X', sectionName: 'A', classTeacherName: 'Ms. Anita Sharma', classTeacherId: 't-201', studentCount: 42 },
  { id: 'sec-10b', className: 'Class X', sectionName: 'B', classTeacherName: 'Mr. Arvind Saxena', classTeacherId: 't-205', studentCount: 40 },
  { id: 'sec-10c', className: 'Class X', sectionName: 'C', classTeacherName: 'Mrs. Neha Kaushik', classTeacherId: 't-206', studentCount: 38 },
  { id: 'sec-9a', className: 'Class IX', sectionName: 'A', classTeacherName: 'Mr. Rakesh Menon', classTeacherId: 't-207', studentCount: 41 },
  { id: 'sec-9b', className: 'Class IX', sectionName: 'B', classTeacherName: 'Mrs. Sunita Verma', classTeacherId: 't-203', studentCount: 39 },
  { id: 'sec-9c', className: 'Class IX', sectionName: 'C', classTeacherName: 'Mr. Pradeep Joshi', classTeacherId: 't-208', studentCount: 40 },
  {
    id: 'sec-11a',
    className: 'Class XI',
    sectionName: 'A',
    classTeacherName: 'Dr. Meenakshi Sundaram',
    classTeacherId: 't-209',
    studentCount: 35,
    streams: ['Non-Med', 'Med', 'Humanities', 'Commerce'],
  },
  {
    id: 'sec-11b',
    className: 'Class XI',
    sectionName: 'B',
    classTeacherName: 'Mr. Tarun Gill',
    classTeacherId: 't-210',
    studentCount: 36,
    streams: ['Non-Med', 'Med', 'Humanities', 'Commerce'],
  },
  {
    id: 'sec-12a',
    className: 'Class XII',
    sectionName: 'A',
    classTeacherName: 'Mrs. Geeta Batra',
    classTeacherId: 't-211',
    studentCount: 34,
    streams: ['Non-Med', 'Med', 'Humanities', 'Commerce'],
  },
  {
    id: 'sec-12b',
    className: 'Class XII',
    sectionName: 'B',
    classTeacherName: 'Mr. Harish Chander',
    classTeacherId: 't-212',
    studentCount: 35,
    streams: ['Non-Med', 'Med', 'Humanities', 'Commerce'],
  },
]

export const mockSubjects: SchoolSubject[] = [
  { id: 'sub-1', name: 'Mathematics', code: 'MATH-101', category: 'Core' },
  { id: 'sub-2', name: 'Science', code: 'SCI-102', category: 'Core' },
  { id: 'sub-3', name: 'English Language & Lit', code: 'ENG-103', category: 'Language' },
  { id: 'sub-4', name: 'Social Science', code: 'SST-104', category: 'Core' },
  { id: 'sub-5', name: 'Hindi Course-A', code: 'HIN-105', category: 'Language' },
  { id: 'sub-6', name: 'Information Technology', code: 'IT-402', category: 'Elective' },
  { id: 'sub-7', name: 'Art & Design', code: 'ART-107', category: 'Elective' },
]
