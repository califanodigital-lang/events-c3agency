const guides = {
  "creator-ospiti-fiere-convention": {
    "title": "Chi invitare alla tua fiera",
    "intro": "Quale pubblico vuoi coinvolgere? Per una community che segue i videogiochi può funzionare un incontro sulle novità del settore. Per una platea di lettori, un dialogo sulle saghe fantasy. C3 Agency seleziona gli ospiti in base al tema, verifica le disponibilità e concorda con te le attività.",
    "brief": "Indica città, date, pubblico atteso, attività e budget indicativo. Segnala se desideri anche contenuti social.",
    "cta": "Chiedi una selezione di ospiti",
    "groups": [
      {
        "label": "Videogiochi e sviluppo",
        "slugs": [
          "il-forla",
          "dio-eros"
        ],
        "text": "Dalle notizie sui videogiochi alle scelte di chi li sviluppa."
      },
      {
        "label": "Fantasy e letteratura",
        "slugs": [
          "lo-scribacchino",
          "golgota"
        ],
        "text": "Due percorsi per i lettori, tra il mondo di Harry Potter e la Terra di Mezzo."
      },
      {
        "label": "Divulgazione",
        "slugs": [
          "miti-da-sfatare",
          "spiegabro"
        ],
        "text": "Per chi vuole esplorare curiosità, tecnologia e intelligenza artificiale."
      }
    ]
  },
  "panel-workshop-spettacoli-fiere": {
    "title": "Come scegliere tra panel, laboratorio e spettacolo",
    "intro": "Per una sala con posti a sedere puoi scegliere un incontro con domande dal pubblico. Per un laboratorio servono un numero definito di postazioni e una lista di materiali. Per la musica dal vivo conviene partire dalla dotazione tecnica del palco e dai tempi di cambio.",
    "brief": "Indica durata dello spazio disponibile, capienza, attrezzature e tempi di allestimento.",
    "cta": "Richiedi un format per il programma",
    "groups": [
      {
        "label": "Libri e immaginari",
        "slugs": [
          "millennials-fantasy",
          "romantasy-fantasy"
        ],
        "text": "Dalle saghe che hanno formato una generazione alle storie che oggi appassionano BookTok."
      },
      {
        "label": "Voci e racconto",
        "slugs": [
          "doppiaggio-sul-web",
          "armonie-stregate"
        ],
        "text": "Scopri il lavoro di chi dà voce ai personaggi oppure ascolta un racconto che intreccia mitologia e musica."
      },
      {
        "label": "Musica dal vivo",
        "slugs": [
          "j-k-cartoon",
          "fabio-ingrosso-tr-performance"
        ],
        "text": "Confronta le proposte dedicate alle opening degli anime e alle sigle dei cartoni."
      },
      {
        "label": "Laboratori creativi",
        "slugs": [
          "sareika-lab"
        ],
        "text": "Per un laboratorio sugli oggetti di scena, concordiamo materiali e postazioni prima di aprire le iscrizioni."
      }
    ]
  },
  "presentatori-giurie-contest-cosplay": {
    "title": "Chi conduce e chi valuta un contest cosplay",
    "intro": "La conduzione tiene insieme ingressi, cambi di scena e premiazione. Per la giuria, partiamo dal regolamento e dai criteri di valutazione. Una gara dedicata alla costruzione di armature richiede competenze diverse da una centrata sulla performance.",
    "brief": "Invia regolamento, categorie, numero previsto di partecipanti e orari delle prove.",
    "cta": "Parliamo del tuo contest",
    "groups": [
      {
        "label": "Conduzione e presenza scenica",
        "slugs": [
          "loon",
          "sonny-cosplay"
        ],
        "text": "Profili da valutare per presentare i partecipanti e accompagnare i passaggi tra le esibizioni."
      },
      {
        "label": "Costumi, trucco e interpretazione",
        "slugs": [
          "mochichuu",
          "nives"
        ],
        "text": "Approcci diversi alla trasformazione in personaggio, dal costume al make-up."
      },
      {
        "label": "Armature e accessori",
        "slugs": [
          "giovada",
          "sareika-lab"
        ],
        "text": "Approfondisci materiali e tecniche di costruzione con chi realizza oggetti di scena."
      }
    ]
  }
};

export const publishedServices = new Set(Object.keys(guides));

export function guideMarkup(slug, creators, panels, escape) {
  const guide = guides[slug];
  if (!guide) return '';
  const groups = guide.groups.map(({label, slugs, text}) => {
    const links = slugs.map(key => {
      const creator = creators[key];
      const panel = panels.find(item => item.slug === key);
      if (!creator && !panel) return '';
      return `<a href="/${creator ? 'creator' : 'panel'}/${key}/">${escape(creator ? creator.name : panel.title)} →</a>`;
    }).filter(Boolean);
    if (!links.length) return '';
    return `<article><h3>${escape(label)}</h3><p>${escape(text)}</p><nav class="service-shortcuts" aria-label="${escape(label)}">${links.join('')}</nav></article>`;
  }).join('');
  if (!groups) return '';
  return `<section class="service-guide" aria-labelledby="guide-title">
    <div class="service-section-head"><h2 id="guide-title">${escape(guide.title)}</h2></div>
    <p>${escape(guide.intro)}</p>
    <div class="reference-list">${groups}</div>
    <p>${escape(guide.brief)}</p>
    <a class="button" href="/#contatti">${escape(guide.cta)}</a>
  </section>`;
}
