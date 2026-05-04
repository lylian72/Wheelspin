"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import HandDrawGame from "@/components/hand-draw-game"
import { HAND_DRAW_GAME_LABEL } from "@/lib/wheel-constants"

interface ResultModalProps {
  winner: string
  onClose: () => void
  onPlay: () => void
}

interface ConfettiPiece {
  x: number
  y: number
  rotation: number
  color: string
  size: number
  speedX: number
  speedY: number
  rotationSpeed: number
}

const CONFETTI_COLORS = [
  "#3B82F6", "#EF4444", "#10B981", "#F59E0B",
  "#8B5CF6", "#EC4899", "#06B6D4", "#F97316",
]

function isBlankWinner(winner: string) {
  return winner.trim().length === 0
}

export default function ResultModal({ winner, onClose, onPlay }: ResultModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)

  const isHandGame = winner === HAND_DRAW_GAME_LABEL
  const isBlank = isBlankWinner(winner)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
  }, [])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [onClose])

  useEffect(() => {
    if (isHandGame) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const pieces: ConfettiPiece[] = []
    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        rotation: Math.random() * 360,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: Math.random() * 8 + 4,
        speedX: (Math.random() - 0.5) * 3,
        speedY: Math.random() * 4 + 2,
        rotationSpeed: (Math.random() - 0.5) * 10,
      })
    }

    let animId: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (const piece of pieces) {
        ctx.save()
        ctx.translate(piece.x, piece.y)
        ctx.rotate((piece.rotation * Math.PI) / 180)

        ctx.fillStyle = piece.color
        ctx.fillRect(
          -piece.size / 2,
          -piece.size / 4,
          piece.size,
          piece.size / 2
        )

        ctx.restore()

        piece.x += piece.speedX
        piece.y += piece.speedY
        piece.rotation += piece.rotationSpeed
        piece.speedY += 0.05

        if (piece.y > canvas.height + 20) {
          piece.y = -20
          piece.x = Math.random() * canvas.width
          piece.speedY = Math.random() * 4 + 2
        }
      }

      animId = requestAnimationFrame(animate)
    }

    animate()
    return () => cancelAnimationFrame(animId)
  }, [isHandGame])

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center transition-all duration-500"
      style={{
        backgroundColor: visible ? "rgba(248, 250, 252, 0.88)" : "rgba(248, 250, 252, 0)",
        backdropFilter: visible ? "blur(12px)" : "blur(0px)",
      }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Sonuc"
    >
      {!isHandGame && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
      )}

      <div
        className={`relative z-10 w-[90%] text-center transition-all duration-500 ${
          isHandGame ? "max-w-3xl" : "max-w-md"
        }`}
        style={{
          transform: visible ? "scale(1) translateY(0)" : "scale(0.8) translateY(30px)",
          opacity: visible ? 1 : 0,
        }}
      >
        <div className="absolute -inset-4 bg-blue-500/10 rounded-3xl blur-2xl" />

        <div className="relative bg-white border border-zinc-200/80 rounded-3xl p-8 sm:p-10 shadow-xl shadow-zinc-200/50">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-700 transition-colors duration-200"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>

          {isHandGame ? (
            <>
              <div className="mb-6 text-sm font-bold uppercase tracking-[0.25em] text-blue-600/90">
                Elle çizim
              </div>
              <h2 className="text-xl font-semibold text-zinc-800 mb-6">
                İşaret parmağınla çiz
              </h2>
              <HandDrawGame onClose={onClose} />
            </>
          ) : (
            <>
              <div className="mb-2 text-sm font-bold uppercase tracking-[0.3em] text-blue-600/80">
                Tebrikler
              </div>

              <h2 className="text-lg font-medium text-zinc-500 mb-3">
                Kazanan
              </h2>

              <p className="text-4xl sm:text-5xl font-black text-zinc-900 mb-10 text-balance leading-tight min-h-[3rem]">
                {isBlank ? "—" : winner}
              </p>

              {isBlank && (
                <p className="text-sm text-zinc-500 mb-8 -mt-4">
                  Bu dilim boş — bir sonraki çevirmede şansın yaver gider.
                </p>
              )}

              <div className="flex items-center gap-4 justify-center flex-wrap">
                <button
                  onClick={onClose}
                  className="relative px-8 py-3.5 rounded-full text-zinc-800 font-semibold overflow-hidden group transition-all duration-300 hover:scale-105 active:scale-95 border border-zinc-200 bg-zinc-50 hover:bg-zinc-100"
                >
                  <span className="relative z-10">Tekrar Cevir</span>
                </button>

                <button
                  onClick={onPlay}
                  className="relative px-8 py-3.5 rounded-full text-white font-bold overflow-hidden group transition-all duration-300 hover:scale-105 active:scale-95 tracking-wider bg-gradient-to-br from-green-600 to-green-500 shadow-lg shadow-green-600/25"
                >
                  <span className="relative z-10">OYNA</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
