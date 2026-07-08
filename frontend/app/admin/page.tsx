"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Image from "next/image"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

type Message = { name: string; contact: string; message: string; date: string }
type CostumeItem = { filename: string; category: string }
type CostumeCategory = "adulti" | "juniores" | "squadra"
type CostumeFilter = "tutti" | CostumeCategory

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [images, setImages] = useState<CostumeItem[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [loginError, setLoginError] = useState("")
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [costumiImages, setCostumiImages] = useState<CostumeItem[]>([])
  const [costumiCategory, setCostumiCategory] = useState<CostumeCategory>("adulti")
  const [costumiFilter, setCostumiFilter] = useState<CostumeFilter>("tutti")
  const [costumiUploading, setCostumiUploading] = useState(false)
  const [pendingDeleteCostume, setPendingDeleteCostume] = useState<string | null>(null)
  const costumiFileRef = useRef<HTMLInputElement>(null)

  const logout = useCallback(() => {
    localStorage.removeItem("admin_token")
    setToken(null)
  }, [])

  const fetchImages = useCallback(async () => {
    const res = await fetch(`${API_URL}/admin/images`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.status === 401) {
      logout()
      return
    }
    setImages(await res.json())
  }, [token, logout])

  const fetchMessages = useCallback(async () => {
    const res = await fetch(`${API_URL}/admin/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.status === 401) { logout(); return }
    if (res.ok) setMessages(await res.json())
  }, [token, logout])

  const fetchCostumi = useCallback(async () => {
    const res = await fetch(`${API_URL}/admin/costumi`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.status === 401) { logout(); return }
    if (res.ok) setCostumiImages(await res.json())
  }, [token, logout])

  useEffect(() => {
    const t = localStorage.getItem("admin_token")
    if (t) setToken(t)
  }, [])

  useEffect(() => {
    if (token) {
      fetchImages()
      fetchMessages()
      fetchCostumi()
    }
  }, [token, fetchImages, fetchMessages, fetchCostumi])

  async function login() {
    setLoginError("")
    const res = await fetch(`${API_URL}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    })
    if (res.ok) {
      const { access_token } = await res.json()
      localStorage.setItem("admin_token", access_token)
      setToken(access_token)
    } else {
      setLoginError("Username o password non corretti")
    }
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || !token) return
    setUploading(true)
    setUploadError("")
    try {
      for (const file of Array.from(files)) {
        const form = new FormData()
        form.append("file", file)
        const res = await fetch(`${API_URL}/admin/upload`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        })
        if (res.status === 401) { logout(); return }
        if (!res.ok) {
          const err = await res.json().catch(() => ({ detail: "Errore sconosciuto" }))
          setUploadError(`Errore: ${err.detail ?? res.status}`)
          return
        }
      }
    } catch {
      setUploadError("Impossibile connettersi al server. Verifica che il backend sia avviato.")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
      fetchImages()
    }
  }

  async function deleteImage(filename: string) {
    if (pendingDelete !== filename) {
      setPendingDelete(filename)
      return
    }
    setPendingDelete(null)
    const res = await fetch(`${API_URL}/admin/images/${filename}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.status === 401) { logout(); return }
    fetchImages()
  }

  async function uploadCostume(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || !token) return
    setCostumiUploading(true)
    try {
      for (const file of Array.from(files)) {
        const form = new FormData()
        form.append("file", file)
        await fetch(`${API_URL}/admin/costumi/upload?category=${costumiCategory}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        })
      }
    } finally {
      setCostumiUploading(false)
      if (costumiFileRef.current) costumiFileRef.current.value = ""
      fetchCostumi()
    }
  }

  async function deleteCostume(filename: string) {
    if (pendingDeleteCostume !== filename) {
      setPendingDeleteCostume(filename)
      return
    }
    setPendingDeleteCostume(null)
    const res = await fetch(`${API_URL}/admin/costumi/${filename}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.status === 401) { logout(); return }
    fetchCostumi()
  }

  if (!token) {
    return (
      <main className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <form
          onSubmit={(e) => { e.preventDefault(); login() }}
          className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm space-y-4"
        >
          <h1 className="text-xl font-bold text-zinc-800 text-center">Accesso Admin</h1>
          {loginError && (
            <p className="text-red-500 text-sm text-center">{loginError}</p>
          )}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full border border-zinc-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border border-zinc-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black"
          />
          <button
            type="submit"
            className="w-full bg-black text-white py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
          >
            Accedi
          </button>
        </form>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-zinc-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-zinc-800">Pannello Admin</h1>
          <button
            type="button"
            onClick={logout}
            className="text-sm text-zinc-500 hover:text-black transition-colors"
          >
            Esci
          </button>
        </div>

        {/* Upload */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-sm font-semibold text-zinc-700 uppercase tracking-widest mb-4">
            Carica nuovi mockup
          </h2>
          <input
            ref={fileRef}
            type="file"
            accept=".png"
            multiple
            onChange={upload}
            aria-label="Seleziona file PNG da caricare"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="bg-black text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            {uploading ? "Caricamento in corso..." : "Seleziona immagini PNG"}
          </button>
          <p className="mt-2 text-xs text-zinc-400">
            Puoi selezionare più file contemporaneamente. Formato accettato: .png
          </p>
          {uploadError && (
            <p className="mt-2 text-xs text-red-500 font-medium">{uploadError}</p>
          )}
        </div>

        {/* Galleria admin */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-sm font-semibold text-zinc-700 uppercase tracking-widest mb-4">
            Mockup caricati ({images.length})
          </h2>
          {images.length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">
              Nessun mockup caricato. Usa il pannello sopra per caricare i tuoi file PNG.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((img) => (
                <div key={img.filename} className="relative group">
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
                    <Image
                      src={`${API_URL}/images/${img.filename}`}
                      alt={img.filename}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                  <p className="text-xs text-zinc-500 mt-1.5 truncate px-0.5">
                    {img.filename.replace(".webp", "")}
                  </p>
                  <button
                    type="button"
                    onClick={() => deleteImage(img.filename)}
                    onBlur={() => setPendingDelete(null)}
                    className={`absolute top-2 right-2 text-white text-xs px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all ${
                      pendingDelete === img.filename ? "bg-red-700 scale-105" : "bg-red-500"
                    }`}
                  >
                    {pendingDelete === img.filename ? "Conferma?" : "Elimina"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Carica costumi */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-zinc-700 uppercase tracking-widest mb-4">
            Carica nuovi costumi
          </h2>
          <p className="text-xs text-zinc-400 mb-3">Scegli la categoria, poi carica i file PNG.</p>
          <div className="flex gap-2 flex-wrap mb-4">
            {(["adulti", "juniores", "squadra"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCostumiCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                  costumiCategory === cat ? "bg-black text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <input
            ref={costumiFileRef}
            type="file"
            accept=".png"
            multiple
            onChange={uploadCostume}
            aria-label={`Seleziona file PNG da caricare come ${costumiCategory}`}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => costumiFileRef.current?.click()}
            disabled={costumiUploading}
            className="bg-black text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            {costumiUploading ? "Caricamento..." : `Carica come "${costumiCategory}"`}
          </button>
        </div>

        {/* Galleria admin costumi */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-zinc-700 uppercase tracking-widest mb-4">
            Costumi caricati ({costumiImages.length})
          </h2>
          <div className="flex gap-2 flex-wrap mb-5">
            {(["tutti", "adulti", "juniores", "squadra"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCostumiFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  costumiFilter === cat ? "bg-black text-white" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {costumiImages.filter((c) => costumiFilter === "tutti" || c.category === costumiFilter).length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">
              {costumiImages.length === 0 ? "Nessun costume caricato." : "Nessun costume in questa categoria."}
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {costumiImages
                .filter((c) => costumiFilter === "tutti" || c.category === costumiFilter)
                .map((c) => (
                  <div key={c.filename} className="relative group">
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
                      <Image
                        src={`${API_URL}/costumi/image/${c.filename}`}
                        alt={c.filename}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, 25vw"
                      />
                    </div>
                    <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full capitalize">
                      {c.category}
                    </span>
                    <p className="text-xs text-zinc-500 mt-1.5 truncate px-0.5">
                      {c.filename.replace(".webp", "")}
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteCostume(c.filename)}
                      onBlur={() => setPendingDeleteCostume(null)}
                      className={`absolute top-2 right-2 text-white text-xs px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all ${
                        pendingDeleteCostume === c.filename ? "bg-red-700 scale-105" : "bg-red-500"
                      }`}
                    >
                      {pendingDeleteCostume === c.filename ? "Conferma?" : "Elimina"}
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Messaggi */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-zinc-700 uppercase tracking-widest mb-4">
            Richieste di preventivo ({messages.length})
          </h2>
          {messages.length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">
              Nessuna richiesta ricevuta.
            </p>
          ) : (
            <div className="space-y-4">
              {[...messages].reverse().map((msg, i) => (
                <div key={i} className="border border-zinc-100 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <p className="font-semibold text-zinc-800 text-sm">{msg.name}</p>
                      <p className="text-xs text-zinc-400">{msg.contact}</p>
                    </div>
                    <p className="text-xs text-zinc-400 shrink-0 tabular-nums">
                      {new Date(msg.date).toLocaleDateString("it-IT", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <p className="text-sm text-zinc-600 whitespace-pre-wrap">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
