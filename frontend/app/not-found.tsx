import Link from "next/link"
import Image from "next/image"

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
      <Image
        src="/logo.png"
        alt="Pomp's"
        width={140}
        height={70}
        className="h-14 w-auto object-contain mb-10"
      />
      <p className="text-7xl font-extrabold text-[#06377b] mb-3">404</p>
      <h1 className="text-xl font-bold text-zinc-700 mb-2">Pagina non trovata</h1>
      <p className="text-sm text-zinc-400 mb-8 max-w-xs">
        La pagina che stai cercando non esiste o è stata spostata.
      </p>
      <Link
        href="/"
        className="bg-[#06377b] hover:bg-[#052d63] transition-colors text-white font-bold px-8 py-3 rounded-full text-sm"
      >
        Torna alla home
      </Link>
    </main>
  )
}
