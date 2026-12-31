// ScamShield Design Constants

export const RISK_LEVELS = {
  SAFE: "safe",
  SUSPICIOUS: "suspicious",
  DANGEROUS: "dangerous",
} as const;

export type RiskLevel = (typeof RISK_LEVELS)[keyof typeof RISK_LEVELS];

export const RISK_COLORS = {
  safe: {
    primary: "#10b981",
    bg: "rgba(16, 185, 129, 0.1)",
    border: "rgba(16, 185, 129, 0.3)",
    glow: "0 0 20px rgba(16, 185, 129, 0.4)",
  },
  suspicious: {
    primary: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.1)",
    border: "rgba(245, 158, 11, 0.3)",
    glow: "0 0 20px rgba(245, 158, 11, 0.4)",
  },
  dangerous: {
    primary: "#ef4444",
    bg: "rgba(239, 68, 68, 0.1)",
    border: "rgba(239, 68, 68, 0.3)",
    glow: "0 0 20px rgba(239, 68, 68, 0.4)",
  },
} as const;

export const SCAM_TYPES = [
  "SMS Scam",
  "Phishing Link",
  "Fake Payment",
  "Call Scam",
  "Other",
] as const;

export const PAYMENT_METHODS = ["UPI", "Bank Transfer", "Wallet"] as const;

export const TRANSACTION_FREQUENCY = [
  "Daily",
  "Weekly",
  "Monthly",
  "Rarely",
] as const;

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "te", label: "తెలుగు" },
  { code: "ta", label: "தமிழ்" },
  { code: "bn", label: "বাংলা" },
] as const;

export const NAV_ITEMS = [
  { href: "/dashboard", icon: "Home", label: "Home" },
  { href: "/scan/message", icon: "ScanSearch", label: "Scan" },
  { href: "/report", icon: "Flag", label: "Report" },
  { href: "/learn", icon: "GraduationCap", label: "Learn" },
] as const;
