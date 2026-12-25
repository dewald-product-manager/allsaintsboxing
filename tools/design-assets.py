"""Builds design-asset/, the All Saints Boxing Academy brand range, with one command:

    python tools/design-assets.py

The first three sections below are all there is to edit: the brand (logo files, colours, typeface), the academy
(only what its website publishes) and where the email signature picture is hosted. Everything else is drawn from them:

design-asset/
  logo/              the full logo and the emblem (the mark) in full colour, which is the metallic original for screens,
                     and in flat colours drawn from the same vector shapes: gold and bone, gold and ink, gold, ink,
                     white and black. Each as SVG, PDF and a 2400 px PNG on transparent.
  palette/           palette.png and palette.pdf: each colour with its hex, RGB and where it goes
  favicon/           copies of the website's own icons
  stationery/        the business card (HTML, PDF with bleed, SVG with the text as outlines, two print sheets),
                     the letterhead (HTML and PDF), the invoice and the quote (HTML), the email signature, fonts/
  email-signatures/  index.html, the page with a copy button for each signature, and img/, the signature picture
  preview/           flat PNGs for the studio's portfolio
  README.md
public/brand/email/  the signature picture, where the website will serve it

Needs Python 3.10 or later with Pillow, PyMuPDF, fontTools (with brotli), skia-pathops and Playwright, and
Microsoft Edge."""
import contextlib, html, io, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'design-asset'
STAT = OUT / 'stationery'


