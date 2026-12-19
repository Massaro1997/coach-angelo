# Scrive l'HTML dei Trainingspläne Fortgeschritten e Profi
# (brand/stampa/scheda-intermedio.html e scheda-avanzato.html) con la stessa
# grafica del Trainingsplan Anfänger: il CSS e' quello di
# brand/stampa/scheda-principiante.html, letto ogni volta, cosi' resta uno solo.
#
# 19/12/2026, Calogero: "crea anche le altre due schede che mancano, poi quando
# Angelo mi dara' quelle giuste le andremo a sostituire". Quindi esercizi, serie,
# ripetizioni e testi qui li ho scritti io: NON sono di Angelo. Quando arrivano
# i suoi, si cambiano le liste qui sotto e si rigenera.
#
#   python scripts/genera-scheda.py                 tutte e due
#   python scripts/genera-scheda.py intermedio      una sola
#   node scripts/esporta-scheda.mjs intermedio      PDF di prova
#
# Le figure: brand/stampa/scheda/figure/<nome>-k.jpg (vedi genera-figure-scheda.sh
# e prepara-figura-scheda.py <nome>.png <nome>-k.jpg 37/40).

import sys
from pathlib import Path

STAMPA = Path(__file__).resolve().parent.parent / "brand" / "stampa"
BASE = STAMPA / "scheda-principiante.html"

# chiave: nome sulla scheda, nome corto per la tabella, muscolo, figura, due righe di tecnica
ESERCIZI = {
    "bankdruecken": ("Bankdrücken", "Bankdrücken", "Brust", "bankdruecken",
                     ["Schulterblätter zusammen, Füße fest", "Stange zur Mitte der Brust"]),
    "schraegbank": ("Schrägbankdrücken mit Kurzhanteln", "Schrägbankdrücken", "Obere Brust", "schraegbankdruecken",
                    ["Bank auf etwa 30 Grad", "Über der oberen Brust hochdrücken"]),
    "schulterpresse": ("Schulterpresse", "Schulterpresse", "Schultern", "schulterpresse",
                       ["Rücken bleibt an der Lehne", "Nach oben drücken, kein Hohlkreuz"]),
    "butterfly": ("Butterfly", "Butterfly", "Brust", "butterfly",
                  ["Ellbogen leicht gebeugt", "Vorne kurz halten, langsam zurück"]),
    "seitheben": ("Seitheben", "Seitheben", "Schultern", "seitheben",
                  ["Arme bis auf Schulterhöhe", "Leichtes Gewicht, ohne Schwung"]),
    "dips": ("Dips", "Dips", "Trizeps und Brust", "dips",
             ["Oberkörper leicht nach vorne", "Tief, bis die Oberarme waagerecht sind"]),
    "trizeps": ("Trizepsdrücken am Kabel", "Trizepsdrücken", "Trizeps", "trizepsdruecken",
                ["Ellbogen bleiben am Körper", "Unten die Arme ganz strecken"]),
    "latzug": ("Latzug", "Latzug", "Rücken", "latzug",
               ["Griff etwas breiter als die Schultern", "Stange zur oberen Brust ziehen"]),
    "rudern": ("Rudern, enger Griff", "Rudern eng", "Rücken", "rudern",
               ["Brust ans Polster", "Griffe zum Bauch, Schulterblätter zusammen"]),
    "klimmzuege": ("Klimmzüge", "Klimmzüge", "Rücken und Bizeps", "klimmzuege",
                   ["Kinn über die Stange", "Zu schwer? Maschine mit Unterstützung"]),
    "langhantelrudern": ("Langhantelrudern", "Langhantelrudern", "Rücken", "langhantelrudern",
                         ["Rücken gerade, Oberkörper vorgebeugt", "Stange zum Bauchnabel ziehen"]),
    "facepulls": ("Face Pulls", "Face Pulls", "Hintere Schulter", "face-pulls",
                  ["Seil zum Gesicht, Ellbogen hoch", "Leicht und sauber, ohne Schwung"]),
    "bizepscurls": ("Bizepscurls mit Hanteln", "Bizepscurls", "Bizeps", "bizepscurls",
                    ["Handflächen zeigen nach vorne", "Ellbogen bleiben am Körper"]),
    "hammercurls": ("Hammercurls", "Hammercurls", "Bizeps und Unterarm", "hammercurls",
                    ["Daumen zeigen nach oben", "Ellbogen bleiben am Körper"]),
    "kniebeugen": ("Kniebeugen", "Kniebeugen", "Beine und Po", "kniebeugen",
                   ["Rücken gerade, Brust raus", "Tief, bis die Oberschenkel waagerecht sind"]),
    "kreuzheben": ("Rumänisches Kreuzheben", "Rum. Kreuzheben", "Oberschenkel hinten und Po", "rum-kreuzheben",
                   ["Po nach hinten, Rücken gerade", "Stange nah am Bein bis unters Knie"]),
    "beinpresse": ("Beinpresse", "Beinpresse", "Beine und Po", "beinpresse",
                   ["Füße schulterbreit auf die Platte", "Knie nie ganz durchstrecken"]),
    "ausfallschritte": ("Ausfallschritte mit Hanteln", "Ausfallschritte", "Beine und Po", "ausfallschritte",
                        ["10 Wdh. pro Bein", "Vorderes Knie bleibt über dem Fuß"]),
    "beinbeuger": ("Beinbeuger liegend", "Beinbeuger liegend", "Oberschenkel hinten", "beinbeuger",
                   ["Hüfte bleibt auf dem Polster", "Fersen Richtung Po, langsam zurück"]),
    "beinstrecker": ("Beinstrecker", "Beinstrecker", "Oberschenkel vorne", "beinstrecker",
                     ["Rücken fest an der Lehne", "Oben kurz halten, langsam ab"]),
    "wadenheben": ("Wadenheben", "Wadenheben", "Waden", "wadenheben",
                   ["Ganz hoch auf die Zehen", "Unten die Ferse tief absenken"]),
    "crunch-maschine": ("Crunch an der Maschine", "Crunch Maschine", "Bauch", "crunch-maschine",
                        ["Aus dem Bauch einrollen", "Beim Einrollen ausatmen"]),
    "beinheben": ("Beinheben auf der Matte", "Beinheben", "Bauch", "beinheben",
                  ["Unterer Rücken bleibt auf der Matte", "Beine langsam ablassen"]),
    "beinheben-hang": ("Beinheben im Hang", "Beinheben im Hang", "Bauch", "beinheben-hang",
                       ["Ohne Schwung, Oberkörper ruhig", "Zu schwer? Knie anziehen"]),
}

