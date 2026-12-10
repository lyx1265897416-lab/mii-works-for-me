"""English-only version of each confirmed episode (for the player's EN mode).
Source: the confirmed clean cut (EPxx_clean.mp4, same picture and sound as the bilingual cut) + the confirmed timeline's text tracks,
drawn with the same card() styling as mii-work-confirmed/tools/render.py.
  - 06 Chinese subtitles: removed; 07 English subtitles stay on their own line, white and larger
  - 08 Chinese translations of on-screen English text: removed (the picture already shows it in English);
    pure time / count captions get an English line instead (CAPTION_EN)
  - 10 time cards, 11 opening hook titles, 12 series badge: English text, same position and style
  - 13 Chinese next-episode teaser: removed; 14 English teaser takes its slot
  - 07b chat bubble: Chinese line removed
Run: python3 tools/render_en.py <clean_dir> <out_dir> [EP01 ...]"""
import json, subprocess, sys, tempfile, shutil
from pathlib import Path
SRC = Path('/Users/vicky/Interactive storyline/projects/mii-work-confirmed')
sys.path.insert(0, str(SRC / 'tools'))
import render as R  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

HOOK = {1: "11 PM. The boss is texting again...", 2: "The boss promises the moon for overtime. Mii pulls up the labor law.",
        3: "A coworker presents my plan as hers. Every page has paw prints.", 4: "A coworker dumps a complaint on me. Mii hands the blame right back.",
        5: "The boss calls a 6 AM Sunday hike. Mii replies with a belly-up selfie.", 6: "A three-hour meeting. One Mii stretch, and it's over.",
        7: "Nobody leaves before the boss? At six sharp, Mii shuts the laptop.", 8: "Version 8? Mii swipes it off the desk and slaps down Version 1.",
        9: "The boss yells at the intern. Mii jumps on the desk and stares for ten full seconds.",
        10: "Forced to dress as a mouse for Halloween? She forgot: Mii is a cat.", 11: "Dress as a mouse? Mii goes as the boss. The whole party loses it.",
        12: "Called into a meeting at lunch break? Nobody touches Mii's nap.", 13: "“You're nothing without this company”? Mii has one reply.",
        14: "“You're so capable, take on more”? Mii says it's not in the contract.", 15: "Gossip about me in the break room? Mii is in the box.",
        16: "The new intern gets bullied. Mii stands in front of her.", 17: "A hundred “Got it”s in the group chat. Mii replies with one paw.",
        18: "First day of winter, no heating allowed? Mii finds the warmest spot in the office.", 19: "Called in on the weekend to put out a fire? Mii picks up the phone.",
        20: "The big boss visits. A coworker tries to throw me under the bus.", 21: "Singles' Day eve. The boss says nobody sleeps tonight.",
        22: "Singles' Day: Mii gets the whole team out on time, and we still come first.", 23: "So Vivian cries in secret too.",
        24: "The big boss yelled at our boss,\nnow he wants to yell at us", 25: "Mii fell asleep at the desk,\nand nothing wakes Mii up",
        26: "I've decided:\ntomorrow I go to work myself", 27: "This time,\nI go to work myself"}
TIME = {1: "Next day · 9:00 AM", 2: "Same night · Office", 3: "Flashback · The evening before", 4: "That night · Home", 5: "Sunday · 5:30 AM",
        6: "11:58 · Hour three of the meeting", 7: "6:30 PM · Home", 8: "6:47 PM · Home", 9: "6:30 PM · Home", 10: "6:30 PM · Home",
        11: "10:30 PM · Home", 12: "Sunday · 7:00 AM", 13: "Six hours later", 14: "Back home", 15: "Back home", 16: "6:00 PM", 17: "Back home",
        18: "First day of winter · 9:00 AM", 19: "Sunday · 8:00 AM", 20: "Back home", 21: "Nov 10 · 6:00 PM", 22: "Nov 11 · 10:00 AM",
        23: "Nov 12 · Morning", 24: "Nov 13 · Morning", 25: "Nov 13 · 6:00 PM", 26: "Nov 15 · Sunday, 9:00 PM", 27: "Nov 16 · Monday, 9:00 AM"}
CAPTION_EN = {'第 1 秒': '1 second', '第 5 秒': '5 seconds', '第 10 秒': '10 seconds', '17:55': '5:55 PM', '12:30 · 午休': '12:30 · Lunch break',
              '下午 5:58': '5:58 PM', '下午六点整': '6:00 PM sharp', '傍晚 6:00': '6:00 PM'}
