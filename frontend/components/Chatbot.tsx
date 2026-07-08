"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"

const WHATSAPP = "393483271755"
const EMAIL = "turtoropompilio@gmail.com"

type Message = { from: "bot" | "user"; text: string }
type Step = "product" | "sport" | "quantity" | "customization" | "delivery" | "summary"

type QuoteData = {
  product: string
  sport: string
  quantity: string
  customizations: string[]
  delivery: string
}

const QUOTE_STEPS: Step[] = ["product", "sport", "quantity", "customization", "delivery"]

const STEP_LABELS: Record<Step, string> = {
  product: "Tipo prodotto",
  sport: "Sport / Categoria",
  quantity: "Quantità",
  customization: "Personalizzazione",
  delivery: "Consegna",
  summary: "Riepilogo",
}

const PRODUCT_OPTIONS = [
  { label: "Divise sportive", desc: "Calcio, basket, volley e altri sport" },
  { label: "Costumi da allenamento", desc: "Nuoto per adulti, juniores e squadre" },
]

const SPORT_OPTIONS_DIVISE = ["Calcio", "Basket", "Volley", "Trekking", "Marcia", "Ciclismo", "Altro"]
const SPORT_OPTIONS_COSTUMI = ["Adulti", "Juniores", "Squadra"]

const QUANTITY_OPTIONS = ["1–5 pezzi", "6–15 pezzi", "16–30 pezzi", "31–50 pezzi", "Oltre 50"]
const CUSTOMIZATION_OPTIONS = ["Logo della società", "Colori del club", "Numero atleta", "Nome atleta"]
const DELIVERY_OPTIONS = ["Urgente (entro 2 sett.)", "Entro un mese", "1–3 mesi", "Nessuna fretta"]