AVVERTENZA = ("<b>Bevor du startest:</b> Dieser Plan ersetzt keine ärztliche Beratung. Bei Vorerkrankungen, "
              "Beschwerden an Gelenken oder Rücken, in der Schwangerschaft oder nach langer Sportpause vorher "
              "ärztlich abklären lassen. Bei Schmerzen, Schwindel oder Atemnot die Übung sofort abbrechen. "
              "© 2026 FitPrimo, Angelo Magliarisi, Köln. Nur für den persönlichen Gebrauch.")

ROSSO = ' style="background: linear-gradient(135deg, var(--chiaro), var(--scuro))"'
NERO = ' style="background: var(--nero)"'
GRIGIO = ' style="background: #55555c"'

PIANI = {
    # ------------------------------------------------------------------ FORTGESCHRITTEN
    "intermedio": {
        "file": "scheda-intermedio.html",
        "testa": "Trainingsplan Fortgeschritten",
        "cop": {
            "h1": ("Mehr Kraft", "in vier Tagen"),
            "sotto": "Trainingsplan für Fortgeschrittene. Vier Tage pro Woche, Oberkörper und Beine im Wechsel. "
                     "Du siehst, wie jede Übung geht, wann du mehr Gewicht nimmst und wo du es einträgst.",
            "fatti": [("4", "Trainingstage pro Woche"), ("16", "Übungen mit Bild erklärt"),
                      ("2", "Trainings: Oberkörper und Beine")],
            "pubblico": "Für 6 bis 18 Monate Erfahrung",
        },
        "p2": {
            "h2": ("Vier Tage Training.", "Jeder Muskel zweimal."),
            "intro": "Training A ist der Oberkörper, Training B sind Beine, Po und Bauch. Jedes machst du zweimal pro Woche. "
                     "Die Tage passen nicht? Verschieb sie, aber leg nach zwei Trainingstagen einen Tag Pause ein.",
            "sett": [("Mo", "A"), ("Di", "B"), ("Mi", None), ("Do", "A"), ("Fr", "B"), ("Sa", None), ("So", None)],
            "barra": [("10 Min.", 10), ("ca. 55 Min.", 55), ("15 Min.", 15), ("5", 7)],
            "fasi": [("Aufwärmen", "5 Min. locker aufs Rad, dann 2 leichte Sätze der ersten Übung."),
                     ("Krafttraining", "Der Reihe nach. Die schweren Übungen kommen zuerst, solange du frisch bist."),
                     ("Cardio", "Ein Tempo, bei dem du dich noch unterhalten kannst."),
                     ("Dehnen", "Was heute gearbeitet hat, je 20 bis 30 Sekunden.")],
            "leggi": [("4 × 8–10", False, "<b>4 Sätze</b> mit je <b>8 bis 10 Wiederholungen</b> (Wdh.)"),
                      ("120 s", True, "<b>Pause</b> zwischen zwei Sätzen. Schwere Übungen brauchen mehr."),
                      ("1–2", False, "<b>Wdh. in Reserve:</b> Hör auf, wenn noch 1 bis 2 saubere gehen würden.")],
            "h3": "So wirst du Woche für Woche stärker",
            "gradini": [("Schritt 1", "Unten anfangen", "Nimm ein Gewicht, mit dem du in jedem Satz die untere Zahl schaffst: 8 bei 8–10."),
                        ("Schritt 2", "Wdh. sammeln", "Bleib bei dem Gewicht und hol in jedem Training eine Wiederholung mehr heraus."),
                        ("Schritt 3", "Gewicht rauf", "Alle Sätze mit der oberen Zahl geschafft? Nächstes Mal 2,5 bis 5 kg mehr.")],
            "esempio": "<b>Beispiel Bankdrücken 4 × 8–10:</b> 50 kg mit 10, 9, 8 und 8 Wdh. Du bleibst bei 50 kg, bis alle vier Sätze "
                       "10 Wdh. haben. Dann 52,5 kg, wieder ab 8.",
        },
        "training": [
            {"lettera": "A", "nome": "Oberkörper", "quando": "Montag und Donnerstag", "giorni": ("Mo", "Do"), "sfondo": ROSSO,
             "cardio": ("Am Ende: 15 Min. Cardio", "Laufband, Rad oder Crosstrainer"),
             "esercizi": [("bankdruecken", 4, "8–10", "120 s"), ("latzug", 4, "8–10", "90 s"),
                          ("schraegbank", 3, "10–12", "90 s"), ("rudern", 3, "10–12", "90 s"),
                          ("schulterpresse", 3, "10–12", "90 s"), ("seitheben", 3, "12–15", "60 s"),
                          ("trizeps", 3, "10–12", "60 s"), ("bizepscurls", 3, "10–12", "60 s")],
             "note": [("Welches Gewicht?", "Eins, mit dem du in jedem Satz die untere Zahl schaffst und noch 1 bis 2 Wiederholungen übrig hättest. Wie du steigerst, steht auf Seite 2."),
                      ("Vor dem Bankdrücken", "Zwei Aufwärmsätze: einmal nur die Stange, einmal das halbe Gewicht, je 8 Wiederholungen. Sie zählen nicht mit.")]},
            {"lettera": "B", "nome": "Beine", "quando": "Beine, Po und Bauch · Dienstag und Freitag", "giorni": ("Di", "Fr"), "sfondo": NERO,
             "cardio": ("Am Ende: 15 Min. Cardio", "Laufband, Rad oder Crosstrainer"),
             "esercizi": [("kniebeugen", 4, "8–10", "150 s"), ("kreuzheben", 3, "8–10", "120 s"),
                          ("beinpresse", 3, "10–12", "90 s"), ("beinbeuger", 3, "10–12", "60 s"),
                          ("beinstrecker", 3, "12–15", "60 s"), ("wadenheben", 4, "12–15", "60 s"),
                          ("crunch-maschine", 3, "12–15", "45 s"), ("beinheben", 3, "12–15", "45 s")],
             "note": [("Kniebeugen und Kreuzheben", "Beide brauchen saubere Technik. Fang leichter an, als du denkst, und steigere erst, wenn der Rücken in jeder Wiederholung gerade bleibt."),
                      ("Vor den Kniebeugen", "Zwei Aufwärmsätze: einmal nur die Stange, einmal das halbe Gewicht, je 8 Wiederholungen. Sie zählen nicht mit.")]},
        ],
        "proto": [{"tabelle": [0, 1]}],
        "consigli": {
            "h2": ("Was dich jetzt", "weiterbringt"),
            "alt": [("Bankdrücken", "Bankdrücken mit Kurzhanteln", ""), ("Latzug", "Klimmzüge an der Maschine", "mit Unterstützung"),
                    ("Schrägbankdrücken", "Schrägbank an der Multipresse", ""), ("Rudern", "Rudern am Kabelzug", "im Sitzen"),
                    ("Schulterpresse", "Schulterdrücken mit Kurzhanteln", ""), ("Seitheben", "Seitheben am Kabelzug", ""),
                    ("Trizepsdrücken", "Dips an der Maschine", ""), ("Bizepscurls", "Bizepscurls am Kabelzug", ""),
                    ("Kniebeugen", "Kniebeugen an der Multipresse", ""), ("Rumänisches Kreuzheben", "Rückenstrecker", "Hyperextensions"),
                    ("Beinbeuger liegend", "Beinbeuger sitzend", ""), ("Wadenheben", "Wadenheben an der Beinpresse", "")],
            "errori_h3": "Fünf Fehler, die dich jetzt bremsen",
            "errori": [("Nichts aufschreiben.", "Wer seine Gewichte nicht kennt, steigert sie nicht. Das Protokoll ist auf Seite 5."),
                       ("Jeder Satz bis zum Umfallen.", "1 bis 2 Wiederholungen in Reserve bringen dich weiter."),
                       ("Halbe Wiederholungen.", "Lieber weniger Gewicht und dafür den ganzen Weg."),
                       ("Zu kurze Pausen.", "Bei Kniebeugen und Bankdrücken sind 2 Minuten richtig."),
                       ("Beine auslassen.", "Training B zählt genauso wie Training A.")],
            "numeri": [("1,6–2,0 g", True, "Eiweiß pro kg Körpergewicht", "Bei 70 kg etwa 110–140 g am Tag: Skyr, Quark, Eier, Huhn, Fisch, Linsen."),
                       ("2–3 l", True, "Wasser am Tag", "An Trainingstagen eher mehr."),
                       ("7–9 h", True, "Schlaf", "Im Schlaf wachsen deine Muskeln."),
                       ("48 h", True, "Pause für denselben Muskel", "Deshalb wechseln sich A und B ab.")],
            "riga": "<b>Muskeln aufbauen?</b> Iss jeden Tag 200 bis 300 kcal mehr, als du verbrauchst. <b>Abnehmen?</b> 300 bis 500 kcal weniger, das Eiweiß bleibt gleich hoch.",
        },
    },
    # ------------------------------------------------------------------ PROFI
    "avanzato": {
        "file": "scheda-avanzato.html",
        "testa": "Trainingsplan Profi",
        "cop": {
            "h1": ("Jeder Muskel", "zweimal pro Woche"),
            "sotto": "Trainingsplan für Profis. Sechs Tage Push, Pull und Beine mit freien Gewichten. "
                     "Du siehst, wie jede Übung geht, wann du mehr Gewicht nimmst und wo du es einträgst.",
            "fatti": [("6", "Trainingstage pro Woche"), ("22", "Übungen mit Bild erklärt"),
                      ("3", "Trainings: Push, Pull, Beine")],
            "pubblico": "Ab 18 Monaten Erfahrung",
        },
        "p2": {
            "h2": ("Sechs Tage Training.", "Ein Tag Pause."),
            "intro": "Push ist Brust, Schultern und Trizeps. Pull ist Rücken und Bizeps. Am dritten Tag sind die Beine dran, "
                     "dann geht es von vorn los. Fällt ein Tag aus, machst du beim nächsten Mal dort weiter, wo du aufgehört hast.",
            "sett": [("Mo", "A"), ("Di", "B"), ("Mi", "C"), ("Do", "A"), ("Fr", "B"), ("Sa", "C"), ("So", None)],
            "barra": [("10 Min.", 10), ("50 bis 60 Min.", 55), ("10 Min.", 10), ("5", 7)],
            "fasi": [("Aufwärmen", "5 Min. locker, dann 2 bis 3 Sätze der ersten Übung mit steigendem Gewicht."),
                     ("Krafttraining", "Die ersten zwei Übungen sind die schweren. Dort entscheidet sich dein Fortschritt."),
                     ("Cardio", "Locker aufs Rad oder Laufband. Nach dem Beintraining kannst du es weglassen."),
                     ("Dehnen", "Was heute gearbeitet hat, je 20 bis 30 Sekunden.")],
            "leggi": [("4 × 6–8", False, "<b>4 Sätze</b> mit je <b>6 bis 8 Wiederholungen</b> (Wdh.)"),
                      ("150 s", True, "<b>Pause</b> zwischen zwei Sätzen. Bei schweren Sätzen nimm sie dir ganz."),
                      ("1", False, "<b>Wdh. in Reserve</b> bei den freien Übungen. An Maschinen darf der letzte Satz bis ans Ende gehen.")],
            "h3": "So steigerst du dich weiter",
            "gradini": [("Schritt 1", "Wdh. sammeln", "Bleib bei deinem Gewicht, bis alle Sätze die obere Zahl erreichen."),
                        ("Schritt 2", "Gewicht rauf", "Dann 2,5 kg mehr am Oberkörper, 5 kg bei den Beinen. Wieder ab der unteren Zahl."),
                        ("Schritt 3", "Deload", "Alle 6 bis 8 Wochen eine Woche mit halb so vielen Sätzen. Das Gewicht bleibt.")],
            "esempio": "<b>Beispiel Kniebeugen 4 × 6–8:</b> 100 kg mit 8, 7, 6 und 6 Wdh. Du bleibst bei 100 kg, bis alle vier Sätze "
                       "8 Wdh. haben. Dann 105 kg, wieder ab 6.",
        },
        "training": [
            {"lettera": "A", "nome": "Push", "quando": "Brust, Schultern, Trizeps · Montag und Donnerstag", "giorni": ("Mo", "Do"), "sfondo": ROSSO,
             "cardio": ("Am Ende: 10 Min. Cardio", "Locker, zum Runterkommen"),
             "esercizi": [("bankdruecken", 4, "6–8", "150 s"), ("schraegbank", 3, "8–10", "120 s"),
                          ("schulterpresse", 3, "8–10", "120 s"), ("butterfly", 3, "12–15", "60 s"),
                          ("seitheben", 4, "12–15", "60 s"), ("dips", 3, "8–12", "90 s"),
                          ("trizeps", 3, "10–12", "60 s")],
             "note": [("Vor dem Bankdrücken", "Drei Aufwärmsätze mit steigendem Gewicht: 8, 5 und 3 Wiederholungen. Sie zählen nicht mit."),
                      ("Dips zu leicht?", "Schaffst du in allen Sätzen 12 saubere Wiederholungen, häng dir mit dem Gürtel eine Scheibe an."),
                      ("Schulter zwickt?", "Tausch Dips gegen die Dip-Maschine und senk die Stange beim Bankdrücken nur so tief, wie es schmerzfrei geht.")]},
            {"lettera": "B", "nome": "Pull", "quando": "Rücken und Bizeps · Dienstag und Freitag", "giorni": ("Di", "Fr"), "sfondo": NERO,
             "cardio": ("Am Ende: 10 Min. Cardio", "Locker, zum Runterkommen"),
             "esercizi": [("klimmzuege", 4, "6–10", "150 s"), ("langhantelrudern", 4, "8–10", "120 s"),
                          ("latzug", 3, "10–12", "90 s"), ("rudern", 3, "10–12", "90 s"),
                          ("facepulls", 3, "15–20", "60 s"), ("bizepscurls", 3, "8–10", "60 s"),
                          ("hammercurls", 3, "10–12", "60 s")],
             "note": [("Klimmzüge zu leicht?", "Schaffst du in allen Sätzen 10 saubere Wiederholungen, häng dir mit dem Gürtel eine Scheibe an."),
                      ("Beim Rudern", "Zieh mit den Ellbogen, nicht mit den Händen. Der Oberkörper bleibt ruhig: Wippt er mit, ist das Gewicht zu schwer."),
                      ("Griff gibt zuerst nach?", "Nimm bei den letzten Sätzen Zughilfen. Trainiert werden soll der Rücken, nicht die Finger.")]},
            {"lettera": "C", "nome": "Beine", "quando": "Beine, Po und Bauch · Mittwoch und Samstag", "giorni": ("Mi", "Sa"), "sfondo": GRIGIO,
             "cardio": ("Cardio heute nur, wenn du magst", "Die Beine haben genug getan"),
             "esercizi": [("kniebeugen", 4, "6–8", "180 s"), ("kreuzheben", 4, "8–10", "150 s"),
                          ("beinpresse", 3, "10–12", "120 s"), ("ausfallschritte", 3, "10", "90 s"),
                          ("beinbeuger", 3, "10–12", "60 s"), ("beinstrecker", 3, "12–15", "60 s"),
                          ("wadenheben", 4, "12–15", "60 s"), ("beinheben-hang", 3, "10–15", "60 s")],
             "note": [("Vor den Kniebeugen", "Drei Aufwärmsätze mit steigendem Gewicht: 8, 5 und 3 Wiederholungen. Sie zählen nicht mit."),
                      ("Rücken wird rund?", "Dann ist Schluss mit dem Satz, auch wenn noch Wiederholungen fehlen. Beim nächsten Mal 10 % weniger Gewicht.")]},
        ],
        "proto": [{"tabelle": [0, 1]},
                  {"tabelle": [2],
                   "bestwerte": {"h3": "Deine Bestwerte", "sotto": "Gewicht × Wiederholungen",
                                 "righe": ["Bankdrücken", "Klimmzüge", "Kniebeugen", "Rumänisches Kreuzheben"],
                                 "colonne": ["Start", "Nach 4 Wochen", "Nach 8 Wochen", "Nach 12 Wochen"]},
                   "extra_h3": "Wenn es nicht mehr vorwärtsgeht",
                   "extra": [("Erst Schlaf und Essen prüfen.", "Zwei Wochen zu wenig von beidem bremsen mehr als jeder Plan."),
                             ("Gewicht 10 % runter.", "Arbeite dich in drei Wochen wieder hoch. Meist geht es danach weiter."),
                             ("Übung tauschen.", "Nimm vier Wochen lang die Ausweichübung von Seite 8."),
                             ("Deload einlegen.", "Eine Woche mit halb so vielen Sätzen, das Gewicht bleibt.")]}],
        "consigli": {
            "h2": ("Was dich jetzt", "weiterbringt"),
            "alt": [("Bankdrücken", "Bankdrücken mit Kurzhanteln", ""), ("Schrägbankdrücken", "Schrägbank an der Multipresse", ""),
                    ("Butterfly", "Fliegende am Kabelzug", ""), ("Dips", "Dips an der Maschine", ""),
                    ("Klimmzüge", "Latzug mit weitem Griff", ""), ("Langhantelrudern", "T-Bar-Rudern", ""),
                    ("Face Pulls", "Reverse Butterfly", ""), ("Hammercurls", "Curls mit Seil am Kabelzug", ""),
                    ("Kniebeugen", "Hackenschmidt-Maschine", ""), ("Rumänisches Kreuzheben", "Rückenstrecker", "mit Gewicht"),
                    ("Ausfallschritte", "Bulgarian Split Squats", ""), ("Beinheben im Hang", "Beinheben auf der Matte", "")],
            "errori_h3": "Fünf Fehler, die auch Erfahrene machen",
            "errori": [("Mehr Sätze statt mehr Gewicht.", "Fortschritt heißt mehr Gewicht oder mehr Wiederholungen, nicht längeres Training."),
                       ("Nie leichter trainieren.", "Ohne Deload sammelt sich Müdigkeit, und die Leistung fällt."),
                       ("Technik für Zahlen opfern.", "Eine unsaubere Wiederholung zählt nicht."),
                       ("Zu wenig essen.", "Ohne genug Kalorien und Eiweiß wächst nichts."),
                       ("Schmerz wegdrücken.", "Zieht es im Gelenk, tausch die Übung und lass es abklären.")],
            "numeri": [("1,6–2,2 g", True, "Eiweiß pro kg Körpergewicht", "Bei 80 kg etwa 130–175 g am Tag, auf 3 bis 4 Mahlzeiten verteilt."),
                       ("3 l", True, "Wasser am Tag", "An Trainingstagen eher mehr."),
                       ("7–9 h", True, "Schlaf", "Sechs Trainings brauchen volle Nächte."),
                       ("6–8", False, "Wochen bis zum Deload", "Eine Woche mit halb so vielen Sätzen.")],
            "riga": "<b>Muskeln aufbauen?</b> Iss jeden Tag 200 bis 300 kcal mehr, als du verbrauchst. <b>Definieren?</b> 300 bis 500 kcal weniger, das Eiweiß bleibt gleich hoch.",
        },
    },
}

