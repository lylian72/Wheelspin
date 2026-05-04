"use client"

import { useRef, useState, useCallback, useEffect } from "react"

const WHEEL_COLORS = [
  "#f4f4f5",
  "#e4e4e7",
  "#fafafa",
  "#ececf0",
  "#f4f4f5",
  "#e4e4e7",
  "#fafafa",
  "#ececf0",
  "#f4f4f5",
  "#e4e4e7",
]

interface SpinWheelProps {
  items: string[]
  onResult: (winner: string) => void
}

export default function SpinWheel({ items, onResult }: SpinWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const animationRef = useRef<number>(0)
  const currentRotationRef = useRef(0)
  const [glowIntensity, setGlowIntensity] = useState(0)

  const drawWheel = useCallback(
    (ctx: CanvasRenderingContext2D, size: number, currentRotation: number) => {
      const center = size / 2
      const radius = center - 12
      const numItems = items.length

      ctx.clearRect(0, 0, size, size)

      ctx.save()
      ctx.beginPath()
      ctx.arc(center, center, radius + 6, 0, Math.PI * 2)
      ctx.strokeStyle = "rgba(15, 23, 42, 0.12)"
      ctx.lineWidth = 8
      ctx.stroke()
      ctx.restore()

      if (numItems > 0) {
        const tickCount = numItems * 3
        for (let i = 0; i < tickCount; i++) {
          const angle = (Math.PI * 2 / tickCount) * i
          const isMainTick = i % 3 === 0
          const innerR = radius + 2
          const outerR = radius + (isMainTick ? 10 : 6)

          ctx.beginPath()
          ctx.moveTo(
            center + Math.cos(angle) * innerR,
            center + Math.sin(angle) * innerR
          )
          ctx.lineTo(
            center + Math.cos(angle) * outerR,
            center + Math.sin(angle) * outerR
          )
          ctx.strokeStyle = isMainTick
            ? "rgba(15, 23, 42, 0.35)"
            : "rgba(15, 23, 42, 0.12)"
          ctx.lineWidth = isMainTick ? 2 : 1
          ctx.stroke()
        }
      }

      if (numItems === 0) {
        ctx.beginPath()
        ctx.arc(center, center, radius, 0, Math.PI * 2)
        ctx.fillStyle = "#f4f4f5"
        ctx.fill()
        ctx.strokeStyle = "rgba(15, 23, 42, 0.1)"
        ctx.lineWidth = 2
        ctx.stroke()
        ctx.fillStyle = "#71717a"
        ctx.font = "bold 16px Inter, sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("Secenek ekleyin", center, center)
        return
      }

      const sliceAngle = (Math.PI * 2) / numItems

      for (let i = 0; i < numItems; i++) {
        const startAngle = currentRotation + i * sliceAngle
        const endAngle = startAngle + sliceAngle
        const color = WHEEL_COLORS[i % WHEEL_COLORS.length]

        ctx.beginPath()
        ctx.moveTo(center, center)
        ctx.arc(center, center, radius, startAngle, endAngle)
        ctx.closePath()

        const midAngle = startAngle + sliceAngle / 2
        const gradientEnd = {
          x: center + Math.cos(midAngle) * radius,
          y: center + Math.sin(midAngle) * radius,
        }
        const gradient = ctx.createLinearGradient(
          center, center, gradientEnd.x, gradientEnd.y
        )
        gradient.addColorStop(0, color)
        gradient.addColorStop(1, color + "EE")
        ctx.fillStyle = gradient
        ctx.fill()

        ctx.beginPath()
        ctx.arc(center, center, radius, startAngle + 0.01, endAngle - 0.01)
        ctx.strokeStyle = `hsl(${(i * 360) / numItems}, 65%, 48%)`
        ctx.lineWidth = 3.5
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(center, center, radius - 5, startAngle + 0.02, endAngle - 0.02)
        ctx.strokeStyle = `hsla(${(i * 360) / numItems}, 55%, 42%, 0.35)`
        ctx.lineWidth = 1
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(center, center)
        ctx.lineTo(
          center + Math.cos(startAngle) * radius,
          center + Math.sin(startAngle) * radius
        )
        ctx.strokeStyle = "rgba(15, 23, 42, 0.1)"
        ctx.lineWidth = 1
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(center, center)
        ctx.arc(center, center, radius, startAngle, endAngle)
        ctx.closePath()
        const innerShadow = ctx.createRadialGradient(
          center, center, radius * 0.3, center, center, radius
        )
        innerShadow.addColorStop(0, "transparent")
        innerShadow.addColorStop(0.8, `hsla(${(i * 360) / numItems}, 50%, 50%, 0.08)`)
        innerShadow.addColorStop(1, `hsla(${(i * 360) / numItems}, 50%, 45%, 0.14)`)
        ctx.fillStyle = innerShadow
        ctx.fill()

        ctx.save()
        ctx.translate(center, center)
        ctx.rotate(startAngle + sliceAngle / 2)
        ctx.textAlign = "right"
        ctx.textBaseline = "middle"
        ctx.fillStyle = "#18181b"
        ctx.shadowColor = "rgba(255, 255, 255, 0.9)"
        ctx.shadowBlur = 4
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
        ctx.font = `bold ${Math.max(10, Math.min(15, 180 / numItems))}px Inter, system-ui, sans-serif`

        const text = items[i]
        const maxLen = numItems > 8 ? 8 : 14
        const displayText =
          text.length > maxLen ? text.substring(0, maxLen) + "..." : text
        if (displayText.length > 0) {
          ctx.fillText(displayText, radius - 20, 0)
        }
        ctx.restore()
      }

      ctx.beginPath()
      ctx.arc(center, center, 32, 0, Math.PI * 2)
      ctx.fillStyle = "#fafafa"
      ctx.fill()
      ctx.strokeStyle = "rgba(15, 23, 42, 0.12)"
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(center, center, 22, 0, Math.PI * 2)
      ctx.fillStyle = "#f4f4f5"
      ctx.fill()
      ctx.strokeStyle = "rgba(15, 23, 42, 0.08)"
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(center, center, 6, 0, Math.PI * 2)
      const dotGradient = ctx.createRadialGradient(
        center - 1, center - 1, 0, center, center, 6
      )
      dotGradient.addColorStop(0, "rgba(37, 99, 235, 0.45)")
      dotGradient.addColorStop(1, "rgba(37, 99, 235, 0.15)")
      ctx.fillStyle = dotGradient
      ctx.fill()
    },
    [items]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const displaySize = canvas.clientWidth
    canvas.width = displaySize * dpr
    canvas.height = displaySize * dpr
    ctx.scale(dpr, dpr)

    drawWheel(ctx, displaySize, rotation)
  }, [rotation, items, drawWheel])

  useEffect(() => {
    if (!isSpinning) {
      setGlowIntensity(0)
      return
    }
    let id: number
    let t = 0
    const animate = () => {
      t += 0.05
      setGlowIntensity(Math.sin(t) * 0.5 + 0.5)
      id = requestAnimationFrame(animate)
    }
    id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [isSpinning])

  const spin = useCallback(() => {
    if (isSpinning || items.length < 2) return
    setIsSpinning(true)

    const totalRotation = Math.PI * 2 * (5 + Math.random() * 5)
    const startRotation = currentRotationRef.current
    const targetRotation = startRotation + totalRotation
    const duration = 4000 + Math.random() * 2000
    const startTime = performance.now()

    const animate = (time: number) => {
      const elapsed = time - startTime
      const progress = Math.min(elapsed / duration, 1)

      const eased = 1 - Math.pow(1 - progress, 4)
      const current = startRotation + totalRotation * eased
      currentRotationRef.current = current
      setRotation(current)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        setIsSpinning(false)
        const numItems = items.length
        const sliceAngle = (Math.PI * 2) / numItems
        const normalizedRotation =
          ((targetRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
        const pointerAngle =
          (Math.PI * 2 - normalizedRotation + Math.PI * 1.5) % (Math.PI * 2)
        const winnerIndex = Math.floor(pointerAngle / sliceAngle) % numItems
        onResult(items[winnerIndex])
      }
    }

    animationRef.current = requestAnimationFrame(animate)
  }, [isSpinning, items, onResult])

  return (
    <div className="relative flex flex-col items-center gap-8">
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 drop-shadow-[0_2px_6px_rgba(15,23,42,0.12)]">
        <svg width="36" height="40" viewBox="0 0 36 40" fill="none">
          <defs>
            <linearGradient id="pointerGrad" x1="18" y1="0" x2="18" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#27272a" />
              <stop offset="1" stopColor="#52525b" />
            </linearGradient>
            <filter id="pointerShadow">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.12" />
            </filter>
          </defs>
          <polygon
            points="18,36 4,4 32,4"
            fill="url(#pointerGrad)"
            stroke="rgba(15,23,42,0.15)"
            strokeWidth="1"
            filter="url(#pointerShadow)"
          />
          <polygon
            points="18,30 10,8 20,8"
            fill="rgba(255,255,255,0.2)"
          />
        </svg>
      </div>

      <div
        className="relative rounded-full transition-all duration-300"
        style={{
          boxShadow: isSpinning
            ? `0 0 ${30 + glowIntensity * 20}px rgba(59, 130, 246, ${0.12 + glowIntensity * 0.1}), 0 0 ${60 + glowIntensity * 30}px rgba(59, 130, 246, ${0.06 + glowIntensity * 0.06})`
            : "0 0 24px rgba(15, 23, 42, 0.06), 0 8px 32px rgba(15, 23, 42, 0.08)",
        }}
      >
        <canvas
          ref={canvasRef}
          className="w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] md:w-[460px] md:h-[460px] cursor-pointer rounded-full ring-1 ring-zinc-200/80"
          onClick={spin}
        />
      </div>

      <button
        onClick={spin}
        disabled={isSpinning || items.length < 2}
        className="relative px-12 py-4 rounded-full text-lg font-bold tracking-widest uppercase transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-900 overflow-hidden group border border-zinc-200 bg-white shadow-md shadow-zinc-200/40 hover:shadow-lg"
        style={{
          background: isSpinning
            ? "linear-gradient(135deg, #f4f4f5, #e4e4e7)"
            : "linear-gradient(135deg, #ffffff, #f4f4f5)",
          boxShadow: isSpinning
            ? "0 0 24px rgba(59, 130, 246, 0.12)"
            : "0 4px 20px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        }}
      >
        <span className="relative z-10">
          {isSpinning ? "Donuyor..." : "ÇEVİR"}
        </span>
        {!isSpinning && (
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
        )}
      </button>
    </div>
  )
}
