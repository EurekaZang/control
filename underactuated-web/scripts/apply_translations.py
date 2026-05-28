#!/usr/bin/env python3
"""
Apply translated chunks back to the main chapter JSON files.
Reads from data/translated_chunks/ and updates data/en/ and data/ch/.
"""

import json
from pathlib import Path
from typing import Any

# Paths
SCRIPT_DIR = Path(__file__).parent
DATA_DIR = SCRIPT_DIR.parent / "data"
EN_DIR = DATA_DIR / "en"
CH_DIR = DATA_DIR / "ch"
TRANSLATED_DIR = DATA_DIR / "translated_chunks"


def load_all_translations() -> dict[str, str]:
    """Load all translated chunks and translation cache into a single dict."""
    translations = {}

    # Load from translation cache (pre-existing translations)
    cache_path = DATA_DIR / "translation-cache.json"
    if cache_path.exists():
        with open(cache_path, "r", encoding="utf-8") as f:
            cache = json.load(f)
            translations.update(cache)
        print(f"  Loaded {len(cache)} entries from translation-cache.json")

    # Load from translated chunks (newer translations override cache)
    for chunk_file in sorted(TRANSLATED_DIR.glob("chunk_*.json")):
        with open(chunk_file, "r", encoding="utf-8") as f:
            chunk_translations = json.load(f)
            translations.update(chunk_translations)

    return translations


def apply_translation_to_block(block: dict[str, Any], translations: dict[str, str]) -> bool:
    """Apply translation to a content block. Returns True if modified."""
    modified = False

    if block.get("type") == "paragraph":
        if not block.get("zh") and block.get("en"):
            hash_val = compute_hash(block["en"])
            if hash_val in translations:
                block["zh"] = translations[hash_val]
                modified = True

    elif block.get("type") in ("image", "youtube"):
        caption = block.get("caption")
        if caption and not caption.get("zh") and caption.get("en"):
            hash_val = compute_hash(caption["en"])
            if hash_val in translations:
                caption["zh"] = translations[hash_val]
                modified = True

    elif block.get("type") == "reference":
        title = block.get("title")
        if title and not title.get("zh") and title.get("en"):
            hash_val = compute_hash(title["en"])
            if hash_val in translations:
                title["zh"] = translations[hash_val]
                modified = True

    elif block.get("type") == "custom":
        title = block.get("title")
        if title and not title.get("zh") and title.get("en"):
            hash_val = compute_hash(title["en"])
            if hash_val in translations:
                title["zh"] = translations[hash_val]
                modified = True

        for inner_block in block.get("content", []):
            if apply_translation_to_block(inner_block, translations):
                modified = True

    return modified


def compute_hash(text: str) -> str:
    """Compute SHA-256 hash of text (first 16 hex chars)."""
    import hashlib
    return hashlib.sha256(text.encode()).hexdigest()[:16]


def apply_translations_to_chapter(chapter: dict[str, Any], translations: dict[str, str]) -> int:
    """Apply translations to a chapter. Returns number of translations applied."""
    applied = 0

    # Translate chapter title
    if not chapter.get("title", {}).get("zh"):
        hash_val = compute_hash(chapter["title"]["en"])
        if hash_val in translations:
            chapter["title"]["zh"] = translations[hash_val]
            applied += 1

    # Translate sections
    for section in chapter.get("sections", []):
        applied += apply_translations_to_section(section, translations)

    return applied


def apply_translations_to_section(section: dict[str, Any], translations: dict[str, str]) -> int:
    """Apply translations to a section. Returns number of translations applied."""
    applied = 0

    # Translate section title
    if not section.get("title", {}).get("zh"):
        hash_val = compute_hash(section["title"]["en"])
        if hash_val in translations:
            section["title"]["zh"] = translations[hash_val]
            applied += 1

    # Translate content blocks
    for block in section.get("content", []):
        applied += apply_translation_to_block(block, translations)

    # Translate subsections
    for subsection in section.get("subsections", []):
        applied += apply_translations_to_section(subsection, translations)

    return applied


def main():
    # Load all translations
    print("Loading translations...")
    translations = load_all_translations()
    print(f"Loaded {len(translations)} translations")

    # Process each chapter
    chapter_files = sorted(EN_DIR.glob("*.json"))
    chapter_files = [f for f in chapter_files if f.name != "chapters.json"]

    total_applied = 0

    for chapter_file in chapter_files:
        print(f"\nProcessing {chapter_file.name}")

        # Load chapter
        with open(chapter_file, "r", encoding="utf-8") as f:
            chapter = json.load(f)

        # Apply translations
        applied = apply_translations_to_chapter(chapter, translations)
        total_applied += applied

        if applied > 0:
            # Write to en directory
            with open(chapter_file, "w", encoding="utf-8") as f:
                json.dump(chapter, f, ensure_ascii=False, indent=2)

            # Write to ch directory
            ch_file = CH_DIR / chapter_file.name
            with open(ch_file, "w", encoding="utf-8") as f:
                json.dump(chapter, f, ensure_ascii=False, indent=2)

            print(f"  Applied {applied} translations")
        else:
            print(f"  No new translations to apply")

    print(f"\nTotal translations applied: {total_applied}")


if __name__ == "__main__":
    main()
