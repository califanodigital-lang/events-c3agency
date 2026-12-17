# Events | Notifiche IndexNow

Configurazione predisposta per events.c3agency.it. Non attivare senza autorizzazione. L’esempio storico pubblica-sito-seo.yml.example non è il workflow da utilizzare.

1. Prima di un eventuale merge, controllare che la variabile Actions C3_INDEXNOW_MODE sia assente o impostata su off anche a livello di organizzazione. Il solo merge su main pubblica il sito. Il job IndexNow resta escluso senza notify.
2. Con approvazione separata verificare l’assenza di integrazioni duplicate. Generare una chiave dedicata casuale di 32 caratteri esadecimali. Non riutilizzare credenziali. Il contenuto della chiave IndexNow è destinato a diventare pubblico. Salvare il valore in Actions come INDEXNOW_KEY senza inserirlo nei sorgenti.
3. Impostare C3_INDEXNOW_MODE su verify. Dopo la pubblicazione su main controllare l’URL alla radice di Events corrispondente a CHIAVE.txt, HTTP 200, nessun redirect e solo il valore previsto nel file. In questa modalità non partono notifiche. Chiave mancante o non valida interrompe la build prima del deploy.
4. Solo dopo verifica e autorizzazione impostare notify. Il confronto usa le impronte del precedente seo-state.json e include solo pagine nuove o modificate. Una cronologia assente, un lotto oltre 100 URL o un insieme vuoto non produce invii. La prima verifica non recupera modifiche passate. Le rimozioni sono escluse. Verificare su una futura variazione editoriale reale.
5. Il job parte dopo il deploy. Controlla chiave, sitemap, HTTP, hash, canonical e direttive di indicizzazione. In caso di errore di cache o rete non vi è un reinvio automatico garantito. Prima di ripetere il singolo job verificare che lo stesso artefatto sia ancora pubblico. Un esito 200 o 202 non garantisce indicizzazione.
6. Per fermare gli invii riportare la modalità su verify. Per rimuovere anche il file usare off e pubblicare di nuovo senza la chiave. Controllare le esecuzioni già in corso separatamente.

Test offline con Node 24 dalla radice del progetto

    node --test scripts/indexnow*.test.mjs

Protocollo https://www.indexnow.org/documentation
