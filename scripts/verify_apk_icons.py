#!/usr/bin/env python3
"""Verify the ten launcher bitmap resources in a built debug APK."""

import argparse
import struct
import sys
from pathlib import Path
from zipfile import BadZipFile, ZipFile

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
DENSITIES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
ICONS = ("ic_launcher.png", "ic_launcher_round.png")


def png_size(data: bytes) -> tuple[int, int]:
    """Read the PNG signature and mandatory IHDR width/height."""
    if (len(data) < 33 or data[:8] != PNG_SIGNATURE
            or data[8:12] != b"\0\0\0\r" or data[12:16] != b"IHDR"):
        raise ValueError("invalid PNG header")
    return struct.unpack(">II", data[16:24])


def verify(apk_path: Path) -> list[str]:
    errors = []
    with ZipFile(apk_path) as apk:
        failed_entry = apk.testzip()
        if failed_entry is not None:
            return [f"CRC failed: {failed_entry}"]
        entries = apk.namelist()
        for density, pixels in DENSITIES.items():
            for icon in ICONS:
                allowed = {f"res/mipmap-{density}/{icon}",
                           f"res/mipmap-{density}-v4/{icon}"}
                matches = [entry for entry in entries if entry in allowed]
                label = f"mipmap-{density}/{icon}"
                if len(matches) != 1:
                    errors.append(f"{label}: expected one resource, found {len(matches)}")
                    continue
                try:
                    size = png_size(apk.read(matches[0]))
                except ValueError as exc:
                    errors.append(f"{label}: {exc}")
                    continue
                if size != (pixels, pixels):
                    errors.append(f"{label}: expected {pixels}x{pixels}, got {size[0]}x{size[1]}")
                else:
                    print(f"OK {label} {pixels}x{pixels}")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    args = parser.parse_args()
    try:
        errors = verify(args.apk)
    except (OSError, BadZipFile, RuntimeError) as exc:
        print(f"APK verification failed: {exc}", file=sys.stderr)
        return 1
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print("All 10 launcher icon resources verified.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
