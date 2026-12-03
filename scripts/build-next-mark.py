"""홈 브랜드 칸의 '다음 브랜드' 자리 표시: native + 깜빡이는 파란 블록 커서.

가족 워드마크와 같은 글자 윤곽·비율·높이(brand-nativecampus/tools/build_native_worlds_final.py)로
'native' 다음에 띄어쓰기 한 칸, 그 자리에 다음 이름을 쓰고 있는 커서를 둔다.
커서 깜빡임은 SVG 안의 CSS로(움직임 줄이기면 멈춤).
다시 만들기: python3 scripts/build-next-mark.py  →  public/logos/native-next*.svg
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT.parent / "brand-nativecampus" / "tools"
sys.path.insert(0, str(TOOLS))
from textpath import metrics, text_path  # noqa: E402

# build_native_worlds_final.py와 같은 값 (그 파일은 import하면 브랜드 폴더 로고를 다시 쓰므로 값만 옮겨 둔다)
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
    d2, w2 = text_path("ve", W, S, TR, ix + slot, BASE)
    end = ix + slot + w2
    xh = metrics(W)["xHeight"] * S
    cx = end + 0.30 * S                      # 띄어쓰기 한 칸 뒤
    cw = 0.36 * S
    body = (f'<path d="{d1}" fill="{ink}"/>{beam(ix + slot / 2, BASE, S, BLUE)}<path d="{d2}" fill="{ink}"/>'
            f'<rect class="c" x="{cx:.2f}" y="{BASE - xh:.2f}" width="{cw:.2f}" height="{xh:.2f}" rx="{0.05 * S:.2f}" fill="{BLUE}"/>')
    style = ('<style>.c{animation:b 1.2s steps(1) infinite}@keyframes b{50%{opacity:0}}'
             '@media (prefers-reduced-motion:reduce){.c{animation:none}}</style>')
    w = cx + cw
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 {TOP:.1f} {w + 2:.1f} {BOT - TOP:.1f}" role="img" '
            f'aria-label="native, 다음 이름"><title>native, 다음 이름</title>{style}{body}</svg>\n')


out = ROOT / "public" / "logos"
(out / "native-next.svg").write_text(mark(INK), encoding="utf-8")
(out / "native-next-white.svg").write_text(mark(WHITE), encoding="utf-8")
print("public/logos/native-next.svg, native-next-white.svg")
