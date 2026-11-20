# Produktionsprotokoll – Was wäre, wenn dein Hobby deine Welt bestimmt?

| Feld | Wert |
|---|---|
| Slug | `what-if-hobby-welt` |
| Produktionsstil | B – Rezept B1, Erzählform: Entdeckungsreise durch drei Welten (B5-Variante) + **Sprecher auf ausdrücklichen Auftrag** |
| Sprache | de |
| Status | siehe `quality_review.md` |
| Beat-Sheet / Freigabebogen | `beats.json` / `quality_review.md` |
| Länge | 63,2 s (Auftrag 55–70 s) |

## 1. Entscheidungen

### Auftrag
Thema „Wenn dein Hobby deine ganze Welt bestimmen würde“: ein Zimmer → drei Tore → Sport-, Gaming-, Musikwelt → Entscheidung.
Auftrag verlangt ausdrücklich **deutschen Sprecher (ElevenLabs, Christian Plasa – Dynamic and Vibrant)** und den vorgegebenen
Sprechertext. Guide 9.1/18.6 sieht für Stil B keinen Sprecher vor; `audio_mix.py` kennt „Sprecher nur auf ausdrücklichen Auftrag“.
Daher: Stil B (Bild, HUD, Kit, Pipeline unverändert) + Sprecherspur. Keine Stil-A-Elemente (keine Wort-für-Wort-Untertitel,
kein Profil `voiceover`); die Textzeilen (Guide 4) sind kurze deutsche Untertitel der Sprechsätze.

### Hook-Entwurf (Guide 18.12 H10)

| # | Hook-Typ | Frame 0 | Beweis-Ereignis | Frage bei 3 s | zurückgehalten | H1–H9 |
|---|---|---|---|---|---|---|
| 1 | process | Normales Zimmer, Fugen der Rückwand glühen, HUD „Hobby-Anteil 0 %“ läuft an | 0,8 s: linkes Wandfeld wird Rasen, Fußball schießt aus der Wand | Was kommt da noch durch die Wand? | Tore, Welten, Entscheidung | ja (H1 schwach: Fugen-Glühen ist dezent, HUD springt erst bei 0,8 s) |
| 2 | proof (Ich-Variante) | Ich-Sicht: deine Hände halten einen Controller, das Zimmer kippt in ein Neon-Raster | 1,0 s: Boden wird zum leuchtenden Spielfeld | Wird mein ganzes Leben ein Spiel? | Sport-/Musikwelt | Gaming vorweggenommen, Thema „drei Hobbys“ unklar → verworfen |
| 3 | mystery | Drei geschlossene Türen in deinem Zimmer, HUD „Welten: 3 – du darfst nur eine öffnen“ | Countdown ab Frame 0 | Welche Tür? | Inhalte der Welten | Pointe (nur eine Wahl) läge schon bei 0 s → H8 verletzt, verworfen |

- Gewählt: #1 (process) – entspricht dem Auftrag (Zimmer, Wände verändern sich, Sport/Digital/Musik als kurze Hinweise, Kamera fährt auf die Figur) und zeigt die Prämisse am Ort selbst.
- Letzte Produktionen: what-if-koma (proof, Unfall), what-if-last-light (…), what-if-no-sleep (…) – kein Zimmer-Verwandlungs-Einstieg zuvor.
- Prämissen-Ereignisse 0–15 s: 0,0 Fugen glühen (visible) · 0,8 Fußball aus der Wand (visible, Beweis) · 1,9 Pixel aus dem Raster-Feld (visible) · 3,0 Noten/Schallringe aus der LED-Wand (visible) · 5,3 Wände klappen weg (visible) · 7,7/8,5/9,3 drei Tore steigen auf (visible) · 12,3 Austritt ins Stadion (visible) – jedes größer als das vorige.

### Story-Kern (Guide 18.13 A)
- Einsatz: deine ganze Welt richtet sich nach einem Hobby – und du musst dich festlegen.
- Messgröße: Hobby-Anteil deiner Welt in % (Phasen Zimmer, Sportwelt, Gamingwelt, Musikwelt); am Ende „Welten zur Wahl“ 3 und „Tore schließen in“ 10 → 3 s.
- Wende `e_closing` (54,7 s): die Tore beginnen sich zu schließen. Pointe `e_choice` (59,6 s): die Tore halten an, flammen auf, du zeigst auf den Zuschauer. Vorbereitet durch `e_door_*` (setup_for).
- Erzählform: Entdeckungsreise (je Akt eine neue Welt mit Schauwert), weil der Auftrag drei gleichwertige Welten und eine offene Wahl verlangt – kein Überlebens- oder Ritualbogen.
- Wissensanker: Akt 1 Torgröße 7,32 × 2,44 m (Szenenrequisit), Akt 2 Stadion 132.000 Plätze, Akt 3 3,4 Mrd. Spieler, Akt 4 3,5 Mio. bei Rod Stewart 1994. Akt 5 (Entscheidung) ohne Wissensanker – bewusst: Der Schluss ist eine Frage an den Zuschauer, keine Tatsache (Validator-Warnung `[18.13]`).