CHK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>'
OROLOGIO = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/></svg>'
CUORE = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'

# Solo per queste due schede: terzo colore (Training C), numeri a intervallo
# ("10–12") che devono stare nella colonna, nota larga due colonne.
CSS_IN_PIU = '''
  .giorno.c .fondo { background: #55555c; }
  .giorno.c { color: #fff; }
  .titolo-k .quando.c { color: #55555c; }
  .k .num b { font-size: 4.3mm; }
  .k .num div { padding: 1mm 1.7mm; }
  .k.nota.larga { grid-column: span 2; display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; align-content: center; align-items: start; }
  .k.nota.larga.tre { grid-template-columns: 1fr 1fr 1fr; gap: 7mm; }
  .k.nota.meta { display: flex; flex-direction: column; justify-content: center; align-items: stretch; }
  .proto.s.fitta th, .proto.s.fitta td { height: 9.6mm; }
  .proto.s.fitta th { height: 6.2mm; }
  .bl.dopo-proto { margin-top: 12mm; }
'''


def testa(p):
    return f'<div class="testa"><img src="../logo/fitprimo/fitprimo-logo-colore.svg" alt="FITPRIMO"><span>{p["testa"]}</span></div>'


def piede(n, tot):
    return f'<div class="piede"><a href="https://www.fitprimo.de">fitprimo.de</a><span>{n} / {tot}</span></div>'


