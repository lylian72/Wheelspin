"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type InitState = "idle" | "loading" | "ready" | "error"

interface HandDrawGameProps {
  onClose: () => void
}

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm"
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task"

const INDEX_TIP = 8

/** Sadece ne çizileceği — ek talimat yok. En az 50 farklı başlık. */
const DRAW_CHALLENGES = [
  "UFO",
  "Pizza dilimi",
  "Köpek balığı",
  "Ejderha",
  "Kedi",
  "Hayalet",
  "Robot",
  "Kaktüs",
  "Flamingo",
  "Penguen",
  "Dinozor",
  "Volkan",
  "Donut",
  "Avokado",
  "Sosisli",
  "Muz",
  "Uzaylı",
  "Denizanası",
  "Ördek",
  "Meteor",
  "Patates",
  "Limon",
  "Kutu pizza",
  "Köpek",
  "Güneş",
  "Ay",
  "Yıldız",
  "Bulut",
  "Gökküşağı",
  "Kalp",
  "Ev",
  "Ağaç",
  "Çiçek",
  "Araba",
  "Bisiklet",
  "Uçak",
  "Gemi",
  "Deniz feneri",
  "Balık",
  "Kurbağa",
  "Kaplumbağa",
  "Yılan",
  "Kelebek",
  "Arı",
  "Elma",
  "Kiraz",
  "Karpuz",
  "Kar tanesi",
  "Dağ",
  "Nehir",
  "Çadır",
  "Kulaklık",
  "Telefon",
  "Saat",
  "Şemsiye",
  "Çizme",
  "Bere",
  "Kravat",
  "Bardak",
  "Çatal",
  "Tencere",
  "Kılıç",
  "Kalkan",
  "Taç",
  "Kupa",
  "Sandalye",
  "Masa",
  "Kitap",
  "Kalem",
  "Silgi",
  "Çan",
  "Yaprak",
  "Mantar",
  "Kurabiye",
  "Dondurma",
  "Cupcake",
  "Balon",
  "Roket",
  "Helikopter",
  "Tren",
  "Otobüs",
  "Çekiç",
  "Anahtar",
  "Kilit",
  "Yüzük",
  "Gitar",
  "Davul",
  "Keman",
  "Yengeç",
  "Ahtapot",
  "Denizyıldızı",
  "Midye",
  "İstiridye",
  "Martı",
  "Baykuş",
  "Tavuk",
  "Horoz",
  "İnek",
  "Koyun",
  "Domates",
  "Havuç",
  "Brokoli",
  "Ananas",
  "Nar",
  "Üzüm",
  "Çilek",
  "Kaktüs çiçeği",
  "Köprü",
  "Kale",
  "Fener",
  "Çan kulesi",
  "Piramit",
  "Sphinx",
  "Buzdağı",
  "Şelale",
  "Çöl",
  "Orman",
  "Ada",
  "Fırtına",
  "Gök gürültüsü",
  "Şimşek",
  "Gökkuşağı balığı",
  "Denizaltı",
  "Paraşüt",
  "Yelken",
  "Buz pateni",
  "Kayak",
  "Snowboard",
  "Futbol topu",
  "Basket potası",
  "Tenis raketi",
  "Vazo",
  "Palyaço burnu",
  "Peruk",
  "Gözlük",
  "Maske",
  "Pelerin",
  "Sihirli değnek",
  "Halloween balkabağı",
  "Noel ağacı",
  "Hediye paketi",
  "Kardan adam",
  "İp",
  "Merdiven",
  "Kapı",
  "Pencere",
  "Baca",
  "Anten",
  "Uydu",
  "Teleskop",
  "Mikroskop",
  "Pusula",
  "Harita",
  "Hazine sandığı",
  "Korsan bayrağı",
  "Dümen",
  "Çapa",
  "Can simidi",
  "Sörf tahtası",
  "Pasta",
  "Waffle",
  "Pankek",
  "Sushi",
  "Ramen kasesi",
  "Hamburger",
  "Tako",
  "Burrito",
  "Makarna",
  "Spagetti",
  "Peynir",
  "Yumurta",
  "Bacon",
  "Tost",
  "Kruvasan",
  "Baget",
  "Pide",
  "Lahmacun",
  "Simit",
  "Börek",
  "Baklava",
  "Lokum",
  "Dondurma külahı",
  "Şekerleme",
  "Lolipop",
  "Patlamış mısır",
  "Hot dog",
  "Taco",
  "Nachos",
]