### Beats
17 Beats, 7 Orte (Zimmer, Zwischenwelt, Stadion/Trainingsplatz/Strafraum, Gaming-Arena, Studio, Bühne, Musikstadt), Gefühle neutral → Schock → Freude → Lachen → Erleichterung → Sorge → verschmitzt. Kamera: push, close, high, low, orbit, track, still, pov, crane, pull.
Zeiten der Sätze: `audio.voice.segments` (beat-relativ) – Bildwechsel liegen auf den Satzanfängen.

### Neue Kit-Teile / Werkzeug-Ergänzungen (Guide 18.10 c, additiv)
- `pipeline/runtime/kit/hobby.js` (neu, in `index.js` als `kit.hobby`): portal, pitch, goal, runTrack, hurdle, ball, floodlight, scoreboard, gridFloor, floatPlatform, holoScreen, pickup, holoGiant, gamepad, ledWall, stage, speaker, mixingDesk, micStand, soundRings, note.
- `human.js`: Posen kick (Einmal-Pose), gamepad, play, sing.
- `tools/sfx_synth.py`: Klänge stadium, cheer, whistle, arcade, coin, levelup, concert, chord (alle aus FFmpeg-Generatoren).
- `tools/build_timeline.mjs`: reicht `audio.voice` durch und setzt optional `duck_db` für Musik/Atmosphären (Sprecher-Absenkung). Ohne diese Felder byte-identische timeline.json (geprüft an what-if-koma, what-if-last-light).
- Produktion: `voice/place_voice.py` legt die Sätze aus der ElevenLabs-Aufnahme beat-relativ in `render/voice/voice.wav` und schreibt `voice/words.json` (Sprechphasen).

### Abweichungen vom Style-Guide
| Regel | Abweichung | Begründung |
|---|---|---|
| 9.1 / 18.6 kein Sprecher | Sprecher (ElevenLabs) | ausdrücklicher Auftrag des Nutzers |
| 2 erste Zeile 3,5–5 s | erste Zeile 8,4 s | 0–4 s spricht der Sprecher den Titelsatz; eine zusätzliche Zeile würde doppeln |
| 18.11 Ereignisse mit Klang ≥ 0,9 | 0,84 | stille Ereignisse sind Reaktionen der Figur (Blick, Drehen), die unter Sprecher/Musik liegen |
| 18.13 Akt 5 ohne Wissensanker | – | Schluss ist eine offene Frage |
| 18.3 Bildgröße wide ≤ 45 % | 9/17 Beats wide | Auftrag verlangt Dimension der Welten (Stadion, Arena, Bühne, Stadt, drei Tore); Nahaufnahmen an Hook und Schlüsselreaktionen |

## 2. Fakten und Quellen

| Aussage/Zahl | Quelle |
|---|---|
| Fußballtor 7,32 m × 2,44 m | IFAB, Laws of the Game, Law 1 |
| Narendra-Modi-Stadion, Ahmedabad: ca. 132.000 Plätze | Gujarat Cricket Association / ICC-Angaben |
| ca. 3,4 Mrd. Videospieler weltweit (2024: 3,42 Mrd.) | Newzoo, Global Games Market Report 2024 |
| Rod Stewart, Copacabana, 31.12.1994: ca. 3,5 Mio. Zuschauer | Guinness World Records |

## 3. Assets und Lizenzen

| Asset | Herkunft | Lizenz | Nachweis |
|---|---|---|---|
| Sprecher | ElevenLabs, Stimme „Christian Plasa – Dynamic and Vibrant“ (`nsFsExJHz4xV1sOX6Kdn`), Modell eleven_multilingual_v2, 1 Take (554 Credits) | ElevenLabs-Nutzungsbedingungen des Nutzerkontos | `voice/elevenlabs_take1.mp3` |
| Musik | `tools/music_synth.py` (selbst erzeugt) | eigen | beats.json audio.music |
| SFX | `tools/sfx_synth.py` (FFmpeg-Generatoren) | eigen | – |
| Grafik | Three.js-Kit, eigene Formen; keine Marken, keine fremden Spielwelten | eigen | – |

## 4. Render
- siehe unten / `render/run_log.json`
