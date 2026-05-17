import type { Course, ID, Lesson, LessonKind, Module } from "./types";
import { sleep } from "./_helpers";
import { store } from "./seed";

let courseCounter = store.courses.length;
let moduleCounter = store.modules.length;
let lessonCounter = store.lessons.length;

export async function listCourses(filter?: { teacherId?: ID }): Promise<Course[]> {
  await sleep(80);
  return store.courses.filter((c) => !filter?.teacherId || c.teacherId === filter.teacherId);
}

export async function getCourse(id: ID): Promise<Course | undefined> {
  await sleep(60);
  return store.courses.find((c) => c.id === id);
}

export async function listModules(courseId: ID): Promise<Module[]> {
  await sleep(80);
  return store.modules
    .filter((m) => m.courseId === courseId)
    .sort((a, b) => a.order - b.order);
}

export async function listLessons(courseId: ID): Promise<Lesson[]> {
  await sleep(80);
  return store.lessons.filter((l) => l.courseId === courseId);
}

export async function createCourse(input: {
  title: string;
  subjectId: ID;
  teacherId: ID;
  sectionIds: ID[];
  description: string;
  coverColor: string;
}): Promise<Course> {
  await sleep(160);
  courseCounter++;
  const c: Course = {
    id: `c_${courseCounter.toString().padStart(3, "0")}`,
    modulesCount: 0,
    lessonsCount: 0,
    ...input,
  };
  store.courses.push(c);
  return c;
}

export async function updateCourse(
  id: ID,
  input: Partial<Omit<Course, "id">>,
): Promise<Course | undefined> {
  await sleep(120);
  const i = store.courses.findIndex((c) => c.id === id);
  if (i < 0) return undefined;
  store.courses[i] = { ...store.courses[i]!, ...input };
  return store.courses[i];
}

export async function archiveCourse(id: ID): Promise<void> {
  await sleep(100);
  const i = store.courses.findIndex((c) => c.id === id);
  if (i >= 0) store.courses.splice(i, 1);
}

export async function addModule(courseId: ID, title: string): Promise<Module> {
  await sleep(140);
  moduleCounter++;
  const order = store.modules.filter((m) => m.courseId === courseId).length + 1;
  const mod: Module = {
    id: `mod_${moduleCounter.toString().padStart(3, "0")}`,
    courseId,
    order,
    title,
    lessonIds: [],
  };
  store.modules.push(mod);
  const course = store.courses.find((c) => c.id === courseId);
  if (course) course.modulesCount += 1;
  return mod;
}

export async function updateModule(id: ID, title: string): Promise<void> {
  await sleep(100);
  const m = store.modules.find((m) => m.id === id);
  if (m) m.title = title;
}

export async function deleteModule(id: ID): Promise<void> {
  await sleep(100);
  const m = store.modules.find((m) => m.id === id);
  if (!m) return;
  const lessonIds = new Set(m.lessonIds);
  const lessonsRemoved = store.lessons.filter((l) => lessonIds.has(l.id)).length;
  for (let i = store.lessons.length - 1; i >= 0; i--) {
    if (lessonIds.has(store.lessons[i]!.id)) store.lessons.splice(i, 1);
  }
  const mi = store.modules.findIndex((x) => x.id === id);
  if (mi >= 0) store.modules.splice(mi, 1);
  const course = store.courses.find((c) => c.id === m.courseId);
  if (course) {
    course.modulesCount -= 1;
    course.lessonsCount -= lessonsRemoved;
  }
}

export async function addLesson(
  moduleId: ID,
  input: { title: string; kind: LessonKind; durationMinutes: number; description: string },
): Promise<Lesson> {
  await sleep(140);
  lessonCounter++;
  const mod = store.modules.find((m) => m.id === moduleId);
  if (!mod) throw new Error("Module not found");
  const order = mod.lessonIds.length + 1;
  const lesson: Lesson = {
    id: `ls_${lessonCounter.toString().padStart(4, "0")}`,
    moduleId,
    courseId: mod.courseId,
    order,
    ...input,
    progress: 0,
  };
  store.lessons.push(lesson);
  mod.lessonIds.push(lesson.id);
  const course = store.courses.find((c) => c.id === mod.courseId);
  if (course) course.lessonsCount += 1;
  return lesson;
}

export async function updateLesson(
  id: ID,
  input: Partial<Omit<Lesson, "id" | "moduleId" | "courseId">>,
): Promise<void> {
  await sleep(120);
  const l = store.lessons.find((l) => l.id === id);
  if (l) Object.assign(l, input);
}

export async function deleteLesson(id: ID): Promise<void> {
  await sleep(100);
  const i = store.lessons.findIndex((l) => l.id === id);
  if (i < 0) return;
  const lesson = store.lessons[i]!;
  store.lessons.splice(i, 1);
  const mod = store.modules.find((m) => m.id === lesson.moduleId);
  if (mod) mod.lessonIds = mod.lessonIds.filter((x) => x !== id);
  const course = store.courses.find((c) => c.id === lesson.courseId);
  if (course) course.lessonsCount -= 1;
}
