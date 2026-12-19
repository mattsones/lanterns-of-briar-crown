"""Render original looping stereo scores with python, numpy, scipy and soundfile."""
from pathlib import Path
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import soundfile as sf

out = Path(__file__).resolve().parents[1] / "public" / "music"
out.mkdir(parents=True, exist_ok=True)
sr = 32000
rng = np.random.default_rng(571)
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

def render(name, bpm, harmony, line):
    beat = 30 / bpm
    harmony = harmony.replace(" ", "") * 2
    line = line.replace(" ", "") * 2
    assert len(line) == 6 * len(harmony), (name, len(line))
    n = round(sr * len(line) * beat)
    mix = np.zeros((n, 2))
    dark, fast = name == "roots", name == "thorns"

    def play(kind, start, midi, length, gain, pan=0):
        sustain = length * beat
        tail = dict(harp=1.7, bell=2.7, bow=.58, pipe=.14, drum=.35)[kind]
        t = np.arange(int(sr * (sustain + tail))) / sr
        f = 440 * 2 ** ((midi - 69 + rng.normal(0, .016)) / 12)
        p = tau * f * t
        if kind in ("harp", "bell"):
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

for score in scores:
    render(*score)
