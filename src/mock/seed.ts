import type {
  AdminUser,
  Announcement,
  Assignment,
  AttendanceRecord,
  BusRoute,
  ClassSession,
  Course,
  FeeInvoice,
  Grade,
  Guardian,
  ID,
  LibraryItem,
  LibraryLoan,
  Lesson,
  MessageThread,
  Module,
  Quiz,
  Section,
  StaffMember,
  Student,
  Subject,
  Teacher,
} from "./types";
import { chance, id, makeName, randomBetween } from "./_helpers";

// Color palette for avatars / subjects
const AVATAR_COLORS = [
  "hsl(178 40% 70%)",
  "hsl(32 70% 78%)",
  "hsl(350 55% 80%)",
  "hsl(145 28% 68%)",
  "hsl(220 30% 78%)",
  "hsl(280 30% 80%)",
];

const SUBJECTS_RAW = [
  { name: "Mathematics", code: "MATH", color: "hsl(178 60% 30%)" },
  { name: "English Literature", code: "ENGL", color: "hsl(32 70% 45%)" },
  { name: "World History", code: "HIST", color: "hsl(350 55% 50%)" },
  { name: "Physics", code: "PHYS", color: "hsl(220 60% 45%)" },
  { name: "Biology", code: "BIOL", color: "hsl(145 45% 35%)" },
  { name: "Chemistry", code: "CHEM", color: "hsl(280 40% 45%)" },
  { name: "Computer Science", code: "COMP", color: "hsl(200 50% 35%)" },
  { name: "Visual Arts", code: "ARTS", color: "hsl(15 70% 50%)" },
  { name: "Music", code: "MUSC", color: "hsl(45 60% 45%)" },
  { name: "Physical Education", code: "PE", color: "hsl(120 40% 40%)" },
];

const ROOMS = ["A-101", "A-102", "A-103", "B-204", "B-205", "C-301", "Lab-1", "Lab-2", "Audi"];

const SECTIONS_RAW: Array<{ name: string; gradeLevel: Section["gradeLevel"] }> = [
  { name: "6-A", gradeLevel: "6" },
  { name: "6-B", gradeLevel: "6" },
  { name: "7-A", gradeLevel: "7" },
  { name: "7-B", gradeLevel: "7" },
  { name: "8-A", gradeLevel: "8" },
  { name: "9-A", gradeLevel: "9" },
  { name: "9-B", gradeLevel: "9" },
  { name: "10-A", gradeLevel: "10" },
  { name: "10-B", gradeLevel: "10" },
  { name: "11-Sci", gradeLevel: "11" },
  { name: "12-Sci", gradeLevel: "12" },
];

// ---- Build the store ----------------------------------------------------

export type Store = {
  admins: AdminUser[];
  teachers: Teacher[];
  students: Student[];
  guardians: Guardian[];
  staff: StaffMember[];
  sections: Section[];
  subjects: Subject[];
  classSessions: ClassSession[];
  attendance: AttendanceRecord[];
  courses: Course[];
  modules: Module[];
  lessons: Lesson[];
  assignments: Assignment[];
  quizzes: Quiz[];
  grades: Grade[];
  fees: FeeInvoice[];
  announcements: Announcement[];
  threads: MessageThread[];
  library: LibraryItem[];
  loans: LibraryLoan[];
  routes: BusRoute[];
};

function makeSubjects(): Subject[] {
  return SUBJECTS_RAW.map((s, i) => ({ ...s, id: id("sub", i + 1) }));
}

function makeAdmins(): AdminUser[] {
  return [
    {
      id: "adm_001",
      name: "Dr. Priya Mehta",
      email: "priya@scholastic.school",
      role: "admin",
      title: "Principal",
      avatarColor: AVATAR_COLORS[0]!,
    },
    {
      id: "adm_002",
      name: "Marcus Adeyemi",
      email: "marcus@scholastic.school",
      role: "admin",
      title: "Vice Principal",
      avatarColor: AVATAR_COLORS[1]!,
    },
    {
      id: "adm_003",
      name: "Hiroshi Yamamoto",
      email: "hiroshi@scholastic.school",
      role: "admin",
      title: "Registrar",
      avatarColor: AVATAR_COLORS[2]!,
    },
  ];
}

