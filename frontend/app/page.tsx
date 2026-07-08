"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { motion } from "motion/react"
import {
  PhoneIcon,
  EnvelopeSimpleIcon,
  WhatsappLogoIcon,
  InstagramLogoIcon,
  FacebookLogoIcon,
  UserIcon,
  SparkleIcon,
  UsersThreeIcon,
  HeartIcon,
  ScissorsIcon,
  PrinterIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react"
import Lightbox from "@/components/Lightbox"
import Chatbot from "@/components/Chatbot"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

const PHONE = "3483271755"
const EMAIL = "turtoropompilio@gmail.com"
const WHATSAPP = "393483271755"
const INSTAGRAM = "pompswim"
const FACEBOOK_URL = "https://www.facebook.com/pomps"

const COSTUMI = [
  {
    sport: "Adulti",
    desc: "Costumi da allenamento su misura per nuotatori adulti. Tessuti tecnici ad alta durata, vestibilità perfetta per uomo e donna.",
    tags: ["Uomo", "Donna", "Su misura"],
    Icon: UserIcon,
  },
  {
    sport: "Juniores",
    desc: "Costumi pensati per i più giovani: comfort, libertà di movimento e taglie crescita per accompagnare ogni fase dello sviluppo.",
    tags: ["Ragazzi", "Ragazze", "Taglie crescita"],
    Icon: SparkleIcon,
  },
  {
    sport: "Squadra",
    desc: "Ordini multipli con colori, logo e numeri del tuo club. Prezzi dedicati per gruppi e società sportive.",
    tags: ["Club", "Logo personalizzato", "Prezzi gruppo"],
    Icon: UsersThreeIcon,
  },
]

const STEPS = [
  {
    num: "01",
    title: "Raccontaci la tua idea",
    desc: "Compila il form con sport, numero di atleti, colori e loghi preferiti. Bastano 2 minuti.",
  },
  {
    num: "02",
    title: "Risposta in 24 ore",
    desc: "Ti contatteremo entro 24 ore con proposte personalizzate e il bozzetto della tua divisa.",
  },
  {
    num: "03",
    title: "Indossate la vittoria",
    desc: "Dopo l'approvazione produciamo e consegnamo ogni divisa realizzata su misura per la tua squadra.",
  },
]

const CHI_SIAMO_VALUES = [
  { label: ["Passione per lo sport", "e per l'artigianato"], Icon: HeartIcon, weight: "fill" as const },
  { label: ["Tessuti selezionati", "con cura"], Icon: ScissorsIcon, weight: "regular" as const },
  { label: ["Stampa a sublimazione", "ad alta definizione"], Icon: PrinterIcon, weight: "regular" as const },
  { label: ["Colori vibranti", "e massima durata"], Icon: ShieldCheckIcon, weight: "fill" as const },
]

// ── Shared components ──────────────────────────────────────────────────────

type ContactCardProps = {
  href: string
  icon: React.ReactNode
  label: string
  value: string
  span?: boolean
}

function ContactCard({ href, icon, label, value, span }: ContactCardProps) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className={`flex items-center gap-4 bg-white/10 hover:bg-white/20 transition-colors rounded-2xl px-5 py-4${span ? " sm:col-span-2" : ""}`}
    >
      <span className="text-[#00aeef] shrink-0">{icon}</span>
      <div className="text-left min-w-0">
        <p className="text-xs text-white/50 uppercase tracking-widest">{label}</p>
        <p className="font-semibold truncate">{value}</p>
      </div>
    </a>
  )
}

