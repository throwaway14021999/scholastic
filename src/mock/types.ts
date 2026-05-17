export type ID = string;

export type Persona = "admin" | "teacher" | "student" | "parent" | "staff";

export type Person = {
  id: ID;
  name: string;
  email: string;
  avatarColor: string;
  role: Persona;
};

export type GradeLevel = "K" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12";

export type Student = Person & {
  role: "student";
  gradeLevel: GradeLevel;
  sectionId: ID;
  guardianIds: ID[];
  rollNumber: number;
  accommodations: string[]; // e.g. "extended time", "preferential seating"
  joinedOn: string; // ISO date
};

export type Teacher = Person & {
  role: "teacher";
  subjectIds: ID[];
  homeroomSectionId?: ID;
};

export type Guardian = Person & {
  role: "parent";
  studentIds: ID[];
  phone: string;
  preferredLanguage: string;
};

export type StaffMember = Person & {
  role: "staff";
  department: "library" | "transport" | "finance" | "front-desk" | "health" | "it";
  title: string;
};

export type AdminUser = Person & {
  role: "admin";
  title: string;
};

export type Section = {
  id: ID;
  name: string; // e.g. "9-A"
  gradeLevel: GradeLevel;
  homeroomTeacherId: ID;
  studentIds: ID[];
};

export type Subject = {
  id: ID;
  name: string; // "Mathematics", "World History"
  code: string; // "MATH", "HIST"
  color: string;
};

export type ClassSession = {
  id: ID;
  sectionId: ID;
  subjectId: ID;
  teacherId: ID;
  start: string; // ISO datetime
  end: string;
  room: string;
  topic?: string;
  isLive?: boolean;
};

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type AttendanceReasonCode =
  | "sick"
  | "family"
  | "doctor"
  | "traffic"
  | "school-event"
  | "unexplained";

export type AttendanceRecord = {
  studentId: ID;
  classSessionId: ID;
  status: AttendanceStatus;
  reason?: AttendanceReasonCode;
  note?: string;
  /** Late: minutes after start (only meaningful when status === "late") */
  lateMinutes?: number;
  /** Left early at this HH:mm (only meaningful when student left mid-session) */
  leftEarlyAt?: string;
  /** Parent-submitted explanation; pending teacher review */
  parentExplanation?: {
    note: string;
    submittedAt: string;
    reviewedAt?: string;
  };
  recordedAt: string;
};

export type Course = {
  id: ID;
  title: string;
  subjectId: ID;
  teacherId: ID;
  sectionIds: ID[];
  description: string;
  coverColor: string;
  modulesCount: number;
  lessonsCount: number;
};

export type LessonKind = "video" | "text" | "live";

export type Lesson = {
  id: ID;
  courseId: ID;
  moduleId: ID;
  order: number;
  title: string;
  kind: LessonKind;
  durationMinutes: number;
  description: string;
  isCompleted?: boolean;
  progress?: number; // 0–1
};

export type Module = {
  id: ID;
  courseId: ID;
  order: number;
  title: string;
  lessonIds: ID[];
};

export type AssignmentStatus = "draft" | "open" | "submitted" | "graded" | "late";

export type Assignment = {
  id: ID;
  title: string;
  courseId: ID;
  sectionId: ID;
  dueAt: string;
  postedAt: string;
  points: number;
  description: string;
  status: AssignmentStatus; // for current student/teacher view
  submissionCount?: number;
  expectedCount?: number;
};

export type QuizQuestionKind = "single" | "multi" | "short" | "essay";

export type QuizChoice = { id: ID; label: string };

export type QuizQuestion = {
  id: ID;
  prompt: string;
  kind: QuizQuestionKind;
  choices?: QuizChoice[];
  correctAnswerIds?: ID[];
  points: number;
  explanation?: string;
  order?: number;
};

