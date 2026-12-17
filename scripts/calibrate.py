"""Refresh tuning offsets for shipped piano samples (optional: Python 3, numpy and ffmpeg)."""
from pathlib import Path
import json
import math
import subprocess

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SR = 24000
NOTES = ['C', 'D#', 'F#', 'A']
KEYS = ['A0'] + [n + str(i) for i in range(1, 8) for n in NOTES] + ['C8']


def offset(path, midi):
    pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1',
                                   '-ar', str(SR), '-f', 'f32le', '-'])
    f = 440 * 2 ** ((midi - 69) / 12)
    end = min(2.4, max(0.42, 0.9 * (440 / f)**0.5))
    signal = np.frombuffer(pcm, dtype='<f4')[int(.035 * SR):int(end * SR)]
    fft_len = 2**18
    spectrum = np.abs(np.fft.rfft(signal * np.hanning(len(signal)), fft_len))
    left, right = (round(f * 2**(c/1200) * fft_len / SR) for c in (-110, 110))
    peak = left + np.argmax(spectrum[left:right])
    if peak in (left, right - 1) or spectrum[peak] < 1e-6:
        raise ValueError(f'Check fundamental manually: {path.name}')
    a,b,c = np.log(spectrum[peak-1:peak+2])
    freq = (peak + .5 * (a-c) / (a-2*b+c)) * SR / fft_len
    return round(1200 * math.log2(freq/f), 2)


if __name__ == '__main__':
    out = ['// Measured attack-decay fundamental minus 12-TET, cents in AVAILABLE_SAMPLES order.',
           '// Regenerate via python3 scripts/calibrate.py when replacing the samples.',
           'const SAMPLE_DEVIATIONS = {']
    for layer in ['mf','pp','p','mp','f','ff']:
        row = []
        for i, name in enumerate(KEYS):
            mp3 = ROOT / 'docs' / 'samples' / (name.replace('#','s') + '_' + layer + '.mp3')
            row.append(offset(mp3, 21 + i*3))
        print(layer, row)
        out.append('    ' + layer + ': ' + json.dumps(row) + ',')
    out.append('};')
    (ROOT / 'templates/practice/calibration.js').write_text('\n'.join(out)+'\n', encoding='utf-8')
