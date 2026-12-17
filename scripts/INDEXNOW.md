# Events | Notifiche IndexNow

Configurazione predisposta per events.c3agency.it. Non attivare senza autorizzazione. L’esempio storico pubblica-sito-seo.yml.example non è il workflow da utilizzare.

1. Prima di un eventuale merge, controllare che la variabile Actions C3_INDEXNOW_MODE sia assente o impostata su off anche a livello di organizzazione. Il solo merge su main pubblica il sito. Il job IndexNow resta escluso senza notify.
2. La PR #7 pubblica il file UTF-8 alla radice di Events. Riutilizzarlo senza creare altri file o secret. Verificare che esista un solo file con nome di 32 caratteri esadecimali minuscoli ed estensione .txt e contenuto identico al nome senza estensione.
3. La modalità verify controlla la copia generata. Non invia notifiche. File mancante, doppio o difforme interrompe la build prima del deploy. Il controllo HTTP della chiave viene ripetuto in modalità notify prima di ogni invio.
4. Solo dopo verifica e autorizzazione impostare notify. Il confronto usa le impronte del precedente seo-state.json e include solo pagine nuove o modificate. Una cronologia assente, un lotto oltre 100 URL o un insieme vuoto non produce invii. La prima verifica non recupera modifiche passate. Le rimozioni sono escluse. Verificare su una futura variazione editoriale reale.
5. Il job parte dopo il deploy. Controlla chiave, sitemap, HTTP, hash, canonical e direttive di indicizzazione. In caso di errore di cache o rete non vi è un reinvio automatico garantito. Prima di ripetere il singolo job verificare che lo stesso artefatto sia ancora pubblico. Un esito 200 o 202 non garantisce indicizzazione.
6. Per fermare gli invii riportare la modalità su off e controllare i job già avviati. Il file pubblico rimane disponibile. La sua eventuale rimozione richiede un rilascio separato.

Test offline con Node 24 dalla radice del progetto

    node --test scripts/indexnow*.test.mjs

Protocollo https://www.indexnow.org/documentation
