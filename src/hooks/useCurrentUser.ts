import { useMemo } from "react";
import { usePersona } from "@/providers";
import { store } from "@/mock/seed";

type CurrentUser = {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  title?: string;
  role: string;
};

export function useCurrentUser(): CurrentUser {
  const { persona } = usePersona();
  return useMemo(() => {
    switch (persona) {
      case "admin": {
        const a = store.admins[0]!;
        return { id: a.id, name: a.name, email: a.email, avatarColor: a.avatarColor, title: a.title, role: a.role };
      }
      case "teacher": {
        const t = store.teachers[0]!;
        return {
          id: t.id,
          name: t.name,
          email: t.email,
          avatarColor: t.avatarColor,
          title: "Subject teacher",
          role: t.role,
        };
      }
      case "student": {
        const s = store.students.find((s) => s.gradeLevel === "10") ?? store.students[0]!;
        return {
          id: s.id,
          name: s.name,
          email: s.email,
          avatarColor: s.avatarColor,
          title: `Grade ${s.gradeLevel}`,
          role: s.role,
        };
      }
      case "parent": {
        const g = store.guardians[0]!;
        return {
          id: g.id,
          name: g.name,
          email: g.email,
          avatarColor: g.avatarColor,
          title: "Parent",
          role: g.role,
        };
      }
      case "staff": {
        const st = store.staff[0]!;
        return {
          id: st.id,
          name: st.name,
          email: st.email,
          avatarColor: st.avatarColor,
          title: st.title,
          role: st.role,
        };
      }
    }
  }, [persona]);
}
