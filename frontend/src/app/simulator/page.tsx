"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Shield,
  ShieldAlert,
  Check,
  ChevronDown,
  RotateCcw,
  Sliders,
  PhoneCall,
  Cast,
  Activity,
  UserX,
  Zap,
  ArrowUpRight,
  ArrowDownLeft,
  QrCode,
  History,
  Send,
  Home,
  Delete,
  Copy,
  Download,
  Filter,
  Bell,
  Sparkles,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import styles from "./simulator.module.css";

interface Contact {
  id: string;
  name: string;
  account: string;
  avatarColor: string;
  badge: string;
  category: string;
  riskNote?: string;
}

interface Transaction {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  amount: number;
  type: "received" | "sent" | "intercepted";
  category: string;
  refId: string;
}

interface DecisionResult {
  amount: number;
  recipientName: string;
  refId: string;
  date: string;
  mode: string;
  decision: "APPROVE" | "BLOCK" | "SOFT_HOLD";
  latency_ms?: number;
  fraud_prob?: number;
}

const CONTACTS: Contact[] = [
  {
    id: "r1",
    name: "Aarav Sharma",
    account: "9821362190",
    avatarColor: "#0284c7",
    badge: "🇮🇳",
    category: "Friend",
  },
  {
    id: "r2",
    name: "Priya Patel",
    account: "9874019283",
    avatarColor: "#8b5cf6",
    badge: "🇮🇳",
    category: "Colleague",
  },
  {
    id: "r3",
    name: "Rajesh Kumar (Flagged Acc)",
    account: "9832104519",
    avatarColor: "#e11d48",
    badge: "⚠️",
    category: "High Risk Beneficiary",
    riskNote: "Flagged High Risk Node",
  },
  {
    id: "r4",
    name: "Bescom Bengaluru",
    account: "9910482012",
    avatarColor: "#10b981",
    badge: "⚡",
    category: "Utility",
  },
  {
    id: "r5",
    name: "Ananya Iyer",
    account: "9811029384",
    avatarColor: "#f59e0b",
    badge: "🇮🇳",
    category: "Roommate",
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    title: "Freelance UI Payout",
    subtitle: "Received via UPI",
    date: "Today, 14:20",
    amount: 14500,
    type: "received",
    category: "Income",
    refId: "ECL-9482-TX",
  },
  {
    id: "tx-2",
    title: "Aarav Sharma",
    subtitle: "Dinner Split & Project Share",
    date: "Yesterday, 19:40",
    amount: -500,
    type: "sent",
    category: "Transfer",
    refId: "ECL-3912-TX",
  },
  {
    id: "tx-3",
    title: "JioFiber / Cloud Sub",
    subtitle: "Monthly Auto-Debit",
    date: "Sep 09, 10:15",
    amount: -299,
    type: "sent",
    category: "Subscription",
    refId: "ECL-7731-TX",
  },
  {
    id: "tx-4",
    title: "Yes Bank Flagged Acc #92",
    subtitle: "Soft-Held by Bank Interceptor",
    date: "Sep 08, 22:30",
    amount: -49500,
    type: "intercepted",
    category: "Flagged",
    refId: "ECL-0021-HOLD",
  },
];

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function UpiAppPage() {
  const [activeScreen, setActiveScreen] = useState<"send" | "home" | "receive" | "history">("home");
  const [balance, setBalance] = useState<number>(521098.31);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [amount, setAmount] = useState<string>("0");
  const [paymentMode, setPaymentMode] = useState<"UPI" | "IMPS" | "RTGS" | "NEFT">("UPI");
  const [selectedContact, setSelectedContact] = useState<Contact>(CONTACTS[0]);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [lastDecision, setLastDecision] = useState<DecisionResult | null>(null);
  const [showInsufficient, setShowInsufficient] = useState<boolean>(false);
  const [depositInput, setDepositInput] = useState<string>("");
  const [fundsToast, setFundsToast] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<"all" | "sent" | "received" | "intercepted">("all");
  const [copiedVpa, setCopiedVpa] = useState<boolean>(false);

  // Attack Vector / Threat injection state
  const [threats, setThreats] = useState({
    urgentCall: false,
    screenShare: false,
    typingJitter: false,
    muleNode: false,
    burstVelocity: false,
  });
  const [scenarioOpen, setScenarioOpen] = useState(false);
  const scenarioRef = useRef<HTMLDivElement>(null);

  const activeThreatCount = Object.values(threats).filter(Boolean).length;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (scenarioRef.current && !scenarioRef.current.contains(e.target as Node)) {
        setScenarioOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setScenarioOpen(false);
    };

    if (scenarioOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [scenarioOpen]);

  const toggleThreat = (key: keyof typeof threats) => {
    setThreats((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      window.parent?.postMessage({ type: "INTERLOC_THREATS_UPDATED", threats: updated }, "*");
      return updated;
    });
  };

  const applyPreset = (preset: "clean" | "call" | "screen" | "mule" | "burst" | "all") => {
    let nextThreats = { urgentCall: false, screenShare: false, typingJitter: false, muleNode: false, burstVelocity: false };
    switch (preset) {
      case "clean":
        nextThreats = { urgentCall: false, screenShare: false, typingJitter: false, muleNode: false, burstVelocity: false };
        break;
      case "call":
        nextThreats = { urgentCall: true, screenShare: false, typingJitter: true, muleNode: false, burstVelocity: false };
        break;
      case "screen":
        nextThreats = { urgentCall: false, screenShare: true, typingJitter: false, muleNode: false, burstVelocity: false };
        break;
      case "mule":
        nextThreats = { urgentCall: false, screenShare: false, typingJitter: false, muleNode: true, burstVelocity: false };
        break;
      case "burst":
        nextThreats = { urgentCall: false, screenShare: false, typingJitter: false, muleNode: false, burstVelocity: true };
        break;
      case "all":
        nextThreats = { urgentCall: true, screenShare: true, typingJitter: true, muleNode: true, burstVelocity: true };
        break;
    }
    setThreats(nextThreats);
    window.parent?.postMessage({ type: "INTERLOC_THREATS_UPDATED", threats: nextThreats, preset }, "*");
  };

  // Sync threats with parent window (e.g. /demo route scenario injector)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const scenarioParam = params.get("scenario") as "clean" | "call" | "screen" | "mule" | "burst" | "all" | null;
      if (scenarioParam && ["clean", "call", "screen", "mule", "burst", "all"].includes(scenarioParam)) {
        applyPreset(scenarioParam);
      }

      const handleMsg = (e: MessageEvent) => {
        if (!e.data) return;
        if (e.data.type === "INTERLOC_SET_THREATS" && e.data.threats) {
          setThreats(e.data.threats);
        } else if (e.data.type === "INTERLOC_APPLY_PRESET" && e.data.preset) {
          applyPreset(e.data.preset);
        }
      };

      window.addEventListener("message", handleMsg);
      window.parent?.postMessage({ type: "INTERLOC_SIMULATOR_READY" }, "*");

      return () => window.removeEventListener("message", handleMsg);
    }
  }, []);

  const formatINR = (val: number) =>
    "₹" +
    Math.abs(val).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getAmountStyle = (amt: string) => {
    const len = amt.length;
    if (len >= 8) return { fontSize: "1.75rem", cursorH: "1.55rem" };
    if (len >= 6) return { fontSize: "2.15rem", cursorH: "1.95rem" };
    if (len >= 5) return { fontSize: "2.45rem", cursorH: "2.25rem" };
    return { fontSize: "2.85rem", cursorH: "2.6rem" };
  };

  const handleKeyClick = (key: string) => {
    if (key === "backspace") {
      setAmount((prev) => (prev.length > 1 ? prev.slice(0, -1) : "0"));
    } else if (key === "000") {
      if (amount !== "0" && amount.length < 7) {
        setAmount((prev) => prev + "000");
      }
    } else {
      if (amount === "0") {
        setAmount(key);
      } else if (amount.length < 8) {
        setAmount((prev) => prev + key);
      }
    }
  };

  const handleCycleContact = () => {
    const currentIndex = CONTACTS.findIndex((c) => c.id === selectedContact.id);
    const nextIndex = (currentIndex + 1) % CONTACTS.length;
    setSelectedContact(CONTACTS[nextIndex]);
  };

  const handleAddFunds = (amt: number) => {
    if (amt <= 0) return;
    setBalance((prev) => prev + amt);
    const newTx: Transaction = {
      id: `tx-dep-${Date.now()}`,
      title: "Bank Account Deposit",
      subtitle: "Funds Credited via IMPS/UPI",
      date: "Just now",
      amount: amt,
      type: "received",
      category: "Income",
      refId: `ECL-${Math.floor(1000 + 9000 * Math.random())}-DEP`,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setFundsToast(`Added ₹${amt.toLocaleString("en-IN")} to account balance.`);
    setTimeout(() => setFundsToast(null), 3500);
  };

  const handleCopyVpa = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("nihal@fintech");
    }
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  const handleSendMoney = async () => {
    const numericAmount = parseFloat(amount) || 0;
    if (numericAmount <= 0 || isEvaluating) return;
    if (numericAmount > balance) {
      setShowInsufficient(true);
      return;
    }

    setIsEvaluating(true);
    const isHighRisk =
      threats.urgentCall ||
      threats.screenShare ||
      threats.typingJitter ||
      threats.muleNode ||
      threats.burstVelocity ||
      !!selectedContact.riskNote ||
      selectedContact.name.includes("Flagged");

    const payeeAccount = threats.muleNode ? "9832104519" : selectedContact.account;
    const payeeName = threats.muleNode ? "Rajesh Kumar (Flagged Acc)" : selectedContact.name;
    const txnId = `TXN_ECL_${Date.now()}_${Math.floor(1000 + 9000 * Math.random())}`;

    const payload = {
      transaction_id: txnId,
      timestamp: new Date().toISOString(),
      payer: {
        account_id: "ACC_HDFC_9182310293",
        vpa: "nihal@fintech",
        phone: "+919876543210",
        device_id: "DEV_IPHONE_16PRO_ECL",
      },
      payee: {
        account_id: `ACC_${payeeAccount}`,
        vpa: `${payeeName.toLowerCase().replace(/[^a-z0-9]/g, "") || "beneficiary"}@okaxis`,
        ifsc: "HDFC0001928",
      },
      amount_inr: numericAmount,
      currency: "INR",
      telemetry: {
        active_call: threats.urgentCall,
        call_duration_seconds: threats.urgentCall ? 1420 : 0,
        call_ended_seconds_ago: null,
        screen_share_active: threats.screenShare,
        accessibility_service_enabled: threats.screenShare,
        typing_speed_wpm: threats.typingJitter ? 84 : 45,
        typing_jitter_ms: threats.typingJitter ? 156 : 18,
        is_new_payee_for_payer: threats.muleNode || threats.urgentCall,
        transactions_in_last_10m: threats.burstVelocity ? 4 : 1,
      },
    };

    let apiResult: any = null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/intercept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (res.ok) {
        apiResult = await res.json();
      }
    } catch {
      // Fallback to local evaluation
    } finally {
      clearTimeout(timeout);
    }

    setIsEvaluating(false);

    const fallbackDecision =
      threats.urgentCall || threats.screenShare || threats.muleNode
        ? "BLOCK"
        : threats.typingJitter || threats.burstVelocity
        ? "SOFT_HOLD"
        : "APPROVE";

    const backendRawDecision = apiResult?.decision || apiResult?.risk_assessment?.action;
    const decision: "APPROVE" | "BLOCK" | "SOFT_HOLD" =
      backendRawDecision === "BLOCK"
        ? "BLOCK"
        : backendRawDecision === "HOLD" || backendRawDecision === "SOFT_HOLD"
        ? "SOFT_HOLD"
        : backendRawDecision === "ALLOW" || backendRawDecision === "APPROVE"
        ? "APPROVE"
        : fallbackDecision;

    const latency = apiResult?.latency_ms || 18.2;
    const finalTxnId = apiResult?.transaction_id || txnId;
    const fraudProb = apiResult?.risk_assessment?.fraud_probability ?? (isHighRisk ? 0.94 : 0.02);

    if (decision === "APPROVE") {
      setBalance((prev) => Math.max(0, prev - numericAmount));
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: selectedContact.name,
      subtitle:
        decision === "BLOCK"
          ? "Autonomous Block: Coercion Flag"
          : decision === "SOFT_HOLD"
          ? "Cooling Hold Applied (24h)"
          : `Instant ${paymentMode} Payment`,
      date: "Just now",
      amount: decision === "BLOCK" ? 0 : -numericAmount,
      type: decision !== "APPROVE" ? "intercepted" : "sent",
      category: "Transfer",
      refId: finalTxnId,
    };

    setTransactions((prev) => [newTx, ...prev]);
    setLastDecision({
      amount: numericAmount,
      recipientName: selectedContact.name,
      refId: finalTxnId,
      date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      mode: paymentMode,
      decision,
      latency_ms: latency,
      fraud_prob: fraudProb,
    });
    setShowSuccess(true);
    const eventPayload = {
      type: "INTERLOC_NEW_TRANSACTION",
      tx: newTx,
      decision,
      detail: {
        refId: finalTxnId,
        amount: numericAmount,
        recipientName: selectedContact.name,
        mode: paymentMode,
        decision,
        latency_ms: latency,
        fraud_prob: fraudProb,
        risk_tier:
          apiResult?.risk_tier ||
          (decision === "BLOCK" ? "DANGEROUS" : decision === "SOFT_HOLD" ? "SUSPICIOUS" : "SAFE"),
      },
    };

    window.parent?.postMessage(eventPayload, "*");

    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("interloc_cross_tab_stream");
        channel.postMessage(eventPayload);
        channel.close();
      }
    } catch {
      // BroadcastChannel fallback
    }
  };

  const filteredTransactions = transactions.filter(
    (t) => historyFilter === "all" || t.type === historyFilter
  );

  return (
    <main className="relative mx-auto w-full max-w-md h-full min-h-dvh flex flex-col bg-[#f4f5f8] text-[#111827] select-none">
      {/* Main Container - Full Seamless Page View without Mobile Frame */}
      <div className="relative flex-1 w-full h-full flex flex-col overflow-hidden bg-[#f4f5f8]">
        {/* Scrollable Screen Content */}
        <div className={`${styles.screenScrollArea} !pt-[74px]`}>
            
            {/* ==================== HOME SCREEN ==================== */}
            {activeScreen === "home" && (
              <>
                <div className={styles.homeHeader}>
                  <div className={styles.homeUserProfile}>
                    <div
                      className={styles.homeAvatar}
                      style={{
                        background: "#111827",
                        color: "#c6f10e",
                        fontWeight: 900,
                        fontSize: "1.05rem",
                      }}
                    >
                      <span>N</span>
                    </div>
                    <div className={styles.homeGreeting}>
                      <span className={styles.greetingSub}>Welcome back,</span>
                      <span className={styles.greetingName}>Nihal</span>
                    </div>
                  </div>
                  <button
                    className={styles.circleNavBtn}
                    onClick={() => setActiveScreen("history")}
                    title="Activity"
                  >
                    <Sparkles size={18} strokeWidth={2.2} style={{ color: "#111827" }} />
                  </button>
                </div>

                {/* Hero Balance Card */}
                <div className={styles.heroBalanceCard}>
                  <div className={styles.heroCardHeader}>
                    <span className={styles.heroCardLabel}>
                      TOTAL NET BALANCE
                    </span>
                    <span
                      className={styles.cardChipPill}
                      style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                    >
                      ACTIVE VISA
                    </span>
                  </div>
                  <div className={styles.heroBalanceAmount}>
                    {formatINR(balance)}
                  </div>
                  <div className={styles.cardFooterMeta}>
                    <div className={styles.cardNumberWrap}>
                      <span className={styles.dotGroup}>
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                      </span>
                      <span className={styles.dotGroup}>
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                      </span>
                      <span className={styles.dotGroup}>
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                        <span className={styles.dot} />
                      </span>
                      <span className={styles.cardLastFour}>4092</span>
                    </div>
                    <div className={styles.cardExpiryWrap}>
                      <span className={styles.cardExpiryLabel}>EXP</span>
                      <span className={styles.cardExpiry}>08/28</span>
                    </div>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className={styles.actionButtonGrid}>
                  <div className={styles.actionBigBtn} onClick={() => setActiveScreen("send")}>
                    <div
                      className={styles.actionIconBoxDark}
                      style={{
                        background: "#111827",
                        color: "#c6f10e",
                      }}
                    >
                      <ArrowUpRight size={18} strokeWidth={2.5} color="#c6f10e" />
                    </div>
                    <div className={styles.actionBtnText}>
                      <span className={styles.actionBtnTitle}>Send</span>
                      <span className={styles.actionBtnSubtitle}>Instant pay</span>
                    </div>
                  </div>
                  <div className={styles.actionBigBtn} onClick={() => setActiveScreen("receive")}>
                    <div className={styles.actionIconBoxLime}>
                      <ArrowDownLeft size={18} strokeWidth={2.5} />
                    </div>
                    <div className={styles.actionBtnText}>
                      <span className={styles.actionBtnTitle}>Receive</span>
                      <span className={styles.actionBtnSubtitle}>QR & UPI</span>
                    </div>
                  </div>
                </div>

                {/* Quick Transfer Contacts */}
                <div className={styles.sectionBlock}>
                  <div className={styles.sectionBlockHeader}>
                    <span className={styles.sectionBlockTitle}>Quick Transfer</span>
                    <span className={styles.seeAllLink} onClick={() => setActiveScreen("send")}>
                      New payee
                    </span>
                  </div>
                  <div className={styles.quickContactsRow}>
                    {CONTACTS.map((c) => (
                      <div
                        key={c.id}
                        className={styles.quickContactItem}
                        onClick={() => {
                          setSelectedContact(c);
                          setActiveScreen("send");
                        }}
                      >
                        <div
                          className={styles.quickContactAvatar}
                          style={{ background: c.avatarColor }}
                        >
                          {c.name.split(" ")[0][0]}
                          {c.name.split(" ")[1] ? c.name.split(" ")[1][0] : ""}
                        </div>
                        <span className={styles.quickContactName}>{c.name.split(" ")[0]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className={styles.sectionBlock}>
                  <div className={styles.sectionBlockHeader}>
                    <span className={styles.sectionBlockTitle}>Recent Activity</span>
                    <span className={styles.seeAllLink} onClick={() => setActiveScreen("history")}>
                      View all
                    </span>
                  </div>
                  <div className={styles.recentActivityCard}>
                    {transactions.slice(0, 3).map((tx) => (
                      <div
                        key={tx.id}
                        className={styles.txItemRow}
                        onClick={() => setActiveScreen("history")}
                      >
                        <div className={styles.txLeftGroup}>
                          <div
                            className={styles.txIconPill}
                            style={{
                              background:
                                tx.type === "received"
                                  ? "rgba(16, 185, 129, 0.12)"
                                  : tx.type === "intercepted"
                                  ? "rgba(244, 63, 94, 0.12)"
                                  : "#f1f3f7",
                              color:
                                tx.type === "received"
                                  ? "#10b981"
                                  : tx.type === "intercepted"
                                  ? "#f43f5e"
                                  : "#111827",
                            }}
                          >
                            {tx.type === "received" ? (
                              <ArrowDownLeft size={16} strokeWidth={2.5} />
                            ) : tx.type === "intercepted" ? (
                              <ShieldAlert size={16} strokeWidth={2.5} />
                            ) : (
                              <ArrowUpRight size={16} strokeWidth={2.5} />
                            )}
                          </div>
                          <div className={styles.txMeta}>
                            <span className={styles.txTitle}>{tx.title}</span>
                            <span className={styles.txSubtitle}>
                              {tx.subtitle} • {tx.date}
                            </span>
                          </div>
                        </div>
                        <div className={styles.txRightGroup}>
                          <span className={tx.amount > 0 ? styles.txAmountPos : styles.txAmountNeg}>
                            {tx.amount > 0 ? `+${formatINR(tx.amount)}` : `-${formatINR(tx.amount)}`}
                          </span>
                          <span className={styles.txStatusPill}>
                            {tx.type === "intercepted" ? "Held" : "Success"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ==================== SEND MONEY SCREEN ==================== */}
            {activeScreen === "send" && (
              <div className={styles.sendScreenWrapper}>
                <div className={styles.sendTopSection}>
                  {/* Top App Bar */}
                  <div className={styles.topAppBar}>
                    <button
                      className={styles.circleNavBtn}
                      onClick={() => setActiveScreen("home")}
                      title="Back to Home"
                    >
                      <ArrowLeft size={17} strokeWidth={2.2} />
                    </button>
                    <h1 className={styles.appTitle}>Send money</h1>
                    <button
                      className={styles.circleNavBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setScenarioOpen((prev) => !prev);
                      }}
                      title={
                        activeThreatCount > 0
                          ? `${activeThreatCount} Active Threats (Click to configure)`
                          : "Open Threat & Scenario Injector"
                      }
                      style={{
                        background: activeThreatCount > 0 ? "rgba(239, 68, 68, 0.12)" : undefined,
                        color: activeThreatCount > 0 ? "#ef4444" : undefined,
                        position: "relative",
                      }}
                    >
                      <Shield size={17} strokeWidth={2.2} />
                      {activeThreatCount > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: "3px",
                            right: "3px",
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: "#ef4444",
                          }}
                        />
                      )}
                    </button>
                  </div>

                  {/* Recipient Card */}
                  <div className={styles.sendToCard}>
                    <div className={styles.sendToHeader}>
                      <span className={styles.sendToLabel}>Send to</span>
                      <div className={styles.sendToDivider} />
                    </div>
                    <div className={styles.profileRow}>
                      <div className={styles.profileInfoGroup}>
                        <div className={styles.avatarWrapper}>
                          <div
                            className={styles.avatarImg}
                            style={{ background: selectedContact.avatarColor }}
                          >
                            <svg viewBox="0 0 36 36" width="36" height="36" fill="none">
                              <circle cx="18" cy="12" r="7" fill="#fde047" />
                              <path
                                d="M18 5C14.134 5 11 8.13401 11 12C11 13.0645 11.2374 14.0734 11.6644 14.9748C12.3503 12.6738 14.8967 11 18 11C21.1033 11 23.6497 12.6738 24.3356 14.9748C24.7626 14.0734 25 13.0645 25 12C25 8.13401 21.866 5 18 5Z"
                                fill="#1e293b"
                              />
                              <ellipse cx="18" cy="28" rx="12" ry="7" fill="#1e293b" />
                            </svg>
                          </div>
                          <div className={styles.badgeIcon}>
                            <span style={{ fontSize: "10px" }}>{selectedContact.badge}</span>
                          </div>
                        </div>
                        <div className={styles.recipientDetails}>
                          <span className={styles.recipientName}>{selectedContact.name}</span>
                          <span className={styles.recipientNumber}>{selectedContact.account}</span>
                        </div>
                      </div>
                      <button className={styles.changePillBtn} onClick={handleCycleContact}>
                        Change
                      </button>
                    </div>
                  </div>

                  {/* Big Amount Display */}
                  <div className={styles.amountContainer}>
                    <div
                      className={styles.amountDisplay}
                      style={{ fontSize: getAmountStyle(amount).fontSize }}
                    >
                      <span
                        className={styles.currencySign}
                        style={{ fontSize: getAmountStyle(amount).fontSize }}
                      >
                        ₹
                      </span>
                      <span
                        className={styles.amountText}
                        style={{ fontSize: getAmountStyle(amount).fontSize }}
                      >
                        {amount}
                      </span>
                      <div
                        className={styles.limeCursor}
                        style={{ height: getAmountStyle(amount).cursorH }}
                      />
                    </div>
                  </div>

                  {/* Quick Amount Pills */}
                  <div className={styles.quickAmountRow}>
                    {["100", "500", "2500", "25000", "100000"].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className={`${styles.quickAmountPill} ${
                          amount === amt ? styles.quickAmountPillActive : ""
                        }`}
                        onClick={() => setAmount(amt)}
                      >
                        ₹{Number(amt).toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bottom Controls Section */}
                <div className={styles.sendBottomSection}>
                  {/* Mode Selector */}
                  <div className={styles.modeSelectorRow}>
                    {(["UPI", "IMPS", "RTGS", "NEFT"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        className={`${styles.modeOptionBtn} ${
                          paymentMode === mode ? styles.modeOptionBtnActive : ""
                        }`}
                        onClick={() => setPaymentMode(mode)}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {/* Card Source */}
                  <div className={styles.cardSourceCard}>
                    <div className={styles.cardSourceLeft}>
                      <div className={styles.miniCardGraphic}>
                        <div className={styles.cardChip} />
                        <div className={styles.cardBrandLogo}>VISA</div>
                      </div>
                      <div className={styles.cardDetails}>
                        <span className={styles.cardName}>•••• 4092</span>
                        <span className={styles.cardBalance}>
                          Balance <strong>{formatINR(balance)}</strong>
                        </span>
                      </div>
                    </div>
                    <button
                      className={styles.changePillBtn}
                      onClick={() => setBalance((prev) => prev + 500)}
                      title="Top Up"
                    >
                      Change
                    </button>
                  </div>

                  {/* Keypad */}
                  <div className={styles.keypadCard}>
                    <div className={styles.keypadGrid}>
                      {[
                        "1",
                        "2",
                        "3",
                        "4",
                        "5",
                        "6",
                        "7",
                        "8",
                        "9",
                        "000",
                        "0",
                        "backspace",
                      ].map((key) => (
                        <button
                          key={key}
                          type="button"
                          className={styles.keyButton}
                          onClick={() => handleKeyClick(key)}
                        >
                          {key === "backspace" ? (
                            <span className={styles.backspaceIcon}>
                              <Delete size={17} strokeWidth={2.2} />
                            </span>
                          ) : (
                            key
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Send Money CTA */}
                  <button
                    type="button"
                    className={styles.sendMoneyBtn}
                    onClick={handleSendMoney}
                    disabled={isEvaluating || parseFloat(amount) <= 0}
                    style={{
                      opacity: isEvaluating || parseFloat(amount) <= 0 ? 0.6 : 1,
                      cursor: isEvaluating ? "wait" : "pointer",
                    }}
                  >
                    {isEvaluating ? "Evaluating in-flight... (<45ms)" : "Send money"}
                  </button>
                </div>
              </div>
            )}

            {/* ==================== RECEIVE MONEY SCREEN ==================== */}
            {activeScreen === "receive" && (
              <>
                <div className={styles.topAppBar}>
                  <button
                    className={styles.circleNavBtn}
                    onClick={() => setActiveScreen("home")}
                    title="Back"
                  >
                    <ArrowLeft size={17} strokeWidth={2.2} />
                  </button>
                  <h1 className={styles.appTitle}>Receive money</h1>
                  <button
                    className={styles.circleNavBtn}
                    onClick={handleCopyVpa}
                    title="Share"
                  >
                    <Copy size={17} strokeWidth={2.2} />
                  </button>
                </div>

                <div className={styles.receiveCard}>
                  <div className={styles.qrContainer}>
                    <div className={styles.qrImageMock}>
                      <svg width="130" height="130" viewBox="0 0 130 130" fill="none">
                        <rect width="130" height="130" fill="#ffffff" />
                        <rect x="10" y="10" width="34" height="34" rx="6" fill="#111827" />
                        <rect x="16" y="16" width="22" height="22" rx="3" fill="#ffffff" />
                        <rect x="21" y="21" width="12" height="12" rx="2" fill="#c6f10e" />
                        <rect x="86" y="10" width="34" height="34" rx="6" fill="#111827" />
                        <rect x="92" y="16" width="22" height="22" rx="3" fill="#ffffff" />
                        <rect x="97" y="21" width="12" height="12" rx="2" fill="#c6f10e" />
                        <rect x="10" y="86" width="34" height="34" rx="6" fill="#111827" />
                        <rect x="16" y="92" width="22" height="22" rx="3" fill="#ffffff" />
                        <rect x="21" y="97" width="12" height="12" rx="2" fill="#c6f10e" />
                        <rect x="52" y="14" width="8" height="8" rx="2" fill="#111827" />
                        <rect x="68" y="14" width="8" height="8" rx="2" fill="#111827" />
                        <rect x="52" y="30" width="12" height="8" rx="2" fill="#111827" />
                        <rect x="70" y="30" width="8" height="16" rx="2" fill="#111827" />
                        <rect x="50" y="50" width="30" height="30" rx="8" fill="#111827" />
                        <rect x="58" y="58" width="14" height="14" rx="4" fill="#c6f10e" />
                        <rect x="14" y="52" width="10" height="10" rx="2" fill="#111827" />
                        <rect x="30" y="66" width="12" height="8" rx="2" fill="#111827" />
                        <rect x="88" y="54" width="28" height="10" rx="2" fill="#111827" />
                        <rect x="88" y="70" width="12" height="14" rx="2" fill="#111827" />
                        <rect x="104" y="70" width="12" height="14" rx="2" fill="#111827" />
                        <rect x="52" y="90" width="24" height="8" rx="2" fill="#111827" />
                        <rect x="84" y="96" width="32" height="8" rx="2" fill="#111827" />
                      </svg>
                    </div>
                  </div>

                  <div className={styles.receiveAccountInfo}>
                    <span className={styles.receiveAccountName}>Nihal</span>
                    <button className={styles.receiveVpaPill} onClick={handleCopyVpa}>
                      <span>nihal@fintech</span>
                      <Copy size={12} />
                    </button>
                    {copiedVpa && (
                      <span style={{ fontSize: "0.72rem", color: "#10b981", fontWeight: 700 }}>
                        ✓ Payment ID copied!
                      </span>
                    )}
                  </div>

                  <div className={styles.receiveActionsRow}>
                    <button
                      className={`${styles.receiveActionBtn} ${styles.btnDark}`}
                      onClick={handleCopyVpa}
                    >
                      <Copy size={13} strokeWidth={2.2} />
                      <span>{copiedVpa ? "Copied!" : "Copy VPA"}</span>
                    </button>
                    <button
                      className={`${styles.receiveActionBtn} ${styles.btnOutline}`}
                      onClick={() => {
                        const inputEl = document.getElementById("custom-funds-input");
                        inputEl?.focus();
                      }}
                    >
                      <Download size={13} strokeWidth={2.2} />
                      <span>Save QR</span>
                    </button>
                  </div>

                  {/* Deposit Funds */}
                  <div className={styles.addFundsCard}>
                    <div className={styles.addFundsTitleRow}>
                      <span className={styles.addFundsTitle}>Deposit Funds</span>
                      <span className={styles.addFundsBalanceBadge}>
                        Bal: {formatINR(balance)}
                      </span>
                    </div>
                    <div className={styles.fundsPresetsRow}>
                      {[1000, 5000, 25000, 100000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={styles.fundsPresetBtn}
                          onClick={() => handleAddFunds(preset)}
                        >
                          +₹{preset.toLocaleString("en-IN")}
                        </button>
                      ))}
                    </div>
                    <div className={styles.fundsInputRow}>
                      <div className={styles.fundsInputGroup}>
                        <span className={styles.fundsInputPrefix}>₹</span>
                        <input
                          id="custom-funds-input"
                          type="number"
                          placeholder="Enter custom amount"
                          value={depositInput}
                          onChange={(e) => setDepositInput(e.target.value)}
                          className={styles.fundsInputField}
                        />
                      </div>
                      <button
                        type="button"
                        className={styles.fundsAddSubmitBtn}
                        onClick={() => {
                          const val = parseFloat(depositInput);
                          if (val > 0) {
                            handleAddFunds(val);
                            setDepositInput("");
                          }
                        }}
                      >
                        Add
                      </button>
                    </div>
                    {fundsToast && <div className={styles.fundsToast}>{fundsToast}</div>}
                  </div>
                </div>
              </>
            )}

            {/* ==================== HISTORY SCREEN ==================== */}
            {activeScreen === "history" && (
              <>
                <div className={styles.topAppBar}>
                  <button
                    className={styles.circleNavBtn}
                    onClick={() => setActiveScreen("home")}
                    title="Back"
                  >
                    <ArrowLeft size={17} strokeWidth={2.2} />
                  </button>
                  <h1 className={styles.appTitle}>Activity History</h1>
                  <button className={styles.circleNavBtn} title="Filter">
                    <Filter size={17} strokeWidth={2.2} />
                  </button>
                </div>

                <div className={styles.historyFilterTabs}>
                  {(["all", "sent", "received", "intercepted"] as const).map((filter) => (
                    <button
                      key={filter}
                      className={`${styles.filterTabBtn} ${
                        historyFilter === filter ? styles.filterTabBtnActive : ""
                      }`}
                      onClick={() => setHistoryFilter(filter)}
                    >
                      {filter === "all"
                        ? "All Activity"
                        : filter === "sent"
                        ? "Sent"
                        : filter === "received"
                        ? "Received"
                        : "Flagged/Held"}
                    </button>
                  ))}
                </div>

                <div className={styles.historyListCard}>
                  {filteredTransactions.length === 0 ? (
                    <div
                      style={{
                        textAlign: "center",
                        padding: "2rem",
                        color: "#9ca3af",
                        fontSize: "0.82rem",
                      }}
                    >
                      No transactions in this filter.
                    </div>
                  ) : (
                    filteredTransactions.map((tx) => (
                      <div key={tx.id} className={styles.txItemRow}>
                        <div className={styles.txLeftGroup}>
                          <div
                            className={styles.txIconPill}
                            style={{
                              background:
                                tx.type === "received"
                                  ? "rgba(16, 185, 129, 0.12)"
                                  : tx.type === "intercepted"
                                  ? "rgba(244, 63, 94, 0.12)"
                                  : "#f1f3f7",
                              color:
                                tx.type === "received"
                                  ? "#10b981"
                                  : tx.type === "intercepted"
                                  ? "#f43f5e"
                                  : "#111827",
                            }}
                          >
                            {tx.type === "received" ? (
                              <ArrowDownLeft size={16} strokeWidth={2.5} />
                            ) : tx.type === "intercepted" ? (
                              <ShieldAlert size={16} strokeWidth={2.5} />
                            ) : (
                              <ArrowUpRight size={16} strokeWidth={2.5} />
                            )}
                          </div>
                          <div className={styles.txMeta}>
                            <span className={styles.txTitle}>{tx.title}</span>
                            <span className={styles.txSubtitle}>
                              {tx.subtitle} • {tx.date}
                            </span>
                          </div>
                        </div>
                        <div className={styles.txRightGroup}>
                          <span className={tx.amount > 0 ? styles.txAmountPos : styles.txAmountNeg}>
                            {tx.amount > 0 ? `+${formatINR(tx.amount)}` : `-${formatINR(tx.amount)}`}
                          </span>
                          <span
                            className={styles.txStatusPill}
                            style={{
                              background:
                                tx.type === "intercepted"
                                  ? "rgba(244, 63, 94, 0.1)"
                                  : tx.type === "received"
                                  ? "rgba(16, 185, 129, 0.1)"
                                  : "#f1f5f9",
                              color:
                                tx.type === "intercepted"
                                  ? "#f43f5e"
                                  : tx.type === "received"
                                  ? "#10b981"
                                  : "#64748b",
                            }}
                          >
                            {tx.type === "intercepted" ? "Held" : "Settled"}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          {/* ==================== BOTTOM TAB BAR ==================== */}
          <nav className={styles.bottomTabBar}>
            <div
              className={`${styles.tabItem} ${activeScreen === "home" ? styles.tabItemActive : ""}`}
              onClick={() => setActiveScreen("home")}
            >
              <div className={styles.tabIconBox}>
                <Home size={19} strokeWidth={activeScreen === "home" ? 2.5 : 2} />
              </div>
              <span>Home</span>
            </div>
            <div
              className={`${styles.tabItem} ${activeScreen === "send" ? styles.tabItemActive : ""}`}
              onClick={() => setActiveScreen("send")}
            >
              <div className={styles.tabIconBox}>
                <Send size={19} strokeWidth={activeScreen === "send" ? 2.5 : 2} />
              </div>
              <span>Send</span>
            </div>
            <div
              className={`${styles.tabItem} ${activeScreen === "receive" ? styles.tabItemActive : ""}`}
              onClick={() => setActiveScreen("receive")}
            >
              <div className={styles.tabIconBox}>
                <QrCode size={19} strokeWidth={activeScreen === "receive" ? 2.5 : 2} />
              </div>
              <span>Receive</span>
            </div>
            <div
              className={`${styles.tabItem} ${activeScreen === "history" ? styles.tabItemActive : ""}`}
              onClick={() => setActiveScreen("history")}
            >
              <div className={styles.tabIconBox}>
                <History size={19} strokeWidth={activeScreen === "history" ? 2.5 : 2} />
              </div>
              <span>History</span>
            </div>
          </nav>

          {/* ==================== SUCCESS / INTERCEPT OVERLAY ==================== */}
          {showSuccess && lastDecision && (
            <div className={styles.successOverlay}>
              <div className={styles.successGraphicWrapper}>
                <div
                  className={styles.successCircle}
                  style={{
                    background:
                      lastDecision.decision === "BLOCK"
                        ? "rgba(239, 68, 68, 0.16)"
                        : lastDecision.decision === "SOFT_HOLD"
                        ? "rgba(245, 158, 11, 0.16)"
                        : "#c6f10e",
                  }}
                >
                  <div className={styles.successRipple} />
                  {lastDecision.decision === "BLOCK" ? (
                    <ShieldAlert size={42} strokeWidth={2.5} color="#ef4444" />
                  ) : lastDecision.decision === "SOFT_HOLD" ? (
                    <AlertTriangle size={42} strokeWidth={2.5} color="#d97706" />
                  ) : (
                    <Check size={44} strokeWidth={3.5} color="#111827" />
                  )}
                </div>
                <div className={styles.successHeading}>
                  {lastDecision.decision === "BLOCK"
                    ? "Payment Intercepted"
                    : lastDecision.decision === "SOFT_HOLD"
                    ? "Cooling Hold Active"
                    : "Transfer Successful!"}
                </div>
                <div className={styles.successAmount}>{formatINR(lastDecision.amount)}</div>
              </div>

              <div className={styles.successDetailCard}>
                <div className={styles.successDetailRow}>
                  <span className={styles.successDetailLabel}>Recipient</span>
                  <span className={styles.successDetailValue}>{lastDecision.recipientName}</span>
                </div>
                <div className={styles.successDetailRow}>
                  <span className={styles.successDetailLabel}>Switch Verdict</span>
                  <span
                    className={styles.successDetailValue}
                    style={{
                      color:
                        lastDecision.decision === "BLOCK"
                          ? "#ef4444"
                          : lastDecision.decision === "SOFT_HOLD"
                          ? "#d97706"
                          : "#10b981",
                      fontWeight: 800,
                    }}
                  >
                    {lastDecision.decision}
                    {lastDecision.latency_ms ? ` (${lastDecision.latency_ms}ms)` : ""}
                  </span>
                </div>

                {lastDecision.decision === "BLOCK" && (
                  <div className={styles.successDetailRow}>
                    <span className={styles.successDetailLabel}>Security Reason</span>
                    <span
                      className={styles.successDetailValue}
                      style={{ color: "#ef4444", fontSize: "0.72rem" }}
                    >
                      Autonomous Coercion Guard
                    </span>
                  </div>
                )}

                {lastDecision.decision === "SOFT_HOLD" && (
                  <div className={styles.successDetailRow}>
                    <span className={styles.successDetailLabel}>Hold Protocol</span>
                    <span
                      className={styles.successDetailValue}
                      style={{ color: "#d97706", fontSize: "0.72rem" }}
                    >
                      15m RBI Cooling Hold
                    </span>
                  </div>
                )}

                <div className={styles.successDetailRow}>
                  <span className={styles.successDetailLabel}>Payment Mode</span>
                  <span className={styles.successDetailValue} style={{ fontWeight: 800 }}>
                    {lastDecision.mode}
                  </span>
                </div>
                <div className={styles.successDetailRow}>
                  <span className={styles.successDetailLabel}>Reference ID</span>
                  <span
                    className={styles.successDetailValue}
                    style={{ fontFamily: "monospace", fontSize: "0.72rem" }}
                  >
                    {lastDecision.refId}
                  </span>
                </div>
                <div className={styles.successDetailRow}>
                  <span className={styles.successDetailLabel}>Remaining Balance</span>
                  <span className={styles.successDetailValue}>{formatINR(balance)}</span>
                </div>
              </div>

              <div className={styles.successActions}>
                <button
                  className={styles.sendMoneyBtn}
                  onClick={() => {
                    setShowSuccess(false);
                    setAmount("0");
                    setActiveScreen("home");
                  }}
                >
                  Back to Home
                </button>
                <button
                  className={styles.changePillBtn}
                  style={{ width: "100%", padding: "12px", textAlign: "center" }}
                  onClick={() => {
                    setShowSuccess(false);
                    setAmount("0");
                    setActiveScreen("history");
                  }}
                >
                  View in Activity History
                </button>
              </div>
            </div>
          )}

          {/* ==================== INSUFFICIENT BALANCE MODAL ==================== */}
          {showInsufficient && (
            <div
              className={styles.insufficientModalOverlay}
              onClick={() => setShowInsufficient(false)}
            >
              <div
                className={styles.insufficientModalCard}
                onClick={(e) => e.stopPropagation()}
              >
                <div className={styles.insufficientHandle} />
                <div className={styles.insufficientIconBadge}>
                  <AlertTriangle size={24} strokeWidth={2.2} />
                </div>
                <div>
                  <h3 className={styles.insufficientTitle}>Insufficient Balance</h3>
                  <p className={styles.insufficientDesc}>
                    Transfer of{" "}
                    <strong>₹{parseFloat(amount).toLocaleString("en-IN")}</strong> exceeds your
                    available account balance of <strong>{formatINR(balance)}</strong>.
                  </p>
                </div>
                <div className={styles.insufficientShortfallCard}>
                  <span className={styles.insufficientShortfallLabel}>Shortfall Required</span>
                  <span className={styles.insufficientShortfallValue}>
                    ₹{(parseFloat(amount) - balance).toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className={styles.insufficientBtnGroup}>
                  <button
                    type="button"
                    className={styles.insufficientTopUpBtn}
                    onClick={() => {
                      setShowInsufficient(false);
                      setActiveScreen("receive");
                    }}
                  >
                    <ArrowDownLeft size={15} strokeWidth={2.4} />
                    <span>Top Up Balance</span>
                  </button>
                  <button
                    type="button"
                    className={styles.insufficientDismissBtn}
                    onClick={() => setShowInsufficient(false)}
                  >
                    Adjust Amount
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SCENARIO INJECTOR DROPDOWN ==================== */}
          {scenarioOpen && (
            <>
              <div
                className={styles.simDropdownBackdrop}
                onClick={(e) => {
                  e.stopPropagation();
                  setScenarioOpen(false);
                }}
              />
              <div
                ref={scenarioRef}
                className={styles.simDropdownPanel}
                onClick={(e) => e.stopPropagation()}
                style={{ top: "52px" }}
              >
                <div className={styles.simDropdownHeader}>
                  <span className={styles.simDropdownHeaderTitle}>
                    <Sliders size={13} />
                    <span>Attack Vector Toggles</span>
                  </span>
                  <button
                    type="button"
                    className={styles.simResetBtn}
                    onClick={() => applyPreset("clean")}
                  >
                    <RotateCcw size={11} />
                    <span>Clear All</span>
                  </button>
                </div>

                <div className={styles.simPresetsRow}>
                  {[
                    { id: "clean", label: "Clean" },
                    { id: "call", label: "Voice Coercion" },
                    { id: "screen", label: "Screen Share" },
                    { id: "mule", label: "Mule Hop" },
                    { id: "burst", label: "Smurfing" },
                    { id: "all", label: "All Flags" },
                  ].map((preset) => {
                    const isActive =
                      preset.id === "clean"
                        ? activeThreatCount === 0
                        : preset.id === "call"
                        ? threats.urgentCall && !threats.screenShare
                        : preset.id === "screen"
                        ? threats.screenShare
                        : preset.id === "mule"
                        ? threats.muleNode
                        : preset.id === "burst"
                        ? threats.burstVelocity
                        : activeThreatCount === 5;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`${styles.simPresetChip} ${
                          isActive ? styles.simPresetChipActive : ""
                        }`}
                        onClick={() => applyPreset(preset.id as any)}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className={styles.simTogglesList}>
                  {/* Urgent Call */}
                  <div
                    className={`${styles.simToggleRow} ${
                      threats.urgentCall ? styles.simToggleRowActive : ""
                    }`}
                    onClick={() => toggleThreat("urgentCall")}
                  >
                    <div className={styles.simToggleLeft}>
                      <div
                        className={`${styles.simToggleIconBox} ${
                          threats.urgentCall ? styles.simToggleIconBoxActive : ""
                        }`}
                      >
                        <PhoneCall size={14} />
                      </div>
                      <div className={styles.simToggleTexts}>
                        <span className={styles.simToggleTitle}>Urgent Voice Call Coercion</span>
                        <span className={styles.simToggleDesc}>
                          Active 23m VoIP call during checkout
                        </span>
                      </div>
                    </div>
                    <div
                      className={`${styles.simSwitchTrack} ${
                        threats.urgentCall ? styles.simSwitchTrackActive : ""
                      }`}
                    >
                      <div
                        className={`${styles.simSwitchThumb} ${
                          threats.urgentCall ? styles.simSwitchThumbActive : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Screen Share */}
                  <div
                    className={`${styles.simToggleRow} ${
                      threats.screenShare ? styles.simToggleRowActive : ""
                    }`}
                    onClick={() => toggleThreat("screenShare")}
                  >
                    <div className={styles.simToggleLeft}>
                      <div
                        className={`${styles.simToggleIconBox} ${
                          threats.screenShare ? styles.simToggleIconBoxActive : ""
                        }`}
                      >
                        <Cast size={14} />
                      </div>
                      <div className={styles.simToggleTexts}>
                        <span className={styles.simToggleTitle}>Screen-Sharing Remote Access</span>
                        <span className={styles.simToggleDesc}>
                          Remote projection & accessibility hooks
                        </span>
                      </div>
                    </div>
                    <div
                      className={`${styles.simSwitchTrack} ${
                        threats.screenShare ? styles.simSwitchTrackActive : ""
                      }`}
                    >
                      <div
                        className={`${styles.simSwitchThumb} ${
                          threats.screenShare ? styles.simSwitchThumbActive : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Typing Jitter */}
                  <div
                    className={`${styles.simToggleRow} ${
                      threats.typingJitter ? styles.simToggleRowActive : ""
                    }`}
                    onClick={() => toggleThreat("typingJitter")}
                  >
                    <div className={styles.simToggleLeft}>
                      <div
                        className={`${styles.simToggleIconBox} ${
                          threats.typingJitter ? styles.simToggleIconBoxActive : ""
                        }`}
                      >
                        <Activity size={14} />
                      </div>
                      <div className={styles.simToggleTexts}>
                        <span className={styles.simToggleTitle}>Hesitation Jitter & Variance</span>
                        <span className={styles.simToggleDesc}>
                          156ms keystroke interval variance
                        </span>
                      </div>
                    </div>
                    <div
                      className={`${styles.simSwitchTrack} ${
                        threats.typingJitter ? styles.simSwitchTrackActive : ""
                      }`}
                    >
                      <div
                        className={`${styles.simSwitchThumb} ${
                          threats.typingJitter ? styles.simSwitchThumbActive : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Mule Recipient */}
                  <div
                    className={`${styles.simToggleRow} ${
                      threats.muleNode ? styles.simToggleRowActive : ""
                    }`}
                    onClick={() => toggleThreat("muleNode")}
                  >
                    <div className={styles.simToggleLeft}>
                      <div
                        className={`${styles.simToggleIconBox} ${
                          threats.muleNode ? styles.simToggleIconBoxActive : ""
                        }`}
                      >
                        <UserX size={14} />
                      </div>
                      <div className={styles.simToggleTexts}>
                        <span className={styles.simToggleTitle}>High-Risk Mule Recipient</span>
                        <span className={styles.simToggleDesc}>
                          Routes transfer to flagged mule node #9832
                        </span>
                      </div>
                    </div>
                    <div
                      className={`${styles.simSwitchTrack} ${
                        threats.muleNode ? styles.simSwitchTrackActive : ""
                      }`}
                    >
                      <div
                        className={`${styles.simSwitchThumb} ${
                          threats.muleNode ? styles.simSwitchThumbActive : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Burst Velocity */}
                  <div
                    className={`${styles.simToggleRow} ${
                      threats.burstVelocity ? styles.simToggleRowActive : ""
                    }`}
                    onClick={() => toggleThreat("burstVelocity")}
                  >
                    <div className={styles.simToggleLeft}>
                      <div
                        className={`${styles.simToggleIconBox} ${
                          threats.burstVelocity ? styles.simToggleIconBoxActive : ""
                        }`}
                      >
                        <Zap size={14} />
                      </div>
                      <div className={styles.simToggleTexts}>
                        <span className={styles.simToggleTitle}>Rapid Multi-Branch Velocity</span>
                        <span className={styles.simToggleDesc}>
                          4th transfer attempt in 10 minutes
                        </span>
                      </div>
                    </div>
                    <div
                      className={`${styles.simSwitchTrack} ${
                        threats.burstVelocity ? styles.simSwitchTrackActive : ""
                      }`}
                    >
                      <div
                        className={`${styles.simSwitchThumb} ${
                          threats.burstVelocity ? styles.simSwitchThumbActive : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
      </div>
    </main>
  );
}
