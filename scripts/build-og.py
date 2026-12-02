"""공유 미리보기 이미지(og.png, 1200×630)를 만든다.

검은 무대에 '모든 것을 AI로.' + 파란 블록 커서, 왼쪽 아래 native company 워드마크.
글자는 브랜드 폴더의 textpath(Pretendard 윤곽선)로 그려 서체 없이도 똑같이 보인다.
다시 만들기: python3 scripts/build-og.py   (macOS swift 필요)
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT.parent / "brand-nativecampus"
sys.path.insert(0, str(BRAND / "tools"))
from textpath import metrics, text_path  # noqa: E402

W, H = 1200, 630
SIZE, WGHT, TR = 112, 650, -0.045
text = "모든 것을 AI로."

_, tw = text_path(text, WGHT, SIZE, TR, 0, 0)
xh = metrics(WGHT)["xHeight"] * SIZE
cw, gap = 0.36 * SIZE, 0.08 * SIZE          # 홈 첫 화면의 커서와 같은 비율
x0 = (W - (tw + gap + cw)) / 2
base = H / 2 + xh / 2 + 6
d, _ = text_path(text, WGHT, SIZE, TR, x0, base)
cursor = f'<rect x="{x0 + tw + gap:.1f}" y="{base - 0.56 * SIZE:.1f}" width="{cw:.1f}" height="{0.56 * SIZE:.1f}" rx="3" fill="#2B5BFF"/>'

logo = (BRAND / "logos/final/native-company-white.svg").read_text(encoding="utf-8")
vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', logo).group(1).split()]
inner = re.sub(r"^<svg[^>]*>|</svg>\s*$|<title>.*?</title>", "", logo.strip())
lh = 26
s = lh / vb[3]
logo_g = f'<g transform="translate(72 {H - 72 - lh}) scale({s:.5f}) translate({-vb[0]} {-vb[1]})">{inner}</g>'

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
       f'<rect width="{W}" height="{H}" fill="#000"/>'
       f'<path d="{d}" fill="#F4F5F7"/>{cursor}{logo_g}'
       f'<text x="{W - 72}" y="{H - 72}" text-anchor="end" font-family="Helvetica" font-size="22" fill="#8E9199">nativecompany.kr</text>'
       f'</svg>')
tmp = ROOT / "scripts" / "og.svg"
tmp.write_text(svg, encoding="utf-8")
out = ROOT / "public" / "og.png"
subprocess.run(["swift", str(ROOT / "scripts" / "svg2png-wh.swift"), str(tmp), str(out), str(W), str(H)], check=True)
tmp.unlink()
print(out.relative_to(ROOT), out.stat().st_size, "bytes")
