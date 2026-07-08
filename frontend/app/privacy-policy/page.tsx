export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <a href="/" className="text-sm text-[#00aeef] hover:underline mb-8 inline-block">
          ← Torna alla home
        </a>

        <h1 className="text-3xl font-extrabold text-[#06377b] mb-2">Privacy Policy</h1>
        <p className="text-sm text-zinc-400 mb-10">Ultimo aggiornamento: giugno 2026</p>

        <div className="prose prose-zinc max-w-none space-y-8 text-sm leading-relaxed text-zinc-600">

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">1. Titolare del trattamento</h2>
            <p>
              Il titolare del trattamento dei dati personali è <strong>Pomp&apos;s</strong>, contattabile ai seguenti recapiti:
            </p>
            <ul className="mt-2 space-y-1 list-none pl-0">
              <li>📧 Email: <a href="mailto:turtoropompilio@gmail.com" className="text-[#00aeef] hover:underline">turtoropompilio@gmail.com</a></li>
              <li>📞 Telefono: <a href="tel:3483271755" className="text-[#00aeef] hover:underline">348 327 1755</a></li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">2. Dati raccolti</h2>
            <p>Il sito raccoglie i seguenti dati personali:</p>
            <ul className="mt-2 space-y-1 list-disc pl-5">
              <li><strong>Dati di contatto</strong>: nome, cognome, numero di telefono o indirizzo email, forniti volontariamente tramite il form di contatto o il chatbot di preventivo.</li>
              <li><strong>Dati di navigazione</strong>: indirizzo IP, tipo di browser, pagine visitate, raccolti automaticamente dal server per finalità tecniche.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">3. Finalità e base giuridica del trattamento</h2>
            <ul className="space-y-2 list-disc pl-5">
              <li><strong>Rispondere alle richieste di preventivo e contatto</strong> (base giuridica: esecuzione di misure precontrattuali su richiesta dell&apos;interessato — art. 6, par. 1, lett. b GDPR).</li>
              <li><strong>Gestione del sito e sicurezza</strong> (base giuridica: legittimo interesse del titolare — art. 6, par. 1, lett. f GDPR).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">4. Modalità di trattamento e conservazione</h2>
            <p>
              I dati sono trattati con strumenti informatici e conservati in modo sicuro. I dati forniti tramite il form di contatto sono conservati per il tempo necessario a evadere la richiesta e, successivamente, per un periodo non superiore a <strong>12 mesi</strong>, salvo obblighi di legge.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">5. Comunicazione a terzi</h2>
            <p>
              I dati personali non vengono ceduti, venduti o comunicati a terzi, salvo i fornitori tecnici strettamente necessari al funzionamento del sito (es. hosting), che agiscono come responsabili del trattamento.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">6. Diritti dell&apos;interessato</h2>
            <p>Ai sensi degli artt. 15–22 del GDPR, hai il diritto di:</p>
            <ul className="mt-2 space-y-1 list-disc pl-5">
              <li>accedere ai tuoi dati personali;</li>
              <li>richiederne la rettifica o la cancellazione;</li>
              <li>opporti al trattamento o richiederne la limitazione;</li>
              <li>richiedere la portabilità dei dati;</li>
              <li>proporre reclamo all&apos;Autorità Garante per la protezione dei dati personali (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer" className="text-[#00aeef] hover:underline">www.garanteprivacy.it</a>).</li>
            </ul>
            <p className="mt-3">
              Per esercitare i tuoi diritti scrivi a <a href="mailto:turtoropompilio@gmail.com" className="text-[#00aeef] hover:underline">turtoropompilio@gmail.com</a>.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#06377b] mb-3">7. Modifiche alla presente policy</h2>
            <p>
              Pomp&apos;s si riserva il diritto di aggiornare questa Privacy Policy. Le modifiche saranno pubblicate su questa pagina con indicazione della data di aggiornamento.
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