function makeTeachers(subjects: Subject[]): Teacher[] {
  const teachers: Teacher[] = [];
  for (let i = 0; i < 18; i++) {
    const subjectsForTeacher = [subjects[i % subjects.length]!.id];
    if (i % 4 === 0) subjectsForTeacher.push(subjects[(i + 3) % subjects.length]!.id);
    teachers.push({
      id: id("t", i + 1),
      name: makeName(i + 100),
      email: `teacher${i + 1}@scholastic.school`,
      role: "teacher",
      subjectIds: subjectsForTeacher,
      avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length]!,
    });
  }
  return teachers;
}

function makeSections(teachers: Teacher[]): Section[] {
  return SECTIONS_RAW.map((s, i) => ({
    id: id("sec", i + 1),
    name: s.name,
    gradeLevel: s.gradeLevel,
    homeroomTeacherId: teachers[i % teachers.length]!.id,
    studentIds: [],
  }));
}

function makeStudents(sections: Section[]): Student[] {
  const students: Student[] = [];
  let counter = 0;
  for (const section of sections) {
    const sizeForSection = randomBetween(counter + 7, 18, 28);
    for (let j = 0; j < sizeForSection; j++) {
      counter++;
      const studentId = id("s", counter);
      const hasAccommodation = chance(counter) < 0.08;
      const isNewJoiner = chance(counter + 5) < 0.06;
      students.push({
        id: studentId,
        name: makeName(counter),
        email: `student${counter}@scholastic.school`,
        role: "student",
        gradeLevel: section.gradeLevel,
        sectionId: section.id,
        guardianIds: [],
        rollNumber: j + 1,
        accommodations: hasAccommodation
          ? [chance(counter + 1) > 0.5 ? "extended time" : "preferential seating"]
          : [],
        joinedOn: isNewJoiner ? "2025-09-01" : "2024-04-15",
        avatarColor: AVATAR_COLORS[counter % AVATAR_COLORS.length]!,
      });
      section.studentIds.push(studentId);
    }
  }
  return students;
}

function makeGuardians(students: Student[]): Guardian[] {
  const guardians: Guardian[] = [];
  // For each student, create 1 guardian (some shared across siblings — simplified)
  for (let i = 0; i < students.length; i++) {
    const student = students[i]!;
    const gid = id("g", i + 1);
    guardians.push({
      id: gid,
      name: makeName(i + 700),
      email: `guardian${i + 1}@home.example`,
      role: "parent",
      studentIds: [student.id],
      phone: `+91-9${randomBetween(i, 100000000, 999999999)}`,
      preferredLanguage: chance(i) < 0.7 ? "English" : chance(i + 1) < 0.5 ? "Hindi" : "Spanish",
      avatarColor: AVATAR_COLORS[(i + 3) % AVATAR_COLORS.length]!,
    });
    student.guardianIds.push(gid);
  }
  return guardians;
}

function makeStaff(): StaffMember[] {
  const departments: Array<{
    dept: StaffMember["department"];
    title: string;
  }> = [
    { dept: "library", title: "Head Librarian" },
    { dept: "library", title: "Library Assistant" },
    { dept: "transport", title: "Transport Coordinator" },
    { dept: "finance", title: "Finance Officer" },
    { dept: "front-desk", title: "Receptionist" },
    { dept: "health", title: "School Nurse" },
    { dept: "it", title: "IT Administrator" },
  ];
  return departments.map((d, i) => ({
    id: id("st", i + 1),
    name: makeName(i + 400),
    email: `staff${i + 1}@scholastic.school`,
    role: "staff",
    department: d.dept,
    title: d.title,
    avatarColor: AVATAR_COLORS[(i + 2) % AVATAR_COLORS.length]!,
  }));
}

