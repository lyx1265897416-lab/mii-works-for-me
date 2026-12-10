"""Regenerate app.js from tools/app.tpl.js + episodes.json (episode titles come from mii-work-confirmed/episodes/EPxx/info.json; English titles in tools/episodes.py)."""
import json
from pathlib import Path
R = Path(__file__).resolve().parents[1]
eps = json.loads((R / 'episodes.json').read_text())
js = (R / 'tools/app.tpl.js').read_text().replace('/*EPS*/[]', json.dumps([{k: e[k] for k in ('ep', 'zh', 'en', 'dur')} for e in eps], ensure_ascii=False)).replace('/*VER*/', 'c20261210')
(R / 'app.js').write_text(js)
