"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, Trash2 } from "lucide-react"

interface ItemManagerProps {
  items: string[]
  onAdd: (item: string) => void
  onRemove: (index: number) => void
}

const ACCENT_COLORS = [
  "#4f8aff",
  "#ff6b6b",
  "#50d9a0",
  "#ffc857",
  "#a78bfa",
  "#f472b6",
  "#22d3ee",
  "#fb923c",
  "#2dd4bf",
  "#f43f5e",
]



export default function ItemManager({ items, onAdd, onRemove }: ItemManagerProps) {
  const [newItem, setNewItem] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [recentlyAdded, setRecentlyAdded] = useState<number | null>(null)

  const handleAdd = () => {
    const trimmed = newItem.trim()
    if (trimmed) {
      onAdd(trimmed)
      setNewItem("")
      setRecentlyAdded(items.length)
      inputRef.current?.focus()
      setTimeout(() => setRecentlyAdded(null), 600)
    }
  }

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [items.length])

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-[0.2em]">
          Secenekler
        </h3>
        <span className="text-xs font-mono text-white/20 bg-white/5 px-2.5 py-1 rounded-full">
          {items.length}
        </span>
      </div>

      {/* Add input */}
      <div className="flex gap-2 mb-5">
        <div className="relative flex-1 group">
          <input
            ref={inputRef}
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd()
            }}
            placeholder="Yeni secenek ekle..."
            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 focus:bg-white/[0.06] transition-all duration-300 text-sm"
          />
          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
        </div>
        <button
          onClick={handleAdd}
          disabled={!newItem.trim()}
          className="px-4 py-3 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-400 disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95 flex items-center"
          aria-label="Ekle"
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      </div>

      {/* Items list */}
      <div
        ref={listRef}
        className="flex flex-col gap-1.5 max-h-[320px] overflow-y-auto pr-1"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(255,255,255,0.08) transparent",
        }}
      >
        {items.length === 0 && (
          <div className="text-center py-10">
            <p className="text-white/15 text-sm">Henuz secenek eklenmedi</p>
            <p className="text-white/10 text-xs mt-1">Yukaridan ekleyin</p>
          </div>
        )}

        {items.map((item, index) => (
          <div
            key={`${item}-${index}`}
            className="group flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 hover:bg-white/[0.04]"
            style={{
              animation: recentlyAdded === index ? "fadeSlideIn 0.4s ease-out" : undefined,
            }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-black/50"
              style={{
                backgroundColor: ACCENT_COLORS[index % ACCENT_COLORS.length],
                ringColor: ACCENT_COLORS[index % ACCENT_COLORS.length] + "40",
              }}
            />
            <span className="flex-1 text-sm text-white/70 truncate group-hover:text-white/90 transition-colors duration-200">
              {item}
            </span>
            <button
              onClick={() => onRemove(index)}
              className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all duration-200 shrink-0 hover:scale-110"
              aria-label={`${item} sil`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
