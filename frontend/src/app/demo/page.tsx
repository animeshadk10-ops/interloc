"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShieldAlert,
  ChevronDown,
  Sliders,
  RotateCcw,
  PhoneCall,
  Cast,
  Activity,
  UserX,
  Zap,
} from "lucide-react";

interface ThreatsState {
  urgentCall: boolean;
  screenShare: boolean;
  typingJitter: boolean;
  muleNode: boolean;
  burstVelocity: boolean;
}

type PresetKey = "clean" | "call" | "screen" | "mule" | "burst" | "all";

const PRESETS: { id: PresetKey; label: string; desc: string }[] = [
  { id: "clean", label: "Clean Baseline", desc: "Standard authorized transfer" },
  { id: "call", label: "Voice Coercion", desc: "Active 23m VoIP call during checkout" },
  { id: "screen", label: "Screen Share", desc: "Remote projection & accessibility hooks" },
  { id: "mule", label: "Mule Hop", desc: "Routes transfer to flagged mule node #9832" },
  { id: "burst", label: "Smurfing", desc: "Velocity burst (4 payments in 10 minutes)" },
  { id: "all", label: "All Flags", desc: "All 5 adversarial vectors armed" },
];

const ATTACK_VECTORS: {
  key: keyof ThreatsState;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
}[] = [
  {
    key: "urgentCall",
    title: "Urgent Voice Call Coercion",
    desc: "Active 23m VoIP call during checkout",
    icon: PhoneCall,
  },
  {
    key: "screenShare",
    title: "Screen-Sharing Remote Access",
    desc: "Remote projection & accessibility hooks",
    icon: Cast,
  },
  {
    key: "typingJitter",
    title: "Hesitation Jitter & Variance",
    desc: "156ms keystroke interval variance",
    icon: Activity,
  },
  {
    key: "muleNode",
    title: "High-Risk Mule Recipient",
    desc: "Routes transfer to flagged mule node #9832",
    icon: UserX,
  },
  {
    key: "burstVelocity",
    title: "Threshold Structuring / Smurfing",
    desc: "Velocity burst (4 payments in 10 minutes)",
    icon: Zap,
  },
];

interface IPhoneMockupProps {
  src: string;
  title: string;
  theme: "dark" | "light";
  currentTime: string;
  glowColor: "blue" | "emerald";
  iframeRef?: React.RefObject<HTMLIFrameElement | null>;
  isCallActive?: boolean;
}

