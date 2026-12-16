import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./router/ProtectedRoute";
import {
  Dashboard,
  Review,
  Alphabet,
  Vocabulary,
  Verbs,
  Grammar,
  Idioms,
  Tips,
  Exercises,
  ExamCatalog,
  ExamActive,
  ExamResults,
  Flashcards,
  Profile,
  Settings,
  Stats,
  AdminContentList,
  DailyPlan,
  Listening,
  Reading,
  Writing,
} from "./router/lazyPages";

// Login/Register van directos (primer paint); el resto con lazy() desde lazyPages,
// y el <Suspense> vive en AppLayout para no remontar el layout en cada navegación.
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/daily-plan" element={<DailyPlan />} />
            <Route path="/review" element={<Review />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/alphabet" element={<Alphabet />} />
            <Route path="/vocabulary" element={<Vocabulary />} />
            <Route path="/verbs" element={<Verbs />} />
            <Route path="/grammar" element={<Grammar />} />
            <Route path="/idioms" element={<Idioms />} />
            <Route path="/tips" element={<Tips />} />
            <Route path="/listening" element={<Listening />} />
            <Route path="/reading" element={<Reading />} />
            <Route path="/writing" element={<Writing />} />
            <Route path="/exercises" element={<Exercises />} />
            <Route path="/exams" element={<ExamCatalog />} />
            <Route path="/exams/active/:attemptId" element={<ExamActive />} />
            <Route path="/exams/results/:attemptId" element={<ExamResults />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<AdminContentList />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