export type QuizStatus = "draft" | "scheduled" | "published" | "closed";
export type QuizAttemptsPolicy = "best" | "latest" | "avg";
export type QuizResultsPolicy = "immediate" | "after-all-submit" | "teacher-released";

export type Quiz = {
  id: ID;
  title: string;
  description?: string;
  courseId: ID;
  sectionId?: ID;
  durationMinutes: number;
  questionIds: ID[];
  questions: QuizQuestion[];
  attemptsAllowed: number;
  attemptsPolicy?: QuizAttemptsPolicy;
  resultsPolicy?: QuizResultsPolicy;
  status?: QuizStatus;
  scheduledFor?: string;
  closesAt?: string;
  shuffleQuestions?: boolean;
  shuffleChoices?: boolean;
  honorPledge?: string;
  lockedAt?: string;
};

export type QuizAnswer = {
  questionId: ID;
  choiceIds: ID[];
};

export type QuizAttemptStatus = "in-progress" | "submitted" | "graded";

export type QuizAttempt = {
  id: ID;
  quizId: ID;
  studentId: ID;
  startedAt: string;
  submittedAt?: string;
  expiresAt: string; // server-anchored deadline
  answers: QuizAnswer[];
  scorePoints?: number;
  maxPoints?: number;
  status: QuizAttemptStatus;
  navAwayCount?: number;
  overrideScore?: number;
  overrideReason?: string;
};

export type Grade = {
  studentId: ID;
  assignmentId?: ID;
  quizId?: ID;
  subjectId: ID;
  scorePoints: number;
  maxPoints: number;
  letter?: string;
  gradedAt: string;
  comment?: string;
};

export type FeeStatus = "paid" | "due" | "overdue" | "waived";

export type FeeInvoice = {
  id: ID;
  studentId: ID;
  term: string; // "Term 1 — 2025/26"
  items: { label: string; amount: number }[];
  totalAmount: number;
  dueDate: string;
  status: FeeStatus;
  paidOn?: string;
};

export type Announcement = {
  id: ID;
  title: string;
  body: string;
  authorId: ID;
  audience: { roles?: Persona[]; sectionIds?: ID[]; gradeLevels?: GradeLevel[] };
  publishedAt: string;
  pinned?: boolean;
};

export type MessageThread = {
  id: ID;
  participantIds: ID[];
  subject: string;
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadFor: ID[]; // person ids
};

export type Message = {
  id: ID;
  threadId: ID;
  senderId: ID;
  body: string;
  sentAt: string;
  attachments?: { name: string; sizeKb: number }[];
};

export type LibraryItem = {
  id: ID;
  title: string;
  author: string;
  isbn: string;
  category: string;
  copiesTotal: number;
  copiesAvailable: number;
};

export type LibraryLoan = {
  id: ID;
  itemId: ID;
  borrowerId: ID;
  loanedOn: string;
  dueOn: string;
  returnedOn?: string;
};

export type BusRoute = {
  id: ID;
  name: string;
  driver: string;
  vehicleNo: string;
  capacity: number;
  studentsOnboardCount: number;
  stops: { name: string; etaMinutes: number }[];
  status: "on-time" | "delayed" | "completed" | "scheduled";
};

export type SchoolStats = {
  totalStudents: number;
  totalStaff: number;
  totalSections: number;
  attendanceRate: number; // today, 0–1
  feesCollectedPct: number; // term, 0–1
  openAssignments: number;
  upcomingEvents: number;
};

// ---------------- Admissions -------------------------------------------------

export type AdmissionStage =
  | "inquiry"
  | "application"
  | "assessment"
  | "interview"
  | "documents"
  | "offered"
  | "accepted"
  | "enrolled"
  | "waitlist"
  | "declined"
  | "withdrawn";

export type AdmissionDocument = {
  id: ID;
  label: string;
  required: boolean;
  status: "missing" | "received" | "verified" | "rejected";
  receivedOn?: string;
  note?: string;
};

