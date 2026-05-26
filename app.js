// Zielzeitpunkt aus config.js
const zielDatum = new Date(WIEDERSEHEN_DATUM).getTime();

// Elemente einer Einheit per Container sammeln
function einheitElemente(name) {
  const uhr = document.getElementById('einheit-' + name);
  return {
    uhr,
    oben:        uhr.querySelector('.halb.oben span'),
    unten:       uhr.querySelector('.halb.unten span'),
    klappeOben:  uhr.querySelector('.klappe-oben span'),
    klappeUnten: uhr.querySelector('.klappe-unten span'),
  };
}

const einheiten = {
  tage:     einheitElemente('tage'),
  stunden:  einheitElemente('stunden'),
  minuten:  einheitElemente('minuten'),
  sekunden: einheitElemente('sekunden'),
};

const countdownEl = document.getElementById('countdown');
const nachrichtEl = document.getElementById('wiedersehen-nachricht');
const letzterWert = { tage: null, stunden: null, minuten: null, sekunden: null };

function zweistellig(n) {
  return String(n).padStart(2, '0');
}

// Split-Flap Animation (scaleY, kein 3D):
//
//  Ruhezustand:
//    klappe-oben  scaleY(1) → liegt über halb.oben, zeigt aktuellen Wert
//    klappe-unten scaleY(0) → versteckt
//    halb.unten             → zeigt aktuellen Wert (sichtbar)
//
//  Beim Wechsel (alt → neu):
//    Phase 1  0–250ms: klappe-oben schrumpft (1→0), gibt halb.oben (neuer Wert) frei
//    Phase 2  250–500ms: klappe-unten wächst (0→1) über halb.unten (alter Wert)
//    Nach 520ms: halb.unten + klappe-oben auf neuen Wert setzen, Klasse entfernen
function flip(el, neuerWert) {
  const neu = zweistellig(neuerWert);

  // halb.oben: neuer Wert wartet versteckt hinter klappe-oben
  el.oben.textContent = neu;
  // klappe-unten: neuer Wert für Phase 2 vorbereiten
  el.klappeUnten.textContent = neu;
  // klappe-oben bleibt unverändert – zeigt noch den alten Wert (aus letztem flip/init)

  // Animation neu starten (Klasse kurz entfernen für sauberen Neustart)
  el.uhr.classList.remove('animieren');
  void el.uhr.offsetWidth;
  el.uhr.classList.add('animieren');

  setTimeout(() => {
    // Statische untere Hälfte auf neuen Wert aktualisieren
    el.unten.textContent = neu;
    // klappe-oben für den nächsten flip aktualisieren
    el.klappeOben.textContent = neu;
    // Animation beenden → CSS-Defaults greifen wieder:
    //   klappe-oben:  kein transform = scaleY(1) sichtbar ✓
    //   klappe-unten: transform: scaleY(0) = versteckt   ✓
    el.uhr.classList.remove('animieren');
  }, 520);
}

// Ersten Wert ohne Animation setzen
function setzeInitial(el, wert) {
  const str = zweistellig(wert);
  el.oben.textContent        = str;
  el.unten.textContent       = str;
  el.klappeOben.textContent  = str;
  el.klappeUnten.textContent = str;
}

function aktualisieren() {
  const differenz = zielDatum - Date.now();

  if (differenz <= 0) {
    countdownEl.hidden = true;
    nachrichtEl.hidden = false;
    clearInterval(timer);
    return;
  }

  const tage     = Math.floor(differenz / (1000 * 60 * 60 * 24));
  const stunden  = Math.floor((differenz % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minuten  = Math.floor((differenz % (1000 * 60 * 60)) / (1000 * 60));
  const sekunden = Math.floor((differenz % (1000 * 60)) / 1000);

  const werte = { tage, stunden, minuten, sekunden };

  for (const name in werte) {
    const neu = werte[name];
    if (letzterWert[name] === null) {
      setzeInitial(einheiten[name], neu);
      letzterWert[name] = neu;
    } else if (letzterWert[name] !== neu) {
      flip(einheiten[name], neu);
      letzterWert[name] = neu;
    }
  }
}

aktualisieren();
const timer = setInterval(aktualisieren, 1000);
