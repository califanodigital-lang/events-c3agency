# Events | Notifiche IndexNow

Configurazione attiva dopo la pubblicazione su main per events.c3agency.it. L’esempio storico pubblica-sito-seo.yml.example non è il workflow da utilizzare.

1. Il workflow usa notify come modalità predefinita su main. La variabile Actions C3_INDEXNOW_MODE permette di scegliere off, verify o notify. Se la variabile è vuota o viene eliminata, torna attivo notify.
2. La PR #7 pubblica il file UTF-8 alla radice di Events. Riutilizzarlo senza creare altri file o secret. Verificare che esista un solo file con nome di 32 caratteri esadecimali minuscoli ed estensione .txt e contenuto identico al nome senza estensione.
3. La modalità verify controlla la copia generata. Non invia notifiche. File mancante, doppio o difforme interrompe la build prima del deploy. Il controllo HTTP della chiave viene ripetuto in modalità notify prima di ogni invio.
4. In modalità notify gli invii seguono le pubblicazioni riuscite. Il confronto usa le impronte del precedente seo-state.json e include solo pagine nuove o modificate. Una cronologia assente, un lotto oltre 100 URL o un insieme vuoto non produce invii. La prima verifica non recupera modifiche passate. Le rimozioni sono escluse. Verificare su una futura variazione editoriale reale.
5. Il job parte dopo il deploy. Controlla chiave, sitemap, HTTP, hash, canonical e direttive di indicizzazione. Se la sitemap o il contenuto sono ancora alla versione precedente ripete solo le letture dopo 10, 30 e 60 secondi. Nessun secondo POST automatico. Gli errori del job successivo alla pubblicazione non annullano il deploy. Prima di ripetere il singolo job verificare che lo stesso artefatto sia ancora pubblico. Un esito 200 o 202 non garantisce indicizzazione.
6. Per fermare gli invii riportare la modalità su off e controllare i job già avviati. Il file pubblico rimane disponibile. La sua eventuale rimozione richiede un rilascio separato.

Test offline con Node 24 dalla radice del progetto

    node --test scripts/indexnow*.test.mjs

Protocollo https://www.indexnow.org/documentation