export type AdmissionEvent = {
  id: ID;
  at: string;
  by: string;
  kind: "stage-change" | "note" | "doc" | "fee" | "comm";
  body: string;
};

export type AdmissionApplicant = {
  id: ID;
  childName: string;
  childGender: "f" | "m" | "x";
  childDob: string;
  appliedForGrade: GradeLevel;
  preferredSection?: string;
  guardianName: string;
  guardianRelation: "mother" | "father" | "guardian";
  guardianEmail: string;
  guardianPhone: string;
  stage: AdmissionStage;
  source: "walk-in" | "web" | "referral" | "campaign" | "siblings";
  inquiriedOn: string;
  priorSchool?: string;
  priorBoard?: string;
  rteQuotaApplicant?: boolean;
  siblingInSchool?: boolean;
  assessmentScore?: number;
  assessmentDate?: string;
  interviewDate?: string;
  interviewNotes?: string;
  offerLetterSentOn?: string;
  acceptedOn?: string;
  enrolledOn?: string;
  enrolledStudentId?: ID;
  feePaid?: number;
  feeDue?: number;
  documents: AdmissionDocument[];
  events: AdmissionEvent[];
  notes?: string;
  avatarColor: string;
};

export type AdmissionSeason = {
  id: ID;
  label: string;
  status: "open" | "closing" | "closed";
  opensOn: string;
  closesOn: string;
  seatsByGrade: Partial<Record<GradeLevel, number>>;
  rteQuotaPct: number;
};

// ---------------- Compliance certificates -----------------------------------

export type ComplianceCategory =
  | "fire-safety"
  | "building"
  | "electrical"
  | "fssai"
  | "water"
  | "lift"
  | "transport"
  | "insurance"
  | "affiliation"
  | "labour"
  | "environment";

export type ComplianceStatus = "valid" | "expiring" | "expired" | "due-renewal" | "in-progress";

export type ComplianceCertificate = {
  id: ID;
  category: ComplianceCategory;
  name: string;
  issuingAuthority: string;
  issuedOn: string;
  expiresOn: string;
  status: ComplianceStatus;
  owner: string; // role / dept
  artifactName?: string; // pdf filename
  costAnnual?: number;
  renewalLeadDays?: number;
  notes?: string;
};

// ---------------- Issued certificates (TC / Bonafide / Transcript) ----------

export type CertificateKind = "tc" | "bonafide" | "character" | "transcript" | "migration";

export type IssuedCertificateStatus =
  | "requested"
  | "academic-cleared"
  | "fees-cleared"
  | "conduct-cleared"
  | "draft-ready"
  | "principal-sign"
  | "issued"
  | "delivered"
  | "rejected";

export type CertificateClearance = {
  label: string;
  status: "pending" | "cleared" | "blocked";
  detail?: string;
};

export type IssuedCertificate = {
  id: ID;
  serial: string; // e.g. TC-2026-0014
  kind: CertificateKind;
  studentId: ID;
  studentName: string;
  studentGrade: GradeLevel;
  reason: string;
  requestedOn: string;
  requestedBy: string;
  status: IssuedCertificateStatus;
  clearances: CertificateClearance[];
  attendancePct?: number;
  conductRemark?: string;
  issuedOn?: string;
  deliveredOn?: string;
  principalName?: string;
  format: "cbse" | "icse" | "state" | "internal";
};

// ---------------- Sensitive-actions audit log + approvals --------------------

export type AuditAction =
  | "grade-override"
  | "attendance-correction"
  | "fee-waiver"
  | "fee-refund"
  | "tc-issued"
  | "bonafide-issued"
  | "section-transfer"
  | "promotion-retain"
  | "promotion-graduate"
  | "delete-message"
  | "policy-override";

export type AuditEntry = {
  id: ID;
  at: string;
  actorName: string;
  actorRole: Persona;
  action: AuditAction;
  target: string;
  reason?: string;
  before?: string;
  after?: string;
  ipMasked?: string;
};

