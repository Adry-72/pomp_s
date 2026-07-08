export default function CookiePolicy() {
  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <a href="/" className="text-sm text-[#00aeef] hover:underline mb-8 inline-block">
          ← Torna alla home
        </a>

        <h1 className="text-3xl font-extrabold text-[#06377b] mb-2">Cookie Policy</h1>
        <p className="text-sm text-zinc-400 mb-10">Ultimo aggiornamento: giugno 2026</p>

        <div className="prose prose-zinc max-w-none space-y-8 text-sm leading-relaxed text-zinc-600">

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">1. Cosa sono i cookie</h2>
            <p>
              I cookie sono piccoli file di testo che i siti web salvano sul dispositivo dell&apos;utente durante la navigazione. Vengono utilizzati per far funzionare il sito correttamente, migliorare l&apos;esperienza utente e raccogliere informazioni statistiche.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">2. Cookie utilizzati da questo sito</h2>

            <div className="space-y-4">
              <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-4">
                <p className="font-semibold text-zinc-700 mb-1">Cookie tecnici (necessari)</p>
                <p>
                  Indispensabili per il funzionamento del sito. Non richiedono il consenso dell&apos;utente. Includono cookie di sessione e cookie per il mantenimento dello stato del pannello di amministrazione.
                </p>
              </div>

              <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-4">
                <p className="font-semibold text-zinc-700 mb-1">Cookie di archiviazione locale (localStorage)</p>
                <p>
                  Il sito utilizza il localStorage del browser esclusivamente per conservare il token di autenticazione dell&apos;area amministrativa. Nessun dato personale viene salvato nel localStorage per gli utenti visitatori.
                </p>
              </div>

              <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-4">
                <p className="font-semibold text-zinc-700 mb-1">Cookie di terze parti</p>
                <p>
                  Il sito può caricare contenuti da Instagram (feed pubblico). Instagram potrebbe impostare cookie di profilazione propri. Si rimanda alla <a href="https://privacycenter.instagram.com/policy" target="_blank" rel="noopener noreferrer" className="text-[#00aeef] hover:underline">Privacy Policy di Instagram / Meta</a> per maggiori informazioni.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">3. Cookie analitici</h2>
            <p>
              Attualmente il sito <strong>non utilizza</strong> cookie analitici (es. Google Analytics) né cookie di profilazione propri.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">4. Come gestire i cookie</h2>
            <p>
              Puoi gestire, disabilitare o eliminare i cookie attraverso le impostazioni del tuo browser. Di seguito i link alle guide dei principali browser:
            </p>
            <ul className="mt-2 space-y-1 list-disc pl-5">
              <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-[#00aeef] hover:underline">Google Chrome</a></li>
              <li><a href="https://support.mozilla.org/it/kb/protezione-antitracciamento-avanzata-firefox" target="_blank" rel="noopener noreferrer" className="text-[#00aeef] hover:underline">Mozilla Firefox</a></li>
              <li><a href="https://support.apple.com/it-it/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-[#00aeef] hover:underline">Safari</a></li>
              <li><a href="https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-[#00aeef] hover:underline">Microsoft Edge</a></li>
            </ul>
            <p className="mt-3">
              La disabilitazione dei cookie tecnici potrebbe compromettere il corretto funzionamento di alcune parti del sito.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">5. Contatti</h2>
            <p>
              Per qualsiasi domanda relativa a questa Cookie Policy puoi contattarci a{" "}
              <a href="mailto:turtoropompilio@gmail.com" className="text-[#00aeef] hover:underline">turtoropompilio@gmail.com</a>.
            </p>
          </section>

        </div>
      </div>

      <footer className="bg-[#031e47] text-white/30 text-center py-5 text-xs space-y-1.5">
        <p>© 2026 Pomp&apos;s® — Tutti i diritti riservati</p>
        <div className="flex justify-center gap-4">
          <a href="/privacy-policy" className="hover:text-white/60 transition-colors">Privacy Policy</a>
          <a href="/cookie-policy" className="hover:text-white/60 transition-colors">Cookie Policy</a>
        </div>
      </footer>
    </main>
  )
}
