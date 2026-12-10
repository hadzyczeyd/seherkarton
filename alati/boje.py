"""Blaga korekcija boja za fotografije snimljene u prostoru (Šeher Karton).

Ulaz: <radna_mapa>/poboljsane/<naziv>.png. Izlaz: <radna_mapa>/studio/<naziv>.png.
Pokretanje: python3 alati/boje.py <radna_mapa>
"""
import os, sys
import numpy as np
from PIL import Image

RADNA = sys.argv[1] if len(sys.argv) > 1 else "."

for naziv in ["hrpe-tri-boje", "poklopci-pravougaoni", "slanje-crna-prozor"]:
    x = np.array(Image.open(os.path.join(RADNA, "poboljsane", naziv + ".png")).convert("RGB"), float) / 255
    x = x + 0.10 * (x - 0.5) * (1 - np.abs(2 * x - 1)) * 2       # blaga S-kriva
    lum = (0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2])[..., None]
    x = lum + (x - lum) * 1.04                                   # malo više zasićenja
    x = x * np.array([1.025, 1.0, 0.965])                        # toplije
    H, W = lum.shape[:2]
    y, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    x = x * (1 - 0.22 * np.clip(r - 0.55, 0, 1) ** 1.6)[..., None]  # vinjeta
    if naziv == "slanje-crna-prozor":
        # rubovi se stapaju u #070707, da se na crnoj pozadini sekcije ne vidi pravougaonik
        d = np.minimum.reduce([xx, W - 1 - xx, y, H - 1 - y]) / (0.12 * min(W, H))
        m = np.clip(d, 0, 1)[..., None] ** 1.5
        x = x * m + (7 / 255) * (1 - m)
    os.makedirs(os.path.join(RADNA, "studio"), exist_ok=True)
    Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).save(os.path.join(RADNA, "studio", naziv + ".png"))
    print("gotovo:", naziv)