export type ApprovalKind = "fee-waiver" | "fee-refund" | "tc-issue" | "grade-override" | "staff-leave" | "vendor-payment";
export type ApprovalState = "pending" | "approved" | "rejected" | "withdrawn";

export type ApprovalRequest = {
  id: ID;
  kind: ApprovalKind;
  title: string;
  amount?: number;
  raisedBy: string;
  raisedByRole: Persona;
  raisedOn: string;
  subject: string; // student / staff name
  justification: string;
  state: ApprovalState;
  decidedBy?: string;
  decidedOn?: string;
  decisionNote?: string;
};

// ---------------- Report-card composer (AI-assisted) ------------------------

export type ReportCardFormat = "cbse" | "icse" | "internal";
export type ReportCardStatus = "blank" | "drafted" | "edited" | "hod-review" | "released";

export type ReportCardEntry = {
  studentId: ID;
  studentName: string;
  termAverage: number; // 0-100
  attendancePct: number; // 0-100
  behaviorTone: "positive" | "neutral" | "concern";
  strengths: string[];
  growth: string[];
  aiDraft?: string;
  teacherComment?: string;
  status: ReportCardStatus;
  generatedAt?: string;
  releasedAt?: string;
  aiTokensUsed?: number;
};

// ---------------- Statutory receipts ----------------------------------------

export type ReceiptMethod = "cash" | "upi" | "card" | "neft" | "cheque" | "online";

export type ReceiptLineItem = {
  label: string;
  hsn?: string; // HSN/SAC code if applicable
  amount: number;
  gstPct?: number;
  gstAmount?: number;
};

export type Receipt = {
  id: ID;
  serial: string; // SCH/RCT/2026-27/00184
  fy: string; // 2026-27
  invoiceId: ID;
  studentId: ID;
  studentName: string;
  guardianName: string;
  classLabel: string;
  method: ReceiptMethod;
  items: ReceiptLineItem[];
  subtotal: number;
  gstTotal: number;
  total: number;
  paidOn: string;
  gateway?: {
    provider: "razorpay" | "phonepe" | "upi-direct" | "counter";
    paymentId?: string; // pay_xxx
    settlementId?: string; // setl_xxx
    bankRrn?: string;
    feePaisa?: number;
  };
  schoolPan: string;
  schoolGstin?: string;
  signatureName: string;
  whatsappDelivered?: boolean;
  emailDelivered?: boolean;
};

// ---------------- WhatsApp comms --------------------------------------------

export type WaTemplateCategory =
  | "fee"
  | "attendance"
  | "exam"
  | "transport"
  | "announcement"
  | "admissions"
  | "report-card";

export type WaTemplateStatus = "approved" | "pending" | "rejected";

export type WaTemplate = {
  id: ID;
  name: string; // template_name per Meta
  category: WaTemplateCategory;
  body: string; // with {{1}}, {{2}} placeholders
  language: "en" | "hi" | "mr" | "ta" | "te" | "bn" | "kn";
  status: WaTemplateStatus;
  dltHeader?: string; // PE entity ID + template ID
  approvedOn?: string;
};

export type WaDeliveryState = "queued" | "sent" | "delivered" | "read" | "failed";

export type WaMessage = {
  id: ID;
  templateId: ID;
  templateName: string;
  toName: string;
  toPhone: string;
  variables: string[]; // values for {{1}}, {{2}}
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  failureReason?: string;
  state: WaDeliveryState;
};

export type WaBroadcast = {
  id: ID;
  templateId: ID;
  templateName: string;
  audience: string; // e.g. "All Grade 9 parents · 184"
  audienceCount: number;
  scheduledFor?: string;
  startedAt?: string;
  completedAt?: string;
  state: "draft" | "scheduled" | "in-flight" | "complete";
  counts: { queued: number; sent: number; delivered: number; read: number; failed: number };
};

