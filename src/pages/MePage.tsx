import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {  useNavigate  } from "react-router-dom";

export default function MePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setProfile(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "X-Requested-With": "RWABatchPortal" },
    }).catch(() => {});
    navigate("/login");
  };

  const user = profile?.user || profile;
  const enrolled = Array.isArray(profile?.enrolledCourses)
    ? profile.enrolledCourses
    : [];

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col">
      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300"
          >
            <i className="fas fa-arrow-left" />
          </button>
          <h1 className="text-base font-black uppercase">My Profile</h1>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6 space-y-6">
        {loading ? (
          <div className="text-center py-20 text-gray-400 text-sm">Loading profile...</div>
        ) : !user || (!user.name && !user.phone && !user.mobile) ? (
          <div className="bg-[#111] border border-white/10 rounded-2xl p-8 text-center space-y-4">
            <i className="fas fa-user-circle text-4xl text-gray-600" />
            <p className="text-sm text-gray-400">You are not logged in.</p>
            <Link
              to="/login"
              className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-xs font-bold"
            >
              Login Now
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-[#111] border border-white/10 rounded-2xl p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 text-xl font-black">
                  {(user.name || "S")[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-black">{user.name || "Student"}</h2>
                  <p className="text-xs text-gray-400">{user.phone || user.mobile || ""}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold"
              >
                Logout
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-gray-400">
                Enrolled Batches ({enrolled.length})
              </h3>
              {enrolled.length === 0 ? (
                <p className="text-xs text-gray-500">No enrolled courses found.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {enrolled.map((c: any) => {
                    const id = String(c.id || c.batch_id || "");
                    return (
                      <Link
                        key={id}
                        to={`/course/${id}`}
                        className="bg-[#111] border border-white/10 rounded-2xl p-4 hover:border-indigo-500/50 transition-all"
                      >
                        <h4 className="text-sm font-bold text-white">
                          {c.course_name || c.batch_name || c.title}
                        </h4>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