def copertina(p):
    c = p["cop"]
    fatti = "".join(f'<div><div class="t n">{n}</div><div class="l">{l}</div></div>' for n, l in c["fatti"])
    return f'''<section class="pg cop">
  <div class="forma b3"></div>
  <img class="logo" src="../logo/fitprimo/fitprimo-logo-colore.svg" alt="FITPRIMO">
  <h1 class="t">{c["h1"][0]}<br><span class="r">{c["h1"][1]}</span></h1>
  <p class="sotto">{c["sotto"]}</p>
  <div class="fatti">{fatti}</div>
  <div class="pubblico"><i></i>{c["pubblico"]}</div>
  <p class="firma"><b>Angelo Magliarisi</b><br>Personal Trainer in Köln</p>
  <div class="forma b1 sfum"></div>
  <div class="forma b2"></div>
  <img class="angelo" src="scheda/angelo.png" alt="Angelo Magliarisi">
</section>
'''


def come_funziona(p, n, tot):
    q = p["p2"]
    giorni = ""
    for nome, cosa in q["sett"]:
        if cosa:
            giorni += (f'<div class="giorno {cosa.lower()}"><div class="fondo"></div><div class="dentro">'
                       f'<span class="t nome">{nome}</span><span class="t cosa">{cosa}</span><span></span></div></div>')
        else:
            giorni += (f'<div class="giorno p"><div class="fondo"></div><div class="dentro">'
                       f'<span class="t nome">{nome}</span><span class="pausa">Pause</span><span></span></div></div>')
    classi = ["s1", "s2 sfum", "s3", "s4"]
    barra = "".join(f'<div class="{k}" style="flex: {peso} 0 0">{t}</div>' for k, (t, peso) in zip(classi, q["barra"]))
    fasi = "".join(f"<div><h4>{h}</h4><p>{t}</p></div>" for h, t in q["fasi"])
    leggi = "".join(f'<div><div class="t v{" nu" if nu else ""}">{v}</div><p>{t}</p></div>' for v, nu, t in q["leggi"])
    g = ["g1", "g2", "g3 sfum"]
    gradini = "".join(f'<div class="gradino {k}"><div class="w">{w}</div><h4 class="t">{h}</h4><p>{t}</p></div>'
                      for k, (w, h, t) in zip(g, q["gradini"]))
    return f'''<section class="pg">
  {testa(p)}
  <div class="corpo">
    <h2 class="t h2s">{q["h2"][0]}<br><span class="r">{q["h2"][1]}</span></h2>
    <p class="intro">{q["intro"]}</p>
    <div class="sett s">{giorni}</div>

    <div class="bl">
      <h3 class="t">So läuft jedes Training ab</h3>
      <div class="barra">{barra}</div>
      <div class="fasi s">{fasi}</div>
    </div>

    <div class="bl">
      <h3 class="t">So liest du den Plan</h3>
      <div class="leggi s">{leggi}</div>
    </div>

    <div class="bl">
      <h3 class="t">{q["h3"]}</h3>
      <div class="gradini s">{gradini}</div>
      <p class="esempio-riga">{q["esempio"]}</p>
    </div>
  </div>
  {piede(n, tot)}
</section>
'''


