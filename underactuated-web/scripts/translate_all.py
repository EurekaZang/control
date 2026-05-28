#!/usr/bin/env python3
"""
Translate all untranslated chunks using Anthropic API with high concurrency.
Reads from data/untranslated_chunks/ and writes to data/translated_chunks/.
"""

import asyncio
import json
import os
import sys
import time
from pathlib import Path
from typing import Optional

from anthropic import Anthropic
from rich.console import Console
from rich.progress import Progress, SpinnerColumn, BarColumn, TextColumn, TimeElapsedColumn, TimeRemainingColumn
from rich.live import Live
from rich.panel import Panel
from rich.table import Table

# Configuration from environment or defaults
BASE_URL = os.environ.get("ANTHROPIC_BASE_URL", "https://token-plan-cn.xiaomimimo.com/anthropic")
API_KEY = os.environ.get("ANTHROPIC_AUTH_TOKEN", "tp-ccxge18yh6jan2g2rslusxom88txzafc32uh7ym5p01n94ma")
MODEL = os.environ.get("ANTHROPIC_MODEL", "mimo-v2.5-pro")
CONCURRENCY = int(os.environ.get("TRANSLATE_CONCURRENCY", "20"))

# Paths
SCRIPT_DIR = Path(__file__).parent
DATA_DIR = SCRIPT_DIR.parent / "data"
UNTRANSLATED_DIR = DATA_DIR / "untranslated_chunks"
TRANSLATED_DIR = DATA_DIR / "translated_chunks"
GLOSSARY_PATH = SCRIPT_DIR.parent / "glossary.json"

console = Console()


