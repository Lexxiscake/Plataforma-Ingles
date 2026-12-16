#!/usr/bin/env python3
"""Descarga la fuente Inter desde Google Fonts y la deja
auto-alojadas en client/public/fonts/ (woff2 segmentados + fonts.css local).

Motivo: la app servida desde la Raspberry Pi no debe depender de Internet ni
filtrar peticiones a Google (los móviles de la LAN cargan la fuente desde la Pi
y solo descargan los trozos woff2 que su texto necesita, igual que antes).

Optimización: Google sirve estas familias como fuente variable (el mismo .woff2
para 400/500/600/700), así que se fusionan los @font-face por archivo en un solo
bloque con rango de peso ("font-weight: 400 700"). El CSS resultante (~1/4 del
tamaño) se enlaza como archivo estático desde index.html, no entra en el bundle.

Re-ejecutar si se cambian familias/pesos. Solo se conserva: Inter latin/latin-ext (español + inglés).
"""
import hashlib
import re
import urllib.request
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"}
CSS_URL = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"

ROOT = Path(__file__).resolve().parent.parent
FONTS_DIR = ROOT / "client" / "public" / "fonts"
OUT_CSS = FONTS_DIR / "fonts.css"


def fetch(url: str) -> bytes:
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def main() -> None:
    css = fetch(CSS_URL).decode()
    # Bloques @font-face con su comentario de subset opcional ("/* latin */" etc.).
    # 
    blocks = re.findall(r"(?:/\*\s*([a-z0-9-]+)\s*\*/\s*)?@font-face\s*\{(.*?)\}", css, re.S)
    print(f"bloques @font-face en el CSS de Google: {len(blocks)}")

    FONTS_DIR.mkdir(parents=True, exist_ok=True)
    local_for_url: dict[str, str] = {}
    # (familia, subset, src) -> {body, pesos:set[int]} para fusionar por archivo variable.
    merged: dict[tuple[str, str, str], dict] = {}
    order: list[tuple[str, str, str]] = []
    total_bytes = 0

    for subset, body in blocks:
        subset = subset or None  # en findall, grupo no participante = '' (segmentos JP sin comentario)
        fam = re.search(r"font-family:\s*'([^']+)'", body).group(1)
        wt = int(re.search(r"font-weight:\s*(\d+)", body).group(1))
        src = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
        if fam == "Inter":
            if subset not in ("latin", "latin-ext"):
                continue
        else:
            continue

        if src not in local_for_url:
            stem = Path(src).stem
            existing = list(FONTS_DIR.glob(f"{stem}-*.woff2"))
            if existing:
                name = existing[0].name
                print(f"  reutilizado {name}")
            else:
                data = fetch(src)
                digest = hashlib.md5(data).hexdigest()[:8]
                name = f"{stem}-{digest}.woff2"
                (FONTS_DIR / name).write_bytes(data)
                total_bytes += len(data)
                print(f"  descargado {name} ({len(data)/1024:.0f} KiB)")
            local_for_url[src] = name

        key = (fam, subset or "", src)
        if key not in merged:
            merged[key] = {"body": body, "weights": set()}
            order.append(key)
        merged[key]["weights"].add(wt)

    kept: list[str] = []
    for fam, subset, src in order:
        entry = merged[(fam, subset, src)]
        body = entry["body"].replace(src, f"/fonts/{local_for_url[src]}")
        weights = sorted(entry["weights"])
        if len(weights) > 1:
            # Fuente variable: un solo bloque con rango de peso.
            body = re.sub(r"font-weight:\s*\d+", f"font-weight: {weights[0]} {weights[-1]}", body)
        kept.append(f"@font-face {{{body}}}")

    header = (
        "/* Generado por scripts/fetch-fonts.py — fuentes auto-alojadas (Inter).\n"
        "   Regenerar con el script si cambian las familias/pesos. */\n"
    )
    OUT_CSS.write_text(header + "\n".join(kept) + "\n", encoding="utf-8")
    print(f"OK: {len(local_for_url)} archivos únicos, {total_bytes/1024:.0f} KiB nuevos, {len(kept)} @font-face -> {OUT_CSS.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