DROP = {'06 中文字幕', '13 下集预告 · 中文', '08 手机消息 · 中文翻译'}


def wrap(t):
    """English lines are wrapped to the frame (balanced line lengths) instead of being shrunk to fit."""
    px = int(t.get('size', 6) * 5.7); f = ImageFont.truetype(R.EN, px); d = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    def greedy(line, limit):
        out, cur = [], ''
        for w in line.split(' '):
            nxt = (cur + ' ' + w).strip()
            if cur and d.textlength(nxt, font=f) + px * 0.9 > limit: out.append(cur); cur = w
            else: cur = nxt
        return out + [cur]
    res = []
    for line in t['text'].split('\n'):
        limit = R.W - 64; best = greedy(line, limit)
        while limit > 200 and len(greedy(line, limit - 8)) == len(best): limit -= 8; best = greedy(line, limit)
        res += best
    t['text'] = '\n'.join(res); return t


def en_texts(ep, texts):
    zh_teaser = next((x for x in texts if x['track'] == '13 下集预告 · 中文'), None)
    zh_sub = next((x for x in texts if x['track'] == '06 中文字幕'), None)
    res = []
    for x in texts:
        tr, t = x['track'], dict(x)
        if tr in DROP: continue
        if tr == '07 English 字幕':
            t.update(size=6.2, color='#FFFFFF', bgAlpha=0.55)  # keeps the English line's own height, so two-line subtitles stay clear of the series badge
        elif tr == '08 画面文字 · 中文翻译':
            if x['text'] not in CAPTION_EN: continue
            t['text'] = CAPTION_EN[x['text']]
        elif tr == '10 时间提示': t['text'] = TIME[ep]
        elif tr == '11 片头钩子标题': t.update(text=HOOK[ep], size=7.5)
        elif tr == '12 系列角标': t['text'] = f'Mii Works for Me · EP{ep:02d}'
        elif tr == '14 下集预告 · 英文':
            t.update(size=6.5, color='#281E0A', y=zh_teaser['y'] if zh_teaser else x['y'])
        elif tr == '07b 聊天 · Kevin 的消息':
            t['text'] = '\n'.join(l for l in x['text'].split('\n') if not any('一' <= c <= '鿿' for c in l))
        else:
            raise SystemExit(f'unknown track {tr}')
        if any('一' <= c <= '鿿' for c in t['text']): raise SystemExit(f'Chinese left in EP{ep:02d}: {t["text"]}')
        if tr != '07b 聊天 · Kevin 的消息': wrap(t)
        if tr == '11 片头钩子标题':  # extra lines grow upward, so the last line stays where the one-line title sat (above the series badge)
            n = t['text'].count('\n') + 1; t['y'] += (n - 1) * int(t['size'] * 5.7) * 1.3 / 2 / (R.H / 2)
        res.append(t)
    return res


def render_en(ep, clean, out, crf=20):
    T = json.loads((SRC / f'episodes/EP{ep:02d}/timeline.json').read_text())
    texts = en_texts(ep, T['texts'])
    tmp = Path(tempfile.mkdtemp())
    try:
        cmd = ['-i', str(clean)]; chain = []; last = '0:v'
        for k, t in enumerate(texts):
            p = tmp / f'c{k:02d}.png'; R.card(t, p); cmd += ['-i', str(p)]
            chain.append(f"[{last}][{k + 1}:v]overlay=0:0:enable='between(t,{t['start']:.3f},{t['end']:.3f})'[s{k}]"); last = f's{k}'
        R.run(cmd + ['-filter_complex', ';'.join(chain), '-map', f'[{last}]', '-map', '0:a', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'medium',
                     '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', str(out)])
    finally:
        shutil.rmtree(tmp)
    return len(texts)


if __name__ == '__main__':
    clean_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2]); out_dir.mkdir(parents=True, exist_ok=True)
    eps = [int(a[2:]) for a in sys.argv[3:]] or list(range(1, 28))
    from concurrent.futures import ThreadPoolExecutor
    def job(ep):
        n = render_en(ep, clean_dir / f'EP{ep:02d}_clean.mp4', out_dir / f'EP{ep:02d}.mp4'); return f'EP{ep:02d} {n} cards'
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(job, eps): print(r, flush=True)
