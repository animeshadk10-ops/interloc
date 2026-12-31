"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LiquidGlow } from "@/components/animations/LiquidGlow";

const SLIDES = [
  {
    id: 0,
    titleLine1: "Own Your Money,",
    titleLine2Prefix: "Shape ",
    titleHighlight: "Your Life.",
    description:
      "From saving smart to spending wise, your financial goals begin to rise.",
  },
  {
    id: 1,
    titleLine1: "Real-Time Defense,",
    titleLine2Prefix: "Zero ",
    titleHighlight: "Fraud Risk.",
    description:
      "Instant scam classification and link verification before you tap or pay.",
  },
  {
    id: 2,
    titleLine1: "Community Shield,",
    titleLine2Prefix: "Guarded ",
    titleHighlight: "Together.",
    description:
      "Crowdsourced scam intelligence that warns millions in milliseconds.",
  },
  {
    id: 3,
    titleLine1: "Smart Financials,",
    titleLine2Prefix: "Complete ",
    titleHighlight: "Control.",
    description:
      "AI-driven insights to protect your wealth and elevate your financial future.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const isLastSlide = currentSlide === SLIDES.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      router.push("/app");
    } else {
      setCurrentSlide((prev) => prev + 1);
    }
  };

  const handleSkip = () => {
    router.push("/app");
  };

  const slide = SLIDES[currentSlide];

  return (
    <main className="relative mx-auto w-full max-w-md min-h-dvh flex flex-col justify-end bg-[#04060c] text-white overflow-hidden select-none pb-7 border-x border-neutral-900/50 shadow-2xl">
      {/* Smooth Diffuse Liquid Glow in Top Right */}
      <LiquidGlow />

      {/* Main Content Area - Positioned cleanly in the lower half of the screen */}
      <div className="relative z-20 w-full px-7 flex flex-col justify-end">
        {/* Brand Logo */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center mb-3.5 -ml-1.5"
        >
          <Image
            src="/interloc_logo.png"
            alt="Interloc"
            width={160}
            height={43}
            className="h-[32px] sm:h-[34px] w-auto object-contain"
            priority
          />
        </motion.div>

        {/* Dynamic Animated Headline & Description */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col"
          >
            <h1 className="text-[31px] sm:text-[33px] font-medium text-white tracking-tight leading-[1.2]">
              {slide.titleLine1}
              <br />
              {slide.titleLine2Prefix}
              <span className="text-[#2b72ff]">{slide.titleHighlight}</span>
            </h1>

            <p className="mt-3.5 text-[14.5px] sm:text-[15px] text-[#9ca3af] leading-relaxed max-w-[320px] font-normal">
              {slide.description}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Progress Indicators */}
        <div className="flex items-center gap-1.5 mt-6 mb-8">
          {SLIDES.map((s, index) => {
            const isActive = index === currentSlide;
            return (
              <motion.button
                key={s.id}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                animate={{
                  width: isActive ? 32 : 5,
                  backgroundColor: isActive ? "#2b72ff" : "#374151",
                }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                className="h-1.5 rounded-full cursor-pointer focus:outline-none"
              />
            );
          })}
        </div>

        {/* Primary CTA - "Next" Button */}
        <motion.button
          onClick={handleNext}
          whileTap={{ scale: 0.98 }}
          whileHover={{ scale: 1.005 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="w-full h-[54px] rounded-[18px] bg-[#1d61f2] font-medium text-white text-[16.5px] tracking-tight relative overflow-hidden shadow-[0_10px_35px_rgba(29,97,242,0.4)] flex items-center justify-center cursor-pointer active:brightness-95 transition-all"
        >
          {/* Subtle soft specular glow along bottom center */}
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-44 h-10 bg-white/30 blur-lg rounded-full pointer-events-none" />
          <span className="relative z-10 font-medium">
            {isLastSlide ? "Get Started" : "Next"}
          </span>
        </motion.button>

        {/* Secondary Action - "Skip" Button */}
        <button
          onClick={handleSkip}
          className="w-full py-3.5 mt-1 text-center font-normal text-white/80 hover:text-white text-[15.5px] tracking-tight transition-colors cursor-pointer active:opacity-70"
        >
          Skip
        </button>

        {/* iOS Home Indicator Bar */}
        <div className="w-full pt-1 flex justify-center">
          <div className="w-32 h-1 bg-white/70 rounded-full" />
        </div>
      </div>
    </main>
  );
}
