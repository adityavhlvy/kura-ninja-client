"""Regenerates kura-ninja-client/scripts/lib/wordmark.ts from Archivo.

The lockup SVGs are shared files, so the wordmark must not depend on a font
being installed on the reader's machine. This dumps the two words as outlines.

    pip install fonttools uharfbuzz
    python3 scripts/make-wordmark.py
    bun run brand

Source font: the Archivo variable font, instance wght 600 / wdth 112, tracking
-3%, which is what the /brand page sets in CSS. HarfBuzz does the shaping so
kerning and mark positioning match the browser. Coordinates come out on the
baseline at y = 0 with y pointing down, already rounded to integers.
"""

import json
import math
import sys
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT = Path.home() / ".local/share/fonts/Craft/archivo/Archivo[wdth,wght].ttf"
OUT = Path(__file__).parent / "lib" / "wordmark.ts"
WORDS = ["adityavhlvy", "Aditya Vahlevy Nugraha"]
INSTANCE = {"wdth": 112, "wght": 600}
TRACKING = -30  # -3% of the 1000-unit em, added after every glyph

HEADER = '''// Outlines for the two lockup wordmarks, so a shared SVG renders identically on
// a machine that has no Archivo installed. Generated data, not hand drawn.
// Archivo 600, width 112, tracking -3%, upem 1000, cap 686, shaped with
// HarfBuzz and dumped with fontTools. Coordinates are already on the baseline
// at y = 0 with y pointing down, so the caller only has to scale by cap height.
// `bbox` is the ink box [x0, y0, x1, y1] in the same units, descenders included.
//
// Regenerate with scripts/make-wordmark.py, then run `bun run brand`.
'''


def main() -> int:
    if not FONT.exists():
        print(f"missing font: {FONT}", file=sys.stderr)
        return 1

    instance = instantiateVariableFont(TTFont(FONT), INSTANCE)
    path = Path("/tmp/wordmark-instance.ttf")
    instance.save(path)

    face = hb.Face(path.read_bytes())
    font = hb.Font(face)
    glyphs = instance.getGlyphSet()
    order = instance.getGlyphOrder()
    upem = instance["head"].unitsPerEm
    cap = instance["OS/2"].sCapHeight

    words = {}
    for word in WORDS:
        buf = hb.Buffer()
        buf.add_str(word)
        buf.guess_segment_properties()
        hb.shape(font, buf)
        x = 0
        parts = []
        box = [math.inf, math.inf, -math.inf, -math.inf]
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            transform = (1, 0, 0, -1, x, 0)
            svg = SVGPathPen(glyphs, ntos=lambda v: str(int(round(v))))
            glyph = glyphs[order[info.codepoint]]
            # Flip y so the result is ready for an SVG viewBox, and move the
            # glyph to its pen position along the baseline.
            glyph.draw(TransformPen(svg, transform))
            parts.append(svg.getCommands())
            # Ink bounds too: the lockup viewBox has to hold descenders, which
            # sit below the baseline the mark stands on.
            bounds = BoundsPen(glyphs)
            glyph.draw(TransformPen(bounds, transform))
            if bounds.bounds:
                x0, y0, x1, y1 = bounds.bounds
                box = [min(box[0], x0), min(box[1], y0), max(box[2], x1), max(box[3], y1)]
            x += pos.x_advance + TRACKING
        words[word] = {"advance": x, "d": "".join(parts), "bbox": [round(v) for v in box]}

    lines = [HEADER, "export const WORDMARK = {", f"  upem: {upem},", "  /** Cap height in font units. The lockup sets it to H/φ. */", f"  cap: {cap},", "  words: {"]
    for word, label in zip(WORDS, ("Handle lockup", "Full-name lockup")):
        data = words[word]
        lines.append(f"    /** {label} */")
        lines.append(
            f"    {json.dumps(word)}: {{ advance: {data['advance']}, bbox: {data['bbox']}, d: {json.dumps(data['d'])} }},"
        )
    lines += ["  },", "} as const;", ""]

    OUT.write_text("\n".join(lines))
    print(f"wrote {OUT.relative_to(Path.cwd())}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
