import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { StatsProvider } from "@/context/StatsContext";
import HomePage from "@/pages/HomePage";
import CourseDetailPage from "@/pages/CourseDetailPage";
import SubjectChaptersPage from "@/pages/SubjectChaptersPage";
import TopicLessonsPage from "@/pages/TopicLessonsPage";
import PlayerPage from "@/pages/PlayerPage";
import PdfPage from "@/pages/PdfPage";
import SavedPage from "@/pages/SavedPage";
import TestSeriesPage from "@/pages/TestSeriesPage";
import QuizPage from "@/pages/QuizPage";
import LoginPage from "@/pages/LoginPage";
import MePage from "@/pages/MePage";
import DeveloperPage from "@/pages/DeveloperPage";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#020202] text-red-400 p-6 font-mono text-xs">
          <h1 className="text-base font-bold mb-2">App Error:</h1>
          <pre className="whitespace-pre-wrap">{this.state.error.message}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StatsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/course/:courseId" element={<CourseDetailPage />} />
            <Route path="/course/:courseId/subject/:subjectId" element={<SubjectChaptersPage />} />
            <Route
              path="/course/:courseId/subject/:subjectId/topic/:topicId"
              element={<TopicLessonsPage />}
            />
            <Route path="/player" element={<PlayerPage />} />
            <Route path="/pdf" element={<PdfPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/test-series" element={<TestSeriesPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/me" element={<MePage />} />
            <Route path="/developer" element={<DeveloperPage />} />
          </Routes>
        </BrowserRouter>
      </StatsProvider>
    </ErrorBoundary>
  );
}