function todayAt(hour: number, minute: number = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function makeClassSessions(
  sections: Section[],
  subjects: Subject[],
  teachers: Teacher[],
): ClassSession[] {
  const sessions: ClassSession[] = [];
  let counter = 0;
  // Distribute teachers using `(secIdx * 7 + p) % N` so every teacher (including
  // teachers[0] — the one useCurrentUser picks) gets multiple sessions today
  // at *different* periods. 7 is coprime with N=18 so no period conflicts.
  for (let secIdx = 0; secIdx < sections.length; secIdx++) {
    const section = sections[secIdx]!;
    for (let p = 0; p < 6; p++) {
      counter++;
      const startHour = 8 + p;
      const subject = subjects[(secIdx * 3 + p) % subjects.length]!;
      const teacher = teachers[(secIdx * 7 + p) % teachers.length]!;
      sessions.push({
        id: id("cs", counter),
        sectionId: section.id,
        subjectId: subject.id,
        teacherId: teacher.id,
        start: todayAt(startHour, 0),
        end: todayAt(startHour, 50),
        room: ROOMS[counter % ROOMS.length]!,
        topic: `${subject.name} — Lesson ${p + 1}`,
        isLive: p === new Date().getHours() - 8 && new Date().getHours() >= 8,
      });
    }
  }
  return sessions;
}

function makeAttendance(
  sessions: ClassSession[],
  studentsBySection: Map<ID, Student[]>,
): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  // Only mark attendance for sessions that have already started
  const nowMs = Date.now();
  for (const session of sessions) {
    if (new Date(session.start).getTime() > nowMs) continue;
    const students = studentsBySection.get(session.sectionId) ?? [];
    for (let i = 0; i < students.length; i++) {
      const student = students[i]!;
      const seed = (session.id.length + i) * 13;
      const c = chance(seed);
      const status: AttendanceRecord["status"] =
        c < 0.86
          ? "present"
          : c < 0.92
          ? "late"
          : c < 0.97
          ? "absent"
          : "excused";
      records.push({
        studentId: student.id,
        classSessionId: session.id,
        status,
        recordedAt: session.start,
      });
    }
  }
  return records;
}

function makeCourses(subjects: Subject[], teachers: Teacher[], sections: Section[]): {
  courses: Course[];
  modules: Module[];
  lessons: Lesson[];
} {
  const courses: Course[] = [];
  const modules: Module[] = [];
  const lessons: Lesson[] = [];
  let courseIdx = 0;
  for (const subj of subjects) {
    for (let v = 0; v < 2; v++) {
      courseIdx++;
      const teacher = teachers[(courseIdx + v) % teachers.length]!;
      const courseId = id("c", courseIdx);
      const c: Course = {
        id: courseId,
        title: `${subj.name} ${v === 0 ? "— Foundations" : "— Advanced"}`,
        subjectId: subj.id,
        teacherId: teacher.id,
        sectionIds: Array.from(
          new Set([
            sections[courseIdx % sections.length]!.id,
            sections[(courseIdx + 4) % sections.length]!.id,
            sections[(courseIdx + 7) % sections.length]!.id,
            sections[(courseIdx + 11) % sections.length]!.id,
          ]),
        ),
        description: `A semester-long course in ${subj.name.toLowerCase()} covering the ${
          v === 0 ? "foundational" : "advanced"
        } curriculum. Mix of video lessons, reading assignments, and interactive practice.`,
        coverColor: subj.color,
        modulesCount: 5,
        lessonsCount: 0,
      };
      courses.push(c);
      // 5 modules per course
      for (let m = 0; m < 5; m++) {
        const moduleId = id("mod", courseIdx * 10 + m);
        const lessonIds: ID[] = [];
        const lessonsInModule = 4 + (m % 2);
        for (let l = 0; l < lessonsInModule; l++) {
          const lessonId = id("ls", courseIdx * 100 + m * 10 + l);
          const kind: Lesson["kind"] = l === 0 ? "video" : l === lessonsInModule - 1 ? "live" : chance(l + m) < 0.5 ? "video" : "text";
          lessons.push({
            id: lessonId,
            courseId,
            moduleId,
            order: l + 1,
            title: `${m + 1}.${l + 1} — ${[
              "Introduction",
              "Core concepts",
              "Worked examples",
              "Practice set",
              "Common pitfalls",
              "Live tutorial",
            ][l % 6]}`,
            kind,
            durationMinutes: kind === "live" ? 60 : kind === "video" ? randomBetween(courseIdx + l, 8, 22) : randomBetween(courseIdx + l, 5, 12),
            description: `Concise ${kind} lesson covering the unit's key ideas with worked examples.`,
            progress: m === 0 ? (l < 2 ? 1 : l === 2 ? 0.4 : 0) : 0,
            isCompleted: m === 0 && l < 2,
          });
          lessonIds.push(lessonId);
        }
        modules.push({
          id: moduleId,
          courseId,
          order: m + 1,
          title: ["Foundations", "Core methods", "Applications", "Practice & review", "Capstone"][m]!,
          lessonIds,
        });
        c.lessonsCount += lessonIds.length;
      }
    }
  }
  return { courses, modules, lessons };
}

