import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./components/shell/app-layout";
import LandingPage from "./features/landing/LandingPage";
import AdminToday from "./features/admin/AdminToday";
import AdminStudents from "./features/admin/AdminStudents";
import AdminStudentDetail from "./features/admin/AdminStudentDetail";
import AdminStaff from "./features/admin/AdminStaff";
import AdminFees from "./features/admin/AdminFees";
import AdminAnnouncements from "./features/admin/AdminAnnouncements";
import AdminCoverage from "./features/admin/AdminCoverage";
import AdminReports from "./features/admin/AdminReports";
import AdminRecognition from "./features/admin/AdminRecognition";
import AdminTimetable from "./features/admin/AdminTimetable";
import AdminFamilies from "./features/admin/AdminFamilies";
import AdminAttendance from "./features/admin/AdminAttendance";
import AdminCourses from "./features/admin/AdminCourses";
import AdminCourseDetail from "./features/admin/AdminCourseDetail";
import AdminQuizzes from "./features/admin/AdminQuizzes";
import AdminPromotions from "./features/admin/AdminPromotions";
import AdminAdmissions from "./features/admin/AdminAdmissions";
import AdminAdmissionDetail from "./features/admin/AdminAdmissionDetail";
import AdminCompliance from "./features/admin/AdminCompliance";
import AdminCertificates from "./features/admin/AdminCertificates";
import AdminApprovals from "./features/admin/AdminApprovals";
import AdminWhatsapp from "./features/admin/AdminWhatsapp";
import TeacherToday from "./features/teacher/TeacherToday";
import TeacherAttendance from "./features/teacher/TeacherAttendance";
import TeacherAttendanceSession from "./features/teacher/TeacherAttendanceSession";
import TeacherGradebook from "./features/teacher/TeacherGradebook";
import TeacherAssignments from "./features/teacher/TeacherAssignments";
import TeacherCourses from "./features/teacher/TeacherCourses";
import TeacherLive from "./features/teacher/TeacherLive";
import TeacherInbox from "./features/teacher/TeacherInbox";
import TeacherAssignmentDetail from "./features/teacher/TeacherAssignmentDetail";
import TeacherTimetable from "./features/teacher/TeacherTimetable";
import TeacherCourseEditor from "./features/teacher/TeacherCourseEditor";
import QuizComposer from "./features/teacher/QuizComposer";
import TeacherQuizResults from "./features/teacher/TeacherQuizResults";
import TeacherQuizzes from "./features/teacher/TeacherQuizzes";
import TeacherReportCards from "./features/teacher/TeacherReportCards";
import StudentToday from "./features/student/StudentToday";
import StudentDue from "./features/student/StudentDue";
import StudentCourses from "./features/student/StudentCourses";
import StudentCourseDetail from "./features/student/StudentCourseDetail";
import StudentLive from "./features/student/StudentLive";
import StudentPractice from "./features/student/StudentPractice";
import StudentGrades from "./features/student/StudentGrades";
import StudentAttendance from "./features/student/StudentAttendance";
import StudentTimetable from "./features/student/StudentTimetable";
import StudentQuizPreflight from "./features/student/StudentQuizPreflight";
import StudentQuizRunner from "./features/student/StudentQuizRunner";
import StudentQuizReview from "./features/student/StudentQuizReview";
import StudentQuizzes from "./features/student/StudentQuizzes";
import ParentToday from "./features/parent/ParentToday";
import ParentAnnouncements from "./features/parent/ParentAnnouncements";
import ParentProgress from "./features/parent/ParentProgress";
import ParentAttendance from "./features/parent/ParentAttendance";
import ParentAssignments from "./features/parent/ParentAssignments";
import ParentFees from "./features/parent/ParentFees";
import ParentMessages from "./features/parent/ParentMessages";
import ParentMessageThread from "./features/parent/ParentMessageThread";
import ParentTimetable from "./features/parent/ParentTimetable";
import ParentQuizzes from "./features/parent/ParentQuizzes";
import StaffToday from "./features/staff/StaffToday";
import StaffLibrary from "./features/staff/StaffLibrary";
import StaffTransport from "./features/staff/StaffTransport";
import StaffFrontDesk from "./features/staff/StaffFrontDesk";
import StaffHealth from "./features/staff/StaffHealth";
import StaffFees from "./features/staff/StaffFees";
import SettingsPage from "./features/settings/SettingsPage";
import NotFound from "./features/system/NotFound";

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  {
    element: <AppLayout />,
    children: [
      { path: "admin", element: <AdminToday /> },
      { path: "admin/students", element: <AdminStudents /> },
      { path: "admin/students/:studentId", element: <AdminStudentDetail /> },
      { path: "admin/staff", element: <AdminStaff /> },
      { path: "admin/families", element: <AdminFamilies /> },
      { path: "admin/timetable", element: <AdminTimetable /> },
      { path: "admin/attendance", element: <AdminAttendance /> },
      { path: "admin/courses", element: <AdminCourses /> },
      { path: "admin/courses/:courseId", element: <AdminCourseDetail /> },
      { path: "admin/quizzes", element: <AdminQuizzes /> },
      { path: "admin/promotions", element: <AdminPromotions /> },
      { path: "admin/admissions", element: <AdminAdmissions /> },
      { path: "admin/admissions/:applicantId", element: <AdminAdmissionDetail /> },
      { path: "admin/compliance", element: <AdminCompliance /> },
      { path: "admin/certificates", element: <AdminCertificates /> },
      { path: "admin/approvals", element: <AdminApprovals /> },
      { path: "admin/whatsapp", element: <AdminWhatsapp /> },
      { path: "admin/coverage", element: <AdminCoverage /> },
      { path: "admin/fees", element: <AdminFees /> },
      { path: "admin/announcements", element: <AdminAnnouncements /> },
      { path: "admin/reports", element: <AdminReports /> },
      { path: "admin/recognition", element: <AdminRecognition /> },

      { path: "teacher", element: <TeacherToday /> },
      { path: "teacher/attendance", element: <TeacherAttendance /> },
      { path: "teacher/attendance/:sessionId", element: <TeacherAttendanceSession /> },
      { path: "teacher/gradebook", element: <TeacherGradebook /> },
      { path: "teacher/assignments", element: <TeacherAssignments /> },
      { path: "teacher/assignments/:assignmentId", element: <TeacherAssignmentDetail /> },
      { path: "teacher/courses", element: <TeacherCourses /> },
      { path: "teacher/courses/:courseId", element: <TeacherCourseEditor /> },
      { path: "teacher/timetable", element: <TeacherTimetable /> },
      { path: "teacher/quizzes", element: <TeacherQuizzes /> },
      { path: "teacher/quizzes/new", element: <QuizComposer /> },
      { path: "teacher/quizzes/:quizId/edit", element: <QuizComposer /> },
      { path: "teacher/quizzes/:quizId/results", element: <TeacherQuizResults /> },
      { path: "teacher/report-cards", element: <TeacherReportCards /> },
      { path: "teacher/live", element: <TeacherLive /> },
      { path: "teacher/inbox", element: <TeacherInbox /> },

      { path: "student", element: <StudentToday /> },
      { path: "student/due", element: <StudentDue /> },
      { path: "student/courses", element: <StudentCourses /> },
      { path: "student/courses/:courseId", element: <StudentCourseDetail /> },
      { path: "student/live", element: <StudentLive /> },
      { path: "student/practice", element: <StudentPractice /> },
      { path: "student/grades", element: <StudentGrades /> },
      { path: "student/attendance", element: <StudentAttendance /> },
      { path: "student/timetable", element: <StudentTimetable /> },
      { path: "student/quizzes", element: <StudentQuizzes /> },
      { path: "student/quizzes/:quizId", element: <StudentQuizPreflight /> },
      { path: "student/quizzes/:quizId/review", element: <StudentQuizReview /> },

      { path: "parent", element: <ParentToday /> },
      { path: "parent/announcements", element: <ParentAnnouncements /> },
      { path: "parent/progress", element: <ParentProgress /> },
      { path: "parent/attendance", element: <ParentAttendance /> },
      { path: "parent/assignments", element: <ParentAssignments /> },
      { path: "parent/fees", element: <ParentFees /> },
      { path: "parent/messages", element: <ParentMessages /> },
      { path: "parent/messages/:threadId", element: <ParentMessageThread /> },
      { path: "parent/timetable", element: <ParentTimetable /> },
      { path: "parent/quizzes", element: <ParentQuizzes /> },

      { path: "staff", element: <StaffToday /> },
      { path: "staff/library", element: <StaffLibrary /> },
      { path: "staff/transport", element: <StaffTransport /> },
      { path: "staff/front-desk", element: <StaffFrontDesk /> },
      { path: "staff/health", element: <StaffHealth /> },
      { path: "staff/fees", element: <StaffFees /> },

      { path: "settings", element: <SettingsPage /> },
    ],
  },
  // Quiz runner is chrome-locked — render outside the AppLayout
  { path: "/student/quizzes/:quizId/take", element: <StudentQuizRunner /> },
  { path: "/home", element: <Navigate to="/" replace /> },
  { path: "*", element: <NotFound /> },
]);
