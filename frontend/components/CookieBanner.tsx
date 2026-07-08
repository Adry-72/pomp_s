"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem("cookie_consent")) setVisible(true)
  }, [])

  function accept() {
    localStorage.setItem("cookie_consent", "accepted")
    setVisible(false)
  }

  function minimal() {
    localStorage.setItem("cookie_consent", "minimal")
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] bg-white border-t border-zinc-200 shadow-2xl px-4 py-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="text-xs text-zinc-500 leading-relaxed flex-1">
          Questo sito utilizza cookie tecnici necessari al funzionamento. Consulta la nostra{" "}
          <Link href="/cookie-policy" className="text-[#00aeef] underline hover:text-[#06377b] transition-colors">
            Cookie Policy
          </Link>{" "}
          e la{" "}
          <Link href="/privacy-policy" className="text-[#00aeef] underline hover:text-[#06377b] transition-colors">
            Privacy Policy
          </Link>{" "}
          per maggiori informazioni.
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={minimal}
            className="text-xs px-4 py-2 rounded-lg border border-zinc-200 text-zinc-500 hover:border-zinc-400 transition-colors"
          >
            Solo necessari
          </button>
          <button
            type="button"
            onClick={accept}
            className="text-xs px-4 py-2 rounded-lg bg-[#06377b] text-white hover:bg-[#052d63] transition-colors font-medium"
          >
            Accetta tutto
          </button>
        </div>
      </div>
    </div>
  )
}
