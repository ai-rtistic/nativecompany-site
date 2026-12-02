"""Pretendard 서브셋: 영문·숫자·문장부호 + KS X 1001 한글 2,350자.
원본(2MB) 대신 public/fonts/Pretendard-subset.woff2 를 쓴다. 가변 굵기는 그대로 둔다.
다시 만들기: python3 scripts/subset-font.py  (fonttools, brotli 필요)
"""
from pathlib import Path
from fontTools import subset

root = Path(__file__).resolve().parent.parent
# 원본은 저장소 밖 작업공간의 브랜드 폴더에 있다 (2MB라 저장소에 넣지 않는다)
src = root.parent / "brand-nativecampus/assets/fonts/PretendardVariable.woff2"
out = root / "public/fonts/Pretendard-subset.woff2"

chars = set(chr(c) for c in range(0x20, 0x7F))          # ASCII
chars |= set("·‘’“”—–…→↗©®™×")                          # 문장 부호
for hi in range(0xB0, 0xC9):                             # KS X 1001 한글 2,350자
    for lo in range(0xA1, 0xFF):
        try:
            chars.add(bytes([hi, lo]).decode("euc-kr"))
        except UnicodeDecodeError:
            pass

opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["*"]
opts.name_IDs = ["*"]
font = subset.load_font(str(src), opts)
s = subset.Subsetter(opts)
s.populate(text="".join(sorted(chars)))
s.subset(font)
subset.save_font(font, str(out), opts)
print(out.name, out.stat().st_size, "bytes,", len(chars), "chars")
