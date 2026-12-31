"use client";

import React, { useEffect, useRef } from "react";
import { createNoise2D } from "simplex-noise";

interface LiquidGlowProps {
  className?: string;
}

export function LiquidGlow({ className = "" }: LiquidGlowProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const noise2D = createNoise2D();

    let width = (canvas.width = canvas.parentElement?.clientWidth || 390);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 844);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener("resize", handleResize);

    // Interactive fluid ripples
    let touchRipple = { x: width * 0.85, y: height * 0.2, strength: 0 };
    const handleTouch = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      touchRipple = {
        x: clientX - rect.left,
        y: clientY - rect.top,
        strength: 1.0,
      };
    };

    window.addEventListener("mousemove", handleTouch);
    window.addEventListener("touchmove", handleTouch, { passive: true });

    let time = 0;

    const render = () => {
      // Much more lively, visible liquid water velocity
      time += 0.022;

      // Decay interactive touch ripple
      touchRipple.strength *= 0.94;

      ctx.clearRect(0, 0, width, height);

      // Liquid epicenter in the top right quadrant
      const centerX = width * 0.88 + Math.sin(time * 0.9) * 35;
      const centerY = height * 0.15 + Math.cos(time * 0.7) * 30;
      const baseRadius = width * 0.92;

      // 1. Fluid Ambient Deep Water Glow (flowing back-current)
      const ambientGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        10,
        centerX,
        centerY,
        baseRadius * 1.45
      );
      ambientGrad.addColorStop(0, "rgba(43, 114, 255, 0.55)");
      ambientGrad.addColorStop(0.3, "rgba(29, 78, 216, 0.45)");
      ambientGrad.addColorStop(0.6, "rgba(30, 58, 138, 0.25)");
      ambientGrad.addColorStop(0.85, "rgba(15, 23, 42, 0.1)");
      ambientGrad.addColorStop(1, "rgba(4, 6, 12, 0)");

      ctx.fillStyle = ambientGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Active Liquid Water Swells (Multiple undulating, flowing liquid layers)
      const layers = [
        {
          radius: baseRadius * 0.88,
          speed: 1.0,
          waveFreq: 3,
          waveAmp: 55,
          color0: "rgba(59, 130, 246, 0.7)",
          color1: "rgba(29, 78, 216, 0.4)",
          color2: "rgba(4, 6, 12, 0)",
        },
        {
          radius: baseRadius * 0.68,
          speed: 1.35,
          waveFreq: 4,
          waveAmp: 48,
          color0: "rgba(96, 165, 250, 0.75)",
          color1: "rgba(37, 99, 235, 0.45)",
          color2: "rgba(4, 6, 12, 0)",
        },
        {
          radius: baseRadius * 0.52,
          speed: 1.7,
          waveFreq: 5,
          waveAmp: 38,
          color0: "rgba(147, 197, 253, 0.8)",
          color1: "rgba(59, 130, 246, 0.5)",
          color2: "rgba(4, 6, 12, 0)",
        },
        {
          radius: baseRadius * 0.35,
          speed: 2.1,
          waveFreq: 6,
          waveAmp: 28,
          color0: "rgba(224, 242, 254, 0.85)", // Specular cyan water crest
          color1: "rgba(147, 197, 253, 0.55)",
          color2: "rgba(37, 99, 235, 0)",
        },
      ];

      layers.forEach((layer, idx) => {
        ctx.save();
        ctx.beginPath();

        const numSteps = 42;
        const currentRadius = layer.radius;
        const layerTime = time * layer.speed;

        const points: { x: number; y: number }[] = [];
        for (let i = 0; i < numSteps; i++) {
          const angle = (i / numSteps) * Math.PI * 2;

          // Water wave simulation: Harmonic sinusoidal waves + Simplex fluid noise
          const harmonicWave =
            Math.sin(angle * layer.waveFreq + layerTime * 1.8) *
              (layer.waveAmp * 0.6) +
            Math.cos(angle * 2 - layerTime * 2.2) * (layer.waveAmp * 0.4);

          const noiseVal = noise2D(
            Math.cos(angle) * 1.5 + layerTime * 0.7 + idx * 20,
            Math.sin(angle) * 1.5 + layerTime * 0.7 + idx * 20
          );

          // Liquid ripple reaction if touched
          const px0 = centerX + Math.cos(angle) * currentRadius;
          const py0 = centerY + Math.sin(angle) * currentRadius;
          const distToRipple = Math.hypot(
            px0 - touchRipple.x,
            py0 - touchRipple.y
          );
          const rippleEffect =
            Math.sin(distToRipple * 0.05 - time * 5) *
            touchRipple.strength *
            25;

          const r = currentRadius + harmonicWave + noiseVal * 32 + rippleEffect;
          const px = centerX + Math.cos(angle) * r;
          const py = centerY + Math.sin(angle) * (r * 1.08); // Slight vertical water drape
          points.push({ x: px, y: py });
        }

        // Draw smooth fluid curve
        if (points.length > 0) {
          ctx.moveTo(
            (points[0].x + points[points.length - 1].x) / 2,
            (points[0].y + points[points.length - 1].y) / 2
          );
          for (let i = 0; i < points.length; i++) {
            const next = points[(i + 1) % points.length];
            ctx.quadraticCurveTo(
              points[i].x,
              points[i].y,
              (points[i].x + next.x) / 2,
              (points[i].y + next.y) / 2
            );
          }
        }
        ctx.closePath();

        // Fluid water gradient fill with lively shifting origin
        const gradShiftX = Math.sin(layerTime * 1.2) * 20;
        const gradShiftY = Math.cos(layerTime * 1.2) * 20;
        const grad = ctx.createRadialGradient(
          centerX + gradShiftX,
          centerY + gradShiftY,
          currentRadius * 0.05,
          centerX,
          centerY,
          currentRadius * 1.15
        );
        grad.addColorStop(0, layer.color0);
        grad.addColorStop(0.45, layer.color1);
        grad.addColorStop(1, layer.color2);

        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      // 3. Flowing Water Caustics / Liquid Shimmer Strands (Silky fluid streams)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        const cTime = time * (1.2 + c * 0.4);
        const startAngle = Math.PI * 0.6 + c * 0.4;
        const endAngle = Math.PI * 1.4 + c * 0.3;
        const cRadius = baseRadius * (0.42 + c * 0.16);

        for (let a = startAngle; a <= endAngle; a += 0.08) {
          const wave =
            Math.sin(a * 7 + cTime * 2.5) * 18 +
            Math.cos(a * 4 - cTime * 1.8) * 12;
          const r = cRadius + wave;
          const cx = centerX + Math.cos(a) * r;
          const cy = centerY + Math.sin(a) * r;

          if (a === startAngle) {
            ctx.moveTo(cx, cy);
          } else {
            ctx.lineTo(cx, cy);
          }
        }

        ctx.lineWidth = 14 + Math.sin(time * 3 + c) * 6;
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.18 + c * 0.07})`;
        ctx.stroke();
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleTouch);
      window.removeEventListener("touchmove", handleTouch);
    };
  }, []);

  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}
    >
      {/* Dynamic ambient water glow that expands & contracts */}
      <div className="absolute -top-10 -right-10 w-[380px] h-[480px] rounded-full bg-blue-600/30 blur-[90px] animate-pulse-glow" />
      <div className="absolute top-2 right-2 w-[280px] h-[340px] rounded-full bg-sky-400/25 blur-[70px]" />

      {/* 60fps Fluid Water Canvas with subtle diffusion for natural liquid viscosity */}
      <canvas
        ref={canvasRef}
        className="w-full h-full filter blur-[26px] opacity-95 transition-opacity"
      />

      {/* Soft gradient floor blending into deep dark background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#04060c]/25 to-[#04060c] pointer-events-none" />
    </div>
  );
}
