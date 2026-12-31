"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  MessageSquare,
  FileText,
  Upload,
  Globe,
  CreditCard,
  Clipboard,
  RotateCw,
  BookOpen,
  X,
  ArrowRight,
  Sparkles,
  History,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Flag,
  Check,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";

export interface PaymentHistoryItem {
  id: string;
  payeeName: string;
  vpa: string;
  amount: number;
  type: "debit" | "credit";
  date: string;
  refId: string;
  status: "verified" | "flagged" | "hold";
  isReported?: boolean;
  riskScore: number;
  riskFactor: "safe" | "suspicious" | "dangerous";
  riskBreakdown?: {
    factor: string;
    level: "safe" | "warning" | "danger";
    detail: string;
  }[];
  reportedCategory?: string;
  reportedNotes?: string;
  reportIncidentId?: string;
}

type EngineTab = "message" | "file" | "url" | "payment";

interface AuditSignal {
  label: string;
  value: string;
  level: "danger" | "warning" | "safe";
}

interface AnalysisResult {
  verdict: "safe" | "suspicious" | "dangerous";
  tag: string;
  title: string;
  summary: string;
  recommendation: string;
  signals: AuditSignal[];
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<EngineTab>("message");

  // Feature 1: Message
  const [messageText, setMessageText] = useState("");
  const [isScanningMessage, setIsScanningMessage] = useState(false);
  const [messageResult, setMessageResult] = useState<AnalysisResult | null>(null);
  const messageTextareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (activeTab === "message" && messageTextareaRef.current) {
      messageTextareaRef.current.style.height = "auto";
      const scrollH = messageTextareaRef.current.scrollHeight;
      // Default height is 96px, expands up to max 220px, then adds scroll
      const newHeight = Math.min(Math.max(scrollH, 96), 220);
      messageTextareaRef.current.style.height = `${newHeight}px`;
    }
  }, [messageText, activeTab]);

  // Feature 2: File Threat Scanner
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size: string;
    type: string;
    presetKey?: "apk" | "pdf_phish" | "safe_bill";
  } | null>(null);
  const [isScanningFile, setIsScanningFile] = useState(false);
  const [fileResult, setFileResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Feature 3: URL
  const [urlText, setUrlText] = useState("");
  const [isScanningUrl, setIsScanningUrl] = useState(false);
  const [urlResult, setUrlResult] = useState<AnalysisResult | null>(null);

  // Feature 3: Payment History State
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([
    {
      id: "tx-1",
      payeeName: "Aarav Sharma",
      vpa: "aarav.sharma@okhdfcbank",
      amount: 500,
      type: "debit",
      date: "Today, 19:40",
      refId: "UPI/4291884",
      status: "verified",
      riskScore: 8,
      riskFactor: "safe",
      riskBreakdown: [
        { factor: "Payee Trust", level: "safe", detail: "Trusted contact · 14 past transfers" },
        { factor: "Velocity Anomaly", level: "safe", detail: "Standard daytime routine" },
        { factor: "Device State", level: "safe", detail: "Clean session · Zero screen sharing" },
      ],
    },
    {
      id: "tx-2",
      payeeName: "QuickPrize Reward Desk",
      vpa: "claim-lottery99@ybl",
      amount: 1999,
      type: "debit",
      date: "Yesterday, 14:15",
      refId: "UPI/8842109",
      status: "flagged",
      riskScore: 92,
      riskFactor: "dangerous",
      riskBreakdown: [
        { factor: "Lottery & Phishing", level: "danger", detail: "Advance-fee cashback extortion trap" },
        { factor: "VPA Age & Rep", level: "danger", detail: "Created < 48 hrs ago · 12 citizen flags" },
        { factor: "Mule Topology", level: "warning", detail: "Immediate burst-out fund siphon detected" },
      ],
    },
    {
      id: "tx-3",
      payeeName: "BESCOM Electricity",
      vpa: "bescom.pay@sbi",
      amount: 1240,
      type: "debit",
      date: "24 Sep, 11:20",
      refId: "UPI/7162940",
      status: "verified",
      riskScore: 14,
      riskFactor: "safe",
      riskBreakdown: [
        { factor: "Biller Verification", level: "safe", detail: "Registered BBPS government utility biller" },
        { factor: "Consumer Match", level: "safe", detail: "Valid recurrent monthly cycle" },
      ],
    },
    {
      id: "tx-4",
      payeeName: "Freelance UI Payout",
      vpa: "techcorp.india@icici",
      amount: 14500,
      type: "credit",
      date: "22 Sep, 16:05",
      refId: "UPI/3901284",
      status: "verified",
      riskScore: 18,
      riskFactor: "safe",
      riskBreakdown: [
        { factor: "Originating Source", level: "safe", detail: "Verified ICICI corporate CMS gateway" },
        { factor: "Direction Vector", level: "safe", detail: "Inward credit poses zero debit risk" },
      ],
    },
    {
      id: "tx-5",
      payeeName: "FastReturns Crypto Desk",
      vpa: "fxreturns.desk@okaxis",
      amount: 4500,
      type: "debit",
      date: "21 Sep, 22:40",
      refId: "UPI/5189201",
      status: "flagged",
      riskScore: 68,
      riskFactor: "suspicious",
      riskBreakdown: [
        { factor: "Off-Hour Velocity", level: "warning", detail: "Initiated at 22:40 outside normal profile" },
        { factor: "Payee Classification", level: "warning", detail: "Unregulated high-risk trading node" },
        { factor: "Behavioral Jitter", level: "warning", detail: "Rapid authorization without verification" },
      ],
    },
  ]);
  const [paymentFilter, setPaymentFilter] = useState<"all" | "flagged" | "verified">("all");

  // Per-payment expanded state and dedicated reporting state
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [reportingTxId, setReportingTxId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>("Fake Prize / Cashback Trap");
  const [reportNote, setReportNote] = useState<string>("");

  // Sync incoming transactions from the live simulator
  React.useEffect(() => {
    const handleMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === "INTERLOC_NEW_TRANSACTION" && e.data.tx) {
        const tx = e.data.tx;
        const dec = e.data.decision || e.data.detail?.decision;
        const fraudProb = Number(e.data.detail?.fraud_prob ?? 0);
        const isBlock = dec === "BLOCK" || fraudProb >= 0.70;
        const isHold = dec === "SOFT_HOLD" || dec === "HOLD" || (fraudProb >= 0.35 && fraudProb < 0.70);
        const riskFactor: "safe" | "suspicious" | "dangerous" = isBlock
          ? "dangerous"
          : isHold
          ? "suspicious"
          : "safe";
        const riskScore = Math.round(
          (fraudProb || (isBlock ? 0.92 : isHold ? 0.58 : 0.08)) * 100
        );

        const newHistoryItem: PaymentHistoryItem = {
          id: tx.id || `tx-${Date.now()}`,
          payeeName: tx.title || "Payment Recipient",
          vpa: `${(tx.title || "recipient").toLowerCase().replace(/[^a-z0-9]/g, "")}@upi`,
          amount: Math.abs(e.data.detail?.amount || tx.amount || 0),
          type: "debit",
          date: "Just now",
          refId: tx.refId || `ECL-${Date.now()}`,
          status: isBlock || isHold ? "flagged" : "verified",
          riskScore,
          riskFactor,
          riskBreakdown: [
            {
              factor: "In-Flight Decision",
              level: isBlock ? "danger" : isHold ? "warning" : "safe",
              detail: `Decision: ${e.data.decision} (${riskScore}/100)`,
            },
            {
              factor: "Payee Node",
              level: isBlock ? "danger" : "safe",
              detail: isBlock ? "Flagged high-risk destination" : "Standard verified route",
            },
          ],
        };
        setPaymentHistory((prev) => [newHistoryItem, ...prev]);
        setExpandedTxId(newHistoryItem.id);
      }
    };
    window.addEventListener("message", handleMsg);
    return () => window.removeEventListener("message", handleMsg);
  }, []);

  // Quick preset fills
  const setSampleMessage = (type: "kyc" | "upi" | "otp") => {
    if (type === "kyc") {
      setMessageText(
        "SBI Notice: Your net banking is suspended due to pending KYC. Update PAN card now to avoid penalty: http://sbi-kyc-verify.xyz"
      );
    } else if (type === "upi") {
      setMessageText(
        "Congratulations! You won ₹3,500 cashback reward from PhonePe. Enter your UPI PIN on the link to claim to your account: http://cashback-reward.live"
      );
    } else {
      setMessageText(
        "Your OTP for ₹1,299 payment on Flipkart with HDFC Card ending 3012 is 749102. Valid for 5 mins. Do not share with anyone."
      );
    }
    setMessageResult(null);
  };

  const setSampleFile = (type: "apk" | "pdf_phish" | "safe_bill") => {
    if (type === "apk") {
      setSelectedFile({
        name: "FakePay_v3.2_update.apk",
        size: "18.4 MB",
        type: "Android Application Package",
        presetKey: "apk",
      });
    } else if (type === "pdf_phish") {
      setSelectedFile({
        name: "SBI_Reward_Redeem_Notice.pdf",
        size: "1.2 MB",
        type: "PDF Document",
        presetKey: "pdf_phish",
      });
    } else {
      setSelectedFile({
        name: "Electricity_Bill_Sept2026.pdf",
        size: "640 KB",
        type: "PDF Document",
        presetKey: "safe_bill",
      });
    }
    setFileResult(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const sizeStr =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;
      setSelectedFile({
        name: file.name,
        size: sizeStr,
        type: file.type || "Document / Package",
      });
      setFileResult(null);
    }
  };

  const runFileScan = () => {
    if (!selectedFile) return;
    setIsScanningFile(true);
    setFileResult(null);

    setTimeout(() => {
      setIsScanningFile(false);
      const fileName = selectedFile.name.toLowerCase();
      const isApk =
        fileName.endsWith(".apk") ||
        selectedFile.presetKey === "apk" ||
        fileName.includes("fakepay");
      const isPdfPhish =
        fileName.includes("reward") ||
        fileName.includes("redeem") ||
        selectedFile.presetKey === "pdf_phish" ||
        fileName.includes("kyc");

      if (isApk) {
        setFileResult({
          verdict: "dangerous",
          tag: "Trojanized APK",
          title: "Malicious Banking Overlay Trojan",
          summary:
            "Static bytecode disassembly identifies hidden accessibility abuse, background SMS interception hooks, and an unauthorized overlay targeting UPI apps.",
          recommendation:
            "Critical Threat! Do NOT install or sideload this package. Delete immediately and check device permissions.",
          signals: [
            { label: "Permissions", value: "BIND_ACCESSIBILITY, READ_SMS (High Risk)", level: "danger" },
            { label: "Code Integrity", value: "Untrusted self-signed debug cert", level: "danger" },
            { label: "Overlay Vectors", value: "Simulates GPay & PhonePe login windows", level: "danger" },
          ],
        });
      } else if (isPdfPhish) {
        setFileResult({
          verdict: "suspicious",
          tag: "Phishing PDF Payload",
          title: "Weaponized Phishing Document",
          summary:
            "Document contains hidden redirection URIs, disguised payment QR codes, and social engineering triggers attempting credential capture.",
          recommendation:
            "Do not scan QR codes or click embedded hyperlinks inside this document.",
          signals: [
            { label: "Embedded Links", value: "2 suspicious shortlinks found", level: "warning" },
            { label: "Visual Deception", value: "Spoofed institutional bank seals", level: "warning" },
            { label: "QR Payload", value: "UPI collect intent to unverified VPA", level: "danger" },
          ],
        });
      } else {
        setFileResult({
          verdict: "safe",
          tag: "Clean File",
          title: "Digitally Signed Document",
          summary:
            "No executable payload, hidden macros, or obfuscated hyperlinks detected. Entropy levels correspond to standard document compression.",
          recommendation:
            "Legitimate document. Safe to open and view.",
          signals: [
            { label: "AV Heuristics", value: "Clean (0 / 68 security vendors)", level: "safe" },
            { label: "Embedded Scripts", value: "None detected (clean stream)", level: "safe" },
            { label: "Structural Entropy", value: "Standard document ratio", level: "safe" },
          ],
        });
      }
    }, 750);
  };

  const setSampleUrl = (type: "phish" | "unverified" | "legit") => {
    if (type === "phish") {
      setUrlText("http://sbi-login-kyc-update.xyz/auth");
    } else if (type === "unverified") {
      setUrlText("http://gpay-scratch-rewards99.online");
    } else {
      setUrlText("https://www.hdfcbank.com");
    }
    setUrlResult(null);
  };

  const runMessageScan = () => {
    if (!messageText.trim()) return;
    setIsScanningMessage(true);
    setMessageResult(null);

    setTimeout(() => {
      setIsScanningMessage(false);
      const lower = messageText.toLowerCase();

      if (lower.includes(".xyz") || lower.includes("suspended") || lower.includes("pan")) {
        setMessageResult({
          verdict: "dangerous",
          tag: "Bank Impersonation",
          title: "State Bank of India Phishing SMS",
          summary:
            "This communication spoofs official banking alert formats to extract personal PAN and authentication credentials via an unverified external link.",
          recommendation:
            "Delete immediately. Do not tap the link or provide banking credentials.",
          signals: [
            { label: "Target Entity", value: "State Bank of India (Spoofed)", level: "danger" },
            { label: "Destination URL", value: "sbi-kyc-verify.xyz", level: "danger" },
            { label: "Coercion Factor", value: "Threat of immediate account suspension", level: "danger" },
          ],
        });
      } else if (lower.includes("upi pin") || lower.includes("cashback") || lower.includes("won")) {
        setMessageResult({
          verdict: "suspicious",
          tag: "Reverse UPI Fraud",
          title: "UPI Collect Request Masked as Reward",
          summary:
            "Prompts the recipient to enter a UPI PIN to receive funds. In UPI protocol, entering a PIN always authorizes an outgoing transfer.",
          recommendation:
            "Never input your UPI PIN to claim or receive money.",
          signals: [
            { label: "Mechanism", value: "Unauthorized Collect Request", level: "danger" },
            { label: "Lure Type", value: "Unsolicited reward / cashback claim", level: "warning" },
            { label: "Host Domain", value: "cashback-reward.live", level: "warning" },
          ],
        });
      } else {
        setMessageResult({
          verdict: "safe",
          tag: "Transactional Alert",
          title: "Verified Bank OTP Notification",
          summary:
            "Standard regulatory banking authentication message dispatched through registered telecommunications gateways.",
          recommendation:
            "Safe to proceed if this payment was initiated by you.",
          signals: [
            { label: "Header Registry", value: "Authorized Banking Sender", level: "safe" },
            { label: "Hyperlinks", value: "Zero external links", level: "safe" },
            { label: "Compliance", value: "Regulatory safety disclaimer included", level: "safe" },
          ],
        });
      }
    }, 700);
  };

  const runUrlScan = () => {
    if (!urlText.trim()) return;
    setIsScanningUrl(true);
    setUrlResult(null);

    setTimeout(() => {
      setIsScanningUrl(false);
      const lower = urlText.toLowerCase();

      if (lower.includes(".xyz") || lower.includes("login") || lower.includes("sbi")) {
        setUrlResult({
          verdict: "dangerous",
          tag: "Credential Harvester",
          title: "Fraudulent Bank Login Replica",
          summary:
            "Domain was registered recently with homoglyphic character substitution imitating official banking interfaces. Flagged across threat feeds.",
          recommendation:
            "Do not navigate to this address or submit authentication credentials.",
          signals: [
            { label: "Domain Age", value: "3 days active", level: "danger" },
            { label: "Typo-squatting", value: "Simulates onlinesbi.sbi", level: "danger" },
            { label: "Threat Database", value: "Listed in global phishing blocklists", level: "danger" },
          ],
        });
      } else if (lower.includes(".online") || lower.includes("rewards")) {
        setUrlResult({
          verdict: "suspicious",
          tag: "Unverified Portal",
          title: "Unaccredited Promotional Gateway",
          summary:
            "Domain leverages misleading trademark keywords without valid enterprise verification or registered payment gateway certification.",
          recommendation:
            "Exercise caution. Do not connect payment wallets or enter OTPs.",
          signals: [
            { label: "Domain Authority", value: "Low reputation score", level: "warning" },
            { label: "URL Construction", value: "Keyword-stuffed subdomain", level: "warning" },
            { label: "SSL Registration", value: "Domain-validated only", level: "warning" },
          ],
        });
      } else {
        setUrlResult({
          verdict: "safe",
          tag: "Verified Institution",
          title: "Official Banking Web Server",
          summary:
            "Verified enterprise infrastructure utilizing Extended Validation SSL and established institutional domain continuity.",
          recommendation:
            "Authentic domain. Safe for financial operations.",
          signals: [
            { label: "Domain Continuity", value: "25+ years trusted history", level: "safe" },
            { label: "Identity Certificate", value: "Extended Validation (EV) Verified", level: "safe" },
            { label: "Reputation Engine", value: "Zero security flags", level: "safe" },
          ],
        });
      }
    }, 650);
  };

  // Dedicated Per-Payment Report Handlers
  const handleToggleExpand = (id: string) => {
    setExpandedTxId((prev) => (prev === id ? null : id));
    if (reportingTxId !== id) {
      setReportingTxId(null);
    }
  };

  const handleOpenInlineReport = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedTxId(id);
    setReportingTxId(id);
    setReportNote("");
    setReportReason("Fake Prize / Cashback Trap");
  };

  const handleReportPayment = (id: string, reason: string, note?: string) => {
    const incidentId = `CR-${Math.floor(10000 + Math.random() * 90000)}`;
    setPaymentHistory((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isReported: true,
              status: "flagged",
              riskFactor: "dangerous",
              riskScore: 98,
              reportIncidentId: incidentId,
              reportedCategory: reason,
              reportedNotes: note || "",
              riskBreakdown: [
                {
                  factor: "Citizen Threat Report",
                  level: "danger",
                  detail: `Reported as ${reason} (#${incidentId})`,
                },
                ...(item.riskBreakdown || []),
              ],
            }
          : item
      )
    );
    setReportingTxId(null);
  };

  const handleWithdrawReport = (id: string) => {
    setPaymentHistory((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isReported: false,
              status: "verified",
              riskFactor: "safe",
              riskScore: 12,
              reportIncidentId: undefined,
              reportedCategory: undefined,
              reportedNotes: undefined,
              riskBreakdown: item.riskBreakdown?.filter(
                (r) => r.factor !== "Citizen Threat Report"
              ),
            }
          : item
      )
    );
  };

  return (
    <main className="relative mx-auto w-full max-w-md min-h-dvh flex flex-col bg-[#05070e] text-white select-none pb-10 overflow-x-hidden">
      {/* Subtle top ambient glow */}
      <div className="absolute top-0 right-0 w-[260px] h-[260px] bg-blue-600/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-20 w-full pt-[74px] pb-4 px-5 flex items-center justify-between bg-gradient-to-b from-[#05070e] via-[#05070e]/70 to-transparent backdrop-blur-md sticky top-0 pointer-events-auto">
        <Image
          src="/interloc_logo.png"
          alt="Interloc"
          width={160}
          height={44}
          className="h-[34px] sm:h-[36px] w-auto object-contain -ml-1"
          priority
        />
      </header>

      {/* Content Container */}
      <div className="w-full px-5 pt-6 space-y-5">
        {/* Title Section */}
        <div>
          <h1 className="text-[23px] font-semibold tracking-tight text-white">
            Security Scanner
          </h1>
          <p className="text-[13px] text-neutral-400 mt-1 leading-normal font-normal">
            Real-time fraud inspection for incoming messages, files, domains & UPI transfers.
          </p>
        </div>

        {/* Minimal Segmented Switcher */}
        <div className="grid grid-cols-4 p-1 rounded-2xl bg-white/[0.035] border border-white/[0.07] backdrop-blur-xl">
          <button
            onClick={() => setActiveTab("message")}
            className={`relative py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "message" ? "text-white font-semibold" : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            {activeTab === "message" && (
              <motion.div
                layoutId="activeTabBadge"
                className="absolute inset-0 rounded-xl bg-white/[0.09] border border-white/[0.12] shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <MessageSquare className="w-3.5 h-3.5 relative z-10 shrink-0" />
            <span className="relative z-10 whitespace-nowrap">Message</span>
          </button>

          <button
            onClick={() => setActiveTab("file")}
            className={`relative py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "file" ? "text-white font-semibold" : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            {activeTab === "file" && (
              <motion.div
                layoutId="activeTabBadge"
                className="absolute inset-0 rounded-xl bg-white/[0.09] border border-white/[0.12] shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <FileText className="w-3.5 h-3.5 relative z-10 shrink-0" />
            <span className="relative z-10 whitespace-nowrap">File</span>
          </button>

          <button
            onClick={() => setActiveTab("url")}
            className={`relative py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "url" ? "text-white font-semibold" : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            {activeTab === "url" && (
              <motion.div
                layoutId="activeTabBadge"
                className="absolute inset-0 rounded-xl bg-white/[0.09] border border-white/[0.12] shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <Globe className="w-3.5 h-3.5 relative z-10 shrink-0" />
            <span className="relative z-10 whitespace-nowrap">Link</span>
          </button>

          <button
            onClick={() => setActiveTab("payment")}
            className={`relative py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "payment" ? "text-white font-semibold" : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            {activeTab === "payment" && (
              <motion.div
                layoutId="activeTabBadge"
                className="absolute inset-0 rounded-xl bg-white/[0.09] border border-white/[0.12] shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <CreditCard className="w-3.5 h-3.5 relative z-10 shrink-0" />
            <span className="relative z-10 whitespace-nowrap">Payment</span>
          </button>
        </div>

        {/* Feature 1: Message Classifier */}
        {activeTab === "message" && (
          <motion.div
            key="tab-message"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="relative rounded-[26px] bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-white/[0.08] p-4.5 sm:p-5 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] overflow-hidden space-y-4">
              {/* Subtle top glow line */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent pointer-events-none" />

              {/* Context header row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[12px] font-medium text-neutral-300">
                    SMS & Chat Inspection
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {messageText && (
                    <button
                      type="button"
                      onClick={() => {
                        setMessageText("");
                        setMessageResult(null);
                      }}
                      className="px-2 py-1 rounded-lg text-[11px] text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        if (text) setMessageText(text);
                      } catch {
                        setSampleMessage("kyc");
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 text-[11.5px] font-medium border border-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                  >
                    <Clipboard className="w-3 h-3" />
                    <span>Paste</span>
                  </button>
                </div>
              </div>

              {/* Text Input Surface */}
              <div className="relative rounded-2xl bg-black/35 border border-white/[0.07] focus-within:border-blue-500/50 focus-within:bg-black/50 transition-all p-3.5">
                <textarea
                  ref={messageTextareaRef}
                  value={messageText}
                  onChange={(e) => {
                    setMessageText(e.target.value);
                    if (messageResult) setMessageResult(null);
                  }}
                  placeholder="Paste suspicious SMS, Telegram, or WhatsApp message to verify..."
                  className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500/80 focus:outline-none resize-none leading-relaxed min-h-[96px] max-h-[220px] overflow-y-auto overflow-x-hidden break-words [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.2)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent transition-[height] duration-150"
                  style={{ minHeight: "96px", maxHeight: "220px" }}
                />
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.04] text-[10.5px] text-neutral-500">
                  <span>Zero-logging secure scan</span>
                  <span>{messageText.length} chars</span>
                </div>
              </div>


              {/* Action Button */}
              <button
                disabled={isScanningMessage || !messageText.trim()}
                onClick={runMessageScan}
                className={`w-full h-12 rounded-2xl font-medium text-[14px] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] ${
                  !messageText.trim()
                    ? "bg-white/[0.04] border border-white/[0.06] text-neutral-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:shadow-[0_0_32px_rgba(37,99,235,0.6)]"
                }`}
              >
                {isScanningMessage ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-white" />
                    <span>Analyzing message patterns...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Message</span>
                  </>
                )}
              </button>
            </div>

            {/* Scan Verdict */}
            {messageResult && <CleanResultCard result={messageResult} />}
          </motion.div>
        )}

        {/* Feature 2: File Inspector */}
        {activeTab === "file" && (
          <motion.div
            key="tab-file"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="relative rounded-[26px] bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-white/[0.08] p-4.5 sm:p-5 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] overflow-hidden space-y-4">
              {/* Subtle top glow line */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent pointer-events-none" />

              {/* Context header row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[12px] font-medium text-neutral-300">
                    APK & File Threat Inspection
                  </span>
                </div>

                {selectedFile && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setFileResult(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="px-2 py-1 rounded-lg text-[11px] text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              {/* Hidden Native File Input */}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".apk,.pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
                onChange={handleFileChange}
              />

              {/* Dropzone / Upload area */}
              {!selectedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      const file = e.dataTransfer.files[0];
                      const sizeStr =
                        file.size > 1024 * 1024
                          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                          : `${Math.round(file.size / 1024)} KB`;
                      setSelectedFile({
                        name: file.name,
                        size: sizeStr,
                        type: file.type || "Document / Package",
                      });
                      setFileResult(null);
                    }
                  }}
                  className="group relative rounded-2xl bg-black/35 border border-dashed border-white/[0.12] hover:border-blue-500/50 hover:bg-black/50 transition-all p-5 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-2.5 group-hover:scale-105 transition-transform">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-neutral-200">
                    Upload APK, PDF, or Document
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Drag and drop or tap to browse file (max 50 MB)
                  </p>
                </div>
              ) : (
                <div className="relative rounded-2xl bg-black/40 border border-white/[0.1] p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-xs font-semibold text-white truncate max-w-[210px]">
                        {selectedFile.name}
                      </p>
                      <p className="text-[10.5px] text-neutral-400 mt-0.5">
                        {selectedFile.size} • {selectedFile.type}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-medium text-blue-400 hover:text-blue-300 px-2 py-1 rounded bg-blue-500/10 hover:bg-blue-500/20 transition-colors cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              )}

              {/* Sample file presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-neutral-500 mr-1">Presets:</span>
                <button
                  type="button"
                  onClick={() => setSampleFile("apk")}
                  className="px-2 py-1 rounded-lg bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.06] text-[11px] text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center gap-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                  FakePay.apk
                </button>
                <button
                  type="button"
                  onClick={() => setSampleFile("pdf_phish")}
                  className="px-2 py-1 rounded-lg bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.06] text-[11px] text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center gap-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  Reward_Claim.pdf
                </button>
                <button
                  type="button"
                  onClick={() => setSampleFile("safe_bill")}
                  className="px-2 py-1 rounded-lg bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.06] text-[11px] text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center gap-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Utility_Bill.pdf
                </button>
              </div>

              {/* Action Button */}
              <button
                disabled={isScanningFile || !selectedFile}
                onClick={runFileScan}
                className={`w-full h-12 rounded-2xl font-medium text-[14px] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] ${
                  !selectedFile
                    ? "bg-white/[0.04] border border-white/[0.06] text-neutral-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:shadow-[0_0_32px_rgba(37,99,235,0.6)]"
                }`}
              >
                {isScanningFile ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-white" />
                    <span>Analyzing file heuristics & bytecode...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    <span>Inspect File</span>
                  </>
                )}
              </button>
            </div>

            {/* Scan Verdict */}
            {fileResult && <CleanResultCard result={fileResult} />}
          </motion.div>
        )}

        {/* Feature 3: URL Checker */}
        {activeTab === "url" && (
          <motion.div
            key="tab-url"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="relative rounded-[26px] bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-white/[0.08] p-4.5 sm:p-5 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] overflow-hidden space-y-4">
              {/* Subtle top glow line */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent pointer-events-none" />

              {/* Context header row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[12px] font-medium text-neutral-300">
                    Link & Domain Inspection
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {urlText && (
                    <button
                      type="button"
                      onClick={() => {
                        setUrlText("");
                        setUrlResult(null);
                      }}
                      className="px-2 py-1 rounded-lg text-[11px] text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        if (text) setUrlText(text);
                      } catch {
                        setSampleUrl("phish");
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 text-[11.5px] font-medium border border-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                  >
                    <Clipboard className="w-3 h-3" />
                    <span>Paste</span>
                  </button>
                </div>
              </div>

              {/* URL Input Field */}
              <div className="relative rounded-2xl bg-black/35 border border-white/[0.07] focus-within:border-blue-500/50 focus-within:bg-black/50 transition-all p-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-neutral-500 text-xs font-mono select-none">
                    https://
                  </span>
                  <input
                    type="text"
                    value={urlText.replace(/^https?:\/\//i, "")}
                    onChange={(e) => {
                      setUrlText(e.target.value ? `https://${e.target.value.replace(/^https?:\/\//i, "")}` : "");
                      if (urlResult) setUrlResult(null);
                    }}
                    placeholder="example.com/payment-claim"
                    className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500/80 focus:outline-none font-mono text-xs"
                  />
                </div>
              </div>


              {/* Action Button */}
              <button
                disabled={isScanningUrl || !urlText.trim()}
                onClick={runUrlScan}
                className={`w-full h-12 rounded-2xl font-medium text-[14px] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] ${
                  !urlText.trim()
                    ? "bg-white/[0.04] border border-white/[0.06] text-neutral-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white shadow-[0_0_24px_rgba(37,99,235,0.4)] hover:shadow-[0_0_32px_rgba(37,99,235,0.6)]"
                }`}
              >
                {isScanningUrl ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-white" />
                    <span>Inspecting link security...</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    <span>Verify Link</span>
                  </>
                )}
              </button>
            </div>

            {/* Scan Verdict */}
            {urlResult && <CleanResultCard result={urlResult} />}
          </motion.div>
        )}

        {/* Feature 3: Payment History */}
        {activeTab === "payment" && (
          <motion.div
            key="tab-payment"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            {/* Payment & Transfer History with Per-Payment Risk & Reporting */}
            <div className="relative rounded-[26px] bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-white/[0.08] p-4.5 sm:p-5 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)] overflow-hidden space-y-4">
              {/* Header row (No global report button - each payment has its own report system) */}
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-7 h-7 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-neutral-300 shrink-0">
                    <History className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[13px] font-medium text-white block truncate whitespace-nowrap">
                      Payment History
                    </span>
                    <span className="text-[11px] text-neutral-400 font-mono block truncate whitespace-nowrap">
                      {paymentHistory.length} transactions recorded · Tap to inspect
                    </span>
                  </div>
                </div>
              </div>

              {/* Minimalist Filter Pills */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/[0.06] text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentFilter("all")}
                  className={`flex-1 py-1 px-1 rounded-lg text-center font-medium transition-all cursor-pointer whitespace-nowrap text-[11.5px] ${
                    paymentFilter === "all"
                      ? "bg-white/[0.12] text-white shadow-sm"
                      : "text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  All ({paymentHistory.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentFilter("flagged")}
                  className={`flex-1 py-1 px-1 rounded-lg text-center font-medium transition-all cursor-pointer whitespace-nowrap text-[11.5px] ${
                    paymentFilter === "flagged"
                      ? "bg-white/[0.12] text-white shadow-sm"
                      : "text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  Flagged ({paymentHistory.filter((p) => p.status === "flagged" || p.isReported || p.riskFactor === "dangerous").length})
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentFilter("verified")}
                  className={`flex-1 py-1 px-1 rounded-lg text-center font-medium transition-all cursor-pointer whitespace-nowrap text-[11.5px] ${
                    paymentFilter === "verified"
                      ? "bg-white/[0.12] text-white shadow-sm"
                      : "text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  Verified ({paymentHistory.filter((p) => p.status === "verified" && !p.isReported && p.riskFactor === "safe").length})
                </button>
              </div>

              {/* Transaction List with Expandable Cards */}
              <div className="space-y-2">
                {paymentHistory
                  .filter((item) => {
                    if (paymentFilter === "flagged") {
                      return item.status === "flagged" || item.isReported || item.riskFactor === "dangerous" || item.riskFactor === "suspicious";
                    }
                    if (paymentFilter === "verified") {
                      return item.status === "verified" && !item.isReported && item.riskFactor === "safe";
                    }
                    return true;
                  })
                  .map((item) => {
                    const isExpanded = expandedTxId === item.id;
                    const isReporting = reportingTxId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-2xl transition-all ${
                          isExpanded
                            ? "bg-black/55 border border-white/[0.14] shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
                            : "bg-black/30 border border-white/[0.06] hover:border-white/[0.12]"
                        }`}
                      >
                        {/* Clickable Header Row to Expand/Collapse */}
                        <div
                          onClick={() => handleToggleExpand(item.id)}
                          className="cursor-pointer select-none space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-neutral-300 shrink-0">
                                {item.status === "flagged" || item.isReported || item.riskFactor === "dangerous" ? (
                                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                                ) : item.riskFactor === "suspicious" ? (
                                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                                ) : item.type === "credit" ? (
                                  <ArrowDownLeft className="w-4 h-4 text-neutral-300 shrink-0" />
                                ) : (
                                  <ArrowUpRight className="w-4 h-4 text-neutral-300 shrink-0" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="text-[13px] font-medium text-white truncate block whitespace-nowrap">
                                  {item.payeeName}
                                </span>
                                <span className="text-[11px] font-mono text-neutral-400 truncate block whitespace-nowrap">
                                  {item.vpa}
                                </span>
                              </div>
                            </div>

                            {/* Amount & Date */}
                            <div className="text-right shrink-0">
                              <span className="text-[13px] font-semibold text-white block whitespace-nowrap">
                                {item.type === "credit" ? "+" : "-"} ₹{item.amount.toLocaleString()}
                              </span>
                              <span className="text-[10px] text-neutral-500 block whitespace-nowrap">
                                {item.date}
                              </span>
                            </div>
                          </div>

                          {/* Status summary row + Quick report action */}
                          <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between text-xs gap-2">
                            <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                              <span className="flex items-center gap-1.5 text-neutral-400 text-[11px] whitespace-nowrap shrink-0">
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    item.isReported
                                      ? "bg-rose-400"
                                      : item.riskFactor === "dangerous"
                                      ? "bg-rose-400"
                                      : item.riskFactor === "suspicious"
                                      ? "bg-amber-400"
                                      : "bg-emerald-400"
                                  }`}
                                />
                                <span className="whitespace-nowrap capitalize">
                                  {item.isReported
                                    ? "Reported Scam"
                                    : item.riskFactor === "dangerous"
                                    ? "Dangerous Anomaly"
                                    : item.riskFactor === "suspicious"
                                    ? "Suspicious Hold"
                                    : "Verified Safe"}
                                </span>
                              </span>
                              <span className="text-neutral-600 shrink-0">·</span>
                              <span className="text-[10.5px] font-mono text-neutral-500 truncate whitespace-nowrap">
                                {item.refId}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {!item.isReported ? (
                                <button
                                  type="button"
                                  onClick={(e) => handleOpenInlineReport(item.id, e)}
                                  className="px-2 py-0.5 rounded-md text-[11px] font-medium text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                >
                                  <Flag className="w-3 h-3 text-neutral-400 shrink-0" />
                                  <span className="whitespace-nowrap">Report</span>
                                </button>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-500/15 text-rose-300 border border-rose-500/25 flex items-center gap-1">
                                  <ShieldAlert className="w-2.5 h-2.5 text-rose-400" />
                                  <span>Reported</span>
                                </span>
                              )}
                              <ChevronDown
                                className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                                  isExpanded ? "rotate-180 text-white" : ""
                                }`}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Expanded Area for this specific payment */}
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="pt-3.5 mt-3 border-t border-white/[0.08] space-y-3.5"
                          >
                            {/* Risk Assessment: Score & 3-Options Risk Factor */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-[11.5px] font-medium text-neutral-300 flex items-center gap-1.5">
                                  <Shield className="w-3.5 h-3.5 text-neutral-400" />
                                  Risk Assessment & Score
                                </span>
                                <span className="text-[11.5px] font-mono text-neutral-300">
                                  Score:{" "}
                                  <span
                                    className={`font-semibold ${
                                      item.riskFactor === "safe"
                                        ? "text-emerald-400"
                                        : item.riskFactor === "suspicious"
                                        ? "text-amber-400"
                                        : "text-rose-400"
                                    }`}
                                  >
                                    {item.riskScore}
                                  </span>{" "}
                                  <span className="text-neutral-500">/ 100</span>
                                </span>
                              </div>

                              {/* 3-Option Risk Factor Indicator: Safe, Suspicious, Dangerous */}
                              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/60 border border-white/[0.06]">
                                {/* Safe Option */}
                                <div
                                  className={`py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1.5 transition-all ${
                                    item.riskFactor === "safe"
                                      ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                                      : "opacity-35 text-neutral-400"
                                  }`}
                                >
                                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                                  <span className="text-[11px] capitalize">Safe</span>
                                </div>

                                {/* Suspicious Option */}
                                <div
                                  className={`py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1.5 transition-all ${
                                    item.riskFactor === "suspicious"
                                      ? "bg-amber-500/20 border border-amber-500/40 text-amber-300 font-semibold shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                                      : "opacity-35 text-neutral-400"
                                  }`}
                                >
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                                  <span className="text-[11px] capitalize">Suspicious</span>
                                </div>

                                {/* Dangerous Option */}
                                <div
                                  className={`py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1.5 transition-all ${
                                    item.riskFactor === "dangerous"
                                      ? "bg-rose-500/20 border border-rose-500/40 text-rose-300 font-semibold shadow-[0_0_12px_rgba(244,63,94,0.15)]"
                                      : "opacity-35 text-neutral-400"
                                  }`}
                                >
                                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                                  <span className="text-[11px] capitalize">Dangerous</span>
                                </div>
                              </div>

                              {/* Visual Risk Gauge Meter */}
                              <div className="space-y-1 pt-0.5">
                                <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      item.riskFactor === "safe"
                                        ? "bg-emerald-500"
                                        : item.riskFactor === "suspicious"
                                        ? "bg-amber-500"
                                        : "bg-rose-500"
                                    }`}
                                    style={{ width: `${Math.max(item.riskScore, 6)}%` }}
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[9.5px] text-neutral-500 font-mono">
                                  <span>0 (Safe)</span>
                                  <span>50 (Suspicious)</span>
                                  <span>100 (Dangerous)</span>
                                </div>
                              </div>
                            </div>

                            {/* Heuristic Signals */}
                            {item.riskBreakdown && item.riskBreakdown.length > 0 && (
                              <div className="p-2.5 rounded-xl bg-white/[0.025] border border-white/[0.05] space-y-1.5">
                                <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 block mb-1">
                                  Telemetry Signals
                                </span>
                                {item.riskBreakdown.map((sig, sIdx) => (
                                  <div key={sIdx} className="flex items-center justify-between text-xs gap-2">
                                    <span className="text-neutral-300 text-[11px] truncate">{sig.factor}</span>
                                    <span
                                      className={`text-[10.5px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap shrink-0 ${
                                        sig.level === "safe"
                                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                          : sig.level === "warning"
                                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                      }`}
                                    >
                                      {sig.detail}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Dedicated Per-Payment Report System */}
                            <div className="pt-1">
                              {item.isReported ? (
                                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start justify-between gap-2.5">
                                  <div className="flex items-start gap-2">
                                    <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                                    <div className="text-xs">
                                      <span className="font-medium text-rose-300 block">
                                        Reported to ScamShield Registry
                                      </span>
                                      <span className="text-[11px] text-neutral-400 block mt-0.5">
                                        Incident #{item.reportIncidentId || "CR-48291"} · {item.reportedCategory || "Scam Payee"}
                                      </span>
                                      {item.reportedNotes && (
                                        <span className="text-[10.5px] text-neutral-500 block italic mt-1">
                                          &quot;{item.reportedNotes}&quot;
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleWithdrawReport(item.id)}
                                    className="px-2 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.12] text-neutral-300 hover:text-white text-[10.5px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95"
                                  >
                                    Withdraw
                                  </button>
                                </div>
                              ) : isReporting ? (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-3 rounded-xl bg-black/60 border border-white/[0.12] space-y-2.5 shadow-lg"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-white flex items-center gap-1.5">
                                      <Flag className="w-3.5 h-3.5 text-rose-400" />
                                      Report Scam for This Payment
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setReportingTxId(null)}
                                      className="text-neutral-400 hover:text-white p-1 rounded-md hover:bg-white/[0.08]"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>

                                  {/* Suspect Info Confirmation */}
                                  <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-between text-[11px] font-mono text-neutral-400">
                                    <span>Payee: <span className="text-white">{item.vpa}</span></span>
                                    <span>Amount: <span className="text-white font-semibold">₹{item.amount.toLocaleString()}</span></span>
                                  </div>

                                  {/* Pattern options */}
                                  <div className="space-y-1">
                                    <label className="text-[10.5px] font-medium text-neutral-400 block">
                                      Select Fraud Pattern
                                    </label>
                                    <div className="grid grid-cols-2 gap-1 text-[11px]">
                                      {[
                                        "Fake Prize / Lottery",
                                        "Impersonation / Police",
                                        "Electricity / KYC Cutoff",
                                        "Coerced Collect Request",
                                      ].map((cat) => (
                                        <button
                                          key={cat}
                                          type="button"
                                          onClick={() => setReportReason(cat)}
                                          className={`p-1.5 rounded-lg text-left truncate border transition-all cursor-pointer ${
                                            reportReason === cat
                                              ? "bg-rose-500/20 border-rose-500/40 text-rose-200 font-medium"
                                              : "bg-white/[0.03] border-white/[0.06] text-neutral-400 hover:text-white"
                                          }`}
                                        >
                                          {cat}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Optional Note */}
                                  <div>
                                    <input
                                      type="text"
                                      value={reportNote}
                                      onChange={(e) => setReportNote(e.target.value)}
                                      placeholder="Incident details / evidence (optional)"
                                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-[11px] text-white focus:outline-none focus:border-white/30"
                                    />
                                  </div>

                                  {/* Actions */}
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => setReportingTxId(null)}
                                      className="flex-1 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-neutral-400 hover:text-white text-xs font-medium cursor-pointer transition-all"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleReportPayment(item.id, reportReason, reportNote)}
                                      className="flex-1 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium flex items-center justify-center gap-1 shadow-sm cursor-pointer transition-all active:scale-95"
                                    >
                                      <ShieldAlert className="w-3.5 h-3.5" />
                                      <span>Submit Threat Report</span>
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => handleOpenInlineReport(item.id, e)}
                                  className="w-full py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-neutral-300 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.99]"
                                >
                                  <Flag className="w-3.5 h-3.5 text-neutral-400" />
                                  <span>Report This Payment for Scam</span>
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}

// Authentic, Enterprise-Grade Security Inspection Card
function CleanResultCard({ result }: { result: AnalysisResult }) {
  const getVerdictTheme = () => {
    switch (result.verdict) {
      case "dangerous":
        return {
          indicator: "bg-red-400",
          pill: "bg-red-500/10 text-red-300 border-red-500/20",
          icon: <ShieldX className="w-4 h-4 text-red-400" strokeWidth={1.75} />,
          label: "Threat Detected",
        };
      case "suspicious":
        return {
          indicator: "bg-amber-400",
          pill: "bg-amber-500/10 text-amber-300 border-amber-500/20",
          icon: <ShieldAlert className="w-4 h-4 text-amber-400" strokeWidth={1.75} />,
          label: "Suspicious Pattern",
        };
      case "safe":
      default:
        return {
          indicator: "bg-emerald-400",
          pill: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
          icon: <ShieldCheck className="w-4 h-4 text-emerald-400" strokeWidth={1.75} />,
          label: "Verified Authentic",
        };
    }
  };

  const theme = getVerdictTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-3xl bg-white/[0.03] border border-white/[0.08] p-5 backdrop-blur-xl space-y-4 shadow-xl"
    >
      {/* Status Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {theme.icon}
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium tracking-tight">
            <span className={`w-1.5 h-1.5 rounded-full ${theme.indicator}`} />
            <span>{theme.label}</span>
          </div>
        </div>

        <span className="text-[11px] font-mono text-neutral-400 px-2 py-0.5 rounded-md bg-white/[0.04]">
          {result.tag}
        </span>
      </div>

      {/* Main Title & Summary */}
      <div>
        <h4 className="text-[15px] font-medium text-white tracking-tight">{result.title}</h4>
        <p className="text-[13px] text-neutral-300 mt-1 leading-relaxed font-normal">
          {result.summary}
        </p>
      </div>

      {/* Structured Security Signals Table */}
      <div className="pt-3 border-t border-white/[0.06] space-y-2">
        <span className="text-[10.5px] uppercase tracking-wider text-neutral-400 font-medium block">
          Security Verification Audit
        </span>
        <div className="space-y-1.5">
          {result.signals.map((sig, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-2 px-3 rounded-xl bg-black/30 border border-white/[0.04] text-xs"
            >
              <span className="text-neutral-400 font-normal">{sig.label}</span>
              <span
                className={`font-mono text-[11px] px-2 py-0.5 rounded-md font-medium ${
                  sig.level === "danger"
                    ? "text-red-300 bg-red-500/10 border border-red-500/20"
                    : sig.level === "warning"
                    ? "text-amber-300 bg-amber-500/10 border border-amber-500/20"
                    : "text-emerald-300 bg-emerald-500/10 border border-emerald-500/20"
                }`}
              >
                {sig.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Action */}
      <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-start gap-2.5 text-xs">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0 mt-1.5" />
        <div>
          <span className="font-medium text-neutral-200 block mb-0.5">Recommended Action</span>
          <span className="text-neutral-400 leading-normal">{result.recommendation}</span>
        </div>
      </div>
    </motion.div>
  );
}
