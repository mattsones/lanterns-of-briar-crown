"""Render original looping stereo scores with python, numpy, scipy and soundfile."""
from pathlib import Path
import sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import soundfile as sf

out = Path(__file__).resolve().parents[1] / "public" / "music"
out.mkdir(parents=True, exist_ok=True)
sr = 32000
legacy_rng = np.random.default_rng(571)
tau = np.pi * 2

# Six eighth notes per measure. D major, relative minor, and open suspended voicings.
chords = dict(D=[38,45,54,57,62], G=[43,50,55,59,62], A=[45,52,57,61,64],
              B=[35,42,54,59,62], E=[40,47,55,59,64], F=[42,49,54,57,61],
              S=[33,40,52,57,62], C=[36,43,52,55,62])
# Scale degrees from D4, with a lower octave pickup.
scale = dict(zip("xyz123456789ab", [57,59,61,62,64,66,67,69,71,73,74,76,78,79]))
scores = [
    ("hearth", 78, "DGBAGDEADGBFGSAD",
     "1-35-3 4-6321 y-13-2 x---.x y12 4-6 5-31-- 2-421y x---.. "
     "3-55-8 6-43-4 5-6321 z--x-- y-14-3 2-1--x z23 2-z 1---.."),
    ("road", 102, "DGDA BGEA DGBA GADS",
     "5-38-5 6-4654 3-12-3 2--.34 5-36-5 4-321y 2-4 6-4 5---.5 "
     "8-59-8 6-4 3-4 5-31-3 2--.1x y-14-6 5-27-5 8-531- 2---.."),
    ("roots", 62, "BGEF BDEA BCGD EGFS",
     "y--.13 4---3- 2--.y1 z---.x y-13-- 5---3- 4-2--1 2---.. "
     "6---53 2--.12 4---6- 5-3--- 2--.4- 1--.y- x--z-- 1---.."),
    ("thorns", 118, "BBGA BEFS BGDA EGBF",
     "y-.y13 6-5 3-- 4-1 y-1 2--.zx y-13-5 4-2y-4 3-2z-x 2--... "
     "6-36-5 4-16-4 5-38-5 7-52-- 4-6 4-2 1-4 6-8 6-531- z--.xx")
]

