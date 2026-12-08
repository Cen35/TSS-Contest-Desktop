"""Normalize punctuation split across lines in PDF-derived Markdown."""
import re
import unicodedata


def clean_markdown(text: str) -> str:
    """Drop standalone punctuation first, then join adjacent nonblank lines."""
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    lines = []
    for line in text.split("\n"):
        token = line.strip()
        if len(token) == 1 and unicodedata.category(token).startswith("P"):
            continue
        lines.append(line if token else "")
    text = "\n".join(lines)
    text = re.sub(r"(?<=\S)[ \t]*\n[ \t]*(?=[”》），。])", "", text)
    text = re.sub(r"(?<=[“《（])[ \t]*\n[ \t]*(?=\S)", "", text)
    return re.sub(r"\n{3,}", "\n\n", text)
