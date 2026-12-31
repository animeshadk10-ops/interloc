"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Smartphone,
  ArrowRight,
  ExternalLink,
  Lock,
  Cpu,
  Activity,
  Layers,
  Sparkles,
  GitBranch,
  Terminal,
} from "lucide-react";

export default function LandingPage() {
  return (
    <main className="relative mx-auto w-full max-w-md min-h-dvh flex flex-col bg-[#05070e] text-white select-none pb-12 overflow-x-hidden font-sans border-x border-neutral-900/50 shadow-2xl">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-0 w-[280px] h-[280px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-48 left-[-40px] w-[200px] h-[200px] bg-emerald-500/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-20 w-full pt-6 pb-4 px-5 flex items-center justify-between bg-gradient-to-b from-[#05070e] via-[#05070e]/80 to-transparent backdrop-blur-md sticky top-0 pointer-events-auto">
        <Link href="/landing" className="inline-flex items-center group transition-opacity hover:opacity-85">
          <Image
            src="/interloc_logo.png"
            alt="Interloc"
            width={160}
            height={44}
            className="h-[34px] sm:h-[36px] w-auto object-contain -ml-1"
            priority
          />
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>AI Shield Live</span>
          </div>
          <a
            href="https://github.com/animeshadk10-ops/interloc"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.16] transition-all"
            aria-label="GitHub Repository"
          >
            <GitBranch className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <div className="w-full px-5 pt-4 space-y-6">
        {/* Hero Section */}
        <section className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10.5px] font-mono tracking-wide">
            <Sparkles className="w-3 h-3" />
            <span>DUAL-SIDED FINTECH DEFENSE</span>
          </div>

          <h1 className="text-[25px] sm:text-[27px] font-bold tracking-tight text-white leading-tight">
            Real-Time Scam Interceptor & Payment Fraud Defense
          </h1>

          <p className="text-[13px] text-neutral-400 leading-relaxed font-normal">
            Dual-sided architecture uniting client-side Android scam interception with in-flight banking switch middleware to stop social engineering before monetary loss occurs.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col">
              <span className="text-[10px] uppercase font-mono text-neutral-500">Latency</span>
              <span className="text-[14px] font-semibold text-neutral-200 mt-0.5">&lt;45ms SLA</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col">
              <span className="text-[10px] uppercase font-mono text-neutral-500">Audit Trail</span>
              <span className="text-[14px] font-semibold text-neutral-200 mt-0.5">SHA-256</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-col">
              <span className="text-[10px] uppercase font-mono text-neutral-500">Soft Hold</span>
              <span className="text-[14px] font-semibold text-emerald-400 mt-0.5">15-Min Safe</span>
            </div>
          </div>
        </section>

        {/* Launchpad Section */}
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[12px] uppercase font-mono tracking-wider text-neutral-400">
              Interactive Launchpad
            </h2>
            <span className="text-[11px] text-neutral-500 font-mono">4 Modules</span>
          </div>

          {/* Card 1: Consumer App / Security Scanner */}
          <Link
            href="/app"
            className="group relative block rounded-2xl bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/[0.12] hover:border-blue-500/40 p-4.5 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.4)] overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 font-medium">
                    Consumer App
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500">/app</span>
                </div>
                <h3 className="text-[16px] font-semibold text-white mt-1 group-hover:text-blue-300 transition-colors">
                  Security Scanner
                </h3>
                <p className="text-[12px] text-neutral-400 mt-1 leading-normal line-clamp-2">
                  Inspect SMS alerts, WhatsApp lures, phishing URLs, and UPI collect requests with instant triage and micro-lessons.
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-blue-600 transition-all shrink-0 mt-1">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </Link>

          {/* Card 2: UPI Sandbox Simulator */}
          <Link
            href="/simulator"
            className="group relative block rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-white/[0.08] hover:border-emerald-500/40 p-4.5 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.3)] overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
                    Sandbox
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500">/simulator</span>
                </div>
                <h3 className="text-[16px] font-semibold text-white mt-1 group-hover:text-emerald-300 transition-colors">
                  UPI Payment Sandbox
                </h3>
                <p className="text-[12px] text-neutral-400 mt-1 leading-normal line-clamp-2">
                  Simulate live payment transfers, inject active voice-call coercion or remote screen-sharing, and test in-flight hold interception.
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-emerald-600 transition-all shrink-0 mt-1">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </Link>

          {/* Card 3: Dual-Phone Demo Showcase */}
          <Link
            href="/demo"
            className="group relative block rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.1] hover:border-cyan-500/40 p-4.5 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.35)] overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 font-medium">
                    Twin iPhone Stage
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500">/demo</span>
                </div>
                <h3 className="text-[16px] font-semibold text-white mt-1 group-hover:text-cyan-300 transition-colors">
                  Dual-Phone Showcase
                </h3>
                <p className="text-[12px] text-neutral-400 mt-1 leading-normal line-clamp-2">
                  Live synchronized comparison in dual iPhone 16 Pro frames: local Interloc website side-by-side with production deployment.
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-cyan-600 transition-all shrink-0 mt-1">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </Link>

          {/* Card 4: Consumer Onboarding */}
          <Link
            href="/"
            className="group relative block rounded-2xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/[0.07] hover:border-purple-500/40 p-4.5 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.3)] overflow-hidden"
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 group-hover:scale-105 transition-transform">
                <Lock className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-medium">
                    Protection Setup
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500">/</span>
                </div>
                <h3 className="text-[16px] font-semibold text-white mt-1 group-hover:text-purple-300 transition-colors">
                  Security Onboarding
                </h3>
                <p className="text-[12px] text-neutral-400 mt-1 leading-normal line-clamp-2">
                  Walk through zero-logging privacy guarantees, native Android share-sheet permissions, and fraud warning signals.
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-purple-600 transition-all shrink-0 mt-1">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </Link>
        </section>

        {/* 3 Pillars Architecture Section */}
        <section className="space-y-3 pt-3">
          <h2 className="text-[12px] uppercase font-mono tracking-wider text-neutral-400">
            System Pillars
          </h2>

          <div className="space-y-2.5">
            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.06] flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[13px] font-semibold text-white">1. Client Android Hook</h4>
                <p className="text-[12px] text-neutral-400 mt-0.5 leading-normal">
                  Native Share-Sheet integration catches incoming SMS, WhatsApp chats, and intercepted <code className="text-blue-300 text-[11px]">upi://pay</code> intents.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.06] flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[13px] font-semibold text-white">2. Intelligence Engine (&lt;45ms)</h4>
                <p className="text-[12px] text-neutral-400 mt-0.5 leading-normal">
                  FastAPI service fusing NLP scam detection, Levenshtein domain typosquatting, and behavioral transaction anomaly scoring.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.06] flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[13px] font-semibold text-white">3. Switch Defense Middleware</h4>
                <p className="text-[12px] text-neutral-400 mt-0.5 leading-normal">
                  Automated 15-minute cooling soft hold, SHA-256 immutable audit ledger, and real-time mule-chain network tracing.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-6 border-t border-white/[0.06] space-y-3 text-center">
          <div className="flex items-center justify-center gap-4 text-xs text-neutral-400">
            <Link href="/app" className="hover:text-white transition-colors">
              App
            </Link>
            <span>•</span>
            <Link href="/simulator" className="hover:text-white transition-colors">
              Simulator
            </Link>
            <span>•</span>
            <Link href="/demo" className="hover:text-white transition-colors">
              Demo
            </Link>
            <span>•</span>
            <Link href="/" className="hover:text-white transition-colors">
              Onboarding
            </Link>
            <span>•</span>
            <a
              href="https://github.com/animeshadk10-ops/interloc"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors inline-flex items-center gap-1"
            >
              GitHub <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <p className="text-[11px] text-neutral-500">
            Interloc • <span className="text-neutral-400">Animesh</span>
          </p>
        </footer>
      </div>
    </main>
  );
}