function makeAssignments(
  courses: Course[],
  sections: Section[],
  studentsBySection: Map<ID, Student[]>,
): Assignment[] {
  const assignments: Assignment[] = [];
  for (let i = 0; i < 24; i++) {
    const course = courses[i % courses.length]!;
    const section = sections[(i + 1) % sections.length]!;
    const dueOffsetDays = (i % 10) - 3; // some past, some future
    const due = new Date();
    due.setDate(due.getDate() + dueOffsetDays);
    const expected = studentsBySection.get(section.id)?.length ?? 0;
    const submissionRatio = dueOffsetDays < 0 ? 0.78 : dueOffsetDays === 0 ? 0.5 : 0.2;
    const status: Assignment["status"] = dueOffsetDays < -2 ? "graded" : dueOffsetDays < 0 ? "submitted" : "open";
    assignments.push({
      id: id("a", i + 1),
      title: [
        "Quadratic equations practice",
        "Essay: To Kill a Mockingbird themes",
        "Lab report — pendulum motion",
        "Watercolor still-life",
        "World War II timeline",
        "Photosynthesis presentation",
        "Programming: Linked lists",
        "Music theory exercises",
        "Reading reflection",
        "Geometry proofs",
      ][i % 10]!,
      courseId: course.id,
      sectionId: section.id,
      dueAt: due.toISOString(),
      postedAt: new Date(Date.now() - (10 - i) * 86_400_000).toISOString(),
      points: 25 + (i % 4) * 25,
      description: "Submit via the course portal. Late submissions accepted up to 48 hours with deduction.",
      status,
      submissionCount: Math.floor(expected * submissionRatio),
      expectedCount: expected,
    });
  }
  return assignments;
}

function makeFees(students: Student[]): FeeInvoice[] {
  return students.map((s, i) => {
    const status: FeeInvoice["status"] =
      i % 13 === 0 ? "overdue" : i % 7 === 0 ? "due" : i % 31 === 0 ? "waived" : "paid";
    const total = 4500 + (i % 5) * 250;
    return {
      id: id("fee", i + 1),
      studentId: s.id,
      term: "Term 1 — 2025/26",
      items: [
        { label: "Tuition", amount: 3500 },
        { label: "Lab & materials", amount: 500 },
        { label: "Transport", amount: 400 + (i % 3) * 100 },
        { label: "Sports & activities", amount: 250 },
      ],
      totalAmount: total,
      dueDate: "2025-09-15",
      status,
      paidOn: status === "paid" ? "2025-09-08" : undefined,
    };
  });
}

function makeAnnouncements(admins: AdminUser[]): Announcement[] {
  const now = Date.now();
  return [
    {
      id: "ann_001",
      title: "Reminder: Term 1 fees due Sep 15",
      body:
        "Term 1 invoices are now live for all sections. Please submit via the Parent portal or at the front desk. Late fees apply after Sep 20.",
      authorId: admins[0]!.id,
      audience: { roles: ["parent"] },
      publishedAt: new Date(now - 6 * 86_400_000).toISOString(),
      pinned: true,
    },
    {
      id: "ann_002",
      title: "Sports day rescheduled to Oct 5",
      body: "Due to weather forecasts, the annual sports day has moved one week. Permission slips remain valid.",
      authorId: admins[1]!.id,
      audience: {},
      publishedAt: new Date(now - 2 * 86_400_000).toISOString(),
    },
    {
      id: "ann_003",
      title: "New library hours starting Monday",
      body: "The library will be open from 7:30am–6:00pm on weekdays and 9–2 on Saturdays.",
      authorId: admins[2]!.id,
      audience: { roles: ["student", "teacher"] },
      publishedAt: new Date(now - 1 * 86_400_000).toISOString(),
    },
    {
      id: "ann_004",
      title: "Parent–teacher conferences open booking",
      body:
        "Booking is now open for the Oct 12–13 parent–teacher conferences. Slots will fill quickly; please book within a week.",
      authorId: admins[0]!.id,
      audience: { roles: ["parent"] },
      publishedAt: new Date(now - 4 * 86_400_000).toISOString(),
      pinned: true,
    },
  ];
}

