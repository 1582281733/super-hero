# -*- coding: utf-8 -*-
import math
import os
import struct
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio")
RATE = 22050


def clamp(v):
    if v > 32767:
        return 32767
    if v < -32767:
        return -32767
    return int(v)


def write_wav(name, samples):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(RATE)
        frames = b"".join(struct.pack("<h", clamp(s)) for s in samples)
        wf.writeframes(frames)
    print("saved", name, "samples", len(samples))


def env(i, n, attack=0.01, release=0.08):
    t = i / float(RATE)
    dur = n / float(RATE)
    a = min(1.0, t / attack) if attack > 0 else 1.0
    r = 1.0
    remain = dur - t
    if remain < release and release > 0:
        r = max(0.0, remain / release)
    return a * r


def tone(freq, dur, vol=0.28, wave_type="square", slide=0.0):
    n = int(RATE * dur)
    samples = []
    phase = 0.0
    for i in range(n):
        f = freq + slide * (i / float(RATE))
        phase += f / float(RATE)
        p = phase - math.floor(phase)
        if wave_type == "square":
            v = 1.0 if p < 0.5 else -1.0
        elif wave_type == "triangle":
            v = 4.0 * abs(p - 0.5) - 1.0
        else:
            v = math.sin(2.0 * math.pi * p)
        samples.append(v * vol * 32767 * env(i, n))
    return samples


def noise(dur, vol=0.22):
    n = int(RATE * dur)
    samples = []
    x = 1234567
    for i in range(n):
        x = (1103515245 * x + 12345) & 0x7FFFFFFF
        v = ((x / 0x7FFFFFFF) * 2.0 - 1.0) * vol * 32767 * env(i, n, 0.002, 0.05)
        samples.append(v)
    return samples


def mix(tracks):
    length = max(len(t) for t in tracks)
    out = [0.0] * length
    for t in tracks:
        for i, v in enumerate(t):
            out[i] += v
    return out


def concat(parts):
    out = []
    for p in parts:
        out.extend(p)
    return out


def silence(dur):
    return [0.0] * int(RATE * dur)


NOTE = {
    "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.00,
    "A4": 440.00, "B4": 493.88, "C5": 523.25, "D5": 587.33, "E5": 659.25,
    "F5": 698.46, "G5": 783.99, "A5": 880.00, "C3": 130.81, "G3": 196.00,
    "A3": 220.00, "E3": 164.81, "F3": 174.61, "B3": 246.94, "D3": 146.83,
}


def melody(seq, beat=0.16, vol=0.18, wave_type="square"):
    parts = []
    for name, beats in seq:
        dur = beat * beats
        if name == "R":
            parts.append(silence(dur))
        else:
            parts.append(tone(NOTE[name], dur * 0.92, vol, wave_type))
            parts.append(silence(dur * 0.08))
    return concat(parts)


def make_bgm():
    lead = melody([
        ("E5", 1), ("G5", 1), ("E5", 1), ("C5", 1),
        ("D5", 1), ("E5", 1), ("D5", 1), ("G4", 1),
        ("C5", 1), ("E5", 1), ("G5", 1), ("E5", 1),
        ("A4", 1), ("C5", 1), ("D5", 2),
        ("E5", 1), ("G5", 1), ("A5", 1), ("G5", 1),
        ("E5", 1), ("D5", 1), ("C5", 1), ("G4", 1),
        ("A4", 1), ("C5", 1), ("E5", 1), ("D5", 1),
        ("C5", 2), ("G4", 2),
    ], beat=0.15, vol=0.16, wave_type="square")
    bass = melody([
        ("C3", 2), ("G3", 2), ("C3", 2), ("G3", 2),
        ("A3", 2), ("E3", 2), ("F3", 2), ("G3", 2),
        ("C3", 2), ("G3", 2), ("A3", 2), ("E3", 2),
        ("F3", 2), ("G3", 2), ("C3", 4),
    ], beat=0.15, vol=0.12, wave_type="triangle")
    n = min(len(lead), len(bass))
    mixed = mix([lead[:n], bass[:n]])
    # loop-friendly fade at ends
    fade = int(RATE * 0.04)
    for i in range(fade):
        mixed[i] *= i / float(fade)
        mixed[-1 - i] *= i / float(fade)
    return mixed


def main():
    write_wav("jump.wav", tone(420, 0.12, 0.26, "square", slide=520))
    write_wav("stomp.wav", mix([tone(180, 0.08, 0.22, "square", slide=-80), noise(0.08, 0.12)]))
    write_wav("star.wav", concat([
        tone(880, 0.07, 0.22, "square"),
        tone(1174, 0.09, 0.22, "square"),
    ]))
    write_wav("grow.wav", concat([
        tone(392, 0.08, 0.22, "square"),
        tone(523, 0.08, 0.22, "square"),
        tone(659, 0.08, 0.22, "square"),
        tone(784, 0.16, 0.24, "square"),
    ]))
    write_wav("die.wav", tone(360, 0.45, 0.24, "square", slide=-280))
    write_wav("hurt.wav", concat([
        tone(300, 0.08, 0.22, "square"),
        tone(220, 0.12, 0.22, "square"),
    ]))
    write_wav("win.wav", concat([
        tone(523, 0.12, 0.22, "square"),
        tone(659, 0.12, 0.22, "square"),
        tone(784, 0.12, 0.22, "square"),
        tone(1046, 0.28, 0.24, "square"),
    ]))
    write_wav("click.wav", tone(660, 0.05, 0.18, "square"))
    write_wav("bgm.wav", make_bgm())


if __name__ == "__main__":
    main()
