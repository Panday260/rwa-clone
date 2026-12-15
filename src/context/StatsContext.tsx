import React, { createContext, useContext, useEffect, useState } from "react";

interface StatsContextType {
  appSeconds: number;
  studySeconds: number;
  completedVideos: number;
  streak: number;
  markVideoComplete: () => void;
  addStudySeconds: (secs: number) => void;
}

const StatsContext = createContext<StatsContextType>({
  appSeconds: 0,
  studySeconds: 0,
  completedVideos: 0,
  streak: 1,
  markVideoComplete: () => {},
  addStudySeconds: () => {},
});

export function StatsProvider({ children }: { children: React.ReactNode }) {
  const [appSeconds, setAppSeconds] = useState(0);
  const [studySeconds, setStudySeconds] = useState(0);
  const [completedVideos, setCompletedVideos] = useState(0);
  const [streak, setStreak] = useState(1);

  useEffect(() => {
    try {
      setAppSeconds(parseInt(localStorage.getItem("spidy_app_time") || "0", 10) || 0);
      setStudySeconds(parseInt(localStorage.getItem("spidy_study_time") || "0", 10) || 0);
      setCompletedVideos(parseInt(localStorage.getItem("spidy_completed_videos") || "0", 10) || 0);
      setStreak(parseInt(localStorage.getItem("spidy_streak") || "1", 10) || 1);
    } catch {}

    const timer = setInterval(() => {
      setAppSeconds((prev) => {
        const next = prev + 10;
        try {
          localStorage.setItem("spidy_app_time", String(next));
        } catch {}
        return next;
      });
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const markVideoComplete = () => {
    setCompletedVideos((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem("spidy_completed_videos", String(next));
      } catch {}
      return next;
    });
  };

  const addStudySeconds = (secs: number) => {
    setStudySeconds((prev) => {
      const next = prev + secs;
      try {
        localStorage.setItem("spidy_study_time", String(next));
      } catch {}
      return next;
    });
  };

  return (
    <StatsContext.Provider
      value={{
        appSeconds,
        studySeconds,
        completedVideos,
        streak,
        markVideoComplete,
        addStudySeconds,
      }}
    >
      {children}
    </StatsContext.Provider>
  );
}

export const useStats = () => useContext(StatsContext);
