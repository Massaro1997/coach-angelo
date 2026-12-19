# Scrive le pagine "Training A" e "Training B" del Trainingsplan Anfänger
# (brand/stampa/scheda-principiante.html) fra i segnaposto
# <!-- TRAINING INIZIO --> e <!-- TRAINING FINE -->.
#
# 19/12/2026: Calogero vuole che il training stia su DUE fogli in tutto (uno
# per A, uno per B): la cliente se li porta in palestra. Quindi due colonne di
# schede piccole: figura quasi quadrata a sinistra, nome, Sätze e Wdh., pausa,
# due righe di tecnica. Il cardio sta nella riga del titolo.
#
#   python scripts/genera-pagine-training.py && node scripts/esporta-scheda.mjs
#
# Le figure: brand/stampa/scheda/figure/<nome>-k.jpg, ritagliate con
#   python scripts/prepara-figura-scheda.py <nome>.png <nome>-k.jpg 37/40

from pathlib import Path

HTML = Path(__file__).resolve().parent.parent / "brand" / "stampa" / "scheda-principiante.html"

# nome, muscolo, due righe di tecnica (corte: la colonna e' larga 4 cm)
ESERCIZI = {
    "beinstrecker": ("Beinstrecker", "Oberschenkel vorne", ["Rücken fest an der Lehne", "Oben kurz halten, langsam ab"]),
    "beinpresse": ("Beinpresse", "Beine und Po", ["Füße schulterbreit auf die Platte", "Knie nie ganz durchstrecken"]),
    "latzug": ("Latzug", "Rücken", ["Griff etwas breiter als die Schultern", "Stange zur oberen Brust ziehen"]),
    "schulterpresse": ("Schulterpresse", "Schultern", ["Rücken bleibt an der Lehne", "Nach oben drücken, kein Hohlkreuz"]),
    "brustpresse": ("Brustpresse", "Brust", ["Griffe auf Brusthöhe", "Nach vorne drücken, langsam zurück"]),
    "dips-maschine": ("Dips an der Maschine", "Trizeps", ["Ellbogen nah am Körper", "Drücken, bis die Arme fast gestreckt sind"]),
    "bizepscurls": ("Bizepscurls", "Bizeps", ["Ellbogen bleiben am Körper", "Ohne Schwung, unten ganz strecken"]),
    "crunches": ("Crunches", "Bauch", ["Hände an den Schläfen", "Unterer Rücken bleibt auf der Matte"]),
    "crunch-maschine": ("Crunch an der Maschine", "Bauch", ["Aus dem Bauch einrollen", "Beim Einrollen ausatmen"]),
    "rudern": ("Rudern, enger Griff", "Rücken", ["Brust ans Polster", "Griffe zum Bauch, Schulterblätter zusammen"]),
    "bankdruecken": ("Bankdrücken", "Brust", ["Stange zur Mitte der Brust", "Erstes Mal: Multipresse oder sichern lassen"]),
    "dips": ("Dips", "Trizeps und Brust", ["Oberkörper leicht nach vorne", "Zu schwer? Nimm die Dip-Maschine"]),
    "bizepscurls-hanteln": ("Bizepscurls mit Hanteln", "Bizeps", ["Handflächen zeigen nach vorne", "Ellbogen bleiben am Körper"]),
    "beinbeuger": ("Beinbeuger liegend", "Oberschenkel hinten", ["Hüfte bleibt auf dem Polster", "Fersen Richtung Po, langsam zurück"]),
}
FIGURA = {"bizepscurls-hanteln": "bizepscurls"}

# esercizio, Saetze, Wiederholungen, pausa: quelli di Angelo, nell'ordine suo
TRAINING_A = [("beinstrecker", 3, 10, "60 s"), ("beinpresse", 4, 10, "90 s"), ("latzug", 3, 10, "90 s"),
              ("schulterpresse", 3, 10, "90 s"), ("brustpresse", 3, 12, "90 s"), ("dips-maschine", 3, 8, "60 s"),
              ("bizepscurls", 3, 12, "60 s"), ("crunches", 3, 10, "45 s"), ("crunch-maschine", 3, 15, "45 s")]
