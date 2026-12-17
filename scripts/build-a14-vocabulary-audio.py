#!/usr/bin/env python3
"""Generate German word audio for the unpublished A1.4 vocabulary inventory."""

import asyncio
import csv
import hashlib
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / ".tools/edge-tts"))
import edge_tts  # noqa: E402

INVENTORY = ROOT / "docs/lesson-preparation/a14-vocabulary-inventory.tsv"
OUTPUT = ROOT / "public/audio/a14-vocabulary"
MANIFEST = ROOT / "docs/lesson-preparation/a14-vocabulary-audio.json"
VOICE = "de-DE-KatjaNeural"
RATE = "-12%"


async def main():
    rows = list(csv.DictReader(INVENTORY.open(encoding="utf-8"), delimiter="\t"))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(3)

    async def create(row):
        text = row["headword"]
        key = hashlib.sha256(f"{VOICE}|{RATE}|{text}".encode()).hexdigest()[:20]
        target = OUTPUT / f"{key}.mp3"
        if not target.exists():
            async with semaphore:
                for attempt in range(4):
                    pending = target.with_suffix(".partial.mp3")
                    try:
                        await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(pending))
                        if pending.stat().st_size < 1000:
                            raise ValueError("Audio file is unexpectedly small")
                        pending.replace(target)
                        break
                    except Exception:
                        pending.unlink(missing_ok=True)
                        if attempt == 3:
                            raise
                        await asyncio.sleep(2**attempt)
        return {
            "id": row["id"],
            "text": text,
            "path": f"/audio/a14-vocabulary/{target.name}",
            "voice": VOICE,
            "rate": RATE,
            "bytes": target.stat().st_size,
        }

    results = await asyncio.gather(*(create(row) for row in rows), return_exceptions=True)
    failures = [(row["id"], str(result)) for row, result in zip(rows, results) if isinstance(result, BaseException)]
    if failures:
        raise RuntimeError(f"Audio generation failed: {failures}")
    MANIFEST.write_text(json.dumps({"status": "unpublished", "items": results}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {len(results)} A1.4 vocabulary audio clips")


if __name__ == "__main__":
    asyncio.run(main())