function IPhoneMockup({
  src,
  title,
  theme,
  currentTime,
  glowColor,
  iframeRef,
  isCallActive,
}: IPhoneMockupProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={`relative w-[393px] h-[852px] rounded-[55px] bg-[#1a1c24] border-[10px] border-[#22252e] ${
        glowColor === "blue"
          ? "shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_50px_rgba(59,130,246,0.12)]"
          : "shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_50px_rgba(16,185,129,0.12)]"
      } ring-1 ring-white/10 ring-offset-2 ring-offset-black shrink-0 relative`}
    >
      {/* Physical Side Buttons (Left - Action & Volume) */}
      <div className="absolute -left-[13px] top-[115px] w-[3px] h-[26px] bg-[#2e323e] rounded-l-sm" />
      <div className="absolute -left-[13px] top-[160px] w-[3px] h-[52px] bg-[#2e323e] rounded-l-sm" />
      <div className="absolute -left-[13px] top-[225px] w-[3px] h-[52px] bg-[#2e323e] rounded-l-sm" />

      {/* Physical Side Button (Right - Power / Lock) */}
      <div className="absolute -right-[13px] top-[180px] w-[3px] h-[78px] bg-[#2e323e] rounded-r-sm" />

      {/* Antenna Lines on Frame */}
      <div className="absolute -left-[10px] top-[80px] w-[10px] h-[2px] bg-white/[0.08]" />
      <div className="absolute -left-[10px] bottom-[80px] w-[10px] h-[2px] bg-white/[0.08]" />
      <div className="absolute -right-[10px] top-[80px] w-[10px] h-[2px] bg-white/[0.08]" />
      <div className="absolute -right-[10px] bottom-[80px] w-[10px] h-[2px] bg-white/[0.08]" />

      {/* Inner Screen Area - Edge-to-Edge with NO Top or Bottom Black Bars */}
      <div
        className={`relative w-full h-full rounded-[45px] overflow-hidden ${
          isDark ? "bg-[#05070e]" : "bg-[#f4f5f8]"
        }`}
      >
        {/* Full Viewport App Iframe */}
        <iframe
          ref={iframeRef as any}
          src={src}
          title={title}
          className="absolute inset-0 w-full h-full border-0 select-auto"
          allow="geolocation; microphone; camera; payment"
        />

        {/* Top iOS Status Bar - 100% Transparent Overlay, NO Black Bar */}
        <div className="absolute top-0 inset-x-0 z-30 h-[48px] px-7 pt-3 flex items-center justify-between pointer-events-none select-none bg-transparent">
          {/* Time (Left) */}
          <span
            className={`text-[13px] font-semibold tracking-tight font-sans pl-1 ${
              isDark ? "text-white" : "text-neutral-900"
            }`}
          >
            {currentTime}
          </span>

          {/* Dynamic Island (Center) */}
          <div
            className={`absolute left-1/2 -translate-x-1/2 top-2.5 h-[34px] bg-black rounded-full flex items-center justify-between px-3 shadow-[0_3px_12px_rgba(0,0,0,0.5)] border border-white/[0.08] transition-all duration-300 ${
              isCallActive ? "w-[160px]" : "w-[122px]"
            }`}
          >
            {isCallActive ? (
              <>
                <div className="flex items-center gap-1.5 pl-0.5">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_6px_#ef4444]" />
                  <span className="text-[10px] font-bold text-red-400 font-mono tracking-tight">
                    CALL 23:42
                  </span>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#151922] border border-[#222938] flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-[#0c1220]" />
                </div>
              </>
            ) : (
              <>
                {/* Green Privacy Dot */}
                <div className="w-2 h-2 rounded-full bg-[#00d084] shadow-[0_0_8px_#00d084]" />
                {/* Camera Lens */}
                <div className="w-2.5 h-2.5 rounded-full bg-[#151922] border border-[#222938] flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-[#0c1220]" />
                </div>
              </>
            )}
          </div>

          {/* Status Icons: 5G + Battery (Right) */}
          <div
            className={`flex items-center gap-1.5 ${
              isDark ? "text-white" : "text-neutral-900"
            }`}
          >
            <span className="text-[11px] font-bold tracking-tight">5G</span>
            {/* iOS Battery Icon */}
            <div className="relative flex items-center">
              <div
                className={`w-[22px] h-[11px] rounded-[3.5px] border ${
                  isDark ? "border-white/80" : "border-neutral-900/80"
                } p-[1.5px] flex items-center`}
              >
                <div
                  className={`h-full w-[80%] rounded-[1.5px] ${
                    isDark ? "bg-white" : "bg-neutral-900"
                  }`}
                />
              </div>
              <div
                className={`w-[1.5px] h-[4px] rounded-r-[1px] -ml-[0.5px] ${
                  isDark ? "bg-white/80" : "bg-neutral-900/80"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Bottom Home Indicator Bar - 100% Transparent Overlay, NO Black Bar */}
        <div className="absolute bottom-2.5 inset-x-0 z-30 flex items-center justify-center pointer-events-none select-none bg-transparent">
          <div
            className={`w-36 h-1 rounded-full ${
              isDark ? "bg-white/40" : "bg-neutral-900/40"
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export default function DemoPage() {
  const [currentTime, setCurrentTime] = useState("4:06");
  const [origin, setOrigin] = useState("");

  // Threat Injection & Scenario State
  const [threats, setThreats] = useState<ThreatsState>({
    urgentCall: false,
    screenShare: false,
    typingJitter: false,
    muleNode: false,
    burstVelocity: false,
  });
  const [activePreset, setActivePreset] = useState<PresetKey>("clean");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const leftIframeRef = useRef<HTMLIFrameElement>(null);
  const rightIframeRef = useRef<HTMLIFrameElement>(null);

  const activeThreatCount = Object.values(threats).filter(Boolean).length;

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
      const updateClock = () => {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, "0");
        setCurrentTime(`${hours % 12 || 12}:${minutes}`);
      };
      updateClock();
      const interval = setInterval(updateClock, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  // Dispatch threat state to the right iPhone (simulator app)
  const sendThreatsToSimulator = (t: ThreatsState, preset?: string) => {
    if (rightIframeRef.current?.contentWindow) {
      rightIframeRef.current.contentWindow.postMessage(
        {
          type: "INTERLOC_SET_THREATS",
          threats: t,
          preset,
        },
        "*"
      );
    }
  };

  const applyPreset = (preset: PresetKey) => {
    setActivePreset(preset);
    let nextThreats: ThreatsState;
    switch (preset) {
      case "clean":
        nextThreats = {
          urgentCall: false,
          screenShare: false,
          typingJitter: false,
          muleNode: false,
          burstVelocity: false,
        };
        break;
      case "call":
        nextThreats = {
          urgentCall: true,
          screenShare: false,
          typingJitter: true,
          muleNode: false,
          burstVelocity: false,
        };
        break;
      case "screen":
        nextThreats = {
          urgentCall: false,
          screenShare: true,
          typingJitter: false,
          muleNode: false,
          burstVelocity: false,
        };
        break;
      case "mule":
        nextThreats = {
          urgentCall: false,
          screenShare: false,
          typingJitter: false,
          muleNode: true,
          burstVelocity: false,
        };
        break;
      case "burst":
        nextThreats = {
          urgentCall: false,
          screenShare: false,
          typingJitter: false,
          muleNode: false,
          burstVelocity: true,
        };
        break;
      case "all":
        nextThreats = {
          urgentCall: true,
          screenShare: true,
          typingJitter: true,
          muleNode: true,
          burstVelocity: true,
        };
        break;
    }
    setThreats(nextThreats);
    sendThreatsToSimulator(nextThreats, preset);
  };

  const toggleThreat = (key: keyof ThreatsState) => {
    const nextThreats = { ...threats, [key]: !threats[key] };
    setThreats(nextThreats);

    const matched = PRESETS.find((p) => {
      if (p.id === "clean") return Object.values(nextThreats).every((v) => !v);
      if (p.id === "call")
        return (
          nextThreats.urgentCall &&
          !nextThreats.screenShare &&
          nextThreats.typingJitter &&
          !nextThreats.muleNode &&
          !nextThreats.burstVelocity
        );
      if (p.id === "screen")
        return (
          nextThreats.screenShare &&
          !nextThreats.urgentCall &&
          !nextThreats.muleNode &&
          !nextThreats.burstVelocity
        );
      if (p.id === "mule")
        return (
          nextThreats.muleNode &&
          !nextThreats.urgentCall &&
          !nextThreats.screenShare &&
          !nextThreats.burstVelocity
        );
      if (p.id === "burst")
        return (
          nextThreats.burstVelocity &&
          !nextThreats.urgentCall &&
          !nextThreats.screenShare &&
          !nextThreats.muleNode
        );
      if (p.id === "all") return Object.values(nextThreats).every(Boolean);
      return false;
    });

    setActivePreset(matched ? matched.id : ("custom" as any));
    sendThreatsToSimulator(nextThreats, matched?.id);
  };

  // Close dropdown on outside click or escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsDropdownOpen(false);
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isDropdownOpen]);

  // Synchronize with Simulator & App iframes
  useEffect(() => {
    const handleWindowMsg = (e: MessageEvent) => {
      if (!e.data) return;
      if (e.data.type === "INTERLOC_SIMULATOR_READY") {
        sendThreatsToSimulator(threats, activePreset);
      } else if (e.data.type === "INTERLOC_THREATS_UPDATED" && e.data.threats) {
        setThreats(e.data.threats);
        if (e.data.preset) {
          setActivePreset(e.data.preset);
        }
      } else if (e.data.type === "INTERLOC_NEW_TRANSACTION") {
        leftIframeRef.current?.contentWindow?.postMessage(e.data, "*");
      }
    };

    window.addEventListener("message", handleWindowMsg);
    return () => window.removeEventListener("message", handleWindowMsg);
  }, [threats, activePreset]);

  const getPredictedVerdict = () => {
    if (threats.urgentCall || threats.screenShare || threats.muleNode) {
      return {
        label: "BLOCK (<15ms SLA)",
        color: "#ef4444",
        bg: "rgba(239, 68, 68, 0.08)",
        border: "rgba(239, 68, 68, 0.25)",
      };
    }
    if (threats.typingJitter || threats.burstVelocity) {
      return {
        label: "SOFT_HOLD (15m Cooling)",
        color: "#d97706",
        bg: "rgba(217, 119, 6, 0.08)",
        border: "rgba(217, 119, 6, 0.25)",
      };
    }
    return {
      label: "APPROVE (Normal SLA)",
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.08)",
      border: "rgba(16, 185, 129, 0.25)",
    };
  };

  const predictedVerdict = getPredictedVerdict();

  const leftSrc = origin ? `${origin}/app` : "/app";
  const rightSrc = origin ? `${origin}/simulator` : "/simulator";

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-start bg-[#05070e] text-white overflow-x-auto py-8 px-4 select-none relative">
      {/* Subtle Ambient Backdrops */}
      <div className="fixed top-1/4 left-1/4 w-[450px] h-[450px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-[450px] h-[450px] bg-emerald-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* ============================================================== */}
      {/* SCENARIO INJECTOR TOP BAR (Outside the 2 iPhone Frames)        */}
      {/* ============================================================== */}
      <div className="sticky top-5 z-50 mb-4 flex items-center justify-center">
        <div className="relative inline-block" ref={dropdownRef}>
          <div className="flex items-center bg-white rounded-full border border-[#d8e2ee] shadow-[0_8px_30px_rgba(0,0,0,0.22)] pl-4 pr-1.5 py-1.5 gap-3 transition-all hover:shadow-[0_10px_35px_rgba(0,0,0,0.28)]">
            {/* Left: Shield Alert Icon + Label */}
            <div className="flex items-center gap-2 select-none">
              <ShieldAlert
                className="w-[18px] h-[18px] text-[#2c3e50] shrink-0"
                strokeWidth={2.2}
              />
              <span className="text-[12px] font-extrabold tracking-wider text-[#2c3e50] uppercase font-sans">
                SCENARIO INJECTOR:
              </span>
            </div>

            {/* Right: Dropdown Pill Button matching screenshot exactly */}
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[13px] font-bold transition-all cursor-pointer select-none group ${
                activeThreatCount > 0
                  ? "bg-red-50/90 border-red-200 text-red-700 hover:bg-red-100"
                  : "bg-[#f8fafc] border-[#cbd5e1] text-[#1e293b] hover:bg-[#edf2f7]"
              }`}
            >
              {activeThreatCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
              )}
              <span className="leading-tight whitespace-nowrap">
                {activePreset === "clean" || activeThreatCount === 0
                  ? "Clean Baseline"
                  : activePreset === "call"
                  ? "Voice Coercion"
                  : activePreset === "screen"
                  ? "Screen Share"
                  : activePreset === "mule"
                  ? "Mule Hop"
                  : activePreset === "burst"
                  ? "Smurfing"
                  : activePreset === "all"
                  ? "All Flags"
                  : `${activeThreatCount} Active Threats`}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                  activeThreatCount > 0 ? "text-red-700" : "text-[#1e293b]"
                } ${isDropdownOpen ? "rotate-180" : ""}`}
                strokeWidth={2.2}
              />
            </button>
          </div>

          {/* Functional Dropdown Panel */}
          {isDropdownOpen && (
            <div className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[370px] max-w-[94vw] bg-white border border-[#e2e8f0] rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)] p-4 flex flex-col gap-3.5 z-50 animate-in fade-in zoom-in-95 duration-150 text-[#1e293b]">
              {/* Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  <Sliders className="w-3.5 h-3.5 text-slate-700" />
                  <span>Attack Vector Toggles</span>
                </span>
                <button
                  type="button"
                  onClick={() => applyPreset("clean")}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear All</span>
                </button>
              </div>

              {/* Quick Preset Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "clean", label: "Clean" },
                  { id: "call", label: "Voice Coercion" },
                  { id: "screen", label: "Screen Share" },
                  { id: "mule", label: "Mule Hop" },
                  { id: "burst", label: "Smurfing" },
                  { id: "all", label: "All Flags" },
                ].map((p) => {
                  const isChipActive =
                    p.id === "clean"
                      ? activeThreatCount === 0
                      : p.id === "call"
                      ? threats.urgentCall && !threats.screenShare
                      : p.id === "screen"
                      ? threats.screenShare
                      : p.id === "mule"
                      ? threats.muleNode
                      : p.id === "burst"
                      ? threats.burstVelocity
                      : activeThreatCount === 5;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id as PresetKey)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        isChipActive
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              {/* Individual Attack Vector Toggles List */}
              <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto pr-0.5">
                {ATTACK_VECTORS.map((v) => {
                  const isActive = threats[v.key];
                  const Icon = v.icon;
                  return (
                    <div
                      key={v.key}
                      onClick={() => toggleThreat(v.key)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? "bg-red-50/60 border-red-200/80 shadow-xs"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/80"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                            isActive
                              ? "bg-red-500 border-red-500 text-white"
                              : "bg-white border-slate-200 text-slate-500"
                          }`}
                        >
                          <Icon size={14} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[12px] font-bold text-slate-800 leading-snug">
                            {v.title}
                          </span>
                          <span className="text-[10px] text-slate-500 leading-tight truncate">
                            {v.desc}
                          </span>
                        </div>
                      </div>

                      {/* iOS-Style Switch Track & Thumb */}
                      <div
                        className={`w-8 h-[18px] rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                          isActive ? "bg-red-500 justify-end" : "bg-slate-300 justify-start"
                        }`}
                      >
                        <div className="w-3.5 h-3.5 rounded-full bg-white shadow-sm" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer with Predicted Verdict */}
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] font-semibold text-slate-500">
                  Predicted Verdict:
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wide border"
                  style={{
                    color: predictedVerdict.color,
                    backgroundColor: predictedVerdict.bg,
                    borderColor: predictedVerdict.border,
                  }}
                >
                  {predictedVerdict.label}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Two Phones Side by Side */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16 py-4">
        {/* LEFT IPHONE: LOCAL INTERLOC APP */}
        <IPhoneMockup
          src={leftSrc}
          title="Interloc Consumer App"
          theme="dark"
          currentTime={currentTime}
          glowColor="blue"
          iframeRef={leftIframeRef}
        />

        {/* RIGHT IPHONE: UPI PRODUCTION APP */}
        <IPhoneMockup
          src={rightSrc}
          title="Interloc UPI Payment App"
          theme="light"
          currentTime={currentTime}
          glowColor="emerald"
          iframeRef={rightIframeRef}
          isCallActive={threats.urgentCall}
        />
      </div>
    </div>
  );
}
