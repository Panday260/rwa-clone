import React, { Suspense, useEffect, useRef, useState } from "react";
import {  useNavigate, useSearchParams  } from "react-router-dom";
import Hls from "hls.js";
import { useStats } from "@/context/StatsContext";

function PlayerInner() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const rawUrl = params.get("url") || "";
  const youtubeId = params.get("youtubeId") || "";
  const title = params.get("title") || "Lecture Player";

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const { markVideoComplete, addStudySeconds } = useStats();

  const [speed, setSpeed] = useState(1);
  const [qualities, setQualities] = useState<{ index: number; label: string }[]>([]);
  const [currentQuality, setCurrentQuality] = useState(-1);
  const [useProxyStream, setUseProxyStream] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      addStudySeconds(10);
    }, 10000);
    return () => clearInterval(interval);
  }, [addStudySeconds]);

  useEffect(() => {
    if (youtubeId || !rawUrl || !videoRef.current) return;

    const video = videoRef.current;
    const src = useProxyStream
      ? `/api/stream?url=${encodeURIComponent(rawUrl)}`
      : rawUrl;

    setError("");

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (rawUrl.includes(".m3u8") && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
        const lvls = (data.levels || []).map((lvl, idx) => ({
          index: idx,
          label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
        }));
        setQualities(lvls);
        video.play().catch(() => {});
      });

      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          if (!useProxyStream) {
            setUseProxyStream(true);
          } else {
            setError("Unable to load video stream.");
          }
        }
      });
    } else {
      video.src = src;
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [rawUrl, youtubeId, useProxyStream]);

  const changeSpeed = (s: number) => {
    setSpeed(s);
    if (videoRef.current) {
      videoRef.current.playbackRate = s;
    }
  };

  const changeQuality = (idx: number) => {
    setCurrentQuality(idx);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = idx;
    }
  };

  const skip = (secs: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime + secs);
    }
  };

  const handleMarkComplete = () => {
    if (!completed) {
      markVideoComplete();
      setCompleted(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col">
      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
            >
              <i className="fas fa-arrow-left" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-black truncate">{title}</h1>
              <p className="text-[10px] font-bold text-indigo-400 tracking-[0.2em] uppercase">
                Spidy Player
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleMarkComplete}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              completed
                ? "bg-emerald-600 text-white"
                : "bg-white/5 border border-white/10 text-gray-300 hover:bg-emerald-600/20 hover:text-emerald-300"
            }`}
          >
            <i className="fas fa-check-circle" />
            <span>{completed ? "Completed" : "Mark Complete"}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 space-y-4">
        <div className="aspect-video w-full bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
          {youtubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : rawUrl ? (
            <video
              ref={videoRef}
              controls
              playsInline
              className="w-full h-full bg-black"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              No video URL provided.
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setUseProxyStream((v) => !v)}
              className="underline font-bold"
            >
              Toggle Stream Proxy
            </button>
          </div>
        )}

        {!youtubeId && rawUrl && (
          <div className="bg-[#111] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => skip(-10)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold"
              >
                -10s
              </button>
              <button
                type="button"
                onClick={() => skip(10)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold"
              >
                +10s
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-gray-400 font-bold uppercase">Speed:</span>
              {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => changeSpeed(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    speed === s
                      ? "bg-indigo-600 text-white"
                      : "bg-white/5 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {qualities.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-gray-400 font-bold uppercase">Quality:</span>
                <select
                  value={currentQuality}
                  onChange={(e) => changeQuality(Number(e.target.value))}
                  className="bg-black border border-white/10 rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                >
                  <option value={-1}>Auto</option>
                  {qualities.map((q) => (
                    <option key={q.index} value={q.index}>
                      {q.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function PlayerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#020202] flex items-center justify-center text-gray-400 text-sm">
          Loading Player...
        </div>
      }
    >
      <PlayerInner />
    </Suspense>
  );
}