def market(play):
    # A market jig. The stalls on opposite sides of the street answer each other.
    bars = "DGDA BGES DGBA GEAD BGDF EGAS DGBA GESD"
    tune = (
        "135.53 4-6124 531.3x 2--.zx y13.65 4-3123 42y.24 5---.x "
        "1-3585 64.321 y13563 2--.32 4-61-4 2y.42y xz2352 1---.. "
        "6-5365 4.16-4 35.853 z--.xy 24.642 1-46-4 5-7275 2---.x "
        "135.58 64.643 6-531y z23.52 4-6146 42y.24 52752z 1---.x"
    ).split()
    for i, (ch, melody) in enumerate(zip(bars.replace(" ", ""), tune, strict=True)):
        a, c = i*6, chords[ch]
        assert len(melody) == 6
        # Walking bass with offbeat mandolin chops and the occasional heel tap.
        for j in [0, 3]:
            play("pizz", a+j, c[j//3], 1.6, .55, -.12)
            if i % 8 != 7:
                for k in (2, 3, 4):
                    play("pizz", a+j+1.08+.045*(k-2), c[k], .7, .18, -.52)
        if i % 8 in (2, 3, 5, 6):
            play("wood", a+2, 68, .2, .12, .45)
            play("wood", a+5, 64, .2, .085, .45)
        if 8 <= i < 16 or i >= 24:
            play("drum", a, 43, .3, .26)
            play("bow", a, c[2], 5, .13, -.34)
        for j, token in enumerate(melody):
            if token not in scale:
                continue
            pitch = scale[token]
            span = 1 + len(melody[j+1:]) - len(melody[j+1:].lstrip("-"))
            if 16 <= i < 24 or i % 8 in (1, 5):
                play("harp", a+j, pitch, span, .48, -.28)
                play("pizz", a+j+.04, pitch+12, .65, .11, -.36)
            else:
                play("pipe", a+j, pitch, span-.22, .26, .28)
        if i % 4 == 3:
            for j, k in enumerate([2, 3, 4]):
                play("harp", a+3+j, c[k]+12, .8, .23, -.42)


def watch(play):
    # A B pedal with C natural and A sharp slipping in from either side.
    # A muted 3+3+2 figure keeps moving underneath the long phrases.
    voicings = [(35,42,50,54), (35,43,52,55), (35,42,50,54), (35,41,48,53),
                (31,38,47,54), (40,47,50,55), (36,43,52,59), (30,37,46,52)]
    phrases = {
        0: [(1.5,47,2), (4.5,50,1), (6,48,3)],
        2: [(2,47,3.5), (6.5,42,1.2)],
        4: [(0,54,3), (3.5,55,1), (5,50,4)],
        6: [(1,48,2.5), (4,47,1), (6,46,4)],
        9: [(1,59,1), (2.5,60,2), (6,59,3)],
        12: [(1,55,3), (5,54,1), (6.5,50,4)],
        15: [(2,46,3), (6,42,1)],
    }
    for i in range(32):
        a = 8*i
        bass, fifth, inner, high = voicings[i % 8]
        play("bow", a, bass, 7.6, .34, -.1)
        play("bow", a+.5, inner, 6, .14, -.53)
        if 8 <= i % 16 < 15 or 16 <= i < 24:
            play("bow", a+1, high, 5.8, .13, .48)
        if i % 8 != 7:
            for j, note in [(0,bass+12), (3,fifth+12), (6,inner)]:
                play("pizz", a+j, note, .8, .39 if j==0 else .26, .22)
            if i % 4 in (1, 2):
                play("wood", a+4.5, 54, .15, .13, -.57)
            if i >= 8:
                play("drum", a, 35, .25, .32)
                play("drum", a+5.5, 38, .25, .16)
        if i % 8 == 6 or i in (17, 21, 25):
            play("bell", a+2.5, high+12, 2, .085, -.58)
        for offset, pitch, span in phrases.get(i % 16, []):
            play("reed", a+offset, pitch, span, .25, .33)
            if 16 <= i < 24:
                play("bow", a+offset+.18, pitch+12, span, .09, -.34)


def render(name, bpm, harmony="", line="", *, arrange=None, beats=0, seed=None):
    rng = np.random.default_rng(seed) if seed else legacy_rng
    beat = 30 / bpm
    harmony = harmony.replace(" ", "") * 2
    line = line.replace(" ", "") * 2
    assert len(line) == 6 * len(harmony), (name, len(line))
    n = round(sr * (beats or len(line)) * beat)
    mix = np.zeros((n, 2))
    dark, fast = name == "roots", name == "thorns"

    def play(kind, start, midi, length, gain, pan=0):
        sustain = length * beat
        tail = dict(harp=1.7, bell=2.7, bow=.58, pipe=.14, drum=.35, pizz=.32, wood=.12, reed=.45)[kind]
        t = np.arange(int(sr * (sustain + tail))) / sr
        f = 440 * 2 ** ((midi - 69 + rng.normal(0, .016)) / 12)
        p = tau * f * t
        if kind == "pizz":
            wave = sum(np.sin(p*h)*(h**-1.28)*np.exp(-(5+2*h)*t) for h in range(1,7))
            wave *= (1-np.exp(-t*480))*np.exp(-np.maximum(t-sustain,0)*28)
        elif kind == "wood":
            wave = (np.sin(p)+.48*np.sin(p*2.36))*np.exp(-47*t)
        elif kind == "reed":
            wave = np.sin(p)+.28*np.sin(3*p)+.09*np.sin(5*p)
            wave *= (1-np.exp(-t*12))*np.exp(-np.maximum(t-sustain,0)*13)
        elif kind in ("harp", "bell"):
            partials = [(1,1),(2.002,.37),(3.006,.24),(4.012,.075),(6.02,.06)]
            if kind == "bell":
                partials = [(1,1),(2.001,.28),(2.714,.12),(4.12,.063)]
            wave = sum(a*np.sin(p*h)*np.exp(-t*(1.5+h*.84)*(0.62 if kind=="bell" else 1))
                       for h,a in partials)
            wave *= 1-np.exp(-t*280)
        elif kind == "drum":
            wave = np.sin(p+10*(1-np.exp(-48*t)))*np.exp(-13*t)
            wave += rng.normal(size=len(t))*.18*np.exp(-65*t)
        else:
            p += f*.00082*np.sin(tau*5.1*t)*np.minimum(t*3,1)
            if kind == "bow":
                wave = sum(np.sin(p*h*detune + phase) * h**-1.62
                           for detune,phase in [(1,0),(.997,1.2),(1.004,2.1)]
                           for h in range(1,8))*.42
                wave *= (1-np.exp(-t*4))*(.84+.16*np.sin(t*4))
            else:
                wave = np.sin(p-.68*(1-np.exp(-60*t)))+.19*np.sin(2*p)+.085*np.sin(3*p)
                breath = sosfilt(butter(2,[700,3300],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
                wave += (.03+.15*np.exp(-t*20))*breath
                wave *= (1-np.exp(-t*34))*(.95+.05*np.sin(t*27))
            wave *= np.exp(-np.maximum(t-sustain,0)*6/tail)
        wave[-160:] *= np.linspace(1,0,160)
        pos = round(sr*(start*beat+rng.uniform(0,.015))) % n
        signal = (wave * gain * rng.uniform(.9,1.08))[:,None]*np.sqrt([1-pan,1+pan])
        end = min(n-pos,len(t))
        mix[pos:pos+end] += signal[:end]
        mix[:len(t)-end] += signal[end:]

    if arrange:
        arrange(play)
    for i,ch in enumerate(harmony):
        a = i*6
        c = chords[ch]
        reprise = i >= 16
        play("bow",a,c[0],5.5,.31,-.1)
        if reprise or dark or fast:
            for k in [2,3,4]:
                play("bow",a,c[k],5.5,.095,(k-3)*.5)
        pattern = [0,2,3,4,3,2] if i%2==0 else [0,1,2,3,4,2]
        if fast:
            pattern = [0,1,0,2,0,1]
        for j,k in enumerate(pattern):
            if dark and j in (2,4,5) or i%8==7 and j>=3:
                continue
            play("harp",a+j,c[k],1,.38 if j%3==0 else .21,-.35)
        if fast or name=="road" and (i%16>=4 or reprise):
            for j in ([0,2,3,5] if fast else [0,3]):
                play("drum",a+j,38 if j==0 else 45,.2,.46 if j==0 else .24)
        if reprise and i%4 in (1,3):
            play("bell",a+3,c[4]+12,2,.105,-.42)
        for j,token in enumerate(line[a:a+6]):
            if token not in scale:
                continue
            dur = 1
            while a+j+dur < len(line) and line[a+j+dur]=="-":
                dur += 1
            note = scale[token]
            if dark or name=="hearth" and not reprise:
                play("bell" if dark else "harp",a+j,note,dur,.47,.27)
            else:
                play("pipe",a+j,note,dur-.18,.265,.23)
            if reprise and (j==0 or dur>=3):
                play("harp",a+j,note+12 if dark else note-12,dur,.21,-.18)

    # Circular room response lets the final measure decay across the loop seam.
    t = np.arange(sr*2)/sr
    for k in (0,1):
        ir = rng.normal(size=len(t))*np.exp(-3.8*t)*(t>.025)
        ir = sosfilt(butter(2,4200,fs=sr,output='sos'),ir)
        wet = fftconvolve(mix[:,k], ir/np.linalg.norm(ir))
        wet[:len(wet)-n] += wet[n:]
        mix[:,k] += wet[:n]*.26
    mix = np.tanh(mix*.76)
    mix *= min(.82/np.max(abs(mix)), .132/np.std(mix))
    path = out / (name+".mp3")
    sf.write(path,mix,sr)
    check,rate = sf.read(path)
    print(name,len(check)/rate,np.std(check),np.max(abs(check)),np.max(abs(check[0]-check[-1])))

if "--places" not in sys.argv:
    for score in scores:
        render(*score)
render("bramblecross", 96, arrange=market, beats=192, seed=572)
render("briarhold", 76, arrange=watch, beats=256, seed=573)