function shuffleChallenges(): string[] {
  const a = [...DRAW_CHALLENGES]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Yeni deste: son gösterilenle başta çakışmayı önle (mümkünse). */
function reshuffleAvoidingFirst(last: string | null): string[] {
  const deck = shuffleChallenges()
  if (last != null && deck.length > 1 && deck[0] === last) {
    const k = deck.findIndex((x, i) => i > 0 && x !== last)
    if (k > 0) {
      ;[deck[0], deck[k]] = [deck[k], deck[0]]
    }
  }
  return deck
}

type Landmark = { x: number; y: number; z?: number }

function distance(a: Landmark, b: Landmark) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

/** Fist / closed hand: most fingers curled toward palm (tip not past PIP from wrist). */
function isHandClosedFist(lm: Landmark[]): boolean {
  const wrist = lm[0]
  const fingers = [
    { tip: 8, pip: 6 },
    { tip: 12, pip: 10 },
    { tip: 16, pip: 14 },
    { tip: 20, pip: 18 },
  ]
  let curled = 0
  for (const { tip, pip } of fingers) {
    const dTip = distance(lm[tip], wrist)
    const dPip = distance(lm[pip], wrist)
    if (dTip < dPip * 1.05) curled++
  }
  return curled >= 3
}

/** Open enough to draw: not a fist and index finger extended. */
function isHandOpenForDrawing(lm: Landmark[]): boolean {
  if (isHandClosedFist(lm)) return false
  const wrist = lm[0]
  const idxTip = lm[8]
  const idxPip = lm[6]
  const dTipWrist = distance(idxTip, wrist)
  const dPipWrist = distance(idxPip, wrist)
  return dTipWrist >= dPipWrist * 0.98
}

export default function HandDrawGame({ onClose }: HandDrawGameProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkerRef = useRef<{ close: () => void } | null>(null)
  const rafRef = useRef<number>(0)
  const lastNormRef = useRef<{ x: number; y: number } | null>(null)
  const lastVideoTimeRef = useRef(-1)
  const lastHandOpenRef = useRef<boolean | null>(null)
  const challengeOrderRef = useRef<string[]>(reshuffleAvoidingFirst(null))
  const challengeIndexRef = useRef(0)

  const [initState, setInitState] = useState<InitState>("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [challenge, setChallenge] = useState(
    () => challengeOrderRef.current[0] ?? ""
  )
  const [showTask, setShowTask] = useState(false)
  const [handDrawing, setHandDrawing] = useState<boolean | null>(null)

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    lastNormRef.current = null
  }, [])

  const playAgain = useCallback(() => {
    const order = challengeOrderRef.current
    let next = challengeIndexRef.current + 1
    if (next >= order.length) {
      const last = order[challengeIndexRef.current]
      challengeOrderRef.current = reshuffleAvoidingFirst(last ?? null)
      next = 0
    }
    challengeIndexRef.current = next
    setChallenge(challengeOrderRef.current[next] ?? "")
    setShowTask(false)
    clearCanvas()
  }, [clearCanvas])

  const fitCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = canvas?.parentElement
    if (!canvas || !wrap) return
    const w = wrap.clientWidth
    const h = wrap.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.strokeStyle = "#2563eb"
      ctx.lineWidth = 4
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      setInitState("loading")
      setErrorMessage(null)

      const video = videoRef.current
      if (!video) {
        setInitState("error")
        setErrorMessage("Video hazır değil.")
        return
      }

      let stream: MediaStream | null = null
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
      } catch {
        if (!cancelled) {
          setInitState("error")
          setErrorMessage("Kamera izni gerekli. Lütfen tarayıcı ayarlarından izin verin.")
        }
        return
      }

      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }

      video.srcObject = stream
      try {
        await video.play()
      } catch {
        if (!cancelled) {
          setInitState("error")
          setErrorMessage("Kamera görüntüsü başlatılamadı.")
          stream.getTracks().forEach((t) => t.stop())
        }
        return
      }

      let HandLandmarker: typeof import("@mediapipe/tasks-vision").HandLandmarker
      let FilesetResolver: typeof import("@mediapipe/tasks-vision").FilesetResolver
      try {
        const vision = await import("@mediapipe/tasks-vision")
        HandLandmarker = vision.HandLandmarker
        FilesetResolver = vision.FilesetResolver
      } catch {
        if (!cancelled) {
          setInitState("error")
          setErrorMessage("Görü modeli yüklenemedi. Bağlantınızı kontrol edin.")
          stream.getTracks().forEach((t) => t.stop())
        }
        return
      }

      const wasm = await FilesetResolver.forVisionTasks(WASM_BASE)

      const tryCreate = async (delegate: "GPU" | "CPU") =>
        HandLandmarker.createFromOptions(wasm, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate,
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6,
        })

      let landmarker: Awaited<ReturnType<typeof tryCreate>> | null = null
      try {
        landmarker = await tryCreate("GPU")
      } catch {
        try {
          landmarker = await tryCreate("CPU")
        } catch {
          if (!cancelled) {
            setInitState("error")
            setErrorMessage("El algılama modeli başlatılamadı.")
            stream.getTracks().forEach((t) => t.stop())
          }
          return
        }
      }

      if (cancelled) {
        landmarker.close()
        stream.getTracks().forEach((t) => t.stop())
        return
      }

      landmarkerRef.current = landmarker
      setInitState("ready")

      const tick = () => {
        if (cancelled || !landmarkerRef.current) return
        const v = videoRef.current
        const canvas = canvasRef.current
        if (!v || !canvas || v.readyState < 2) {
          rafRef.current = requestAnimationFrame(tick)
          return
        }

        if (v.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = v.currentTime
          const result = landmarkerRef.current.detectForVideo(v, performance.now())

          const ctx = canvas.getContext("2d")
          if (ctx && result.landmarks.length > 0) {
            const lm = result.landmarks[0] as Landmark[]
            const canDraw = isHandOpenForDrawing(lm)

            if (canDraw !== lastHandOpenRef.current) {
              lastHandOpenRef.current = canDraw
              setHandDrawing(canDraw)
            }

            if (!canDraw) {
              lastNormRef.current = null
            } else {
              const tip = lm[INDEX_TIP]
              if (!tip) {
                rafRef.current = requestAnimationFrame(tick)
                return
              }
              const wrap = canvas.parentElement
              const cw = wrap?.clientWidth ?? canvas.clientWidth
              const ch = wrap?.clientHeight ?? canvas.clientHeight
              const mx = tip.x * cw
              const my = tip.y * ch

              const last = lastNormRef.current
              const nx = tip.x
              const ny = tip.y
              if (last) {
                const dx = nx - last.x
                const dy = ny - last.y
                if (dx * dx + dy * dy > 0.00002) {
                  ctx.beginPath()
                  ctx.moveTo(last.x * cw, last.y * ch)
                  ctx.lineTo(mx, my)
                  ctx.stroke()
                }
              }
              lastNormRef.current = { x: nx, y: ny }
            }
          } else {
            lastNormRef.current = null
            if (lastHandOpenRef.current !== null) {
              lastHandOpenRef.current = null
              setHandDrawing(null)
            }
          }
        }

        rafRef.current = requestAnimationFrame(tick)
      }

      fitCanvas()
      rafRef.current = requestAnimationFrame(tick)
    }

    run()

    return () => {
      cancelled = true
      cancelAnimationFrame(rafRef.current)
      landmarkerRef.current?.close()
      landmarkerRef.current = null
      const v = videoRef.current
      if (v?.srcObject) {
        const s = v.srcObject as MediaStream
        s.getTracks().forEach((t) => t.stop())
        v.srcObject = null
      }
    }
  }, [fitCanvas])

  useEffect(() => {
    const onResize = () => {
      fitCanvas()
      clearCanvas()
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [fitCanvas, clearCanvas])

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      <p className="text-sm text-zinc-600 text-center leading-relaxed">
        Avucunu aç ve işaret parmağınla çiz; yumruk yapınca kalem durur. Görevi istediğinde gösterip gizleyebilirsin.
      </p>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setShowTask((s) => !s)}
          disabled={initState !== "ready"}
          className="px-5 py-2.5 rounded-full text-sm font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 disabled:opacity-40 transition-colors"
        >
          {showTask ? "Görevi gizle" : "Ne çizeceğimi göster"}
        </button>
        {initState === "ready" && handDrawing !== null && (
          <span
            className={`text-center sm:text-left text-xs font-semibold px-3 py-2 rounded-full border ${
              handDrawing
                ? "bg-green-50 text-green-800 border-green-200"
                : "bg-zinc-100 text-zinc-600 border-zinc-200"
            }`}
          >
            {handDrawing ? "El açık — çiziliyor" : "El kapalı — çizim yok"}
          </span>
        )}
      </div>

      {showTask && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/90 px-4 py-3 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600/90 mb-1">
            Bu turda çiz
          </p>
          <p className="text-lg font-bold text-zinc-900 text-balance leading-snug">{challenge}</p>
        </div>
      )}

      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-zinc-900 shadow-inner ring-1 ring-zinc-200">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover [transform:scaleX(-1)]"
          playsInline
          muted
          autoPlay
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full pointer-events-none [transform:scaleX(-1)]"
          aria-hidden
        />

        {initState === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-zinc-700 text-sm font-medium">
            Kamera ve el modeli yükleniyor…
          </div>
        )}

        {initState === "error" && errorMessage && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/90 p-6 text-center text-zinc-800 text-sm">
            {errorMessage}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={playAgain}
          disabled={initState !== "ready"}
          className="px-5 py-2.5 rounded-full text-sm font-semibold bg-violet-50 text-violet-900 border border-violet-200 hover:bg-violet-100 disabled:opacity-40 transition-colors"
        >
          Tekrar oyna
        </button>
        <button
          type="button"
          onClick={clearCanvas}
          disabled={initState !== "ready"}
          className="px-5 py-2.5 rounded-full text-sm font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200 hover:bg-zinc-200 disabled:opacity-40 transition-colors"
        >
          Çizimi temizle
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Kapat
        </button>
      </div>
    </div>
  )
}
