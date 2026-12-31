"use client";

import React from "react";
import { RightWorkspace } from "@/components/RightWorkspace/RightWorkspace";

export default function ConsolePage() {
  return (
    <div className="w-full h-dvh overflow-hidden bg-[#f8fafc] text-slate-900 select-none">
      <RightWorkspace isDevMode={false} messagesPerSec={1} riskRatio={15} />
    </div>
  );
}