def mix(fg, bg, a):
    """fg laid over bg at opacity a, as one solid colour, so print files carry no transparency."""
    f = [int(fg[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(bg[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x * a + y * (1 - a)):02X}' for x, y in zip(f, b))


# =====================================================================================================================
# 1. The brand
# =====================================================================================================================
NAME = 'All Saints Boxing Academy'               # as the website writes it (src/data/site.ts)
SHORT = 'All Saints Boxing'                      # the words in the logo
SLUG = 'allsaints'                               # file names: allsaints-logo-gold.svg, business-card-allsaints.pdf

# The academy's own artwork as the website uses it (scripts/process-logo.mjs builds these from brand-source/).
# Metallic gradients over clean vector shapes, with a traced glove. The flat colourways are drawn from the same shapes.
LOGO_SOURCE = ROOT / 'public/brand/logo-full.svg'    # star, A, S and glove over ALL SAINTS and BOXING
MARK_SOURCE = ROOT / 'public/brand/logo-mark.svg'    # the emblem: the star, A, S and glove
ICONS = [ROOT / 'src/app/favicon.ico', ROOT / 'src/app/icon.png', ROOT / 'src/app/apple-icon.png',
         *sorted((ROOT / 'public/icons').glob('*.png')), *sorted((ROOT / 'app-icons').glob('*.png'))]

# Colours: the website's own (src/app/globals.css, @theme). Nothing here is invented.
INK = '#0A0A0B'      # --color-ink: the ground of the whole website
COAL = '#121214'     # --color-coal
STEEL = '#1D1E21'    # --color-steel
BONE = '#ECE8DF'     # --color-bone: type on ink
MUTE = '#9B968D'     # --color-mute: quiet type on ink
GOLD = '#C9A45C'     # --color-gold: the one accent
GOLD_HI = '#E3C486'  # --color-gold-hi: gold on hover
RED = '#B3121B'      # --color-blood: the sparring marker on the timetable
MIST = '#A9C4C6'     # --color-mist: the teal of the photographs
WHITE = '#FFFFFF'
BLACK = '#000000'
# On paper the page is white and ink does the reading, at the strengths the website gives ink type (text-ink/70 and
# text-ink/60), worked out as solid colours. On ink, bone at the website's strengths (text-bone/75, /60, the line token).
INK_70 = mix(INK, WHITE, .7)
INK_60 = mix(INK, WHITE, .6)
RULE = mix(INK, WHITE, .14)          # hairlines on white
BONE_75 = mix(BONE, INK, .75)
BONE_60 = mix(BONE, INK, .6)
LINE = mix(BONE, INK, .12)           # hairlines on ink (--color-line, bone at 12 %)

PALETTE = [  # the plates on the palette sheet and the colour table in the README: name, hex, where it goes
    ('Ink', INK, 'The ground: the website, the business card and every dark surface. On paper, the type.'),
    ('Gold', GOLD, 'The one accent: the star and ALL SAINTS in the logo, a label, a rule, a button. Not for small type on white.'),
    ('Bone', BONE, 'Type on ink, and the silver parts of the logo when it is printed flat.'),
    ('Red', RED, 'The sparring marker on the timetable. Small and rare, never a ground.'),
]
SUPPORT = [
    ('Coal', COAL, 'Bands and panels one step up from ink.'),
    ('Steel', STEEL, 'Raised panels and fields on the website.'),
    ('Grey', MUTE, 'Quiet type and labels on ink.'),
    ('Light gold', GOLD_HI, 'Gold on hover and in highlights. Screen only.'),
    ('Mist', MIST, 'The cool teal of the photographs, and one quiet page ground.'),
]

# Logo colourways. 'fullcolour' is the metallic original; the rest are flat, each with two fills: the gold parts (the
# star and ALL SAINTS) and the silver parts (A, S, the glove and BOXING).
FLAT_WAYS = {
    'gold-bone': (GOLD, BONE),   # for ink and other dark grounds
    'gold-ink': (GOLD, INK),     # for white and light grounds
    'gold': (GOLD, GOLD), 'ink': (INK, INK), 'white': (WHITE, WHITE), 'black': (BLACK, BLACK),
}
WAYS = ['fullcolour', *FLAT_WAYS]

# The typeface: Archivo, the website's only face (next/font), from the variable file the website ships. The build
# keeps a copy in stationery/fonts/ and makes static instances of the cuts it needs, so PDFs embed real TrueType fonts.
FONT_SOURCE = ROOT / '.next/static/media/db545dba463279ae-s.p.1cp9-4nby68jc.woff2'
FONT_VAR = 'Archivo-Variable.woff2'
FACES = [  # family, file, CSS weight, the instance (weight and width axes), style name
    ('Archivo', 'Archivo-Regular', 400, {'wght': 400, 'wdth': 100}, 'Regular'),
    ('Archivo', 'Archivo-Medium', 500, {'wght': 500, 'wdth': 100}, 'Medium'),
    ('Archivo', 'Archivo-SemiBold', 600, {'wght': 600, 'wdth': 100}, 'SemiBold'),
    # The website's display cut (.display in globals.css: font-stretch 62 %, weight 860, capitals).
    ('Archivo Condensed', 'ArchivoCondensed-Heavy', 860, {'wght': 860, 'wdth': 62}, 'Heavy'),
]
DISPLAY = "'Archivo Condensed', 'Arial Narrow', Arial, sans-serif"
TEXT = "Archivo, Arial, Helvetica, sans-serif"

# =====================================================================================================================
# 2. The academy: only what its website publishes (src/data/site.ts, the footer and the contact page)
# =====================================================================================================================
URL = 'https://allsaintsboxing.co.za'            # site.ts url (marked there: confirm the domain before launch)
WEB = 'allsaintsboxing.co.za'
PHONE = '061 491 4318'                           # written the way the site writes it
PHONE_NOTE = 'Call or WhatsApp'
TEL = '+27614914318'
SOCIAL = '@allsaints.boxing'
SOCIAL_NOTE = 'Instagram and TikTok'
SOCIAL_URL = 'https://www.instagram.com/allsaints.boxing/'
STREET = 'Xcelpark Building, 441 Rodericks Road'
PLACE = 'Lynnwood, Pretoria, 0081'
HOURS = 'Every day, 04:30 to 20:30'
REG = '2021/735803/07'
TAGLINE = 'Boxing. Nothing else.'                # the line under the name in the site's footer
# No email address is published, so none is printed. The coaches are named without surnames, phone numbers or email
# addresses of their own, so there are no personal cards: one card and one signature, for the academy.

# =====================================================================================================================
# 3. Where the email signature picture is hosted
# =====================================================================================================================
SIG_URL = 'https://allsaintsboxing.co.za/brand/email'   # the public address of the folder (not live yet)
SIG_SITE = ROOT / 'public/brand/email'                   # where the website will serve it from
SIG_LOGO = 'allsaints-emblem.png'                        # the emblem on an ink tile, drawn at twice its size
SIG_LOGO_W = SIG_LOGO_H = 88                             # its size in the mail, in px

try:
    from browser import held      # the studio's one-browser-at-a-time lock, when it is on PYTHONPATH
except ImportError:
    held = contextlib.nullcontext

esc = html.escape
CARD = SLUG


# ---------------------------------------------------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------------------------------------------------
def num(v):
    """A number for SVG, without trailing zeros."""
    return f'{v:.4f}'.rstrip('0').rstrip('.')


def rgb(h):
    return 'RGB ' + ' '.join(str(int(h[i:i + 2], 16)) for i in (1, 3, 5))


def fonts_css(prefix, rename=None):
    return '\n'.join(f"@font-face {{ font-family: '{rename.get(f, f) if rename else f}'; src: url('{prefix}{file}.woff2') "
                     f"format('woff2'); font-weight: {w}; font-style: normal; }}" for f, file, w, _, _ in FACES)


BASE = f"""* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: {TEXT}; color: {INK}; -webkit-font-smoothing: antialiased; }}"""


# ---------------------------------------------------------------------------------------------------------------------
# The logo: the metallic original, and the flat drawing made from its own vector shapes
# ---------------------------------------------------------------------------------------------------------------------
def view_box(s):
    return [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).replace(',', ' ').split()]


METAL = {kind: (view_box(p.read_text(encoding='utf8')), p) for kind, p in (('logo', LOGO_SOURCE), ('mark', MARK_SOURCE))}
SHADOW = re.compile(r'<use\b[^>]*filter="url\(#shadow\)"[^>]*/>')

# The glove's own clean outline (the clip path 'glove-shape') with the cuff and the thumb drawn in as cut lines, in
# the logo's coordinates. The glove in the metallic logo is a traced picture: the flat logo never uses the trace.
GLOVE_LINES = ['M462 488 C500 496 560 497 612 484',                                    # top of the cuff
               'M462 540 C500 547 560 548 612 538',                                    # foot of the cuff
               'M597 357 C585 380 578 418 579 452 C580 468 584 480 590 489']           # the thumb
GLOVE_LINE_W = 6      # the cut lines, in logo units (the logo is 960 units wide)
GAP = 8               # the gap cut round the glove and the letters where they overlap the star


def flat_drawing():
    """{'logo': (box, gold d, silver d), 'mark': (...)}: the logo's vector shapes, each part with one solid fill. Parts
    that overlap in the metallic logo are cut apart by GAP, so the flat logo also works in one colour."""
    import pathops
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.svgLib.path import parse_path
    src = LOGO_SOURCE.read_text(encoding='utf8')

    def by_id(i):
        tag = re.search(r'<path\b[^>]*\bid="%s"[^>]*>' % i, src).group(0)
        return re.search(r'\sd="([^"]+)"', tag).group(1)

    def shape(d, evenodd=False, t=None):
        p = pathops.Path()
        pen = p.getPen()
        parse_path(d, TransformPen(pen, t) if t else pen)
        p.fillType = pathops.FillType.EVEN_ODD if evenodd else pathops.FillType.WINDING
        p.simplify()
        return p

    def union(*ps):
        r = pathops.Path()
        for p in ps:
            r = pathops.op(r, p, pathops.PathOp.UNION)
        return r

    def minus(a, b):
        return pathops.op(a, b, pathops.PathOp.DIFFERENCE)

    def grow(p, by, join):
        s = pathops.Path()
        p.draw(s.getPen())
        cap = pathops.LineCap.ROUND_CAP if join == 'round' else pathops.LineCap.BUTT_CAP
        s.stroke(by * 2, cap, pathops.LineJoin.ROUND_JOIN if join == 'round' else pathops.LineJoin.MITER_JOIN, 4)
        s.convertConicsToQuads()
        return union(p, s)

    def line(d, w):
        p = pathops.Path()
        parse_path(d, p.getPen())
        p.stroke(w, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        p.convertConicsToQuads()
        p.simplify()
        return p

    def d_of(p):
        pen = SVGPathPen(None, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
        p.draw(pen)
        return pen.getCommands()

    # The star's one curved inner corner was cut for the traced glove: put it back to the star's own straight lines.
    star_d = by_id('star-geom')
    assert 'L508 316 Q486 322 474 354' in star_d, 'the star in the logo has changed: check flat_drawing()'
    star = shape(star_d.replace('L508 316 Q486 322 474 354', 'L492.9 354'), True)
    a, s = shape(by_id('a-geom'), True), shape(by_id('s-geom'))
    group = re.search(r'<g\b[^>]*id="allsaints-geom"[^>]*>(.*?)</g>', src, re.S).group(1)
    word = union(*[shape(d, True) for d in re.findall(r'\sd="([^"]+)"', group)])
    boxing = shape(by_id('boxing-geom'), True)
    place = 'translate(544 442) scale(.95) translate(-553 -442)'      # where the logo puts the glove
    assert f'<g transform="{place}">' in src, 'the glove has moved in the logo: check flat_drawing()'
    outline = shape(re.search(r'<clipPath id="glove-shape"><path d="([^"]+)"', src).group(1), False,
                    (.95, 0, 0, .95, 544 - .95 * 553, 442 - .95 * 442))
    glove = minus(outline, union(*[line(d, GLOVE_LINE_W) for d in GLOVE_LINES]))
    around = grow(outline, GAP, 'round')
    a2, s2 = minus(a, around), minus(s, around)
    star2 = minus(star, union(grow(union(a, s), GAP, 'mitre'), around))
    out = {}
    for kind, gold, silver in (('logo', union(star2, word), union(a2, s2, glove, boxing)),
                               ('mark', star2, union(a2, s2, glove))):
        x0, y0, x1, y1 = union(gold, silver).bounds
        pad = 2
        box = [round(x0 - pad, 2), round(y0 - pad, 2), round(x1 - x0 + 2 * pad, 2), round(y1 - y0 + 2 * pad, 2)]
        out[kind] = (box, d_of(gold), d_of(silver))
    return out


FLAT = flat_drawing()


def flat_body(kind, way):
    """The flat drawing in one colourway: one path per fill."""
    _, gold, silver = FLAT[kind]
    g, s = FLAT_WAYS[way]
    if g == s:
        return f'<path fill="{g}" d="{gold} {silver}"/>'
    return f'<path fill="{g}" d="{gold}"/>\n<path fill="{s}" d="{silver}"/>'


def svg(box, body, attrs=None, title=True):
    """A clean SVG: a viewBox, plain fills, no raster, no live text."""
    x, y, w, h = box
    attrs = attrs if attrs is not None else f'width="{num(w)}" height="{num(h)}"'
    t = f'<title>{SHORT}</title>' if title else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" {attrs} viewBox="{num(x)} {num(y)} {num(w)} {num(h)}">'
            f'{t}\n{body}\n</svg>\n')


def logo(way='gold-ink', cls='logo', css='', kind='logo'):
    """The flat logo (or emblem) inline in a page."""
    box = FLAT[kind][0]
    label = f'role="img" aria-label="{SHORT}"' if kind == 'logo' else 'aria-hidden="true"'
    return svg(box, flat_body(kind, way), f'class="{cls}" {label} style="{css}"', kind == 'logo').strip()


def compose(W, H, items, bg=None):
    """An SVG W x H px: an optional ground, then drawings placed as (box, body, x, y, width)."""
    parts = [f'<rect width="{W}" height="{H}" fill="{bg}"/>'] if bg else []
    for box, body, x, y, w in items:
        s = w / box[2]
        parts.append(f'<g transform="translate({num(x)} {num(y)}) scale({num(s)}) translate({num(-box[0])} {num(-box[1])})">{body}</g>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{"".join(parts)}</svg>'


def raster(svg_text, w, h):
    """An SVG drawn at exactly w x h px, on transparent where it has no ground, as a PIL image (MuPDF draws it)."""
    import pymupdf as fitz
    from PIL import Image
    doc = fitz.open(stream=svg_text.encode('utf8'), filetype='svg')
    page = doc[0]
    pix = page.get_pixmap(matrix=fitz.Matrix(w / page.rect.width, h / page.rect.height), alpha=True)
    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGBA')
    doc.close()
    if im.size != (w, h):
        canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        canvas.paste(im.crop((0, 0, min(w, im.width), min(h, im.height))), (0, 0))
        im = canvas
    return im


def png_size(box, long=2400):
    return (long, round(long * box[3] / box[2])) if box[2] >= box[3] else (round(long * box[2] / box[3]), long)


PDF_MM = {'logo': 120, 'mark': 60}     # the width the logo PDFs open at (they are vector, so any size prints sharp)


def make_flat_logos():
    """design-asset/logo/: the flat colourways as SVG, vector PDF (MuPDF) and a 2400 px PNG on transparent."""
    import pymupdf as fitz
    d = OUT / 'logo'
    d.mkdir(parents=True, exist_ok=True)
    for kind in FLAT:
        box = FLAT[kind][0]
        for way in FLAT_WAYS:
            body = flat_body(kind, way)
            stem = d / f'{SLUG}-{kind}-{way}'
            stem.with_suffix('.svg').write_text(svg(box, body), encoding='utf8')
            mm = PDF_MM[kind]
            doc = fitz.open(stream=svg(box, body, f'width="{mm}mm" height="{mm * box[3] / box[2]:.3f}mm"').encode('utf8'), filetype='svg')
            stem.with_suffix('.pdf').write_bytes(doc.convert_to_pdf())
            doc.close()
            w, h = png_size(box)
            raster(svg(box, body, f'width="{num(box[2])}" height="{num(box[3])}"'), w, h).save(stem.with_suffix('.png'), optimize=True)


def exact(src, dst, w_mm, h_mm, trim=None, ground=None):
    """Copies each page of an Edge PDF onto a page of exactly w x h mm, top left aligned (Edge rounds its page sizes),
    over an optional ground colour. With trim, the trim box sits that many mm inside the edge and the bleed box is the
    whole page."""
    import pymupdf as fitz
    pt = 72 / 25.4
    s = fitz.open(src)
    doc = fitz.open()
    for i in range(s.page_count):
        p = doc.new_page(width=w_mm * pt, height=h_mm * pt)
        if ground:
            p.draw_rect(p.rect, color=None, fill=[int(ground[k:k + 2], 16) / 255 for k in (1, 3, 5)], width=0)
        r = s[i].rect & p.rect
        p.show_pdf_page(r, s, i, clip=r)
        if trim:
            p.set_bleedbox(p.rect)
            p.set_trimbox(fitz.Rect(trim * pt, trim * pt, (w_mm - trim) * pt, (h_mm - trim) * pt))
    data = doc.tobytes(garbage=4, deflate=True)
    doc.close()
    s.close()
    if Path(src) != Path(dst):
        Path(src).unlink()
    Path(dst).write_bytes(data)


# ---------------------------------------------------------------------------------------------------------------------
# Favicons: the website has a full set (built by scripts/build-icons.mjs), so they are copied as they are
# ---------------------------------------------------------------------------------------------------------------------
def make_favicons():
    d = OUT / 'favicon'
    d.mkdir(parents=True, exist_ok=True)
    for p in ICONS:
        shutil.copy(p, d / p.name)


# ---------------------------------------------------------------------------------------------------------------------
# Fonts: a copy of the website's variable Archivo, static instances for print, and the licence
# ---------------------------------------------------------------------------------------------------------------------
OFL = """This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
"""


def make_fonts():
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    d = STAT / 'fonts'
    d.mkdir(parents=True, exist_ok=True)
    var = d / FONT_VAR
    if FONT_SOURCE.exists():
        shutil.copy(FONT_SOURCE, var)
    elif not var.exists():
        raise SystemExit(f'Archivo not found: neither {FONT_SOURCE} (made by the website build) nor {var}')
    for family, file, weight, axes, style in FACES:
        f = instancer.instantiateVariableFont(TTFont(var), axes)
        name = f['name']
        for i in (1, 2, 3, 4, 6, 16, 17, 21, 22, 25):
            name.removeNames(nameID=i)
        ribbi = style == 'Regular'
        ps = f"{family.replace(' ', '')}-{style}"
        for i, v in ((1, family if ribbi else f'{family} {style}'), (2, 'Regular'), (3, f'2.001;OMNI;{ps}'),
                     (4, f'{family} {style}'), (6, ps), (16, family), (17, style)):
            name.setName(v, i, 3, 1, 0x409)
            name.setName(v, i, 1, 0, 0)
        f['OS/2'].usWeightClass = weight
        f['OS/2'].usWidthClass = 2 if axes['wdth'] < 70 else 5
        f.flavor = None
        f.save(d / f'{file}.ttf')
        f.flavor = 'woff2'
        f.save(d / f'{file}.woff2')
    # The website has no licence file for Archivo: its copyright line from the font, then the SIL Open Font License.
    copyright_line = TTFont(var)['name'].getDebugName(0)
    (d / 'OFL-Archivo.txt').write_text(f'{copyright_line}\n\n{OFL}', encoding='utf8')



# ---------------------------------------------------------------------------------------------------------------------
# Palette sheet (A4 landscape), drawn in the browser
# ---------------------------------------------------------------------------------------------------------------------
def palette_html():
    light = {BONE, GOLD_HI, MIST, WHITE}
    plates = ''.join(
        f'<li><b style="background:{h}{";box-shadow:inset 0 0 0 .25mm " + RULE if h in light else ""}"></b>'
        f'<h3>{n}</h3><code>{h}</code><code>{rgb(h)}</code><p>{u}</p></li>' for n, h, u in PALETTE)
    support = ''.join(
        f'<li><i style="background:{h}{";box-shadow:inset 0 0 0 .25mm " + RULE if h in light else ""}"></i>'
        f'<div><h4>{n} <code>{h}</code></h4><p>{u}</p></div></li>' for n, h, u in SUPPORT)
    return f"""<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><style>{fonts_css((STAT / 'fonts').as_uri() + '/')}
{BASE}
@page {{ size: A4 landscape; margin: 0; }}
body {{ width: 297mm; height: 210mm; padding: 15mm 18mm 0; background: #fff; font: 400 8.6pt/1.5 {TEXT}; position: relative; overflow: hidden; }}
header {{ display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 6mm; border-bottom: .25mm solid {RULE}; position: relative; }}
header::after {{ content: ''; position: absolute; left: 0; bottom: -.45mm; width: 14mm; height: .65mm; background: {GOLD}; }}
header .logo {{ width: 34mm; height: auto; display: block; }}
h1 {{ font: 860 30pt/.84 {DISPLAY}; text-transform: uppercase; color: {INK}; }}
ul {{ list-style: none; }}
.main {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 7mm; margin-top: 8mm; }}
.main b {{ display: block; height: 44mm; border-radius: 1.6mm; margin-bottom: 4mm; }}
h3 {{ font: 860 17pt/.9 {DISPLAY}; text-transform: uppercase; color: {INK}; margin-bottom: 1.8mm; }}
code {{ display: block; font: 500 8pt/1.5 {TEXT}; letter-spacing: .02em; color: {INK_70}; font-variant-numeric: tabular-nums; }}
.main p {{ margin-top: 2mm; color: {INK}; max-width: 56mm; }}
.support {{ display: grid; grid-template-columns: repeat(5, 1fr); gap: 6mm; margin-top: 8mm; padding-top: 5mm; border-top: .25mm solid {RULE}; }}
.support li {{ display: flex; gap: 2.6mm; align-items: flex-start; }}
.support i {{ flex: none; width: 6mm; height: 6mm; border-radius: 50%; margin-top: .3mm; }}
h4 {{ font: 600 8pt/1.4 {TEXT}; color: {INK}; }}
h4 code {{ display: inline; margin-left: 1mm; }}
.support p {{ color: {INK_70}; font-size: 7.8pt; line-height: 1.45; }}
.rules {{ position: absolute; left: 18mm; right: 18mm; bottom: 12mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8mm; }}
.rules h5 {{ font: 600 6.8pt/1.3 {TEXT}; letter-spacing: .16em; text-transform: uppercase; color: {INK_60}; margin-bottom: 1.4mm; }}
.rules p {{ color: {INK}; }}
</style></head><body>
<header>{logo('gold-ink')}<h1>Colour</h1></header>
<ul class="main">{plates}</ul>
<ul class="support">{support}</ul>
<div class="rules">
  <div><h5>Black canvas</h5><p>Ink carries the brand: the website, the business card, every dark surface, with bone for the type. On paper, white carries the page and ink does the reading.</p></div>
  <div><h5>One gold accent</h5><p>Gold is the star and ALL SAINTS in the logo, and small marks: a label, a short rule, a button. It is too light for small type on white.</p></div>
  <div><h5>Red is rare</h5><p>Red marks sparring on the timetable, and comes in with the teal through the photographs. Keep it small: never a ground, never type.</p></div>
</div></body></html>"""


# ---------------------------------------------------------------------------------------------------------------------
# The business card: 90 x 50 mm trim, 3 mm bleed all round, so each page is 96 x 56 mm. Both sides on ink.
# ---------------------------------------------------------------------------------------------------------------------
def card_rows():
    return [('Phone', f'{PHONE}<span class="n">{PHONE_NOTE}</span>'),
            ('Web', WEB),
            ('Social', f'{esc(SOCIAL)}<span class="n">{SOCIAL_NOTE}</span>'),
            ('Address', f'{esc(STREET)}<br>{esc(PLACE)}'),
            ('Hours', HOURS)]


def card_html():
    rows = ''.join(f'<dt>{k}</dt><dd>{v}</dd>' for k, v in card_rows())
    return f"""<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><title>{NAME}, business card</title><style>{fonts_css('fonts/')}
{BASE}
@page {{ size: 96mm 56mm; margin: 0; }}
.side {{ position: relative; width: 96mm; height: 56mm; overflow: hidden; break-after: page; background: {INK}; }}
.side:last-child {{ break-after: auto; }}
/* Front: the logo alone, flat gold and bone on ink, the ground it was drawn for. */
.front {{ display: grid; place-items: center; }}
.front .logo {{ display: block; width: 46mm; height: auto; }}
/* Back: the name and the line, the emblem small in the corner, then the details. All type is 5 mm or more inside the cut. */
.back {{ color: {BONE}; }}
.back .in {{ position: absolute; left: 10mm; right: 9.6mm; top: 9.6mm; bottom: 9.2mm; display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto 1fr; }}
.back h1 {{ font: 860 14pt/.86 {DISPLAY}; text-transform: uppercase; letter-spacing: .004em; }}
.back .role {{ margin-top: 1.9mm; font: 500 6.6pt/1.2 {TEXT}; color: {GOLD}; }}
.back .mark {{ grid-column: 2; grid-row: 1; width: 11mm; height: auto; margin-top: -.2mm; }}
.back dl {{ grid-column: 1 / -1; grid-row: 2; align-self: end; display: grid; grid-template-columns: 13mm auto; align-items: baseline; row-gap: .8mm; font: 400 6.7pt/1.35 {TEXT}; }}
.back dt {{ font: 600 4.7pt/1 {TEXT}; letter-spacing: .17em; text-transform: uppercase; color: {MUTE}; }}
.back .n {{ color: {BONE_60}; margin-left: 1.8mm; }}
@media screen {{ body {{ background: {STEEL}; padding: 12mm; display: grid; gap: 8mm; justify-content: center; }} .side {{ box-shadow: 0 2px 18px rgb(0 0 0 / .5); }} }}
</style></head><body>
<div class="side front">{logo('gold-bone')}</div>
<div class="side back"><div class="in">
  <div><h1>{NAME}</h1><p class="role">{TAGLINE}</p></div>
  {logo('gold-bone', 'mark', kind='mark')}
  <dl>{rows}</dl>
</div></div>
</body></html>"""


def finish_card():
    """Each side on a page of exactly 96 x 56 mm over the ink ground, with the trim and bleed boxes set, and each side
    as SVG with the text turned to outlines."""
    import pymupdf as fitz
    path = STAT / f'business-card-{CARD}.pdf'
    exact(path, path, 96, 56, trim=3, ground=INK)
    doc = fitz.open(path)
    assert len(doc) == 2, f'{path.name} has {len(doc)} pages'
    for page, side in zip(doc, ('front', 'back')):
        s = page.get_svg_image(text_as_path=True)
        assert '<text' not in s and '<image' not in s, f'live text or a picture left in the {side} of the card'
        s = re.sub(r'width="[\d.]+" height="[\d.]+"', 'width="96mm" height="56mm"', s, count=1)
        (STAT / f'business-card-{CARD}-{side}.svg').write_text(s, encoding='utf8')
    doc.close()


def print_pdfs():
    """business-cards-print.pdf: each side on its own page with crop marks, a label outside the bleed and the trim and
    bleed boxes set, for a print shop to impose as it likes.
    business-cards-a4.pdf: an A4 sheet of ten fronts and one of ten backs, butted together with bleed round the outside
    and cut marks in the margin, to print double-sided at 100 % and cut with nine straight cuts."""
    import pymupdf as fitz
    pt = 72 / 25.4
    TW, TH, B = 90, 50, 3
    src = fitz.open(STAT / f'business-card-{CARD}.pdf')
    box = lambda x0, y0, x1, y1: fitz.Rect(x0 * pt, y0 * pt, x1 * pt, y1 * pt)

    def cut(page, x0, y0, x1, y1):
        page.draw_line(fitz.Point(x0 * pt, y0 * pt), fitz.Point(x1 * pt, y1 * pt), color=(0, 0, 0), width=.25)

    def label(page, x, y, text):
        page.insert_text(fitz.Point(x * pt, y * pt), text, fontsize=5.5, fontname='helv', color=(.4, .4, .4))

    M, OFF, LEN = 10, 3.5, 5
    doc = fitz.open()
    for i, side in enumerate(('front', 'back')):
        p = doc.new_page(width=(TW + 2 * M) * pt, height=(TH + 2 * M) * pt)
        p.show_pdf_page(box(M - B, M - B, M + TW + B, M + TH + B), src, i, clip=box(0, 0, TW + 2 * B, TH + 2 * B))
        for x, dx in ((M, -1), (M + TW, 1)):
            for y, dy in ((M, -1), (M + TH, 1)):
                cut(p, x + dx * OFF, y, x + dx * (OFF + LEN), y)
                cut(p, x, y + dy * OFF, x, y + dy * (OFF + LEN))
        label(p, M + 2, M + TH + B + 4.4, f'{NAME} business card, {side}. Trim 90 x 50 mm, bleed 3 mm.')
        p.set_bleedbox(box(M - B, M - B, M + TW + B, M + TH + B))
        p.set_trimbox(box(M, M, M + TW, M + TH))
    doc.save(STAT / 'business-cards-print.pdf', garbage=4, deflate=True)
    doc.close()

    COLS, ROWS = 2, 5
    gx, gy = (210 - COLS * TW) / 2, (297 - ROWS * TH) / 2
    doc = fitz.open()
    for i, side in enumerate(('fronts', 'backs')):
        p = doc.new_page(width=210 * pt, height=297 * pt)
        for r in range(ROWS):
            for c in range(COLS):
                l, t = (B if c == 0 else 0), (B if r == 0 else 0)
                rt, bt = (B if c == COLS - 1 else 0), (B if r == ROWS - 1 else 0)
                x, y = gx + c * TW, gy + r * TH
                p.show_pdf_page(box(x - l, y - t, x + TW + rt, y + TH + bt), src, i,
                                clip=box(B - l, B - t, B + TW + rt, B + TH + bt))
        for k in range(COLS + 1):
            x = gx + k * TW
            cut(p, x, gy - B - 1.5, x, gy - B - 6.5)
            cut(p, x, gy + ROWS * TH + B + 1.5, x, gy + ROWS * TH + B + 6.5)
        for k in range(ROWS + 1):
            y = gy + k * TH
            cut(p, gx - B - 1.5, y, gx - B - 6.5, y)
            cut(p, gx + COLS * TW + B + 1.5, y, gx + COLS * TW + B + 6.5, y)
        label(p, gx, 297 - 9.5, f'{NAME} business cards: ten {side}. Print at actual size (100 %), on card of 350 gsm or more.')
        label(p, gx, 297 - 6.5, 'Print the two sheets double-sided, turning over on the long edge. Cut on the marks: each card is 90 x 50 mm.')
    doc.save(STAT / 'business-cards-a4.pdf', garbage=4, deflate=True)
    doc.close()
    src.close()


# ---------------------------------------------------------------------------------------------------------------------
# A4 pages: the letterhead, the invoice and the quote share the head (the logo) and the quiet footer
# ---------------------------------------------------------------------------------------------------------------------
def foot():
    return f"""<footer class="foot">
  <p><b>{NAME}</b><br>Reg. {REG}</p>
  <p>{PHONE}<br>{PHONE_NOTE}</p>
  <p>{WEB}<br>{esc(SOCIAL)}</p>
  <p>{esc(STREET)}<br>{esc(PLACE)}</p>
</footer>"""


A4 = f"""{BASE}
@page {{ size: A4; margin: 0; }}
body {{ background: {STEEL}; }}
/* The page is a column: the logo at the top, the footer pushed to the bottom, so nothing typed can run into it.
   A long invoice simply flows onto a second sheet. */
.page {{ position: relative; width: 210mm; min-height: 297mm; margin: 10mm auto; padding: 17mm 20mm 12mm 24mm; background: #fff; box-shadow: 0 2px 24px rgb(0 0 0 / .45); display: flex; flex-direction: column; }}
.head .logo {{ display: block; width: 38mm; height: auto; }}
.foot {{ position: relative; margin-top: auto; padding-top: 4.2mm; border-top: .25mm solid {RULE}; display: grid; grid-template-columns: 1.25fr .9fr 1fr 1.45fr; column-gap: 6mm; font: 400 7.2pt/1.6 {TEXT}; color: {INK_70}; }}
.foot::before {{ content: ''; position: absolute; left: 0; top: -.45mm; width: 12mm; height: .65mm; background: {GOLD}; }}
.foot b {{ font-weight: 600; color: {INK}; }}
.lbl {{ font: 600 6.6pt/1.3 {TEXT}; letter-spacing: .16em; text-transform: uppercase; color: {INK_60}; margin-bottom: 1.8mm; }}
.two {{ display: grid; grid-template-columns: 1fr 1fr; column-gap: 10mm; }}
[contenteditable]:empty::before {{ content: attr(data-hint); color: {mix(INK, WHITE, .38)}; }}
[contenteditable]:focus {{ outline: 1px dashed {INK_60}; outline-offset: 1.5mm; }}
.tools {{ position: fixed; top: 12px; right: 12px; display: flex; gap: 8px; font: 600 14px/1 {TEXT}; }}
.tools button {{ font: inherit; padding: 12px 20px; border: 0; border-radius: 999px; background: {GOLD}; color: {INK}; cursor: pointer; }}
.tools button:hover {{ background: {GOLD_HI}; }}
.tools button.ghost {{ background: {INK}; color: {BONE}; box-shadow: inset 0 0 0 1px {mix(BONE, INK, .35)}; }}
@media screen {{ body {{ padding: 44px 0 1px; }} }}
@media print {{ body {{ background: none; }} .page {{ margin: 0; box-shadow: none; }} .tools, .no-print {{ display: none !important; }} [contenteditable]:empty::before {{ content: none; }} }}"""

# Fold marks for a DL envelope (thirds: 99 and 198 mm) and the punch mark (148.5 mm), in the left margin.
MARKS = '<div class="marks" aria-hidden="true"><i style="top:99mm"></i><i class="punch" style="top:148.5mm"></i><i style="top:198mm"></i></div>'


def letterhead(blank=False):
    body = '' if blank else """<div class="letter">
    <div class="two"><div><p class="lbl">To</p><p contenteditable class="to" data-hint="Name and address"></p></div>
      <div><p class="lbl">Date</p><p contenteditable data-hint="Date"></p></div></div>
    <p contenteditable class="subj" data-hint="Subject"></p>
    <p contenteditable class="greet" data-hint="Dear …"></p>
    <div contenteditable class="text" data-hint="Type your letter here."></div>
    <div class="close"><p>Kind regards</p>
      <p contenteditable class="who" data-hint="Your name"></p>
      <p contenteditable class="role" data-hint="Your role"></p></div>
  </div>"""
    tools = '' if blank else '<div class="tools"><button type="button" onclick="print()">Print or save as PDF</button></div>'
    return f"""<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><title>{NAME}, letterhead</title><style>{fonts_css('fonts/')}
{A4}
.marks i {{ position: absolute; left: 7mm; width: 4mm; height: .25mm; background: {RULE}; }}
.marks i.punch {{ width: 6mm; }}
.letter {{ padding: 22mm 0 12mm; font-size: 10pt; line-height: 1.6; }}
.letter .to {{ white-space: pre-line; min-height: 22mm; }}
.letter .subj {{ margin-top: 12mm; font: 600 11.5pt/1.4 {TEXT}; color: {INK}; }}
.letter .greet {{ margin-top: 6mm; }}
.letter .text {{ margin-top: 4mm; white-space: pre-line; }}
.letter .text:empty {{ min-height: 40mm; }}
.letter .close {{ margin-top: 5mm; }}
.letter .who {{ margin-top: 12mm; font: 860 15pt/1 {DISPLAY}; text-transform: uppercase; color: {INK}; }}
.letter .role {{ margin-top: 1mm; font-size: 8.5pt; color: {INK_70}; }}
</style></head><body>{tools}
<div class="page">{MARKS}<header class="head">{logo('gold-ink')}</header>{body}{foot()}</div>
</body></html>"""


def sheet(kind):
    """The invoice or the quote: a fill-in A4 page whose lines and total add up as you type. The payment details box
    is left empty on purpose: type the details into it when you send one, and never into this file."""
    inv = kind == 'invoice'
    title = 'Invoice' if inv else 'Quote'
    key = f'asb-{kind}'
    meta = [('Invoice no.', 'no', 'Invoice number'), ('Date', 'date', 'Date'), ('Due date', 'due', 'Date'), ('Your ref.', 'ref', 'Their reference')] if inv else \
           [('Quote no.', 'no', 'Quote number'), ('Date', 'date', 'Date'), ('Valid until', 'valid', 'Date'), ('Your ref.', 'ref', 'Their reference')]
    client = [('Attention', 'att', 'Contact person'), ('Phone', 'tel', 'Phone number'), ('Email', 'mail', 'Email address')]
    dl = lambda rows: ''.join(f'<dt>{t}</dt><dd contenteditable data-k="{k}" data-hint="{h}"></dd>' for t, k, h in rows)
    sign = '' if inv else """<div class="accept">
    <p class="lbl">Accepted</p>
    <div class="sigs"><p><span></span>Name</p><p><span></span>Signature</p><p><span></span>Date</p></div>
  </div>"""
    note_hint = 'Anything the client should know about this invoice' if inv else 'What is included, and for how long'
    blank_lines = 6 if inv else 4   # empty lines on a new page; the quote keeps room for the signature (5 ran to a second sheet)
    return f"""<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><title>{NAME}, {kind}</title><style>{fonts_css('fonts/')}
{A4}
.doc {{ padding: 12mm 0 8mm; font-size: 9.3pt; line-height: 14.5pt; }}
.title {{ align-items: end; }}
.title h1 {{ font: 860 40pt/.84 {DISPLAY}; text-transform: uppercase; color: {INK}; }}
.meta {{ display: grid; grid-template-columns: 26mm 1fr; font-size: 9pt; }}
.meta dt, .parties dt {{ color: {INK_70}; }}
.meta dd {{ text-align: right; font-weight: 500; }}
.parties {{ margin-top: 9mm; }}
.parties .co {{ font-weight: 600; color: {INK}; }}
.parties dl {{ display: grid; grid-template-columns: 20mm 1fr; }}
.parties .from {{ color: {INK_70}; }}
table {{ width: 100%; margin-top: 9mm; border-collapse: collapse; table-layout: fixed; }}
th {{ text-align: left; font: 600 6.6pt/1.3 {TEXT}; letter-spacing: .16em; text-transform: uppercase; color: {INK_60}; padding: 0 0 2mm; border-bottom: .3mm solid {INK}; }}
td {{ padding: 1.9mm 0; border-bottom: .2mm solid {RULE}; vertical-align: top; }}
col.n {{ width: 11mm; }} col.q {{ width: 16mm; }} col.m {{ width: 30mm; }}
tbody {{ counter-reset: line; }} tbody tr {{ counter-increment: line; }}
td.n::before {{ content: counter(line); color: {INK_60}; }}
.r {{ text-align: right; font-variant-numeric: tabular-nums; }} td.desc, th.desc {{ padding-right: 4mm; }}
td input {{ width: 100%; border: 0; padding: 0; font: inherit; color: inherit; background: none; text-align: right; font-variant-numeric: tabular-nums; appearance: textfield; -moz-appearance: textfield; }}
td input::-webkit-outer-spin-button, td input::-webkit-inner-spin-button {{ -webkit-appearance: none; margin: 0; }}
td input:focus {{ outline: 1px dashed {INK_60}; }}
.pv {{ display: none; }}
@media print {{ td input.p {{ display: none; }} .pv {{ display: inline; }} }}
td.a {{ position: relative; }}
td .x {{ position: absolute; right: -7mm; top: 1.3mm; border: 0; background: none; color: {INK_60}; cursor: pointer; font-size: 12pt; line-height: 1; }}
.add {{ margin-top: 3mm; font: 500 9pt {TEXT}; color: {INK}; background: none; border: 1px dashed {RULE}; padding: 1.6mm 3mm; border-radius: 4px; cursor: pointer; }}
.total {{ display: flex; justify-content: flex-end; gap: 10mm; align-items: baseline; margin-top: 5mm; }}
.total span:first-child {{ font: 600 6.6pt/1 {TEXT}; letter-spacing: .16em; text-transform: uppercase; color: {INK_60}; }}
.total strong {{ font: 860 24pt/1 {DISPLAY}; color: {INK}; font-variant-numeric: tabular-nums; min-width: 42mm; text-align: right; }}
.bottom {{ margin-top: 9mm; align-items: start; }}
.bottom .notes {{ white-space: pre-line; min-height: 20mm; }}
.pay .box {{ min-height: 26mm; padding: 3mm 3.4mm; border: .3mm solid {RULE}; border-radius: 1.4mm; white-space: pre-line; }}
.accept {{ margin-top: 7mm; }}
.sigs {{ display: grid; grid-template-columns: 1fr 1fr 1fr; column-gap: 8mm; }}
.sigs p {{ font-size: 7.8pt; color: {INK_70}; }}
.sigs span {{ display: block; height: 8mm; border-bottom: .25mm solid {INK_60}; margin-bottom: 1.4mm; }}
.by {{ margin-top: 6mm; font-size: 8.5pt; color: {INK_70}; }}
.by b {{ font: 860 12pt/1.2 {DISPLAY}; text-transform: uppercase; color: {INK}; margin-left: 1.6mm; }}
</style></head><body>
<div class="tools"><button type="button" class="ghost" id="new">New {kind}</button><button type="button" onclick="print()">Print or save as PDF</button></div>
<div class="page"><header class="head">{logo('gold-ink')}</header>
 <div class="doc">
  <div class="two title"><h1>{title}</h1><dl class="meta">{dl(meta)}</dl></div>
  <div class="two parties">
    <div><p class="lbl">{'Invoice to' if inv else 'Quote for'}</p><p class="co" contenteditable data-k="co" data-hint="Name or company"></p><dl>{dl(client)}</dl></div>
    <div><p class="lbl">From</p><p class="co">{NAME}</p><p class="from">{PHONE}<br>{WEB}<br>{esc(STREET)}<br>{esc(PLACE)}</p></div>
  </div>
  <table><colgroup><col class="n"><col><col class="q"><col class="m"><col class="m"></colgroup>
    <thead><tr><th>Item</th><th class="desc">Description</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Amount</th></tr></thead><tbody id="rows"></tbody></table>
  <button type="button" class="add no-print" id="add">Add a line</button>
  <div class="total"><span>Total</span><strong id="tot">R 0,00</strong></div>
  <div class="two bottom">
    <div><p class="lbl">Notes</p><p class="notes" contenteditable data-k="notes" data-hint="{note_hint}"></p></div>
    <div class="pay"><p class="lbl">Payment details</p><div class="box" contenteditable data-k="pay" data-keep data-hint="Type the payment details here when you send it."></div></div>
  </div>
  {sign}
  <p class="by">{'Issued by' if inv else 'Prepared by'}<b contenteditable data-k="who" data-keep data-hint="Your name"></b></p>
 </div>
 {foot()}
</div>
<script>
const $ = (s) => document.querySelector(s), rows = $('#rows'), KEY = '{key}';
const R = new Intl.NumberFormat('en-ZA', {{ style: 'currency', currency: 'ZAR' }});
const save = () => {{
  const d = {{ lines: [...rows.children].map((r) => [r.querySelector('.desc').innerText, r.querySelector('.q').value, r.querySelector('.p').value]) }};
  document.querySelectorAll('[data-k]').forEach((e) => d[e.dataset.k] = e.innerText);
  localStorage.setItem(KEY, JSON.stringify(d));
}};
const filled = (r) => r.querySelector('.desc').innerText.trim() || +r.querySelector('.p').value;
const total = () => {{
  let s = 0;
  for (const r of rows.children) {{
    const q = +r.querySelector('.q').value || 0, p = +r.querySelector('.p').value || 0, a = q * p; s += a;
    r.querySelector('.amt').textContent = a ? R.format(a) : '';
    r.querySelector('.pv').textContent = r.querySelector('.p').value ? R.format(p) : '';
  }}
  $('#tot').textContent = R.format(s);
  // A blank page prints its empty lines, as a form; once a line is filled, the empty ones stay off the page.
  const any = [...rows.children].some(filled);
  for (const r of rows.children) r.classList.toggle('no-print', any && !filled(r));
  save();
}};
const line = (desc = '', q = '', p = '') => {{
  const tr = document.createElement('tr');
  tr.innerHTML = '<td class="n"></td><td class="desc" contenteditable data-hint="What it is for: membership, sessions or gear"></td><td class="r"><input class="q" type="number" min="0" step="any" aria-label="Quantity"></td><td class="r"><input class="p" type="number" min="0" step="0.01" aria-label="Unit price"><span class="pv"></span></td><td class="r a"><span class="amt"></span><button type="button" class="x no-print" title="Remove this line">×</button></td>';
  tr.querySelector('.desc').innerText = desc; tr.querySelector('.q').value = q; tr.querySelector('.p').value = p;
  tr.querySelector('.x').onclick = () => {{ tr.remove(); total(); }};
  rows.append(tr);
}};
const d = JSON.parse(localStorage.getItem(KEY) || 'null');
if (d && d.lines) d.lines.forEach((l) => line(...l)); else for (let i = 0; i < {blank_lines}; i++) line();
if (d) document.querySelectorAll('[data-k]').forEach((e) => {{ if (d[e.dataset.k] != null) e.innerText = d[e.dataset.k]; }});
$('#add').onclick = () => {{ line(); total(); }};
$('#new').onclick = () => {{
  if (!confirm('Start a new {kind}? The payment details and your name stay.')) return;
  const keep = {{}}; document.querySelectorAll('[data-keep]').forEach((e) => keep[e.dataset.k] = e.innerText);
  localStorage.setItem(KEY, JSON.stringify(keep)); location.reload();
}};
document.addEventListener('input', total);
total();
</script>
</body></html>"""


# ---------------------------------------------------------------------------------------------------------------------
# Email signatures: nested tables and inline styles only, no classes, scripts or web fonts, under 560 px wide.
# Two kinds: one with the emblem as a picture from the website, one in text only that works at once.
# ---------------------------------------------------------------------------------------------------------------------
F = f'font-family:{TEXT}'
TBL = 'cellpadding="0" cellspacing="0" border="0" role="presentation"'
TS = 'border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt'


def s_line(text, size=12, colour=INK, lh=18, bold=False):
    return (f'<div style="{F};font-size:{size}px;line-height:{lh}px;mso-line-height-rule:exactly;color:{colour}'
            f'{";font-weight:bold" if bold else ""}">{text}</div>')


def s_link(href, text, colour=INK):
    return f'<a href="{href}" style="color:{colour};text-decoration:none"><span style="color:{colour};text-decoration:none">{esc(text)}</span></a>'


def s_quiet(text):
    return f'<span style="color:{INK_70}">{esc(text)}</span>'


def s_cols(cols):
    """A row of columns, each a list of lines, with a thin upright rule between them."""
    cells = []
    for i, lines in enumerate(cols):
        last = i == len(cols) - 1
        pad = f'padding:0 {0 if last else 14}px 0 {0 if i == 0 else 14}px'
        rule = f';border-left:1px solid {RULE}' if i else ''
        cells.append(f'<td valign="top" nowrap style="vertical-align:top;white-space:nowrap;{pad}{rule}">{"".join(lines)}</td>')
    return f'<table {TBL} style="{TS}"><tr>{"".join(cells)}</tr></table>'


def signature_parts():
    """(the signature with the emblem picture, the signature in text only, the text-only version as plain text)."""
    phone = s_link('tel:' + TEL, PHONE)
    web = s_link(URL, WEB)
    social = s_link(SOCIAL_URL, SOCIAL)
    gap = '&nbsp;&nbsp;&nbsp;'
    img = (f'<img src="{SIG_URL}/{SIG_LOGO}" width="{SIG_LOGO_W}" height="{SIG_LOGO_H}" alt="{SHORT}" border="0" '
           f'style="display:block;border:0;outline:none;text-decoration:none;width:{SIG_LOGO_W}px;height:{SIG_LOGO_H}px;'
           f'{F};font-size:12px;font-weight:bold;color:{INK}">')
    details = (s_line(esc(NAME), 15, INK, 20, True) + s_line(esc(TAGLINE), 12, INK_70)
               + f'<div style="font-size:6px;line-height:6px;mso-line-height-rule:exactly">&nbsp;</div>'
               + s_line(f'{phone}{gap}{s_quiet(PHONE_NOTE)}') + s_line(f'{web}{gap}{social}')
               + s_line(esc(f'{STREET}, {PLACE}')))
    picture = f"""<table {TBL} style="{TS}">
<tr><td valign="top" style="vertical-align:top;padding:0 16px 0 0"><a href="{URL}" style="text-decoration:none">{img}</a></td>
<td valign="top" style="vertical-align:top;padding:0 0 0 16px;border-left:1px solid {GOLD}">{details}</td></tr>
</table>"""
    head = s_line(esc(NAME), 17, INK, 22, True) + s_line(esc(TAGLINE), 12, INK_70)
    cols = [[s_line(phone), s_line(s_quiet(PHONE_NOTE))], [s_line(web), s_line(social)],
            [s_line(esc(STREET)), s_line(esc(PLACE))]]
    text = f"""<table {TBL} style="{TS}">
<tr><td style="padding:0 0 10px 0;border-bottom:1px solid {GOLD}">{head}</td></tr>
<tr><td style="padding:10px 0 0 0">{s_cols(cols)}</td></tr>
</table>"""
    plain = '\n'.join([NAME, TAGLINE, f'{PHONE} ({PHONE_NOTE.lower().replace("whatsapp", "WhatsApp")})', WEB,
                       f'{SOCIAL} on {SOCIAL_NOTE}', f'{STREET}, {PLACE}'])
    return picture, text, plain


def signature_file():
    """A plain page with the two signatures, for copying by hand."""
    picture, text, _ = signature_parts()
    note = f'font:14px/1.55 Arial,sans-serif;color:{INK_70};margin:0 0 12px;max-width:620px'
    return f"""<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Email signature, {NAME}</title></head>
<body style="margin:0;padding:32px;background:{mix(INK, WHITE, .05)}">
<p style="{note}">The easier way: open <a href="../email-signatures/index.html" style="color:{INK}">the signature page</a>, which has a copy button for each signature and the steps for each mail app.</p>
<p style="{note}"><b>With the emblem.</b> The picture loads from {SIG_URL.split('//')[1]}/, so it shows only once the website is live at {WEB}.</p>
<div style="background:#fff;padding:28px;display:inline-block;border-radius:8px">
<!-- Signature with the emblem: start -->
{picture}
<!-- Signature with the emblem: end -->
</div>
<p style="{note};margin-top:32px"><b>Text only.</b> Needs nothing from the website, so it works everywhere straight away.</p>
<div style="background:#fff;padding:28px;display:inline-block;border-radius:8px">
<!-- Text-only signature: start -->
{text}
<!-- Text-only signature: end -->
</div>
</body></html>"""


APPS = [
    ('Gmail', 'On a computer, open Gmail, click the cog, then <b>See all settings</b>. On the General tab, under Signature, click <b>Create new</b>, name it and paste. Under Signature defaults, choose it for new emails and for replies, then scroll down and click <b>Save changes</b>.'),
    ('Outlook (new) and Outlook on the web', 'Click the cog, then <b>Account</b> (or Accounts), then <b>Signatures</b>. Click New signature, name it and paste. Choose it for new messages and for replies, then click Save.'),
    ('Outlook (classic) for Windows', 'Click <b>File</b>, then Options, then Mail, then <b>Signatures</b>. Click New, name it and paste into the box. Choose it for new messages and for replies, then click OK.'),
    ('Apple Mail on a Mac', 'Open Mail, then <b>Settings</b>, then <b>Signatures</b>. Choose the account and click +. Untick <b>Always match my default message font</b>, then paste over the sample text.'),
    ('Mail on an iPhone or iPad', 'Email the signature to yourself from a computer. On the iPhone, open that email, touch and hold the signature, then Select All and Copy. Go to <b>Settings</b>, then Apps, then Mail, then <b>Signature</b> (on older iPhones: Settings, Mail, Signature) and paste. If the layout changes, shake the iPhone and tap <b>Undo</b> to keep the original formatting.'),
]


def copy_page():
    """email-signatures/index.html: every signature as it will look, with copy buttons. The previews show the emblem
    from img/ beside this page, so the page makes no outside requests; what is copied points at the website."""
    picture, text, plain = signature_parts()
    cards = ''
    for kind, label, sig in (('logo', 'With the emblem', picture), ('text', 'Text only', text)):
        local = sig.replace(f'{SIG_URL}/', 'img/')
        note = (f'The picture loads from {WEB}, so it shows only once the website is live there.' if kind == 'logo'
                else 'Needs nothing from the website. It works everywhere straight away.')
        cards += f"""
  <div class="sig"><p class="kind">{label} <span>{note}</span></p>
    <div class="mail">{local}</div>
    <template id="{SLUG}-{kind}">{sig}</template>
    <div class="acts"><button type="button" data-copy="{SLUG}-{kind}" data-text="{esc(plain)}">Copy signature</button><button type="button" class="ghost" data-code="{SLUG}-{kind}">Copy HTML code</button></div></div>"""
    blocks = f'\n<section aria-labelledby="{SLUG}"><h2 id="{SLUG}">{NAME}</h2>{cards}\n</section>'
    steps = ''.join(f'<details><summary>{n}</summary><p>{s}</p></details>' for n, s in APPS)
    # The page's own Archivo goes by another name, so the previews show each signature in the fonts a mail app has
    # (Arial for most readers, as Archivo is rarely installed), the way it will look when it arrives.
    fonts = fonts_css('../stationery/fonts/', {'Archivo': 'Archivo page', 'Archivo Condensed': 'Archivo page display'})
    page_font = TEXT.replace('Archivo', "'Archivo page'")
    page_display = DISPLAY.replace("'Archivo Condensed'", "'Archivo page display'")
    return f"""<!DOCTYPE html><html lang="en-ZA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Email signatures, {NAME}</title>
<link rel="icon" href="../favicon/favicon.ico">
<style>
{fonts}
* {{ box-sizing: border-box; }}
html {{ color-scheme: dark; }}
body {{ margin: 0; font: 400 16px/1.6 {page_font}; color: {BONE}; background: {INK}; -webkit-font-smoothing: antialiased; }}
main {{ max-width: 52rem; margin: 0 auto; padding: 3.5rem 1.25rem 5rem; }}
.top img {{ width: 11rem; height: auto; display: block; margin-bottom: 2.5rem; }}
h1, h2 {{ font-family: {page_display}; font-weight: 860; text-transform: uppercase; letter-spacing: -.004em; color: {BONE}; line-height: .86; margin: 0; }}
h1 {{ font-size: clamp(3rem, 9vw, 4.75rem); }}
.lead {{ margin: 1.1rem 0 0; max-width: 36rem; color: {BONE_75}; }}
section {{ margin-top: 3.25rem; padding-top: 2rem; border-top: 1px solid {LINE}; }}
h2 {{ font-size: 2.25rem; margin-bottom: 1.25rem; }}
.sig {{ background: {COAL}; border: 1px solid {LINE}; border-radius: 16px; overflow: hidden; margin-top: 1.25rem; }}
.kind {{ margin: 0; padding: 1rem 1.5rem 0; font-weight: 600; font-size: .95rem; color: {BONE}; }}
.kind span {{ font-weight: 400; color: {MUTE}; margin-left: .4rem; }}
.mail {{ margin: 1rem 1.5rem 0; padding: 1.6rem 1.75rem; background: #fff; color: {INK}; border-radius: 10px; overflow-x: auto; }}
.acts {{ display: flex; flex-wrap: wrap; gap: .5rem; padding: 1rem 1.5rem 1.25rem; }}
button {{ font: 600 .95rem/1 {page_font}; min-height: 2.75rem; padding: 0 1.3rem; border-radius: 999px; border: 1px solid {GOLD}; background: {GOLD}; color: {INK}; cursor: pointer; transition: background-color .2s, border-color .2s, color .2s, transform .1s; }}
button:hover {{ background: {GOLD_HI}; border-color: {GOLD_HI}; }}
button:active {{ transform: scale(.97); }}
button.ghost {{ background: transparent; border-color: {mix(BONE, COAL, .35)}; color: {BONE}; }}
button.ghost:hover {{ border-color: {BONE}; background: transparent; }}
button:focus-visible {{ outline: 2px solid {GOLD}; outline-offset: 3px; }}
button.done, button.ghost.done {{ background: {BONE}; border-color: {BONE}; color: {INK}; }}
.how {{ margin-top: 3.5rem; }}
.how > p {{ color: {BONE_75}; margin: .6rem 0 1.25rem; }}
details {{ border-bottom: 1px solid {LINE}; }}
summary {{ cursor: pointer; padding: .95rem 0; font-weight: 600; color: {BONE}; }}
summary:focus-visible {{ outline: 2px solid {GOLD}; outline-offset: 3px; }}
details p {{ margin: 0 0 1.1rem; color: {BONE_75}; }}
details b {{ color: {BONE}; }}
.note {{ margin-top: 2rem; font-size: .92rem; color: {MUTE}; }}
#status {{ position: fixed; left: 50%; bottom: 1.5rem; translate: -50% 1rem; opacity: 0; padding: .7rem 1.1rem; border-radius: 99px; background: {BONE}; color: {INK}; font-size: .95rem; transition: opacity .2s, translate .2s; pointer-events: none; }}
#status.on {{ opacity: 1; translate: -50% 0; }}
@media (prefers-reduced-motion: reduce) {{ * {{ transition: none !important; }} }}
</style></head><body><main>
<div class="top"><img src="../logo/{SLUG}-logo-fullcolour.svg" alt="{SHORT}" width="960" height="637"></div>
<h1>Email signatures</h1>
<p class="lead">Click <b>Copy signature</b>, then paste it into your mail app's signature settings. The steps for each app are at the bottom of the page.</p>
{blocks}
<section class="how" aria-labelledby="how">
  <h2 id="how">Where to paste it</h2>
  <p>Paste with Ctrl+V (Cmd+V on a Mac). Use Copy signature, not Copy HTML code, unless your app asks for code.</p>
  {steps}
  <p class="note">The version with the emblem loads the picture from {SIG_URL.split('//')[1]}/{SIG_LOGO}, which works once the website is live at {WEB}. Until then, use the text-only one. Some mail apps hide pictures until the reader allows them; the name and details still show, because they are text.</p>
</section>
</main>
<p id="status" role="status" aria-live="polite"></p>
<script>
const status = document.getElementById('status');
let timer;
function say(msg) {{ status.textContent = msg; status.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => status.classList.remove('on'), 2400); }}
function mark(b, text) {{ const was = b.textContent; b.textContent = text; b.classList.add('done'); setTimeout(() => {{ b.textContent = was; b.classList.remove('done'); }}, 1800); }}
// The fallback for browsers without the async clipboard: select the signature on the page and copy it, while the copy
// event hands over the real HTML (with the website's picture address) and the plain text.
function selectCopy(el, html, text) {{
  const onCopy = (e) => {{ e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', text); e.preventDefault(); }};
  document.addEventListener('copy', onCopy);
  const r = document.createRange(); r.selectNodeContents(el);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  let ok = false; try {{ ok = document.execCommand('copy'); }} catch (e) {{ ok = false; }}
  document.removeEventListener('copy', onCopy); s.removeAllRanges(); return ok;
}}
document.addEventListener('click', async (e) => {{
  const b = e.target.closest('button[data-copy], button[data-code]'); if (!b) return;
  const id = b.dataset.copy || b.dataset.code;
  const html = document.getElementById(id).innerHTML.trim();
  const shown = b.closest('.sig').querySelector('.mail');
  const text = b.dataset.text || shown.innerText;
  if (b.dataset.code) {{
    try {{ await navigator.clipboard.writeText(html); }} catch (err) {{ if (!selectCopy(shown, html, html)) {{ say('Copy did not work. Try another browser.'); return; }} }}
    mark(b, 'Copied'); say('HTML code copied'); return;
  }}
  try {{
    await navigator.clipboard.write([new ClipboardItem({{
      'text/html': new Blob([html], {{ type: 'text/html' }}),
      'text/plain': new Blob([text], {{ type: 'text/plain' }}) }})]);
  }} catch (err) {{
    if (!selectCopy(shown, html, text)) {{ say('Copy did not work. Select the signature and press Ctrl+C.'); return; }}
  }}
  mark(b, 'Copied'); say('Copied. Now paste it into your signature settings.');
}});
</script>
</body></html>"""


# ---------------------------------------------------------------------------------------------------------------------
# Previews for the portfolio
# ---------------------------------------------------------------------------------------------------------------------
def pdf_page_png(pdf, index, w, h, clip_mm=None):
    """One PDF page drawn at exactly w x h px (MuPDF), optionally cut to a box given in mm."""
    import pymupdf as fitz
    from PIL import Image
    pt = 72 / 25.4
    doc = fitz.open(pdf)
    page = doc[index]
    r = fitz.Rect(*(v * pt for v in clip_mm)) if clip_mm else page.rect
    pix = page.get_pixmap(matrix=fitz.Matrix(w / r.width, h / r.height), clip=r, alpha=False)
    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
    doc.close()
    return im if im.size == (w, h) else im.resize((w, h), Image.LANCZOS)


def make_previews():
    d = OUT / 'preview'
    d.mkdir(parents=True, exist_ok=True)
    card = STAT / f'business-card-{CARD}.pdf'
    pdf_page_png(card, 0, 1080, 600, (3, 3, 93, 53)).save(d / 'card-front.png', optimize=True)
    pdf_page_png(card, 1, 1080, 600, (3, 3, 93, 53)).save(d / 'card-back.png', optimize=True)
    pdf_page_png(STAT / 'letterhead.pdf', 0, 1240, 1754).save(d / 'letterhead.png', optimize=True)


# ---------------------------------------------------------------------------------------------------------------------
# The browser's share: everything Edge draws (the metallic logo, the PDFs, the palette and the signature pictures)
# ---------------------------------------------------------------------------------------------------------------------
def tmp_page(name, body, css=''):
    p = OUT / f'_{name}.html'
    p.write_text(f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:transparent}}{css}</style>'
                 f'</head><body>{body}</body></html>', encoding='utf8')
    return p


def browser_work():
    from playwright.sync_api import sync_playwright
    made = []
    with held():
        with sync_playwright() as pw:
            b = pw.chromium.launch(channel='msedge')

            def pdf(page, src, dst):
                page.goto(src.as_uri()); page.evaluate('document.fonts.ready'); page.wait_for_timeout(250)
                page.emulate_media(media='print')
                page.pdf(path=str(dst), print_background=True, prefer_css_page_size=True)
                page.emulate_media(media='screen')

            def wait_images(page):
                page.wait_for_function("[...document.images].every((i) => i.complete && i.naturalWidth > 0)")

            g = b.new_page(viewport={'width': 1200, 'height': 900})
            # The metallic logo and emblem: Edge draws the gradients (MuPDF cannot). The SVG is the source file as it is;
            # the PDF leaves out the soft shadow under the metal, which a PDF could only carry as a picture.
            logo_dir = OUT / 'logo'
            for kind, (box, src) in METAL.items():
                stem = logo_dir / f'{SLUG}-{kind}-fullcolour'
                shutil.copy(src, stem.with_suffix('.svg'))
                w, h = png_size(box)
                p = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
                t = tmp_page('metal', f'<img src="{stem.with_suffix(".svg").as_uri()}" style="display:block;width:{w}px;height:{h}px">')
                p.goto(t.as_uri()); wait_images(p)
                p.screenshot(path=str(stem.with_suffix('.png')), omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
                p.close()
                mm = PDF_MM[kind]
                hm = mm * box[3] / box[2]
                art = SHADOW.sub('', src.read_text(encoding='utf8'))
                art = re.sub(r'<svg\b[^>]*?\swidth="[^"]+"\s+height="[^"]+"', lambda m: m.group(0).split(' width=')[0], art, count=1)
                t = tmp_page('metal', art, f'@page{{size:{mm}mm {hm:.3f}mm;margin:0}}svg{{display:block;width:{mm}mm;height:{hm:.3f}mm}}')
                pdf(g, t, stem.with_suffix('.pdf'))
                exact(stem.with_suffix('.pdf'), stem.with_suffix('.pdf'), mm, hm)
                made.append(stem.name)

            # The signature picture: the metallic emblem on an ink tile, at twice its size in the mail.
            mbox = METAL['mark'][0]
            ew = 70
            t = tmp_page('tile', f'<div id="t" style="width:{SIG_LOGO_W}px;height:{SIG_LOGO_H}px;border-radius:9px;background:{INK};display:grid;place-items:center">'
                                 f'<img src="{(logo_dir / f"{SLUG}-mark-fullcolour.svg").as_uri()}" style="display:block;width:{ew}px;height:{ew * mbox[3] / mbox[2]:.2f}px;margin-top:1px"></div>')
            p = b.new_page(viewport={'width': 200, 'height': 200}, device_scale_factor=2)
            p.goto(t.as_uri()); wait_images(p)
            (OUT / 'email-signatures/img').mkdir(parents=True, exist_ok=True)
            p.locator('#t').screenshot(path=str(OUT / 'email-signatures/img' / SIG_LOGO), omit_background=True)
            p.close()
            SIG_SITE.mkdir(parents=True, exist_ok=True)
            shutil.copy(OUT / 'email-signatures/img' / SIG_LOGO, SIG_SITE / SIG_LOGO)

            # Portfolio pictures of the logo and the emblem: the metallic original on ink, its own ground.
            for kind, width in (('logo', 1440), ('mark', 820)):
                box = METAL[kind][0]
                h = width * box[3] / box[2]
                t = tmp_page('pre', f'<div style="width:2400px;height:1350px;background:{INK};display:grid;place-items:center">'
                                    f'<img src="{(logo_dir / f"{SLUG}-{kind}-fullcolour.svg").as_uri()}" style="display:block;width:{width}px;height:{h:.1f}px"></div>')
                p = b.new_page(viewport={'width': 2400, 'height': 1350}, device_scale_factor=1)
                p.goto(t.as_uri()); wait_images(p)
                (OUT / 'preview').mkdir(parents=True, exist_ok=True)
                p.screenshot(path=str(OUT / 'preview' / f'{kind}.png'))
                p.close()

            pdf(g, STAT / f'business-card-{CARD}.html', STAT / f'business-card-{CARD}.pdf')
            pdf(g, STAT / '_letterhead-blank.html', STAT / 'letterhead.pdf')

            pal = OUT / 'palette/_palette.html'
            s = b.new_page(viewport={'width': 1123, 'height': 794}, device_scale_factor=2)
            s.goto(pal.as_uri()); s.evaluate('document.fonts.ready'); s.wait_for_timeout(300)
            s.screenshot(path=str(OUT / 'palette/palette.png'))
            pdf(s, pal, OUT / 'palette/palette.pdf')

            # The main signature on white at twice its size, with 48 px of white round it (24 css px at 2x).
            picture = signature_parts()[0].replace(f'{SIG_URL}/', 'email-signatures/img/')
            t = tmp_page('sig', f'<div id="s" style="display:inline-block;padding:24px;background:#fff">{picture}</div>')
            s = b.new_page(viewport={'width': 900, 'height': 400}, device_scale_factor=2)
            s.goto(t.as_uri()); wait_images(s)
            s.locator('#s').screenshot(path=str(OUT / 'preview/signature.png'))
            b.close()
    for p in OUT.glob('_*.html'):
        p.unlink()
    return made


# ---------------------------------------------------------------------------------------------------------------------
# README
# ---------------------------------------------------------------------------------------------------------------------
def readme():
    colours = ''.join(f'| {n} | `{h}` | {u} |\n' for n, h, u in PALETTE + SUPPORT)
    host = SIG_URL.split('//')[1]
    return f"""# {NAME} design assets

The brand range in one place: the logo in every colourway, the palette, the icons, the business card, the letterhead,
the invoice, the quote and the email signatures. Everything is drawn from the academy's own logo, the colours of its
website and its typeface, Archivo, and is rebuilt with one command (see the end).

**The logo.** The academy's logo is metallic artwork: gold and silver gradients over clean vector shapes, with a
traced picture of a glove. It is kept as it is, as the full-colour logo for screens. For print, embroidery, small
sizes and light grounds there is now a flat logo, drawn from the same vector shapes with one solid colour each. Its
glove is the logo's own clean outline with the cuff and the thumb drawn in, not the traced picture, and where the glove
and the letters overlap the star, a small gap keeps the shapes apart, so the flat logo also works in one colour.

| Folder | What is in it | Use it for |
|---|---|---|
| `logo/` | The full logo (`{SLUG}-logo-*`) and the emblem alone (`{SLUG}-mark-*`): `fullcolour` (the metallic original), `gold-bone` (flat, for ink and dark grounds), `gold-ink` (flat, for white and light grounds), and one colour: `gold`, `ink`, `white` and `black`. Each as SVG, PDF and a 2400 px PNG on transparent. | The metallic logo on screens, on ink or dark photographs. The flat ones for anything printed, stitched, cut or engraved, and on white. Send printers, signwriters and embroiderers the flat PDF or SVG. |
| `palette/` | `palette.pdf` and `palette.png`: each colour with its hex, RGB and where it goes. | Briefing printers, signwriters and other designers. |
| `favicon/` | The website's own icons, copied as they are: `favicon.ico` (16, 32 and 48 px), `icon.png` and `apple-icon.png`, the home-screen icons at 192 and 512 px (`icon-*` and the Android `maskable-*`), and the app-store icons (`ios-app-store-1024.png`, `android-*`). | Any platform that asks for an icon. They are made by `scripts/build-icons.mjs`. |
| `stationery/` | The business card: `business-card-{CARD}.html`, the PDF with bleed, and each side as SVG with the text as outlines. `business-cards-print.pdf` and `business-cards-a4.pdf`. `letterhead.html` and `letterhead.pdf`. `invoice.html` and `quote.html`. `email-signature-{SLUG}.html`. `fonts/`. | Printing, letters, quotes and invoices, everyday mail. |
| `email-signatures/` | `index.html`: both signatures as they will look, with a copy button and the steps for each mail app. `img/` holds the signature picture. | Installing the signatures. |
| `preview/` | `card-front.png`, `card-back.png` (1080 x 600, cut to size), `letterhead.png` (1240 x 1754), `signature.png`, `logo.png` and `mark.png` (2400 x 1350, the metallic logo on ink). | The studio's portfolio. |

The metallic SVGs are the academy's own files (`public/brand/logo-full.svg` and `logo-mark.svg`) with their
gradients and soft shadow. Their PDFs leave the shadow out, so a printer still gets pure vector. Gradients print as
printed colour, not as metal: for print, use the flat logo, or ask the printer to run the gold parts in gold foil.
The BOXING lettering in the source artwork is traced, with slightly uneven edges that show only when it is very large.

## Colour

| Name | Hex | Use |
|---|---|---|
{colours}
The website's rule is a black canvas, bone text and one gold accent, with red and teal coming in with the photographs.
On paper the page is white and ink does the reading: quiet type is ink at 70 % (`{INK_70}`) and 60 % (`{INK_60}`), the
strengths the website gives ink type. The hex values are screen colours (RGB): ask the printer to match them to their
CMYK profile and send a proof, and to print the ink grounds as a rich black.

## Type

- **Archivo** (Regular, Medium and SemiBold) for everything you read.
- **Archivo Condensed Heavy** for names and titles, in capitals, the way the website sets its headlines (Archivo at
  62 % width and weight 860).

Archivo is the website's only typeface, free under the SIL Open Font License (`stationery/fonts/OFL-Archivo.txt`).
`stationery/fonts/Archivo-Variable.woff2` is a copy of the variable font the website ships (every weight and width);
the other files are fixed cuts of it, made by the build so that PDFs carry real fonts. The `.woff2` files are what the
HTML files use; the `.ttf` files are the same fonts to install on a computer (select them, right-click, Install). They
hold the Latin letters with accents, not every script.

## Business card

90 x 50 mm with 3 mm bleed, so each PDF page is 96 x 56 mm. Both sides are ink. Page 1 is the front (the flat logo
alone, gold and bone), page 2 the back (the name, the line, the emblem small in the corner and the details). All type
sits at least 5 mm inside the cut, and the SVGs carry the text as outlines, so no fonts are needed to print them.

- `business-cards-print.pdf` is for a print shop: each side on its own page with crop marks, and the trim and bleed set in the file.
- `business-cards-a4.pdf` prints ten to a sheet: a sheet of fronts and a sheet of backs. Print a test on plain paper at actual size (100 %), double-sided and turning on the long edge, and hold it to the light to check the backs line up. Then print on card of 350 gsm or more and cut on the marks.
- Both sides are a full flood of ink. Ask for a rich black and a proof; on uncoated card it prints soft and deep.
- The academy publishes no email address and its coaches are named without their own numbers, so there is one card, for the academy. To add a person, add them in `tools/design-assets.py` once the website publishes their details.

## Letterhead, invoice and quote

- `letterhead.pdf` is the blank A4 sheet for printing. To write a letter, open `letterhead.html` in Chrome or Edge, click the grey hints and type, then press **Print or save as PDF** (margins None, Background graphics on). The small marks in the left margin show the folds for a DL envelope and the punch.
- `invoice.html` and `quote.html` work the same way. The lines and the total add up as you type, and the browser keeps the page on that computer until you press **New invoice** or **New quote**.
- The **Payment details** box is empty on purpose. Type the bank details into it in the browser when you send one; they stay on that computer only. No bank details are kept in any of these files.

## Email signatures

There are two, both for the academy. Open `email-signatures/index.html` to copy them.

- **Text only** works everywhere straight away.
- **With the emblem** shows the emblem as a picture from `https://{host}/{SIG_LOGO}`. The picture is in the website's
  `public/brand/email/` folder, so it is published with the website. **It works only once the website is live at
  {WEB}**: that domain does not serve the site yet. Until then, use the text-only one.
- No header change is needed for the picture: files under `/brand/` skip the website's worker (`wrangler.jsonc`) and
  nothing on the site sends a `Cross-Origin-Resource-Policy` header. If one is ever added for every page, give
  `/brand/email/*` its own rule in `public/_headers` that first detaches the inherited header and then sets
  `Cross-Origin-Resource-Policy: cross-origin`.

## Rebuilding

```
python tools/design-assets.py
```

It needs Python with Pillow, PyMuPDF, fontTools (with brotli), skia-pathops and Playwright, and Microsoft Edge. The
brand, the academy and the signature hosting are the constants at the top of `tools/design-assets.py`: change them
there and rebuild, and every file follows. It also rewrites the signature picture in `public/brand/email/`. It reads
Archivo from the website's build folder (`.next/`) when it is there, and otherwise from the copy in
`stationery/fonts/`.

A Word letterhead is not included: python-docx was not installed when the range was built. Install it and add one if
the academy wants to write letters in Word.

Design work by Krafted.
"""


# ---------------------------------------------------------------------------------------------------------------------
# Checks: what must never ship
# ---------------------------------------------------------------------------------------------------------------------
def check():
    import pymupdf as fitz
    problems = []
    pt = 72 / 25.4
    for side in ('front', 'back'):
        s = (STAT / f'business-card-{CARD}-{side}.svg').read_text(encoding='utf8')
        if re.search(r'<(text|image)\b', s):
            problems.append(f'business-card-{CARD}-{side}.svg holds live text or a picture')
    doc = fitz.open(STAT / f'business-card-{CARD}.pdf')
    tol = .1     # mm: span boxes use the font's ascender, a hair above the letters themselves
    safe = fitz.Rect((3 + 5 - tol) * pt, (3 + 5 - tol) * pt, (96 - 8 + tol) * pt, (56 - 8 + tol) * pt)
    for page in doc:
        for blk in page.get_text('dict')['blocks']:
            for ln in blk.get('lines', []):
                for sp in ln['spans']:
                    if sp['text'].strip() and not safe.contains(fitz.Rect(sp['bbox'])):
                        problems.append(f'card: "{sp["text"]}" is closer than 5 mm to the trim')
    doc.close()
    for p in (OUT / 'logo').glob('*.svg'):
        s = p.read_text(encoding='utf8')
        if 'viewBox' not in s or re.search(r'<(text|image)\b', s):
            problems.append(f'{p.name}: no viewBox, or live text or a picture')
        if 'fullcolour' not in p.name and 'url(#' in s:
            problems.append(f'{p.name}: a flat logo with a gradient or other paint server')
    # V[A]T: the sales-tax abbreviation the brief rules out, written so that the word itself appears nowhere.
    rules = ((r'\bV[A]T\b', re.I, 'the sales-tax abbreviation'), ('\u2014', 0, 'an em dash'), ('\u2013', 0, 'an en dash'),
             ('\u00b7', 0, 'a middle dot'), (r'\b(account (no|number)|branch code|swift|iban)\b', re.I, 'a banking detail'),
             (r'[\w.+-]+@[\w-]+\.[\w.]+', 0, 'an email address'))
    for p in (p for p in OUT.rglob('*') if p.suffix in ('.html', '.md', '.svg')):
        s = p.read_text(encoding='utf8')
        for pattern, flags, what in rules:
            if p.suffix == '.svg' and what != 'a banking detail':
                continue
            if re.search(pattern, s, flags):
                problems.append(f'{p.relative_to(OUT)} holds {what}')
    text = (OUT / 'README.md').read_text(encoding='utf8')
    if '!' in text or not text.rstrip().endswith('Design work by Krafted.'):
        problems.append('README.md: an exclamation mark, or the last line is not the credit')
    if problems:
        raise SystemExit('Checks failed:\n  ' + '\n  '.join(problems))


# ---------------------------------------------------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------------------------------------------------
def main():
    STAT.mkdir(parents=True, exist_ok=True)
    for d in ('logo', 'palette', 'preview', 'email-signatures/img'):
        (OUT / d).mkdir(parents=True, exist_ok=True)
    print('browser lock:', 'shared' if held is not contextlib.nullcontext else 'none')
    make_fonts()
    make_flat_logos()
    make_favicons()
    files = {f'business-card-{CARD}.html': card_html(), 'letterhead.html': letterhead(),
             '_letterhead-blank.html': letterhead(True), 'invoice.html': sheet('invoice'), 'quote.html': sheet('quote'),
             f'email-signature-{SLUG}.html': signature_file()}
    for n, s in files.items():
        (STAT / n).write_text(s, encoding='utf8')
    (OUT / 'email-signatures/index.html').write_text(copy_page(), encoding='utf8')
    (OUT / 'palette/_palette.html').write_text(palette_html(), encoding='utf8')
    browser_work()
    (STAT / '_letterhead-blank.html').unlink()
    (OUT / 'palette/_palette.html').unlink()
    exact(STAT / 'letterhead.pdf', STAT / 'letterhead.pdf', 210, 297)
    exact(OUT / 'palette/palette.pdf', OUT / 'palette/palette.pdf', 297, 210)
    finish_card()
    print_pdfs()
    make_previews()
    (OUT / 'README.md').write_text(readme(), encoding='utf8')
    check()
    print(f'design-asset/ written ({sum(1 for p in OUT.rglob("*") if p.is_file())} files)')


if __name__ == '__main__':
    main()