TRAINING_B = [("latzug", 3, 10, "90 s"), ("rudern", 3, 12, "90 s"), ("schulterpresse", 3, 10, "90 s"),
              ("bankdruecken", 3, 10, "90 s"), ("dips", 3, 8, "90 s"), ("bizepscurls-hanteln", 3, 12, "60 s"),
              ("beinbeuger", 3, 8, "60 s"), ("beinpresse", 4, 10, "90 s"), ("crunches", 3, 15, "45 s"),
              ("crunch-maschine", 3, 15, "45 s")]

CHK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>'
OROLOGIO = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/></svg>'
CUORE = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
TESTA = '<div class="testa"><img src="../logo/fitprimo/fitprimo-logo-colore.svg" alt="FITPRIMO"><span>Trainingsplan Anfänger</span></div>'


def scheda(chiave, saetze, wdh, pausa):
    nome, muscolo, tecnica = ESERCIZI[chiave]
    fig = FIGURA.get(chiave, chiave)
    righe = "".join(f'<li><span class="c">{CHK}</span>{t}</li>' for t in tecnica)
    return f'''      <div class="k">
        <div class="fig"><img src="scheda/figure/{fig}-k.jpg" alt=""></div>
        <div>
          <div class="nome-es">{nome}</div>
          <div class="mu">{muscolo}</div>
          <div class="num"><div><b class="t">{saetze}</b><span>Sätze</span></div><div><b class="t">{wdh}</b><span>Wdh.</span></div></div>
          <div class="pausa">{OROLOGIO}Pause {pausa}</div>
          <ul class="cue">{righe}</ul>
        </div>
      </div>
'''


def pagina(numero, lettera, quando, esercizi, sfondo, extra=""):
    return f'''<section class="pg">
  {TESTA}
  <div class="corpo">
    <div class="titolo-k">
      <div class="lettera"><div class="fondo"{sfondo}></div><span class="t">{lettera}</span></div>
      <div><h2 class="t">Training {lettera}</h2><div class="quando{' b' if lettera == 'B' else ''}">{quando}</div></div>
      <div class="cardio-k"><span class="ic">{CUORE}</span><span><b>Am Ende: 25 Min. Cardio</b><br>Laufband, Rad oder Crosstrainer</span></div>
    </div>
    <div class="griglia">
{"".join(scheda(*e) for e in esercizi)}{extra}    </div>
  </div>
  <div class="piede"><a href="https://www.fitprimo.de">fitprimo.de</a><span>{numero} / 6</span></div>
</section>
'''


PESO = '''      <div class="k nota">
        <div>
          <div class="nome-es">Welches Gewicht?</div>
          <p>Das steht nicht im Plan, weil es bei jedem anders ist. Nimm am Anfang so viel, dass nach dem letzten Satz noch 3 bis 4 Wiederholungen gehen würden. Mehr dazu auf Seite 2.</p>
          <p>Für die Pausen hilft der Handy-Timer.</p>
        </div>
      </div>
'''

blocco = ("<!-- TRAINING INIZIO: scritto da scripts/genera-pagine-training.py, non a mano -->\n"
          + pagina(3, "A", "Montag und Mittwoch", TRAINING_A, ' style="background: linear-gradient(135deg, var(--chiaro), var(--scuro))"', PESO)
          + "\n"
          + pagina(4, "B", "Freitag", TRAINING_B, ' style="background: var(--nero)"')
          + "<!-- TRAINING FINE -->\n\n")

s = HTML.read_text(encoding="utf-8")
if "<!-- TRAINING INIZIO" in s:
    i = s.index("<!-- TRAINING INIZIO")
    j = s.index("<!-- TRAINING FINE -->") + len("<!-- TRAINING FINE -->\n\n")
else:
    i = s.index("<!-- ============================== 3-6 TRAINING A E B")
    j = s.index("<!-- ============================== 5 ALTERNATIVE")
s = s[:i] + blocco + s[j:]
HTML.write_text(s, encoding="utf-8")
print("pagine training scritte")
