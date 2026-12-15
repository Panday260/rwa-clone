import React from "react";
import { Link } from "react-router-dom";
import {  useLocation  } from "react-router-dom";
import { useStats } from "@/context/StatsContext";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  user?: { name?: string; phone?: string; mobile?: string } | null;
  onSwitchAccount?: () => void;
  onLogout?: () => void;
}

export default function Sidebar({
  open,
  onClose,
  user,
  onSwitchAccount,
  onLogout,
}: SidebarProps) {
  const pathname = useLocation().pathname;
  const { studySeconds, completedVideos, streak } = useStats();

  const navItems = [
    { href: "/", label: "All Batches", icon: "fa-layer-group" },
    { href: "/saved", label: "Saved Batches", icon: "fa-heart" },
    { href: "/test-series", label: "Test Series", icon: "fa-clipboard-check" },
    { href: "/quiz", label: "Daily Quizzes", icon: "fa-bolt" },
    { href: "/me", label: "My Profile", icon: "fa-user" },
    { href: "/developer", label: "Developer", icon: "fa-code" },
  ];

  const studyHrs = (studySeconds / 3600).toFixed(1);

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[45] transition-opacity"
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-[300px] bg-[#0a0a0a]/95 backdrop-blur-2xl border-r border-[#222] z-[50] transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[4px_0_24px_rgba(0,0,0,0.6)] flex flex-col ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative p-6 border-b border-[#222] overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-[1px] shadow-lg shadow-indigo-500/20">
                <div className="w-full h-full bg-black rounded-[11px] flex items-center justify-center overflow-hidden">
                  <img
                    src="/Lalit.jpg"
                    alt="Profile"
                    className="w-full h-full object-cover opacity-90"
                  />
                </div>
              </div>
              <div className="flex flex-col">
                <h2 className="text-lg font-black text-white tracking-tight leading-none">
                  SPIDY
                </h2>
                <p className="text-[10px] font-bold text-indigo-400 tracking-[0.3em] mt-1 uppercase">
                  Universe
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#151515] border border-[#333] flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-500/20 hover:border-red-500/50 transition-all active:scale-90"
            >
              <i className="fas fa-times text-sm" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6 scrollbar-hide">
          <div className="flex flex-col gap-1.5">
            <p className="text-[10px] text-gray-500 font-bold tracking-widest pl-3 uppercase mb-1">
              Navigation
            </p>
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                      : "text-gray-300 hover:bg-white/5 hover:text-white border border-transparent"
                  }`}
                >
                  <i className={`fas ${item.icon} w-4 text-center`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="bg-[#111] border border-[#222] rounded-2xl p-4 space-y-3">
            <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">
              Study Analytics
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-black/60 rounded-xl p-2 border border-white/5">
                <p className="text-sm font-black text-indigo-400">{studyHrs}h</p>
                <p className="text-[9px] text-gray-500 font-bold uppercase">Study</p>
              </div>
              <div className="bg-black/60 rounded-xl p-2 border border-white/5">
                <p className="text-sm font-black text-emerald-400">{completedVideos}</p>
                <p className="text-[9px] text-gray-500 font-bold uppercase">Done</p>
              </div>
              <div className="bg-black/60 rounded-xl p-2 border border-white/5">
                <p className="text-sm font-black text-amber-400">{streak}d</p>
                <p className="text-[9px] text-gray-500 font-bold uppercase">Streak</p>
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-2">
            {user ? (
              <div className="bg-[#111] border border-[#222] rounded-2xl p-3 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 text-xs font-black">
                    {(user.name || "U")[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate">
                      {user.name || "Student"}
                    </p>
                    <p className="text-[10px] text-gray-400 truncate">
                      {user.phone || user.mobile || "Logged in"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {onSwitchAccount && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSwitchAccount();
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-bold text-gray-300"
                    >
                      Switch
                    </button>
                  )}
                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onLogout();
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-[11px] font-bold text-red-400"
                    >
                      Logout
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={onClose}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all"
              >
                <i className="fas fa-sign-in-alt" />
                <span>Login / Connect Account</span>
              </Link>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