function FadeIn({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────

type FormData = { name: string; contact: string; message: string }
type FormStatus = "idle" | "sending" | "sent" | "error"
type IgPost = { id: string; caption: string; media_url: string; permalink: string; timestamp: string }
type GalleryItem = { filename: string; category: string }

export default function Home() {
  const [images, setImages] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [formData, setFormData] = useState<FormData>({ name: "", contact: "", message: "" })
  const [formStatus, setFormStatus] = useState<FormStatus>("idle")
  const [igPosts, setIgPosts] = useState<IgPost[]>([])
  const [costumiImages, setCostumiImages] = useState<GalleryItem[]>([])
  const [costumiLoading, setCostumiLoading] = useState(true)
  const [costumiTab, setCostumiTab] = useState<"tutti" | "adulti" | "juniores" | "squadra">("tutti")
  const [costumiLightboxIdx, setCostumiLightboxIdx] = useState<number | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/images`)
      .then((r) => r.json())
      .then(setImages)
      .catch(console.error)
      .finally(() => setLoading(false))
    fetch(`${API_URL}/instagram/feed`)
      .then((r) => r.ok ? r.json() : [])
      .then(setIgPosts)
      .catch(() => {})
    fetch(`${API_URL}/costumi`)
      .then((r) => r.json())
      .then(setCostumiImages)
      .catch(() => {})
      .finally(() => setCostumiLoading(false))
  }, [])

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMenuOpen(false) }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  const openLightbox = (i: number) => setLightboxIndex(i)
  const closeLightbox = () => setLightboxIndex(null)

  const filteredCostumi = costumiTab === "tutti"
    ? costumiImages
    : costumiImages.filter((c) => c.category === costumiTab)

  async function handleContactSubmit() {
    if (!formData.name.trim() || !formData.contact.trim() || !formData.message.trim()) return
    setFormStatus("sending")
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      setFormStatus(res.ok ? "sent" : "error")
    } catch {
      setFormStatus("error")
    }
  }

  return (
    <main className="min-h-screen bg-white flex flex-col">
      {lightboxIndex !== null && (
        <Lightbox
          images={images.map((d) => d.filename)}
          index={lightboxIndex}
          apiUrl={API_URL}
          onClose={closeLightbox}
          onPrev={() => setLightboxIndex((i) => i === null ? null : (i - 1 + images.length) % images.length)}
          onNext={() => setLightboxIndex((i) => i === null ? null : (i + 1) % images.length)}
        />
      )}
      {costumiLightboxIdx !== null && (
        <Lightbox
          images={filteredCostumi.map((c) => c.filename)}
          index={costumiLightboxIdx}
          apiUrl={API_URL}
          pathPrefix="costumi/image"
          onClose={() => setCostumiLightboxIdx(null)}
          onPrev={() => setCostumiLightboxIdx((i) => i === null ? null : (i - 1 + filteredCostumi.length) % filteredCostumi.length)}
          onNext={() => setCostumiLightboxIdx((i) => i === null ? null : (i + 1) % filteredCostumi.length)}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-zinc-100 px-6 py-2 shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex flex-col items-center">
            <Image
              src="/logo.png"
              alt="Pomp's"
              width={140}
              height={60}
              className="h-12 w-auto object-contain"
              priority
            />
            <span className="text-[10px] font-normal tracking-[0.3em] text-zinc-500 uppercase -mt-1">
              Sportswear &amp; Teamwear
            </span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-bold text-[#06377b]">
            <a href="#mockup" className="hover:text-[#00aeef] transition-colors">Divise sportive</a>
            <a href="#costumi" className="hover:text-[#00aeef] transition-colors">Costumi</a>
            <a href="#come-funziona" className="hover:text-[#00aeef] transition-colors">Come funziona</a>
            <a href="#chi-siamo" className="hover:text-[#00aeef] transition-colors">Chi siamo</a>
            <a href="#preventivo" className="hover:text-[#00aeef] transition-colors">Preventivo</a>
            <a href="#contatti" className="hover:text-[#00aeef] transition-colors">Contatti</a>
          </nav>
          <button
            type="button"
            aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden flex flex-col gap-1.5 p-2"
          >
            <span className={`block h-0.5 w-6 bg-[#06377b] transition-all duration-300 origin-center ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block h-0.5 w-6 bg-[#06377b] transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-6 bg-[#06377b] transition-all duration-300 origin-center ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
        <nav
          className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-64 mt-4 pt-4 border-t border-zinc-100" : "max-h-0"}`}
        >
          <div className="flex flex-col gap-4 text-sm font-bold text-[#06377b] pb-2">
            <a href="#mockup" onClick={() => setMenuOpen(false)} className="hover:text-[#00aeef] transition-colors">Divise sportive</a>
            <a href="#costumi" onClick={() => setMenuOpen(false)} className="hover:text-[#00aeef] transition-colors">Costumi</a>
            <a href="#come-funziona" onClick={() => setMenuOpen(false)} className="hover:text-[#00aeef] transition-colors">Come funziona</a>
            <a href="#chi-siamo" onClick={() => setMenuOpen(false)} className="hover:text-[#00aeef] transition-colors">Chi siamo</a>
            <a href="#preventivo" onClick={() => setMenuOpen(false)} className="hover:text-[#00aeef] transition-colors">Preventivo</a>
            <a href="#contatti" onClick={() => setMenuOpen(false)} className="hover:text-[#00aeef] transition-colors">Contatti</a>
          </div>
        </nav>
      </header>

      {/* Hero — 4 elementi: h1 · tagline · descrizione · CTA */}
      <section className="relative pt-20 pb-40 px-6 text-center text-white overflow-hidden">
        <Image src="/designer.jpg" alt="" fill priority className="object-cover object-center" />
        <div className="absolute inset-0 bg-[#00aeef]/80" />
        <div className="absolute inset-0 opacity-10 hero-pattern" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-[0.15em] text-white drop-shadow-lg leading-tight">
            Artigianato<br />sportivo
          </h1>
          <p className="mt-5 text-2xl md:text-4xl font-bold text-white/95 tracking-tight">
            Ogni divisa è un&apos;opera unica
          </p>
          <p className="mt-6 text-lg text-white/90 max-w-lg mx-auto leading-relaxed">
            Disegnata e realizzata a mano per la tua squadra.<br className="hidden md:block" />
            Materiali selezionati, personalizzazione totale, stile che vince.
          </p>
          <a
            href="#preventivo"
            className="mt-10 inline-block bg-[#06377b] hover:bg-[#052d63] active:scale-[0.98] transition-all text-white font-bold px-8 py-3.5 rounded-full shadow-xl"
          >
            Richiedi un preventivo
          </a>
        </div>
        <div className="absolute -bottom-px left-0 right-0 z-10">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 80" className="w-full block">
            <path fill="white" d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </section>

      {/* Costumi */}
      <section id="costumi" className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#b8e2f5] to-[#d4effa]" />
        <div className="absolute top-3 left-[3%] w-2 h-2 rounded-full bg-[#00aeef]/30" />
        <div className="absolute top-10 left-[8%] w-2 h-2 rounded-full bg-[#00aeef]/25" />
        <div className="absolute top-6 left-[6%] w-5 h-5 rounded-full border border-[#00aeef]/30" />
        <div className="absolute top-20 left-[13%] w-8 h-8 rounded-full border-2 border-[#00aeef]/25" />
        <div className="absolute top-40 left-[4%] w-12 h-12 rounded-full border border-[#00aeef]/15" />
        <div className="absolute top-1/2 left-[2%] w-4 h-4 rounded-full bg-[#00aeef]/15" />
        <div className="absolute bottom-32 left-[8%] w-6 h-6 rounded-full border border-[#00aeef]/25" />
        <div className="absolute bottom-16 left-[3%] w-3 h-3 rounded-full bg-[#00aeef]/20" />
        <div className="absolute bottom-8 left-[18%] w-10 h-10 rounded-full border-2 border-[#00aeef]/20" />
        <div className="absolute top-5 right-[5%] w-3 h-3 rounded-full bg-[#00aeef]/25" />
        <div className="absolute top-12 right-[9%] w-14 h-14 rounded-full border border-[#00aeef]/20" />
        <div className="absolute top-28 right-[4%] w-5 h-5 rounded-full bg-[#00aeef]/15" />
        <div className="absolute top-44 right-[20%] w-3 h-3 rounded-full bg-[#00aeef]/20" />
        <div className="absolute top-1/2 right-[6%] w-9 h-9 rounded-full border-2 border-[#00aeef]/20" />
        <div className="absolute bottom-28 right-[3%] w-2 h-2 rounded-full bg-[#00aeef]/30" />
        <div className="absolute bottom-20 right-[12%] w-7 h-7 rounded-full border border-[#00aeef]/25" />
        <div className="absolute bottom-10 right-[5%] w-4 h-4 rounded-full bg-[#00aeef]/15" />
        <div className="absolute top-24 left-[40%] w-2 h-2 rounded-full bg-[#00aeef]/20" />
        <div className="absolute bottom-24 left-[50%] w-3 h-3 rounded-full bg-[#00aeef]/15" />
        <div className="absolute -bottom-px left-0 right-0">
          <svg viewBox="0 0 1440 80" className="w-full block">
            <path fill="white" d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
        <div className="relative z-10 max-w-6xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#06377b] text-center mb-2">
              I nostri costumi
            </h2>
            <svg viewBox="0 0 200 12" className="w-64 md:w-96 mx-auto mb-4 text-[#00aeef]">
              <path d="M0,6 Q25,0 50,6 Q75,12 100,6 Q125,0 150,6 Q175,12 200,6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <p className="text-center text-zinc-600 text-sm mb-12">
              Costumi da allenamento per la piscina, progettati su misura per ogni nuotatore
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {COSTUMI.map(({ sport, desc, tags, Icon }, i) => (
              <FadeIn key={sport} delay={i * 0.1}>
                <div className="bg-white border border-zinc-100 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 h-full flex flex-col">
                  <div className="w-16 h-16 rounded-2xl bg-[#e8f6fd] text-[#00aeef] flex items-center justify-center mb-4">
                    <Icon size={32} />
                  </div>
                  <h3 className="font-extrabold text-[#06377b] text-lg mb-2">{sport}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed flex-1">{desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {tags.map((tag) => (
                      <span key={tag} className="text-xs bg-[#f0f7ff] text-[#06377b] font-medium px-2.5 py-1 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn className="text-center mt-10">
            <a
              href="#preventivo"
              className="inline-block bg-[#00aeef] hover:bg-[#0099d4] active:scale-[0.98] transition-all text-white font-bold px-8 py-3.5 rounded-full shadow-lg"
            >
              Richiedi il tuo preventivo
            </a>
          </FadeIn>

          {/* Galleria modelli */}
          <div className="mt-14 pt-10 border-t border-[#00aeef]/20">
            <FadeIn>
              <h3 className="text-2xl font-bold text-[#06377b] text-center mb-6">I nostri modelli</h3>
              <div className="flex justify-center gap-2 flex-wrap mb-8">
                {(["tutti", "adulti", "juniores", "squadra"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setCostumiTab(cat); setCostumiLightboxIdx(null) }}
                    className={`px-5 py-2 rounded-full text-sm font-semibold capitalize transition-all ${
                      costumiTab === cat
                        ? "bg-[#06377b] text-white shadow-md"
                        : "bg-white/70 text-[#06377b] border border-[#06377b]/25 hover:bg-white"
                    }`}
                  >
                    {cat === "tutti" ? "Tutti" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </FadeIn>
            {costumiLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-2xl bg-white/30 animate-pulse" />
                ))}
              </div>
            ) : filteredCostumi.length === 0 ? (
              <p className="text-center text-[#06377b]/60 py-12 text-sm italic">
                {costumiImages.length === 0 ? "Modelli in arrivo..." : "Nessun costume in questa categoria"}
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
                {filteredCostumi.map((c, idx) => (
                  <FadeIn key={c.filename}>
                    <button
                      type="button"
                      onClick={() => setCostumiLightboxIdx(idx)}
                      className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 group"
                    >
                      <Image
                        src={`${API_URL}/costumi/image/${c.filename}`}
                        alt={c.filename.replace(".webp", "")}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                      <div className="absolute inset-0 bg-[#06377b]/0 group-hover:bg-[#06377b]/20 transition-colors duration-200" />
                      <span className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
                        {c.category}
                      </span>
                    </button>
                  </FadeIn>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="mockup" className="flex-1 max-w-6xl mx-auto w-full px-6 py-16">
        <FadeIn>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#06377b] text-center mb-3">
            Le nostre divise sportive
          </h2>
          <p className="text-center text-zinc-400 text-sm mb-10">
            Clicca su un&apos;immagine per ingrandirla
          </p>
        </FadeIn>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-zinc-100 animate-pulse" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <p className="text-center text-zinc-400 py-20 text-sm italic">
            Divise in arrivo...
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {images.map((d, i) => (
              <FadeIn key={d.filename} delay={Math.min(i, 4) * 0.075}>
                <button
                  type="button"
                  aria-label={`Visualizza ${d.filename.replace(".webp", "")}`}
                  onClick={() => openLightbox(i)}
                  className="relative aspect-square overflow-hidden rounded-2xl bg-zinc-100 shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-[0.98] transition-all duration-200 w-full"
                >
                  <Image
                    src={`${API_URL}/images/${d.filename}`}
                    alt={d.filename.replace(".webp", "")}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                </button>
              </FadeIn>
            ))}
          </div>
        )}
      </section>

      {/* Come funziona — timeline numerata con ghost numbers */}
      <section id="come-funziona" className="bg-[#f0f7ff] py-16 px-6 border-t border-zinc-100">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#06377b] text-center mb-3">
              Come funziona
            </h2>
            <p className="text-center text-zinc-500 text-sm mb-14">
              Tre semplici passi per la tua divisa su misura
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3">
            {STEPS.map(({ num, title, desc }, i) => (
              <FadeIn key={num} delay={i * 0.12}>
                <div className={`relative flex flex-col px-8 py-6 ${i < 2 ? "md:border-r md:border-[#00aeef]/15" : ""} ${i > 0 ? "border-t md:border-t-0 border-[#00aeef]/15" : ""}`}>
                  <span className="absolute top-4 right-6 text-7xl font-extrabold text-[#00aeef]/10 leading-none select-none tabular-nums pointer-events-none">
                    {num}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-[#00aeef] text-white font-extrabold text-base flex items-center justify-center mb-4 shadow-md shadow-[#00aeef]/25 relative z-10 shrink-0">
                    {num}
                  </div>
                  <h3 className="font-bold text-[#06377b] text-lg mb-2 relative z-10">{title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed relative z-10">{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn className="text-center mt-12">
            <a
              href="#preventivo"
              className="inline-block bg-[#06377b] hover:bg-[#052d63] active:scale-[0.98] transition-all text-white font-bold px-8 py-3.5 rounded-full shadow-xl"
            >
              Inizia ora
            </a>
          </FadeIn>
        </div>
      </section>

      {/* Chi siamo */}
      <section id="chi-siamo" className="relative overflow-hidden border-t border-zinc-100">
        <Image
          src="/chi-siamo-2.jpg"
          alt="Pomp's — atelier artigianale"
          fill
          loading="eager"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#06377b]/70 md:bg-gradient-to-r md:from-[#06377b]/85 md:via-[#06377b]/50 md:to-transparent" />
        <div className="relative z-10 max-w-5xl mx-auto w-full px-6 py-16 flex flex-col gap-10">
          <FadeIn className="max-w-xl">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-5">
              Chi siamo
            </h2>
            <p className="text-white/90 leading-relaxed mb-4 text-justify">
              Dietro ogni creazione Pomp&apos;s c&apos;è la profonda dedizione di <strong className="text-white">Pompilio Turtoro</strong>.
              La sua passione per il mondo dello sport e per l&apos;artigianato di altissima qualità si riflette in ogni
              singola divisa, nata da un processo curato nei minimi dettagli: pensata e realizzata a mano, unendo tessuti
              accuratamente selezionati alla precisione della <strong className="text-white">stampa a sublimazione ad alta definizione</strong>.
              È questa la nostra firma per assicurare stampe nitide, colori vibranti e una durata superiore nel tempo.
            </p>
            <p className="text-white/90 leading-relaxed text-justify">
              Siamo orgogliosi di collaborare con associazioni sportive di ogni dimensione, dalla piccola realtà di
              quartiere alla società più strutturata. La nostra missione è una sola: prendere la tua visione e
              trasformarla in una divisa che rappresenti il vero orgoglio della tua squadra.
            </p>
          </FadeIn>

          <FadeIn className="mx-auto w-full max-w-4xl" delay={0.2}>
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <div className="flex h-1.5">
                <div className="flex-1 bg-[#009246]" />
                <div className="flex-1 bg-white" />
                <div className="flex-1 bg-[#ce2b37]" />
              </div>
              <div className="bg-black/80 backdrop-blur-sm px-6 py-3">
                <p className="text-[#00aeef] font-extrabold text-sm uppercase leading-snug mb-3 tracking-wide text-center">
                  Dietro ogni creazione Pomp&apos;s c&apos;è:
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {CHI_SIAMO_VALUES.map(({ label, Icon, weight }) => (
                    <div key={label[0]} className="flex flex-col items-center gap-1 text-center">
                      <Icon size={16} weight={weight} className="text-white/50 mb-0.5" />
                      <p className="text-white/75 text-[8px] font-semibold uppercase tracking-wide leading-tight">
                        {label[0]}<br />{label[1]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Instagram feed */}
      {igPosts.length > 0 && (
        <section className="py-16 px-6 border-t border-zinc-100">
          <div className="max-w-6xl mx-auto">
            <FadeIn>
              <div className="flex items-center justify-center gap-2 mb-2">
                <InstagramLogoIcon size={28} weight="fill" className="text-[#06377b]" />
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#06377b]">
                  Dal nostro Instagram
                </h2>
              </div>
              <p className="text-center text-zinc-400 text-sm mb-10">
                @{INSTAGRAM} — clicca su un post per vederlo su Instagram
              </p>
            </FadeIn>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {igPosts.map((post, i) => (
                <FadeIn key={post.id} delay={Math.min(i, 4) * 0.075}>
                  <a
                    href={post.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={post.caption || "Post Instagram"}
                    className="relative aspect-square overflow-hidden rounded-2xl bg-zinc-100 block group shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                  >
                    <Image
                      src={post.media_url}
                      alt={post.caption || "Post Instagram"}
                      fill
                      unoptimized
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    {post.caption && (
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3">
                        <p className="text-white text-xs leading-relaxed line-clamp-4">
                          {post.caption}
                        </p>
                      </div>
                    )}
                  </a>
                </FadeIn>
              ))}
            </div>
            <FadeIn className="text-center mt-10">
              <a
                href={`https://instagram.com/${INSTAGRAM}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-2 border-[#06377b] text-[#06377b] hover:bg-[#06377b] hover:text-white active:scale-[0.98] transition-all font-bold px-6 py-3 rounded-full"
              >
                <InstagramLogoIcon size={20} weight="fill" />
                Vedi tutti i post
              </a>
            </FadeIn>
          </div>
        </section>
      )}

      {/* Preventivo */}
      <section id="preventivo" className="bg-zinc-50 py-16 px-6 border-t border-zinc-100">
        <div className="max-w-xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#06377b] text-center mb-2">
              Richiedi un preventivo
            </h2>
            <p className="text-center text-zinc-500 text-sm mb-3">
              Descrivici la tua idea, ti risponderemo entro 24 ore.
            </p>
            <div className="flex items-center justify-center gap-2 mb-10">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-zinc-500">Risposta garantita entro 24 ore</span>
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            {formStatus === "sent" ? (
              <div className="text-center py-12">
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-7 h-7 text-green-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <p className="font-semibold text-zinc-800 text-lg">Messaggio inviato!</p>
                <p className="text-sm text-zinc-500 mt-1">Ti risponderemo al più presto.</p>
                <button
                  type="button"
                  onClick={() => {
                    setFormStatus("idle")
                    setFormData({ name: "", contact: "", message: "" })
                  }}
                  className="mt-6 text-sm text-[#06377b] hover:underline"
                >
                  Invia un altro messaggio
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => { e.preventDefault(); handleContactSubmit() }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">
                      Nome e cognome *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Mario Rossi"
                      className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#00aeef] bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-contact" className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">
                      Tel. o email *
                    </label>
                    <input
                      id="contact-contact"
                      type="text"
                      required
                      value={formData.contact}
                      onChange={(e) => setFormData((p) => ({ ...p, contact: e.target.value }))}
                      placeholder="333 123 4567"
                      className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#00aeef] bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide">
                    La tua richiesta *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Sport, numero di atleti, colori preferiti, loghi..."
                    className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#00aeef] resize-none bg-white"
                  />
                </div>
                {formStatus === "error" && (
                  <p className="text-red-500 text-sm text-center">
                    Errore nell&apos;invio. Prova a contattarci direttamente.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={formStatus === "sending"}
                  className="w-full bg-[#06377b] hover:bg-[#052d63] active:scale-[0.98] disabled:opacity-60 transition-all text-white font-bold py-3.5 rounded-xl"
                >
                  {formStatus === "sending" ? "Invio in corso..." : "Invia richiesta"}
                </button>
              </form>
            )}
          </FadeIn>
        </div>
      </section>

      {/* Contatti */}
      <section id="contatti" className="bg-[#06377b] py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white text-center mb-10">
              Contattaci
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-white">
              <ContactCard href={`tel:${PHONE}`} icon={<PhoneIcon size={24} />} label="Telefono" value={PHONE} />
              <ContactCard href={`mailto:${EMAIL}`} icon={<EnvelopeSimpleIcon size={24} />} label="Email" value={EMAIL} />
              <ContactCard href={`https://wa.me/${WHATSAPP}`} icon={<WhatsappLogoIcon size={24} weight="fill" />} label="WhatsApp" value="Pomp's" />
              <ContactCard href={`https://instagram.com/${INSTAGRAM}`} icon={<InstagramLogoIcon size={24} weight="fill" />} label="Instagram" value={`@${INSTAGRAM}`} />
              <ContactCard href={FACEBOOK_URL} icon={<FacebookLogoIcon size={24} weight="fill" />} label="Facebook" value="Pomp's" span />
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#031e47] text-white/30 text-center py-5 text-xs space-y-1.5">
        <p>© 2026 Pomp&apos;s® — Tutti i diritti riservati</p>
        <div className="flex justify-center gap-4">
          <a href="/privacy-policy" className="hover:text-white/60 transition-colors">Privacy Policy</a>
          <a href="/cookie-policy" className="hover:text-white/60 transition-colors">Cookie Policy</a>
        </div>
      </footer>

      <Chatbot />
    </main>
  )
}
