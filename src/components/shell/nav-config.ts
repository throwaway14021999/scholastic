import type { LucideIcon } from "lucide-react";
import {
  Award,
  BookOpen,
  CalendarCheck2,
  CalendarRange,
  ClipboardList,
  CreditCard,
  FileSignature,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Library,
  MessageSquare,
  Heart,
  PieChart,
  Receipt,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Bus,
  HeartPulse,
  FileText,
  Megaphone,
  CalendarDays,
} from "lucide-react";
import type { Persona } from "@/providers";

export type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  exact?: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV: Record<Persona, NavGroup[]> = {
  admin: [
    {
      label: "Overview",
      items: [
        { label: "Today at the school", to: "/admin", icon: LayoutDashboard, exact: true },
        { label: "Announcements", to: "/admin/announcements", icon: Megaphone, badge: "4" },
        { label: "WhatsApp & parent comms", to: "/admin/whatsapp", icon: MessageSquare },
      ],
    },
    {
      label: "Admissions",
      items: [
        { label: "Pipeline", to: "/admin/admissions", icon: Megaphone, badge: "new" },
      ],
    },
    {
      label: "People",
      items: [
        { label: "Students", to: "/admin/students", icon: GraduationCap },
        { label: "Staff & teachers", to: "/admin/staff", icon: Users },
        { label: "Families", to: "/admin/families", icon: ScrollText },
        { label: "Year-end promotions", to: "/admin/promotions", icon: CalendarRange },
      ],
    },
    {
      label: "Academics",
      items: [
        { label: "Courses", to: "/admin/courses", icon: BookOpen },
        { label: "Quizzes", to: "/admin/quizzes", icon: Award },
        { label: "Sections & timetable", to: "/admin/timetable", icon: CalendarDays },
        { label: "Attendance", to: "/admin/attendance", icon: CalendarCheck2 },
        { label: "Substitute console", to: "/admin/coverage", icon: Inbox, badge: "2" },
      ],
    },
    {
      label: "Records",
      items: [
        { label: "Certificates · TC, Bonafide", to: "/admin/certificates", icon: FileSignature },
        { label: "Approvals inbox", to: "/admin/approvals", icon: Inbox, badge: "5" },
      ],
    },
    {
      label: "Operations",
      items: [
        { label: "Fees & finance", to: "/admin/fees", icon: CreditCard },
        { label: "Compliance calendar", to: "/admin/compliance", icon: ShieldCheck, badge: "!" },
        { label: "Reports", to: "/admin/reports", icon: PieChart },
      ],
    },
    {
      label: "Culture",
      items: [
        { label: "Recognition", to: "/admin/recognition", icon: Heart, badge: "2" },
      ],
    },
  ],
  teacher: [
    {
      label: "Today",
      items: [
        { label: "Today's schedule", to: "/teacher", icon: LayoutDashboard, exact: true },
        { label: "My week", to: "/teacher/timetable", icon: CalendarDays },
        { label: "Attendance", to: "/teacher/attendance", icon: CalendarCheck2 },
      ],
    },
    {
      label: "Assess & report",
      items: [
        { label: "Report cards · AI-assisted", to: "/teacher/report-cards", icon: Sparkles, badge: "new" },
        { label: "Gradebook", to: "/teacher/gradebook", icon: ClipboardList },
        { label: "Assignments", to: "/teacher/assignments", icon: FileText, badge: "3" },
        { label: "Quizzes", to: "/teacher/quizzes", icon: Award },
      ],
    },
    {
      label: "Teaching",
      items: [
        { label: "Courses", to: "/teacher/courses", icon: BookOpen },
        { label: "Live lectures", to: "/teacher/live", icon: Video },
      ],
    },
    {
      label: "Connect",
      items: [
        { label: "Parent inbox", to: "/teacher/inbox", icon: MessageSquare, badge: "2" },
      ],
    },
  ],
  student: [
    {
      label: "Today",
      items: [
        { label: "Today", to: "/student", icon: LayoutDashboard, exact: true },
        { label: "Timetable", to: "/student/timetable", icon: CalendarDays },
        { label: "What's due", to: "/student/due", icon: ClipboardList, badge: "5" },
      ],
    },
    {
      label: "Learn",
      items: [
        { label: "Courses", to: "/student/courses", icon: BookOpen },
        { label: "Quizzes", to: "/student/quizzes", icon: Award },
        { label: "Live lectures", to: "/student/live", icon: Video },
        { label: "Practice hub", to: "/student/practice", icon: GraduationCap },
      ],
    },
    {
      label: "Progress",
      items: [
        { label: "Grade card", to: "/student/grades", icon: PieChart },
        { label: "Attendance", to: "/student/attendance", icon: CalendarCheck2 },
      ],
    },
  ],
  parent: [
    {
      label: "Today",
      items: [
        { label: "Today", to: "/parent", icon: LayoutDashboard, exact: true },
        { label: "Announcements", to: "/parent/announcements", icon: Megaphone, badge: "2" },
      ],
    },
    {
      label: "Your child",
      items: [
        { label: "Progress", to: "/parent/progress", icon: PieChart },
        { label: "Attendance", to: "/parent/attendance", icon: CalendarCheck2 },
        { label: "Timetable", to: "/parent/timetable", icon: CalendarDays },
        { label: "Assignments", to: "/parent/assignments", icon: ClipboardList },
        { label: "Quizzes", to: "/parent/quizzes", icon: Award },
      ],
    },
    {
      label: "School",
      items: [
        { label: "Fees", to: "/parent/fees", icon: Receipt, badge: "1" },
        { label: "Messages", to: "/parent/messages", icon: MessageSquare },
      ],
    },
  ],
  staff: [
    {
      label: "Today",
      items: [
        { label: "Operations", to: "/staff", icon: LayoutDashboard, exact: true },
      ],
    },
    {
      label: "Services",
      items: [
        { label: "Library", to: "/staff/library", icon: Library },
        { label: "Transport", to: "/staff/transport", icon: Bus },
        { label: "Front desk", to: "/staff/front-desk", icon: Inbox },
        { label: "Health", to: "/staff/health", icon: HeartPulse },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Fee counter", to: "/staff/fees", icon: CreditCard },
      ],
    },
  ],
};

export const COMMON_FOOTER: NavItem[] = [
  { label: "Settings", to: "/settings", icon: Settings },
];
