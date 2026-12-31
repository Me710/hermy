#!/usr/bin/env python3
"""Assemble l'archive à téléverser sur Hostinger (aucune dépendance).

Sortie : deploy/hostinger/dist/hermy.zip
"""
from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = HERE / "dist"
STAGE = OUT / "stage"

if STAGE.exists():
    shutil.rmtree(STAGE)
STAGE.mkdir(parents=True)

shutil.copy2(HERE / "server.js", STAGE / "server.js")
shutil.copy2(HERE / "package.json", STAGE / "package.json")
shutil.copytree(ROOT / "static", STAGE / "static")

archive = OUT / "hermy.zip"
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as zf:
    for path in sorted(STAGE.rglob("*")):
        if path.is_file():
            zf.write(path, path.relative_to(STAGE))

shutil.rmtree(STAGE)
print(f"archive prête : {archive} ({archive.stat().st_size / 1024:.0f} Ko)")
with zipfile.ZipFile(archive) as zf:
    names = zf.namelist()
print(f"{len(names)} fichiers, dont : {', '.join(names[:6])}")
