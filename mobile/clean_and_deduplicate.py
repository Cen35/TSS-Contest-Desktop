from copy import deepcopy
from difflib import SequenceMatcher
import re


def clean_and_deduplicate(json_data):
    data = deepcopy(json_data)

    def text(item):
        if isinstance(item, str):
            return item.strip()
        return " ".join(str(item.get(k) or "") for k in ("title", "detail", "quote")).strip()

    def scope(item):
        return (item.get("scope"), item.get("phase"), item.get("target")) if isinstance(item, dict) else ()

    def unique(items):
        kept = []
        for item in items:
            value = text(item)
            if len(value) < 3:
                continue
            if not any(scope(item) == scope(old) and SequenceMatcher(None, text(old), value, autojunk=False).ratio() > .8 for old in kept):
                kept.append(item)
        return kept

    rules, moved = [], []
    for item in data.get("rules", []):
        (moved if re.search(r"命名|格式|字数|题量", text(item)) else rules).append(item)
    data["rules"] = unique(rules)
    data["requirements"] = unique([*data.get("requirements", []), *map(text, moved)])
    for task in data.get("tasks", []):
        if "requirements" in task:
            task["requirements"] = unique(task["requirements"])
    return data
