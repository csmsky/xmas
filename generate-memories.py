import json
from pathlib import Path

MEMORIES_DIR = Path("assets/memories")
OUTPUT_FILE = Path("memories.json")

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

photo_data = {}

if MEMORIES_DIR.exists():
    for date_folder in sorted(MEMORIES_DIR.iterdir()):
        if not date_folder.is_dir():
            continue

        photos = sorted(
            file for file in date_folder.iterdir()
            if file.is_file() and file.suffix.lower() in IMAGE_EXTENSIONS
        )

        if photos:
            photo_data[date_folder.name] = [
                file.as_posix() for file in photos
            ]

with OUTPUT_FILE.open("w", encoding="utf-8") as file:
    json.dump(photo_data, file, indent=4)

print("Memories updated successfully! ♡")
print(f"Dates with photos: {len(photo_data)}")
print(f"Output: {OUTPUT_FILE}")