def scheda(chiave, saetze, wdh, pausa):
    nome, _corto, muscolo, fig, tecnica = ESERCIZI[chiave]
    righe = "".join(f'<li><span class="c">{CHK}</span>{t}</li>' for t in tecnica)
    return f'''      <div class="k">
        <div class="fig"><img src="scheda/figure/{fig}-k.jpg" alt=""></div>
        <div>
          <div class="nome-es">{nome}</div>
          <div class="mu">{muscolo}</div>
          <div class="num"><div><b class="t">{saetze}</b><span>Sätze</span></div><div><b class="t nu">{wdh}</b><span>Wdh.</span></div></div>
          <div class="pausa">{OROLOGIO}Pause {pausa}</div>
          <ul class="cue">{righe}</ul>
        </div>
      </div>
'''


def note(tr):
    """Riempie la pagina fino a 5 righe: una nota nella casella libera, le altre in una fascia larga."""
    n_es = len(tr["esercizi"])
    voci = list(tr["note"])
    out = ""
    if n_es % 2 == 1 and voci:  # casella libera accanto all'ultimo esercizio
        t, x = voci.pop(0)
        out += f'      <div class="k nota meta"><div class="nome-es">{t}</div><p>{x}</p></div>\n'
    if voci:
        dentro = "".join(f'<div><div class="nome-es">{t}</div><p>{x}</p></div>' for t, x in voci)
        out += f'      <div class="k nota larga{" tre" if len(voci) == 3 else ""}">{dentro}</div>\n'
    return out


