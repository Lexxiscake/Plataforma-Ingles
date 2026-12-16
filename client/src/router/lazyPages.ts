import { lazy } from "react";

// Carga diferida por ruta: el primer paint solo descarga login + layout;
// cada módulo llega cuando el usuario lo abre (o al pasar el cursor por el enlace).
export const Dashboard = lazy(() => import("../pages/Dashboard"));
export const Review = lazy(() => import("../pages/Review"));
export const Alphabet = lazy(() => import("../pages/modules/Alphabet"));
export const Vocabulary = lazy(() => import("../pages/modules/Vocabulary"));
export const Verbs = lazy(() => import("../pages/modules/Verbs"));
export const Grammar = lazy(() => import("../pages/modules/Grammar"));
export const Idioms = lazy(() => import("../pages/modules/Idioms"));
export const Tips = lazy(() => import("../pages/Tips"));
export const Listening = lazy(() => import("../pages/Listening"));
export const Reading = lazy(() => import("../pages/Reading"));
export const Writing = lazy(() => import("../pages/Writing"));
export const Exercises = lazy(() => import("../pages/exercises/Exercises"));
export const ExamCatalog = lazy(() => import("../pages/exams/ExamCatalog"));
export const ExamActive = lazy(() => import("../pages/exams/ExamActive"));
export const ExamResults = lazy(() => import("../pages/exams/ExamResults"));
export const Flashcards = lazy(() => import("../pages/flashcards/Flashcards"));
export const Profile = lazy(() => import("../pages/profile/Profile"));
export const Settings = lazy(() => import("../pages/settings/Settings"));
export const Stats = lazy(() => import("../pages/stats/Stats"));
export const AdminContentList = lazy(() => import("../pages/admin/AdminContentList"));
export const DailyPlan = lazy(() => import("../pages/daily-plan/DailyPlan"));

// Precarga al pasar el cursor / enfocar un enlace del menú: al hacer clic, ya está en caché.
const LOADERS: Record<string, () => Promise<unknown>> = {
  "/": () => import("../pages/Dashboard"),
  "/daily-plan": () => import("../pages/daily-plan/DailyPlan"),
  "/review": () => import("../pages/Review"),
  "/flashcards": () => import("../pages/flashcards/Flashcards"),
  "/alphabet": () => import("../pages/modules/Alphabet"),
  "/vocabulary": () => import("../pages/modules/Vocabulary"),
  "/verbs": () => import("../pages/modules/Verbs"),
  "/grammar": () => import("../pages/modules/Grammar"),
  "/idioms": () => import("../pages/modules/Idioms"),
  "/tips": () => import("../pages/Tips"),
  "/listening": () => import("../pages/Listening"),
  "/reading": () => import("../pages/Reading"),
  "/writing": () => import("../pages/Writing"),
  "/exercises": () => import("../pages/exercises/Exercises"),
  "/exams": () => import("../pages/exams/ExamCatalog"),
  "/stats": () => import("../pages/stats/Stats"),
  "/profile": () => import("../pages/profile/Profile"),
  "/settings": () => import("../pages/settings/Settings"),
  "/admin": () => import("../pages/admin/AdminContentList"),
};

export function prefetchRoute(path: string) {
  LOADERS[path]?.().catch(() => {});
}
