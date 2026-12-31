#!/usr/bin/env python3
"""Génère les icônes PWA (aucune dépendance)."""
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).parent / "static" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

INK = (28, 25, 23)
ORANGE = (249, 115, 22)


def chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def make(size: int, path: Path, bg=ORANGE, fg=INK) -> None:
    s = size
    px = bytearray()
    # glyphe « H » : deux barres + barre centrale
    bar = s * 0.11
    left = s * 0.30
    right = s * 0.70
    top = s * 0.27
    bottom = s * 0.73
    for y in range(s):
        px.append(0)  # filtre none
        for x in range(s):
            r = s * 0.22
            dx = min(x, s - 1 - x)
            dy = min(y, s - 1 - y)
            inside = True
            if dx < r and dy < r:
                inside = (r - dx) ** 2 + (r - dy) ** 2 <= r * r
            if not inside:
                px.extend((0, 0, 0, 0))
                continue
            in_h = (
                (left <= x <= left + bar and top <= y <= bottom)
                or (right - bar <= x <= right and top <= y <= bottom)
                or (left <= x <= right and abs(y - s / 2) <= bar / 1.6)
            )
            px.extend((*fg, 255) if in_h else (*bg, 255))

    raw = zlib.compress(bytes(px), 9)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", s, s, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", raw)
    png += chunk(b"IEND", b"")
    path.write_bytes(png)
    print(path, path.stat().st_size, "octets")


if __name__ == "__main__":
    make(192, OUT / "icon-192.png")
    make(512, OUT / "icon-512.png")
    make(180, OUT / "apple-touch-icon.png")
    make(32, OUT / "favicon-32.png")