def training(p, tr, n, tot):
    lettera = tr["lettera"]
    return f'''<section class="pg">
  {testa(p)}
  <div class="corpo">
    <div class="titolo-k">
      <div class="lettera"><div class="fondo"{tr["sfondo"]}></div><span class="t">{lettera}</span></div>
      <div><h2 class="t">Training {lettera}: {tr["nome"]}</h2><div class="quando{" " + lettera.lower() if lettera != "A" else ""}">{tr["quando"]}</div></div>
      <div class="cardio-k"><span class="ic">{CUORE}</span><span><b>{tr["cardio"][0]}</b><br>{tr["cardio"][1]}</span></div>
    </div>
    <div class="griglia">
{"".join(scheda(*e) for e in tr["esercizi"])}{note(tr)}    </div>
  </div>
  {piede(n, tot)}
</section>
'''


def tabella(tr, fitta):
    g1, g2 = tr["giorni"]
    righe = ""
    for chiave, saetze, wdh, _ in tr["esercizi"]:
        corto = ESERCIZI[chiave][1]
        righe += f'<tr><td class="es">{corto} <small>{saetze} × {wdh}</small></td>' + "<td></td>" * 8 + "</tr>"
    sett = "".join(f'<th class="w{" r2" if i % 2 else ""}" colspan="2">Woche {i + 1}</th>' for i in range(4))
    giorni = f"<th>{g1}</th><th>{g2}</th>" * 4
    quando = tr["quando"].split(" · ")[-1]
    return f'''    <div class="proto-tit"><h3 class="t">Training {tr["lettera"]}: {tr["nome"]}</h3><span>{quando}</span></div>
    <table class="proto s{" fitta" if fitta else ""}">
      <colgroup><col class="c1">{"<col>" * 8}</colgroup>
      <tr><th rowspan="2"></th>{sett}</tr>
      <tr>{giorni}</tr>
      {righe}
    </table>
'''


