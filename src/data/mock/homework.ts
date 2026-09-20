import { DailyHomework } from '../../types'

export const mockHomework: DailyHomework[] = [
  {
    date: '2026-09-20',
    className: 'Class X',
    section: 'A',
    teacherName: 'Ms. Anita Sharma',
    items: [
      {
        id: 'hw-01',
        subject: 'Mathematics',
        task: 'Complete Exercise 4.2 questions 1 to 6 in homework notebook. Pay special attention to word problems involving speed and distance.',
        attachmentName: 'Ex_4_2_Formula_Sheet.pdf',
        isCompleted: false,
      },
      {
        id: 'hw-02',
        subject: 'Science',
        task: 'Revise Chapter 5: Periodic Classification of Elements. Draw Modern Periodic Table layout with valence electron trends.',
        attachmentName: 'Periodic_Trends_Summary.pdf',
        isCompleted: true,
      },
      {
        id: 'hw-03',
        subject: 'English Language & Lit',
        task: 'Read poem "Amanda!" by Robin Klein. Learn glossary words and answer the two subjective poetic device questions on page 62.',
        isCompleted: false,
      },
    ],
  },
  {
    date: '2026-09-19',
    className: 'Class X',
    section: 'A',
    teacherName: 'Ms. Anita Sharma',
    items: [
      {
        id: 'hw-04',
        subject: 'Social Science',
        task: 'Read Chapter 3: Nationalism in India up to Civil Disobedience Movement. Write short summary notes on the Dandi March.',
        isCompleted: true,
      },
      {
        id: 'hw-05',
        subject: 'Hindi Course-A',
        task: 'पाठ "नेताजी का चश्मा" के प्रश्न उत्तर का अभ्यास करें एवं व्याकरण भाग में वाच्य परिवर्तन के 5 उदाहरण लिखें।',
        isCompleted: true,
      },
      {
        id: 'hw-06',
        subject: 'Mathematics',
        task: 'Solve sample test questions 10 to 18 on Quadratic Equations from the reference handbook.',
        isCompleted: true,
      },
    ],
  },
  {
    date: '2026-09-18',
    className: 'Class X',
    section: 'A',
    teacherName: 'Ms. Anita Sharma',
    items: [
      {
        id: 'hw-07',
        subject: 'Science',
        task: 'Draw schematic circuit diagram of Ohm’s Law apparatus with voltmeter and ammeter in practical logbook.',
        attachmentName: 'Circuit_Diagram_Reference.pdf',
        isCompleted: true,
      },
      {
        id: 'hw-08',
        subject: 'Information Technology',
        task: 'Complete LibreOffice Writer style formatting exercise step 1 to step 4.',
        isCompleted: true,
      },
    ],
  },
]
