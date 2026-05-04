"use client"

import { useState, useCallback } from "react"
import SpinWheel from "@/components/spin-wheel"
import ResultModal from "@/components/result-modal"
import AnimatedBackground from "@/components/animated-background"
import { HAND_DRAW_GAME_LABEL } from "@/lib/wheel-constants"

const ITEMS = [
  "2D 1Y",
  "",
  "Seni Kampüsten Atar mıydık?",
  "Bahane Üretme Yarışması",
  HAND_DRAW_GAME_LABEL,
]

export default function Home() {
  const [winner, setWinner] = useState<string | null>(null)

  const handleResult = useCallback((result: string) => {
    setWinner(result)
  }, [])

  return (
    <main
      className="relative min-h-screen flex flex-col overflow-hidden bg-slate-50 text-zinc-900"
    >
      <AnimatedBackground />

      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          zIndex: 0,
        }}
        aria-hidden="true"
      />

      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 40% 50%, rgba(59, 130, 246, 0.08) 0%, transparent 60%)",
          zIndex: 0,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="w-full py-6 px-6 flex flex-col items-center justify-center gap-1">
          <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight">
            {"ÇARKI ÇEVİR"}
          </h1>
          <p className="text-[11px] text-zinc-400 tracking-[0.35em] uppercase font-medium">
            IEEE KHAS STUDENT BRANCH
          </p>
        </header>

        <div className="relative mx-auto w-full max-w-2xl px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-zinc-200 to-transparent" />
          <div className="absolute inset-0 h-px bg-gradient-to-r from-transparent via-blue-400/25 to-transparent blur-sm" />
        </div>

        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16 px-6 py-8">
          <div className="flex flex-col items-center">
            <SpinWheel items={ITEMS} onResult={handleResult} />
          </div>

          <div className="flex flex-col items-center gap-3 p-7 rounded-2xl bg-white/80 border border-zinc-200/80 shadow-sm backdrop-blur-sm">
            <p className="text-[10px] text-zinc-400 uppercase tracking-[0.3em] font-bold">
              {"IEEE KHAS'A KATIL"}
            </p>
            <div className="bg-white rounded-xl p-3 shadow-md shadow-zinc-200/50 ring-1 ring-zinc-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/whatsapp-20image-202026-02-02-20at-2022.jpeg"
                alt="IEEE KHAS Student Branch QR Kodu"
                width={130}
                height={130}
                className="rounded-lg"
              />
            </div>
            <p className="text-[10px] text-zinc-400 font-medium">
              QR kodu okutarak bize ulasin
            </p>
          </div>
        </div>

        <footer className="w-full py-4 text-center relative z-10">
          <div className="relative mx-auto w-full max-w-2xl px-6 mb-4">
            <div className="h-px bg-gradient-to-r from-transparent via-zinc-200 to-transparent" />
          </div>
          <p className="text-[10px] text-zinc-400 tracking-[0.2em] uppercase">
            IEEE KHAS Student Branch
          </p>
        </footer>
      </div>

      {winner !== null && (
        <ResultModal winner={winner} onClose={() => setWinner(null)} onPlay={() => setWinner(null)} />
      )}
    </main>
  )
}