def protocollo(p, pagina, n, tot, primo):
    trs = [p["training"][i] for i in pagina["tabelle"]]
    fitta = sum(len(t["esercizi"]) for t in trs) > 16
    corpo = "\n".join(tabella(t, fitta) for t in trs)
    extra = ""
    if pagina.get("extra"):
        voci = "".join(f'<li><span class="segno sfum"></span><span><b>{b}</b> {t}</span></li>' for b, t in pagina["extra"])
        extra = f'''
    <div class="bl dopo-proto">
      <h3 class="t">{pagina["extra_h3"]}</h3>
      <ul class="errori-s">{voci}</ul>
    </div>
'''
    if pagina.get("bestwerte"):
        b = pagina["bestwerte"]
        teste = "".join(f'<th class="w{" r2" if i % 2 else ""}">{c}</th>' for i, c in enumerate(b["colonne"]))
        righe = "".join(f'<tr><td class="es">{r}</td>' + "<td></td>" * len(b["colonne"]) + "</tr>" for r in b["righe"])
        corpo += f'''
    <div class="proto-tit"><h3 class="t">{b["h3"]}</h3><span>{b["sotto"]}</span></div>
    <table class="proto s">
      <colgroup><col class="c1">{"<col>" * len(b["colonne"])}</colgroup>
      <tr><th></th>{teste}</tr>
      {righe}
    </table>
'''
    titolo = ('<h2 class="t h2s">Trag hier deine <span class="r">Gewichte</span> ein</h2>' if primo else "")
    return f'''<section class="pg">
  {testa(p)}
  <div class="corpo">
    {titolo}
{corpo}{extra}  </div>
  {piede(n, tot)}
</section>
'''