function makeLibrary(): { items: LibraryItem[]; loans: LibraryLoan[] } {
  const items: LibraryItem[] = [
    { id: "lb_001", title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "978-0061120084", category: "Fiction", copiesTotal: 6, copiesAvailable: 2 },
    { id: "lb_002", title: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari", isbn: "978-0062316097", category: "Non-fiction", copiesTotal: 4, copiesAvailable: 1 },
    { id: "lb_003", title: "Algebra and Trigonometry", author: "Sullivan", isbn: "978-0134463216", category: "Textbook", copiesTotal: 12, copiesAvailable: 7 },
    { id: "lb_004", title: "The Diary of a Young Girl", author: "Anne Frank", isbn: "978-0553296983", category: "Memoir", copiesTotal: 5, copiesAvailable: 3 },
    { id: "lb_005", title: "Cosmos", author: "Carl Sagan", isbn: "978-0345539434", category: "Science", copiesTotal: 4, copiesAvailable: 0 },
    { id: "lb_006", title: "The Bluest Eye", author: "Toni Morrison", isbn: "978-0307278449", category: "Fiction", copiesTotal: 3, copiesAvailable: 2 },
    { id: "lb_007", title: "Pedagogy of the Oppressed", author: "Paulo Freire", isbn: "978-0826412768", category: "Education", copiesTotal: 2, copiesAvailable: 1 },
    { id: "lb_008", title: "A Brief History of Time", author: "Stephen Hawking", isbn: "978-0553380163", category: "Science", copiesTotal: 6, copiesAvailable: 4 },
  ];
  const loans: LibraryLoan[] = [
    { id: "ln_001", itemId: "lb_001", borrowerId: "s_0014", loanedOn: "2025-09-01", dueOn: "2025-09-22" },
    { id: "ln_002", itemId: "lb_005", borrowerId: "s_0034", loanedOn: "2025-09-04", dueOn: "2025-09-25" },
    { id: "ln_003", itemId: "lb_002", borrowerId: "s_0008", loanedOn: "2025-08-21", dueOn: "2025-09-11", returnedOn: "2025-09-13" },
  ];
  return { items, loans };
}

function makeRoutes(): BusRoute[] {
  return [
    {
      id: "rt_01",
      name: "Route 01 — North",
      driver: "Mr. Singh",
      vehicleNo: "DL-1C-4421",
      capacity: 36,
      studentsOnboardCount: 32,
      stops: [
        { name: "Sunder Nagar Gate", etaMinutes: 0 },
        { name: "Lodhi Garden", etaMinutes: 8 },
        { name: "Khan Market", etaMinutes: 14 },
        { name: "School", etaMinutes: 22 },
      ],
      status: "on-time",
    },
    {
      id: "rt_02",
      name: "Route 02 — South",
      driver: "Mrs. Chen",
      vehicleNo: "DL-2C-9012",
      capacity: 40,
      studentsOnboardCount: 28,
      stops: [
        { name: "South Ex Market", etaMinutes: 0 },
        { name: "Greater Kailash", etaMinutes: 6 },
        { name: "Defence Colony", etaMinutes: 12 },
        { name: "School", etaMinutes: 26 },
      ],
      status: "delayed",
    },
    {
      id: "rt_03",
      name: "Route 03 — East",
      driver: "Mr. Adeyemi",
      vehicleNo: "DL-3E-2231",
      capacity: 32,
      studentsOnboardCount: 30,
      stops: [
        { name: "Mayur Vihar", etaMinutes: 0 },
        { name: "Akshardham", etaMinutes: 9 },
        { name: "ITO", etaMinutes: 18 },
        { name: "School", etaMinutes: 28 },
      ],
      status: "on-time",
    },
  ];
}

function makeThreads(teachers: Teacher[], guardians: Guardian[]): MessageThread[] {
  const threads: MessageThread[] = [];
  for (let i = 0; i < 8; i++) {
    const t = teachers[i % teachers.length]!;
    const g = guardians[(i * 7) % guardians.length]!;
    threads.push({
      id: id("th", i + 1),
      participantIds: [t.id, g.id],
      subject: [
        "Sana's progress in algebra",
        "Field trip permission",
        "Re: parent–teacher meeting slot",
        "Following up on assignment 03",
        "Concern about screen time",
        "Welcome to Term 1",
        "Lab safety form",
        "Re: extended deadline",
      ][i]!,
      lastMessagePreview:
        i % 2
          ? "Thanks — let's plan a quick call on Thursday."
          : "Sana has shown real improvement on the last quiz. I'd like to discuss…",
      lastMessageAt: new Date(Date.now() - i * 5400 * 1000).toISOString(),
      unreadFor: i % 3 === 0 ? [g.id] : [],
    });
  }
  return threads;
}

// ---- Quizzes -----------------------------------------------------------------

function makeQuizzes(courses: Course[]): Quiz[] {
  const quizzes: Quiz[] = [];
  for (let i = 0; i < 6; i++) {
    const course = courses[i]!;
    const questions = Array.from({ length: 8 }, (_, q) => ({
      id: id("qq", i * 10 + q),
      prompt: [
        "Which of the following best describes the central theme?",
        "Solve for x: 3x + 7 = 22",
        "Identify the correct chemical equation for combustion.",
        "Which Renaissance figure is associated with the Sistine Chapel?",
        "The cellular structure responsible for protein synthesis is…",
        "Which Newton's law applies here?",
        "Pick the correct grammatical correction.",
        "In binary, what is 0b1011 in decimal?",
      ][q]!,
      kind: q % 4 === 0 ? ("multi" as const) : q % 4 === 1 ? ("short" as const) : ("single" as const),
      choices: [
        { id: id("ch", q * 4 + 1), label: "Option A" },
        { id: id("ch", q * 4 + 2), label: "Option B" },
        { id: id("ch", q * 4 + 3), label: "Option C" },
        { id: id("ch", q * 4 + 4), label: "Option D" },
      ],
      correctAnswerIds: [id("ch", q * 4 + 2)],
      points: 5,
    }));
    quizzes.push({
      id: id("qz", i + 1),
      title: `Unit ${i + 1} check-in — ${course.title.split("—")[0]?.trim()}`,
      courseId: course.id,
      durationMinutes: 20,
      questionIds: questions.map((q) => q.id),
      questions,
      attemptsAllowed: 2,
      scheduledFor: new Date(Date.now() + (i - 2) * 86_400_000).toISOString(),
    });
  }
  return quizzes;
}

function makeGrades(
  students: Student[],
  assignments: Assignment[],
  subjects: Subject[],
): Grade[] {
  const grades: Grade[] = [];
  for (const a of assignments) {
    if (a.status !== "graded") continue;
    const ss = students.filter((s) => s.sectionId === a.sectionId);
    for (const s of ss) {
      const seed = (s.id.length + a.id.length) * 11;
      if (chance(seed) < 0.92) {
        const pct = 0.55 + chance(seed + 1) * 0.45; // 0.55–1.0
        const score = Math.round(a.points * pct);
        grades.push({
          studentId: s.id,
          assignmentId: a.id,
          subjectId: subjects[seed % subjects.length]!.id,
          scorePoints: score,
          maxPoints: a.points,
          letter:
            pct >= 0.9 ? "A" : pct >= 0.8 ? "B" : pct >= 0.7 ? "C" : pct >= 0.6 ? "D" : "F",
          gradedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
          comment: pct > 0.9 ? "Excellent work." : undefined,
        });
      }
    }
  }
  return grades;
}

// ---- Assemble -----------------------------------------------------------

const subjects = makeSubjects();
const admins = makeAdmins();
const teachers = makeTeachers(subjects);
const sections = makeSections(teachers);
const students = makeStudents(sections);
const guardians = makeGuardians(students);
const staff = makeStaff();
const studentsBySection = new Map<ID, Student[]>();
for (const s of students) {
  const arr = studentsBySection.get(s.sectionId) ?? [];
  arr.push(s);
  studentsBySection.set(s.sectionId, arr);
}
const classSessions = makeClassSessions(sections, subjects, teachers);
const attendance = makeAttendance(classSessions, studentsBySection);
const { courses, modules, lessons } = makeCourses(subjects, teachers, sections);
const assignments = makeAssignments(courses, sections, studentsBySection);
const quizzes = makeQuizzes(courses);
const grades = makeGrades(students, assignments, subjects);
const fees = makeFees(students);
const announcements = makeAnnouncements(admins);
const threads = makeThreads(teachers, guardians);
const { items: library, loans } = makeLibrary();
const routes = makeRoutes();

export const store: Store = {
  admins,
  teachers,
  students,
  guardians,
  staff,
  sections,
  subjects,
  classSessions,
  attendance,
  courses,
  modules,
  lessons,
  assignments,
  quizzes,
  grades,
  fees,
  announcements,
  threads,
  library,
  loans,
  routes,
};

// ---- Convenience accessors ---------------------------------------------

export function studentsInSection(sectionId: ID): Student[] {
  return studentsBySection.get(sectionId) ?? [];
}

export function sectionById(sectionId: ID): Section | undefined {
  return sections.find((s) => s.id === sectionId);
}

export function subjectById(subjectId: ID): Subject | undefined {
  return subjects.find((s) => s.id === subjectId);
}

export function teacherById(teacherId: ID): Teacher | undefined {
  return teachers.find((t) => t.id === teacherId);
}

export function studentById(studentId: ID): Student | undefined {
  return students.find((s) => s.id === studentId);
}

export function courseById(courseId: ID): Course | undefined {
  return courses.find((c) => c.id === courseId);
}