function buildSummary(q: QuoteData): string {
  const isCostume = q.product === "Costumi da allenamento"
  const sportLine = isCostume ? "" : `⚽ Sport: ${q.sport}\n`
  return (
    `👕 Prodotto: ${q.product}\n` +
    sportLine +
    `📦 Quantità: ${q.quantity}\n` +
    `🎨 Personalizzazione: ${q.customizations.join(", ")}\n` +
    `🖨️ Tecnica: Sublimazione\n` +
    `📅 Consegna: ${q.delivery}`
  )
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>("product")
  const [quote, setQuote] = useState<QuoteData>({ product: "", sport: "", quantity: "", customizations: [], delivery: "" })
  const [pendingCustom, setPendingCustom] = useState<string[]>([])
  const [messages, setMessages] = useState<Message[]>([{
    from: "bot",
    text: "Ciao! 👋 Sono l'assistente di Pomp's.\nTi guido a configurare il tuo ordine in pochi passi.\n\nCosa stai cercando?",
  }])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, open])

  function advance(userText: string, nextStep: Step, nextBotMsg: string, update: Partial<QuoteData>) {
    setMessages((prev) => [...prev, { from: "user", text: userText }, { from: "bot", text: nextBotMsg }])
    setQuote((q) => ({ ...q, ...update }))
    setStep(nextStep)
  }

  function pickProduct(product: string) {
    if (product === "Costumi da allenamento") {
      advance(product, "quantity", "Perfetto! Quante ne servono circa?", { product })
    } else {
      advance(product, "sport", "Perfetto! Che sport pratica la tua associazione?", { product })
    }
  }

  function pickSport(sport: string) {
    advance(sport, "quantity", "Quante ne servono circa?", { sport })
  }

  function pickQuantity(quantity: string) {
    advance(quantity, "customization", "Che tipo di personalizzazione volete?\nPuoi selezionare più opzioni.", { quantity })
  }

  function confirmCustomization() {
    if (pendingCustom.length === 0) return
    advance(pendingCustom.join(", "), "delivery", "Quando vi serve la consegna?", { customizations: pendingCustom })
    setPendingCustom([])
  }

  function pickDelivery(delivery: string) {
    const updated = { ...quote, delivery }
    const summary = buildSummary(updated)
    setMessages((prev) => [
      ...prev,
      { from: "user", text: delivery },
      { from: "bot", text: `✅ Ecco il riepilogo del tuo preventivo:\n\n${summary}\n\nInvialo a Pomp's con un click!` },
    ])
    setQuote(updated)
    setStep("summary")
  }

  function restart() {
    setStep("product")
    setQuote({ product: "", sport: "", quantity: "", customizations: [], delivery: "" })
    setPendingCustom([])
    setMessages([{
      from: "bot",
      text: "Ciao! 👋 Sono l'assistente di Pomp's.\nTi guido a configurare il tuo ordine in pochi passi.\n\nCosa stai cercando?",
    }])
  }

  const activeSteps: Step[] = quote.product === "Costumi da allenamento"
    ? ["product", "quantity", "customization", "delivery"]
    : QUOTE_STEPS
  const stepIdx = activeSteps.indexOf(step as typeof QUOTE_STEPS[number])
  const whatsappUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Ciao Pomp's! Vorrei un preventivo:\n\n" + buildSummary(quote))}`
  const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent("Richiesta preventivo")}&body=${encodeURIComponent("Ciao Pomp's!\n\nVorrei un preventivo:\n\n" + buildSummary(quote))}`
  const sportOptions = quote.product === "Costumi da allenamento" ? SPORT_OPTIONS_COSTUMI : SPORT_OPTIONS_DIVISE

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 w-[min(360px,calc(100vw-2rem))] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-zinc-100">

          {/* Header */}
          <div className="bg-[#06377b] px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#00aeef] flex items-center justify-center text-white font-extrabold text-base shrink-0">
                P
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-tight">Preventivo guidato</p>
                <p className="text-white/50 text-xs">Pomp&apos;s — risposta entro 24h</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Chiudi"
              onClick={() => setOpen(false)}
              className="text-white/50 hover:text-white text-2xl leading-none transition-colors"
            >
              ×
            </button>
          </div>

          {/* Progress bar */}
          {step !== "summary" && (
            <div className="px-4 pt-3 pb-1 shrink-0">
              <div className="flex gap-1">
                {activeSteps.map((s, i) => (
                  <div
                    key={s}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= stepIdx ? "bg-[#00aeef]" : "bg-zinc-100"}`}
                  />
                ))}
              </div>
              <p className="text-xs text-zinc-400 mt-1.5">
                Passo {stepIdx + 1} di {activeSteps.length} — {STEP_LABELS[step]}
              </p>
            </div>
          )}

          {/* Messages */}
          <div className="overflow-y-auto p-4 space-y-3 max-h-60">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.from === "user"
                    ? "bg-[#06377b] text-white rounded-br-sm"
                    : "bg-zinc-100 text-zinc-700 rounded-bl-sm"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Step options */}
          <div className="px-3 pb-3 pt-2 border-t border-zinc-100 shrink-0">

            {step === "product" && (
              <div className="space-y-1.5">
                {PRODUCT_OPTIONS.map(({ label, desc }) => (
                  <button key={label} type="button" onClick={() => pickProduct(label)}
                    className="w-full text-left px-3 py-2.5 rounded-xl border border-[#06377b]/20 bg-[#f0f7ff] hover:bg-[#06377b] hover:border-[#06377b] transition-colors group">
                    <p className="text-xs font-semibold text-[#06377b] group-hover:text-white">{label}</p>
                    <p className="text-xs text-zinc-400 group-hover:text-white/70">{desc}</p>
                  </button>
                ))}
              </div>
            )}

            {step === "sport" && (
              <div className="flex flex-wrap gap-1.5">
                {sportOptions.map((s) => (
                  <button key={s} type="button" onClick={() => pickSport(s)}
                    className="text-xs bg-[#f0f7ff] text-[#06377b] border border-[#06377b]/20 px-3 py-1.5 rounded-full hover:bg-[#06377b] hover:text-white transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}

            {step === "quantity" && (
              <div className="flex flex-wrap gap-1.5">
                {QUANTITY_OPTIONS.map((q) => (
                  <button key={q} type="button" onClick={() => pickQuantity(q)}
                    className="text-xs bg-[#f0f7ff] text-[#06377b] border border-[#06377b]/20 px-3 py-1.5 rounded-full hover:bg-[#06377b] hover:text-white transition-colors">
                    {q}
                  </button>
                ))}
              </div>
            )}

            {step === "customization" && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {CUSTOMIZATION_OPTIONS.map((c) => {
                    const selected = pendingCustom.includes(c)
                    return (
                      <button key={c} type="button"
                        onClick={() => setPendingCustom((prev) => selected ? prev.filter((x) => x !== c) : [...prev, c])}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                          selected
                            ? "bg-[#06377b] text-white border-[#06377b]"
                            : "bg-[#f0f7ff] text-[#06377b] border-[#06377b]/20 hover:bg-[#06377b]/10"
                        }`}>
                        {selected ? "✓ " : ""}{c}
                      </button>
                    )
                  })}
                </div>
                <button type="button" onClick={confirmCustomization} disabled={pendingCustom.length === 0}
                  className="w-full bg-[#06377b] text-white text-sm font-semibold py-2 rounded-xl disabled:opacity-40 hover:bg-[#052d63] transition-colors">
                  Avanti →
                </button>
              </div>
            )}

            {step === "delivery" && (
              <div className="flex flex-wrap gap-1.5">
                {DELIVERY_OPTIONS.map((d) => (
                  <button key={d} type="button" onClick={() => pickDelivery(d)}
                    className="text-xs bg-[#f0f7ff] text-[#06377b] border border-[#06377b]/20 px-3 py-1.5 rounded-full hover:bg-[#06377b] hover:text-white transition-colors">
                    {d}
                  </button>
                ))}
              </div>
            )}

            {step === "summary" && (
              <div className="space-y-2">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
                  </svg>
                  Invia su WhatsApp
                </a>
                <a href={mailtoUrl}
                  className="flex items-center justify-center gap-2 w-full bg-[#06377b] hover:bg-[#052d63] text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4 shrink-0">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </svg>
                  Invia via email
                </a>
                <button type="button" onClick={restart}
                  className="w-full text-xs text-zinc-400 hover:text-zinc-600 py-1 transition-colors">
                  Ricomincia da capo
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Logo toggle button */}
      <button
        type="button"
        aria-label={open ? "Chiudi chat" : "Richiedi preventivo"}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 sm:right-6 z-50 bg-white rounded-2xl shadow-xl px-4 py-2.5 flex items-center gap-2.5 hover:shadow-2xl hover:scale-105 transition-all duration-200 border border-zinc-100"
      >
        <Image src="/logo.png" alt="Pomp's" width={90} height={45} className="h-9 w-auto object-contain" />
        {open ? (
          <span className="text-zinc-400 text-xl leading-none">×</span>
        ) : (
          <span className="w-2.5 h-2.5 rounded-full bg-[#00aeef] animate-pulse shrink-0" />
        )}
      </button>
    </>
  )
}
