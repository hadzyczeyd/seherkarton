"""Slaže fotografije kutija na jednaku studijsku pozadinu (Šeher Karton).

Ulazi (nisu u repozitoriju, nastali su obradom originala iz originali/):
  izrezi/<naziv>.png      kutija bez pozadine (alfa kanal)
  poboljsane/<naziv>.png  ista fotografija, očišćena od kompresije, iste veličine
Izlaz: studio/<naziv>.png. Pikseli kutija ostaju stvarni, mijenja se samo pozadina.

Pokretanje: python3 alati/studio.py <radna_mapa> [naziv ...]
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

RADNA = sys.argv[1] if len(sys.argv) > 1 else "."
ORIGINALI = os.path.join(os.path.dirname(__file__), "..", "originali")

# naziv: (širina, visina, način, udio_širine, udio_visine)
# način "sredina": kutija na sredini; "do_ruba": kutija uz donji rub, cijelom širinom
# (za fotografije u kojima je kutija na originalu odsječena).
POSLOVI = {
    "poklopci-prozor-kraft-bijela": (1600, 1000, "sredina", 0.80, 0.80),
    "poklopac-prozor-kraft": (1100, 1100, "sredina", 0.76, 0.72),
    "poklopac-prozor-bijela": (1100, 1100, "sredina", 0.76, 0.72),
    "slanje-bijela-otvorena": (1000, 1333, "do_ruba", 1, 0),
    "slanje-kraft-prozor": (1000, 1333, "do_ruba", 1, 0),
    "slanje-crna-otvorena": (1000, 1333, "do_ruba", 1, 0),
    "slanje-bijela": (1300, 1040, "sredina", 0.78, 0.74),
    "slanje-crna": (1300, 1040, "sredina", 0.78, 0.74),
    "pregrade-kraft": (1400, 1050, "sredina", 0.78, 0.78),
    "poklon-kraft": (1050, 1400, "sredina", 0.80, 0.80),
}

SREDINA = np.array([96, 81, 68.])  # svjetlo iza kutije
RUB = np.array([30, 24, 19.])      # blizu boje stranice


def pozadina(W, H, cx, cy):
    y, x = np.mgrid[0:H, 0:W].astype(float)
    r = np.sqrt(((x - cx) / (W * 0.62)) ** 2 + ((y - cy) / (H * 0.62)) ** 2)
    t = np.clip(r, 0, 1) ** 1.35
    slika = SREDINA * (1 - t[..., None]) + RUB * t[..., None]
    pod = np.clip((y - H * 0.55) / (H * 0.45), 0, 1)[..., None]
    slika = slika * (1 - 0.10 * pod)
    slika += np.random.default_rng(1).normal(0, 1.6, slika.shape)  # zrno protiv traka
    return slika


def slozi(naziv, W, H, nacin, uw, uh):
    izrez = Image.open(os.path.join(RADNA, "izrezi", naziv + ".png"))
    put = os.path.join(RADNA, "poboljsane", naziv + ".png")
    rgb = Image.open(put if os.path.exists(put) else os.path.join(ORIGINALI, naziv + ".jpg")).convert("RGB")
    if rgb.size != izrez.size:
        rgb = rgb.resize(izrez.size, Image.LANCZOS)
    alfa = izrez.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    kutija = Image.merge("RGBA", (*rgb.split(), alfa)).crop(alfa.getbbox())
    ow, oh = kutija.size
    s = W / ow if nacin == "do_ruba" else min(W * uw / ow, H * uh / oh)
    nw, nh = round(ow * s), round(oh * s)
    kutija = kutija.resize((nw, nh), Image.LANCZOS)
    x = (W - nw) // 2
    if nacin == "do_ruba":
        y = H - nh
    else:
        y = round(H * 0.86) - nh if H * 0.86 - nh > H * 0.06 else (H - nh) // 2
    poz = pozadina(W, H, x + nw / 2, y + nh * 0.45)

    A = np.zeros((H, W))
    A[y:y + nh, x:x + nw] = np.array(kutija.getchannel("A"), float) / 255
    Ai = Image.fromarray((A * 255).astype(np.uint8))

    def sjena(dx, dy, zamucenje, jacina):
        m = Ai.transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, -dy)).filter(ImageFilter.GaussianBlur(zamucenje))
        return np.array(m, float) / 255 * jacina

    siroka = sjena(W * 0.015, H * 0.03, W * 0.045, 0.85)
    dodirna = sjena(0, H * 0.006, W * 0.008, 0.85)
    poz = poz * (1 - np.clip(siroka + dodirna, 0, 0.92))[..., None]

    o = np.zeros((H, W, 3))
    o[y:y + nh, x:x + nw] = np.array(kutija.convert("RGB"), float)
    izlaz = poz * (1 - A[..., None]) + o * A[..., None]
    os.makedirs(os.path.join(RADNA, "studio"), exist_ok=True)
    Image.fromarray(np.clip(izlaz, 0, 255).astype(np.uint8)).save(os.path.join(RADNA, "studio", naziv + ".png"))


if __name__ == "__main__":
    for n in sys.argv[2:] or POSLOVI:
        slozi(n, *POSLOVI[n])
        print("gotovo:", n)
