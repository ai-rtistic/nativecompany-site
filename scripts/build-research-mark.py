"""native research 워드마크: 가족 규칙(소문자, native의 i 자리에 파란 커서 I) 그대로.

글자 윤곽·비율은 brand-nativecampus/tools/build_native_worlds_final.py와 같다
(그 파일은 import하면 브랜드 폴더 로고를 다시 쓰므로 값만 옮겨 둔다).
다시 만들기: python3 scripts/build-research-mark.py  →  public/logos/native-research*.svg
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT.parent / "brand-nativecampus" / "tools"))
from textpath import text_path  # noqa: E402

INK, WHITE, BLUE = "#0B0B0C", "#FFFFFF", "#2B5BFF"
S, BASE, W, TR = 100, 100, 560, -0.02
F1 = dict(top=0.707, stem=0.118, arm=0.15, t=0.07, pad=0.03)
TOP, BOT = BASE - 0.707 * S - 1, BASE + 0.21 * S


def beam(cx, base, size, fill):
    sw, a, th = F1["stem"] * size, F1["arm"] * size, F1["t"] * size
    y0 = base - F1["top"] * size
    return (f'<g fill="{fill}"><rect x="{cx - sw / 2:.2f}" y="{y0:.2f}" width="{sw:.2f}" height="{base - y0:.2f}"/>'
            f'<rect x="{cx - a:.2f}" y="{y0:.2f}" width="{2 * a:.2f}" height="{th:.2f}" rx="{th * .12:.2f}"/>'
            f'<rect x="{cx - a:.2f}" y="{base - th:.2f}" width="{2 * a:.2f}" height="{th:.2f}" rx="{th * .12:.2f}"/></g>')


def mark(ink):
    d1, w1 = text_path("nat", W, S, TR, 0, BASE)
    ix = w1 + TR * S
    slot = 2 * (F1["arm"] + F1["pad"]) * S
    d2, w2 = text_path("ve research", W, S, TR, ix + slot, BASE)
    w = ix + slot + w2
    body = f'<path d="{d1}" fill="{ink}"/>{beam(ix + slot / 2, BASE, S, BLUE)}<path d="{d2}" fill="{ink}"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 {TOP:.1f} {w + 2:.1f} {BOT - TOP:.1f}" role="img" '
            f'aria-label="native research"><title>native research</title>{body}</svg>\n')


out = ROOT / "public" / "logos"
(out / "native-research.svg").write_text(mark(INK), encoding="utf-8")
(out / "native-research-white.svg").write_text(mark(WHITE), encoding="utf-8")
print("public/logos/native-research.svg, native-research-white.svg")
