"""Generate the adapted NIKL Korean Basic Dictionary index. See lexicon/README.md."""
import json
from pathlib import Path
import re
import sys


words = {}
prefixes = {}
files = sorted(Path(sys.argv[1]).glob("*.xml"), key=lambda p: int(p.stem))
assert len(files) == 11
for path in files:
    # Some unrelated example attributes in the source XML are malformed.
    for entry in path.read_text(encoding="utf8").split("<LexicalEntry ")[1:]:
        key = re.search(r'<Lemma>\s*<feat att="writtenForm" val="([^"]*)"', entry)[1].replace(" ", "")
        if key.endswith("-"):
            origin = re.search(r'<feat att="origin" val="([一-龯]+)"', entry)
            if origin and re.fullmatch("[가-힣]+-", key):
                prefixes.setdefault(key[:-1], []).append(origin[1])
        if re.fullmatch("[가-힣]{1,12}", key):
            for lemma in re.findall(r'<feat att="language" val="일본어" />\s*<feat att="lemma" val="([^"]*)"', entry):
                for part in re.split("[。；;、]", lemma):
                    match = re.fullmatch(r"([ぁ-ゖァ-ヶー]+)(?:【([一-龯々ぁ-ゖァ-ヶー・]+)】)?", part.strip())
                    if match:
                        reading, form = match.groups()
                        bucket = words.setdefault(key, [])
                        for value in [reading, *(form or "").split("・")]:
                            if value and value not in bucket and len(bucket) < 24:
                                bucket.append(value)

Path("lexicon/ja.json").write_text(json.dumps(words, ensure_ascii=False, sort_keys=True, separators=(",", ":"))+"\n", encoding="utf8")
print(len(words))

Path("lexicon/prefix.json").write_text(json.dumps(prefixes, ensure_ascii=False, sort_keys=True)+"\n", encoding="utf8")
