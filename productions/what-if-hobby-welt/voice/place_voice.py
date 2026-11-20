#!/usr/bin/env python3
"""Legt die Sätze der ElevenLabs-Aufnahme beat-relativ an (Quelle: beats.json → timeline.json audio.voice.segments).

Erzeugt render/voice/voice.wav (48 kHz Stereo float, Länge = Video) und voice/words.json (Sprechphasen je Satz für
die Absenkung von Musik/Atmosphäre in tools/audio_mix.py). Zeiten der Sätze kommen nur aus timeline.json – verschiebt
sich ein Beat, wandert der Satz mit.

  python3 productions/what-if-hobby-welt/voice/place_voice.py productions/what-if-hobby-welt
"""
import json, os, subprocess, sys

prod = os.path.abspath(sys.argv[1])
tl = json.load(open(os.path.join(prod, "timeline.json")))
v = tl["audio"]["voice"]
beats = {b["id"]: b for b in tl["beats"]}
fps = tl["fps"]
src = os.path.join(prod, v["source"])
out_dir = os.path.join(prod, "render", "voice")
os.makedirs(out_dir, exist_ok=True)
inputs, chains, labels, words = [], [], [], []
for i, s in enumerate(v["segments"]):
    t = beats[s["beat"]]["from"] + s["at"]
    t = round(t * fps) / fps
    nxt = beats[s["beat"]]
    dur = s["to"] - s["from"]
    words.append({"word": s["id"], "start": round(t, 4), "end": round(t + dur, 4)})
    inputs += ["-i", src]
    chains.append(f"[{i}:a]atrim=start={s['from']}:end={s['to'] + 0.06},asetpts=PTS-STARTPTS,aresample=48000,"
                  f"aformat=sample_fmts=fltp:channel_layouts=stereo,afade=t=in:d=0.01,afade=t=out:st={dur + 0.01:.3f}:d=0.05,"
                  f"adelay=delays={int(round(t * 48000))}S:all=1[s{i}]")
    labels.append(f"[s{i}]")
total = int(round(tl["duration"] * 48000))
graph = ";".join(chains) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=whole_len={total},atrim=end_sample={total}[out]"
wav = os.path.join(out_dir, "voice.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[out]", "-c:a", "pcm_f32le", wav], check=True)
# Überlappung prüfen (zwei Sätze dürfen sich nicht überdecken)
ws = sorted(words, key=lambda w: w["start"])
for a, b in zip(ws, ws[1:]):
    if b["start"] < a["end"] + 0.15:
        raise SystemExit(f"Sätze {a['word']} und {b['word']} überlappen/zu dicht: {a['end']} → {b['start']}")
json.dump({"source": v["source"], "voice": "ElevenLabs – Christian Plasa – Dynamic and Vibrant (nsFsExJHz4xV1sOX6Kdn), eleven_multilingual_v2",
           "words": words}, open(os.path.join(prod, v["words"]), "w"), indent=1, ensure_ascii=False)
for w in words:
    print(f"{w['word']:4s} {w['start']:6.2f} – {w['end']:6.2f}")
print("voice.wav:", wav)
