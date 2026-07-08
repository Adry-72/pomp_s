"use client"

import { useEffect } from "react"
import Image from "next/image"

type Props = {
  images: string[]
  index: number
  apiUrl: string
  pathPrefix?: string
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

export default function Lightbox({ images, index, apiUrl, pathPrefix = "images", onClose, onPrev, onNext }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") onPrev()
      if (e.key === "ArrowRight") onNext()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose, onPrev, onNext])

  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualizzatore immagine"
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Chiudi"
        onClick={onClose}
        className="absolute top-4 right-5 text-white/60 hover:text-white text-4xl leading-none z-10"
      >
        ×
      </button>

      {images.length > 1 && (
        <button
          type="button"
          aria-label="Immagine precedente"
          onClick={(e) => { e.stopPropagation(); onPrev() }}
          className="absolute left-2 sm:left-4 text-white/60 hover:text-white text-5xl leading-none z-10 px-3 py-4"
        >
          ‹
        </button>
      )}

      <div
        className="relative mx-14 sm:mx-20 w-[min(90vw,800px)] h-[min(85vh,800px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={`${apiUrl}/${pathPrefix}/${images[index]}`}
          alt={images[index].replace(".webp", "")}
          fill
          unoptimized
          className="object-contain"
          sizes="min(90vw, 800px)"
          priority
        />
      </div>

      {images.length > 1 && (
        <button
          type="button"
          aria-label="Immagine successiva"
          onClick={(e) => { e.stopPropagation(); onNext() }}
          className="absolute right-2 sm:right-4 text-white/60 hover:text-white text-5xl leading-none z-10 px-3 py-4"
        >
          ›
        </button>
      )}

      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/40 text-sm tabular-nums select-none">
        {index + 1} / {images.length}
      </p>
    </div>
  )
}