def load_glossary() -> dict[str, str]:
    """Load the glossary for consistent terminology."""
    if GLOSSARY_PATH.exists():
        with open(GLOSSARY_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


def build_translation_prompt(text: str, glossary: dict[str, str],
                           chapter_title: str, section_title: str,
                           item_type: str) -> str:
    """Build a prompt for translation."""
    glossary_lines = "\n".join(f"  {en} -> {zh}" for en, zh in glossary.items())

    type_instructions = ""
    if item_type == "caption":
        type_instructions = "\n7. 这是一个图片/视频标题，翻译要简洁准确。"
    elif item_type == "custom-title":
        type_instructions = "\n7. 这是一个自定义块（定义/定理/例子等）的标题，翻译要专业准确。"
    elif item_type == "section-title":
        type_instructions = "\n7. 这是一个章节标题，翻译要简洁专业。"
    elif item_type == "chapter-title":
        type_instructions = "\n7. 这是一个章节标题，翻译要简洁专业。"

    return f"""你是一名机器人学和控制理论领域的专业翻译。请将以下英文内容翻译为中文。

要求：
1. 专业术语首次出现时用"中文（English）"格式标注，后续直接使用中文
2. 保持数学公式原样不翻译（$...$ 和 $$...$$ 标记的内容）
3. 保持 HTML 标签原样不翻译（如 <a href="...">, <aside>, <i>, <b> 等）
4. 保持代码原样不翻译
5. 术语表：
{glossary_lines}
6. 上下文：{chapter_title} - {section_title}{type_instructions}

原文：
{text}

请只返回翻译后的中文内容，不要添加解释。"""


async def translate_text_async(
    client: Anthropic,
    text: str,
    glossary: dict[str, str],
    chapter_title: str,
    section_title: str,
    item_type: str,
    semaphore: asyncio.Semaphore,
    max_retries: int = 3,
) -> Optional[str]:
    """Translate a single text using Anthropic API with retry logic."""
    prompt = build_translation_prompt(text, glossary, chapter_title, section_title, item_type)

    for attempt in range(max_retries):
        try:
            async with semaphore:
                response = await asyncio.to_thread(
                    client.messages.create,
                    model=MODEL,
                    max_tokens=4096,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.3,
                )
                return response.content[0].text.strip()
        except Exception as e:
            if attempt < max_retries - 1:
                await asyncio.sleep(2 ** attempt)  # Exponential backoff
            else:
                console.print(f"[red]Failed after {max_retries} attempts: {e}[/red]")
                return None


async def translate_chunk_async(
    chunk_path: Path,
    client: Anthropic,
    glossary: dict[str, str],
    semaphore: asyncio.Semaphore,
    progress: Progress,
    task_id: int,
) -> dict[str, str]:
    """Translate all items in a chunk concurrently."""
    with open(chunk_path, "r", encoding="utf-8") as f:
        items = json.load(f)

    translations = {}

    async def translate_item(item: dict) -> tuple[str, Optional[str]]:
        hash_val = item["hash"]
        en_text = item["en"]
        chapter_title = item.get("chapterTitle", "")
        section_title = item.get("sectionTitle", "")
        item_type = item.get("type", "paragraph")

        zh_text = await translate_text_async(
            client, en_text, glossary, chapter_title, section_title, item_type, semaphore
        )
        return hash_val, zh_text

    # Create tasks for all items
    tasks = [translate_item(item) for item in items]

    # Process with progress tracking
    for coro in asyncio.as_completed(tasks):
        hash_val, zh_text = await coro
        if zh_text is not None:
            translations[hash_val] = zh_text
        progress.update(task_id, advance=1)

    return translations


async def main():
    if not API_KEY:
        console.print("[red]Error: ANTHROPIC_AUTH_TOKEN not set[/red]")
        sys.exit(1)

    # Create output directory
    TRANSLATED_DIR.mkdir(parents=True, exist_ok=True)

    # Load glossary
    glossary = load_glossary()
    console.print(f"[green]Loaded glossary with {len(glossary)} terms[/green]")

    # Initialize Anthropic client
    client = Anthropic(base_url=BASE_URL, api_key=API_KEY)

    # Get all untranslated chunks
    chunk_files = sorted(UNTRANSLATED_DIR.glob("chunk_*.json"))
    console.print(f"[green]Found {len(chunk_files)} untranslated chunks[/green]")

    # Filter out already translated chunks
    remaining_chunks = []
    for chunk_file in chunk_files:
        translated_file = TRANSLATED_DIR / chunk_file.name
        if not translated_file.exists():
            remaining_chunks.append(chunk_file)
        else:
            console.print(f"[yellow]Skipping {chunk_file.name} (already translated)[/yellow]")

    if not remaining_chunks:
        console.print("[green]All chunks already translated![/green]")
        return

    # Count total items
    total_items = 0
    for chunk_file in remaining_chunks:
        with open(chunk_file, "r") as f:
            total_items += len(json.load(f))

    console.print(f"[cyan]Need to translate {len(remaining_chunks)} chunks ({total_items} items) with concurrency={CONCURRENCY}[/cyan]")

    # Create semaphore for concurrency control
    semaphore = asyncio.Semaphore(CONCURRENCY)

    # Progress tracking
    with Progress(
        SpinnerColumn(),
        TextColumn("[progress.description]{task.description}"),
        BarColumn(),
        TextColumn("[progress.percentage]{task.percentage:>3.0f}%"),
        TextColumn("({task.completed}/{task.total})"),
        TimeElapsedColumn(),
        TimeRemainingColumn(),
        console=console,
    ) as progress:
        # Create main progress task
        main_task = progress.add_task("Translating all items", total=total_items)

        # Process chunks
        start_time = time.time()
        translated_count = 0

        for i, chunk_file in enumerate(remaining_chunks, 1):
            chunk_name = chunk_file.name
            progress.update(main_task, description=f"Chunk {i}/{len(remaining_chunks)}: {chunk_name}")

            # Create chunk-specific progress
            with open(chunk_file, "r") as f:
                chunk_items = len(json.load(f))

            translations = await translate_chunk_async(
                chunk_file, client, glossary, semaphore, progress, main_task
            )

            # Write translations
            output_file = TRANSLATED_DIR / chunk_name
            with open(output_file, "w", encoding="utf-8") as f:
                json.dump(translations, f, ensure_ascii=False, indent=2)

            translated_count += len(translations)

        elapsed = time.time() - start_time

    # Summary
    console.print()
    console.print(Panel(
        f"[green]Translation complete![/green]\n"
        f"Translated {translated_count}/{total_items} items\n"
        f"Time: {elapsed:.1f}s ({elapsed/60:.1f}min)\n"
        f"Speed: {translated_count/elapsed:.1f} items/sec",
        title="Summary",
        border_style="green",
    ))


if __name__ == "__main__":
    asyncio.run(main())
