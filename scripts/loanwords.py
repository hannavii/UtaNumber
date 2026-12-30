"""Extract loanword spellings from NIKL KRDict 2019. See lexicon/README.md."""
import json
from pathlib import Path
import re
import sys

rows = set()
files = list(Path(sys.argv[1]).glob("*.xml"))
assert len(files) == 11
for path in files:
    for entry in path.read_text(encoding="utf8").split("<LexicalEntry ")[1:]:
        match = re.search(
            r'<Lemma>\s*<feat att="writtenForm" val="([가-힣]{2,12})" />\s*</Lemma>'
            r'\s*<feat att="origin" val="([a-z]{3,12})" />', entry
        )
        if not match:
            continue
        ko, latin = match.groups()
        kana = re.search(
            r'<feat att="language" val="일본어" />\s*<feat att="lemma" val="([ァ-ヶー]{2,12})"', entry
        )
        if kana:
            rows.add((latin, ko, kana[1]))
Path("lexicon/loans.json").write_text(
    json.dumps(sorted(rows), ensure_ascii=False, separators=(",", ":"))+"\n",
    encoding="utf8",
)
print(len(rows))