def consigli(p, n, tot):
    c = p["consigli"]
    alt = "".join(f'<div class="v"><div class="statt">statt {a}</div><div class="dann">{b}{f" <small>{s}</small>" if s else ""}</div></div>'
                  for a, b, s in c["alt"])
    errori = "".join(f'<li><span class="segno sfum"></span><span><b>{b}</b> {t}</span></li>' for b, t in c["errori"])
    numeri = "".join(f'<div class="numero s"><div class="t n{" nu" if nu else ""}">{v}</div><h4>{h}</h4><p>{t}</p></div>'
                     for v, nu, h, t in c["numeri"])
    return f'''<section class="pg">
  {testa(p)}
  <div class="corpo">
    <h2 class="t h2s">{c["h2"][0]}<br><span class="r">{c["h2"][1]}</span></h2>

    <div class="bl">
      <h3 class="t">Gerät besetzt? Nimm das hier</h3>
      <p class="sotto-h3">Gleiche Sätze, Wiederholungen und Pausen.</p>
      <div class="alt s">{alt}</div>
    </div>

    <div class="bl">
      <h3 class="t">{c["errori_h3"]}</h3>
      <ul class="errori-s">{errori}</ul>
    </div>

    <div class="bl">
      <h3 class="t">Was außerhalb des Studios zählt</h3>
      <div class="numeri s">{numeri}</div>
      <p class="esempio-riga">{c["riga"]}</p>
    </div>
    <p class="avvertenza p5">{AVVERTENZA}</p>
  </div>
  {piede(n, tot)}
</section>
'''


def scrivi(slug):
    p = PIANI[slug]
    base = BASE.read_text(encoding="utf-8")
    css = base[base.index('<link rel="preconnect"'):base.index("</style>")]
    tot = 1 + 1 + len(p["training"]) + len(p["proto"]) + 1
    pagine = [copertina(p), come_funziona(p, 2, tot)]
    n = 3
    for tr in p["training"]:
        pagine.append(training(p, tr, n, tot)); n += 1
    for i, pg in enumerate(p["proto"]):
        pagine.append(protocollo(p, pg, n, tot, i == 0)); n += 1
    pagine.append(consigli(p, n, tot))
    html = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<title>FitPrimo {p["testa"]}</title>
<!-- Scritto da scripts/genera-scheda.py, non a mano. Esercizi e testi provvisori
     (19/12/2026): si sostituiscono con quelli di Angelo quando li manda. -->
{css}{CSS_IN_PIU}</style>
</head>
<body>

{chr(10).join(pagine)}
</body>
</html>
'''
    (STAMPA / p["file"]).write_text(html, encoding="utf-8")
    mancanti = sorted({ESERCIZI[e[0]][3] for tr in p["training"] for e in tr["esercizi"]
                       if not (STAMPA / "scheda" / "figure" / f"{ESERCIZI[e[0]][3]}-k.jpg").exists()})
    print(f'{p["file"]}: {tot} pagine' + (f', figure mancanti: {", ".join(mancanti)}' if mancanti else ''))


for s in (sys.argv[1:] or list(PIANI)):
    scrivi(s)
