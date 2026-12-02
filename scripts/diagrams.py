"""Generates the vault's SVG diagrams. Geometry and curves are computed, not hand-drawn.
Colors use CSS variables with fallbacks: themed on the website, readable light figures in Obsidian."""
import math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'vault', 'Ground School', 'Diagrams')
os.makedirs(OUT, exist_ok=True)

C = dict(bg='var(--fig-bg, #ffffff)', ink='var(--fig-ink, #18232B)', muted='var(--fig-muted, #55656D)',
         line='var(--fig-line, #C5CFC9)', blue='var(--fig-blue, #1D5FA8)', mag='var(--fig-magenta, #A8236E)',
         green='var(--fig-green, #2F8A55)', yellow='var(--fig-yellow, #D9A21B)', red='var(--fig-red, #C0392B)',
         soft='var(--fig-soft, #EEF3EF)')
FONT = "font-family:B612,'Segoe UI',system-ui,sans-serif"

def svg(w, h, title, desc, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="t d" style="{FONT};max-width:100%;height:auto">'
            f'<title id="t">{title}</title><desc id="d">{desc}</desc>'
            f'<rect x="0" y="0" width="{w}" height="{h}" rx="10" style="fill:{C["bg"]}"/>{body}</svg>\n')

def text(x, y, s, size=13, fill=None, anchor='start', weight=400):
    return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" style="fill:{fill or C["ink"]};font-size:{size}px;font-weight:{weight}">{s}</text>'

def line(x1, y1, x2, y2, color, w=2, dash=None, cap='round'):
    d = f';stroke-dasharray:{dash}' if dash else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke:{color};stroke-width:{w};stroke-linecap:{cap}{d}"/>'

def arrow(x1, y1, x2, y2, color, w=2.5, head=9):
    ang = math.atan2(y2 - y1, x2 - x1)
    hx1 = x2 - head * math.cos(ang - 0.4); hy1 = y2 - head * math.sin(ang - 0.4)
    hx2 = x2 - head * math.cos(ang + 0.4); hy2 = y2 - head * math.sin(ang + 0.4)
    return (line(x1, y1, x2 - 0.6 * head * math.cos(ang), y2 - 0.6 * head * math.sin(ang), color, w)
            + f'<path d="M{x2:.1f},{y2:.1f} L{hx1:.1f},{hy1:.1f} L{hx2:.1f},{hy2:.1f} Z" style="fill:{color}"/>')

# ---------------------------------------------------------------- pitot-static
def pitot_static():
    b = []
    # airframe hint
    # pitot tube
    b.append(f'<rect x="40" y="62" width="120" height="16" rx="4" style="fill:{C["soft"]};stroke:{C["ink"]};stroke-width:1.5"/>')
    b.append(f'<rect x="34" y="64" width="8" height="12" rx="2" style="fill:{C["mag"]}"/>')
    b.append(f'<circle cx="110" cy="80" r="3" style="fill:{C["ink"]}"/>')
    b.append(text(30, 34, 'Pitot tube', 14, weight=700))
    b.append(text(30, 51, 'ram-air opening faces the wind', 11, C['muted']))
    b.append(text(104, 100, 'drain hole', 11, C['muted']))
    b.append(arrow(4, 70, 30, 70, C['mag'], 2, 7))
    # static port
    b.append(f'<circle cx="90" cy="200" r="7" style="fill:{C["bg"]};stroke:{C["blue"]};stroke-width:3"/>')
    b.append(text(30, 232, 'Static port', 14, weight=700))
    b.append(text(30, 249, 'flush with the skin; senses still air', 11, C['muted']))
    # lines
    b.append(line(160, 70, 430, 70, C['mag'], 4))
    b.append(line(97, 200, 330, 200, C['blue'], 4))
    b.append(line(330, 96, 330, 270, C['blue'], 4))
    for y in (96, 168, 270):
        b.append(line(330, y, 430, y, C['blue'], 4))
    # alternate static
    b.append(line(250, 200, 250, 280, C['blue'], 2, '5 5'))
    b.append(f'<rect x="232" y="280" width="36" height="16" rx="3" style="fill:{C["bg"]};stroke:{C["blue"]};stroke-width:1.5"/>')
    b.append(text(250, 312, 'alternate static', 11, C['muted'], 'middle'))
    b.append(text(250, 326, 'source (cabin air)', 11, C['muted'], 'middle'))
    # instruments
    inst = [(48, 'Airspeed indicator', 'pitot + static'), (140, 'Altimeter', 'static only'), (242, 'Vertical speed', 'static only')]
    for y, name, sub in inst:
        b.append(f'<rect x="430" y="{y}" width="190" height="60" rx="8" style="fill:{C["soft"]};stroke:{C["ink"]};stroke-width:1.5"/>')
        b.append(text(445, y + 26, name, 14, weight=700))
        b.append(text(445, y + 45, sub, 12, C['muted']))
    # legend
    b.append(line(430, 330, 460, 330, C['mag'], 4)); b.append(text(468, 334, 'ram (pitot) pressure', 12))
    b.append(line(430, 352, 460, 352, C['blue'], 4)); b.append(text(468, 356, 'static pressure', 12))
    return svg(640, 372, 'Pitot-static system',
               'The pitot tube feeds ram pressure only to the airspeed indicator. The static port feeds static pressure to the airspeed indicator, altimeter, and vertical speed indicator. An alternate static source can replace the static port with cabin air.',
               ''.join(b))

# ---------------------------------------------------------------- airspeed indicator
def asi():
    cx, cy, R = 330, 210, 150
    smin, smax = 30, 200
    def ang(s):  # degrees clockwise from 12 o'clock
        return -150 + (s - smin) / (smax - smin) * 300
    def pt(s, r):
        a = math.radians(ang(s))
        return cx + r * math.sin(a), cy - r * math.cos(a)
    def arc(s1, s2, r, color, w):
        x1, y1 = pt(s1, r); x2, y2 = pt(s2, r)
        large = 1 if ang(s2) - ang(s1) > 180 else 0
        return f'<path d="M{x1:.1f},{y1:.1f} A{r},{r} 0 {large} 1 {x2:.1f},{y2:.1f}" style="fill:none;stroke:{color};stroke-width:{w};stroke-linecap:butt"/>'
    V = dict(VS0=40, VS1=48, VFE=85, VNO=129, VNE=163)
    b = [f'<circle cx="{cx}" cy="{cy}" r="{R + 8}" style="fill:#2B3338"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{R}" style="fill:#151B1F"/>']
    b.append(arc(V['VS0'], V['VFE'], R - 34, '#F4F6F5', 9))
    b.append(arc(V['VS1'], V['VNO'], R - 20, '#2FA65A', 11))
    b.append(arc(V['VNO'], V['VNE'], R - 20, '#E8B21E', 11))
    x1, y1 = pt(V['VNE'], R - 30); x2, y2 = pt(V['VNE'], R - 8)
    b.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke:#E0392B;stroke-width:5"/>')
    for s in range(40, 201, 10):
        r1 = R - (14 if s % 20 == 0 else 9)
        xa, ya = pt(s, R - 2); xb, yb = pt(s, r1)
        b.append(f'<line x1="{xa:.1f}" y1="{ya:.1f}" x2="{xb:.1f}" y2="{yb:.1f}" style="stroke:#F4F6F5;stroke-width:{2 if s % 20 == 0 else 1}"/>')
        if s % 20 == 0:
            xt, yt = pt(s, R - 56)
            b.append(f'<text x="{xt:.1f}" y="{yt + 5:.1f}" text-anchor="middle" style="fill:#F4F6F5;font-size:15px;font-weight:700">{s}</text>')
    b.append(f'<text x="{cx}" y="{cy + 52}" text-anchor="middle" style="fill:#AEB8BD;font-size:12px">KNOTS</text>')
    # needle at 110
    nx, ny = pt(110, R - 40)
    b.append(f'<line x1="{cx}" y1="{cy}" x2="{nx:.1f}" y2="{ny:.1f}" style="stroke:#F4F6F5;stroke-width:4;stroke-linecap:round"/>')
    b.append(f'<circle cx="{cx}" cy="{cy}" r="7" style="fill:#AEB8BD"/>')
    # labels placed just outside the bezel at each speed's angle
    labs = [('S0', V['VS0'], 'stall, landing config', R - 34, 0), ('S1', V['VS1'], 'stall, clean', R - 20, 0),
            ('FE', V['VFE'], 'max flaps extended', R - 34, 0), ('NO', V['VNO'], 'max structural cruising', R - 20, 0),
            ('NE', V['VNE'], 'never exceed', R - 20, 0)]
    nudge = {'S0': (0, 14), 'S1': (0, -10), 'FE': (0, 0), 'NO': (0, 0), 'NE': (0, 0)}
    for sub, sp, desc, r, _ in labs:
        px, py = pt(sp, r)
        ox, oy = pt(sp, R + 26)
        dx, dy = nudge[sub]
        ox += dx; oy += dy
        right = ang(sp) > 0
        anchor = 'start' if right else 'end'
        tx = ox + (6 if right else -6)
        b.append(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{ox:.1f}" y2="{oy:.1f}" style="stroke:{C["muted"]};stroke-width:1"/>')
        b.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3" style="fill:{C["mag"]}"/>')
        b.append(f'<text x="{tx:.1f}" y="{oy - 2:.1f}" text-anchor="{anchor}" style="fill:{C["ink"]};font-size:14px;font-weight:700">V<tspan baseline-shift="sub" style="font-size:10px">{sub}</tspan> {sp} kt</text>')
        b.append(f'<text x="{tx:.1f}" y="{oy + 14:.1f}" text-anchor="{anchor}" style="fill:{C["muted"]};font-size:11.5px">{desc}</text>')
    # legend bands
    lg = [('#F4F6F5', 'White arc: flap range'), ('#2FA65A', 'Green arc: normal'), ('#E8B21E', 'Yellow arc: smooth air only'), ('#E0392B', 'Red line: never exceed')]
    for i, (col, s) in enumerate(lg):
        x = 40 + (i % 2) * 230; y = 420 + (i // 2) * 22
        b.append(f'<rect x="{x}" y="{y - 10}" width="22" height="10" rx="2" style="fill:{col};stroke:{C["line"]};stroke-width:1"/>')
        b.append(text(x + 30, y, s, 12.5))
    b.append(text(40, 478, 'VA is not marked: find it in the handbook or on a placard.', 12, C['ink'], weight=700))
    b.append(text(40, 496, 'Fictional trainer. Your airplane has its own numbers.', 11, C['muted']))
    return svg(660, 512, 'Airspeed indicator markings',
               'An airspeed indicator for a fictional trainer. White arc from VS0 40 knots to VFE 85 knots. Green arc from VS1 48 knots to VNO 129 knots. Yellow arc from VNO 129 to VNE 163 knots. Red line at VNE 163 knots. VA is not marked.',
               ''.join(b))

# ---------------------------------------------------------------- angle of attack
def aoa():
    panels = [('Climbing', 7), ('Level', 0), ('Sinking', -6)]
    pitch = 10
    W, H = 660, 300
    b = []
    for i, (name, path) in enumerate(panels):
        ox = 20 + i * 215; cx, cy = ox + 118, 150
        b.append(f'<rect x="{ox}" y="40" width="200" height="220" rx="8" style="fill:{C["soft"]}"/>')
        b.append(text(cx, 66, name, 15, anchor='middle', weight=700))
        b.append(line(ox + 10, cy, ox + 190, cy, C['line'], 1.5, '6 5'))
        b.append(text(ox + 186, cy - 6, 'horizon', 10, C['muted'], 'end'))
        # airfoil rotated by pitch (SVG rotate is clockwise, so negative for nose-up; nose points left)
        foil = (f'M{-55},0 C{-55},-8 {-41},-12 {-20},-11 C{8},-9 {35},-4 {58},0 '
                f'C{35},2 {8},3 {-20},4 C{-41},5 {-55},4 {-55},0 Z')
        b.append(f'<g transform="translate({cx},{cy}) rotate({pitch})"><path d="{foil}" style="fill:{C["bg"]};stroke:{C["ink"]};stroke-width:2"/>'
                 f'<line x1="-88" y1="0" x2="66" y2="0" style="stroke:{C["ink"]};stroke-width:1.2;stroke-dasharray:3 3"/></g>')
        # flight path: airplane moving left. path angle positive = climbing => direction up-left
        a = math.radians(path)
        fx, fy = cx - 95 * math.cos(a), cy - 95 * math.sin(a)
        # relative wind: comes from the direction of travel, toward the wing
        rx0, ry0 = cx - 100 * math.cos(a), cy - 100 * math.sin(a) + 40
        rx1, ry1 = cx - 30 * math.cos(a), cy - 30 * math.sin(a) + 40
        b.append(arrow(rx0, ry0, rx1, ry1, C['blue'], 2.5))
        b.append(text(rx0 + 4, ry0 + 20, 'relative wind', 11, C['blue']))
        b.append(arrow(cx + 20 * math.cos(a), cy + 20 * math.sin(a) - 46, cx - 60 * math.cos(a), cy - 60 * math.sin(a) - 46, C['muted'], 2))
        b.append(text(cx + 30, cy - 52 - 30 * math.sin(a), 'flight path', 11, C['muted']))
        # AOA arc at the leading edge between chord and relative-wind direction
        le_x, le_y = cx - 55 * math.cos(math.radians(pitch)), cy - 55 * math.sin(math.radians(pitch))
        r = 30
        a1 = math.radians(180 + pitch)        # chord direction (forward)
        a2 = math.radians(180 + path)         # relative wind comes from here
        x1, y1 = le_x + r * math.cos(a1), le_y + r * math.sin(a1)
        x2, y2 = le_x + r * math.cos(a2), le_y + r * math.sin(a2)
        b.append(line(le_x, le_y, le_x + (r + 6) * math.cos(a2), le_y + (r + 6) * math.sin(a2), C['blue'], 1.6, '3 3'))
        sweep = 0 if pitch > path else 1
        b.append(f'<path d="M{le_x:.1f},{le_y:.1f} L{x1:.1f},{y1:.1f} A{r},{r} 0 0 {sweep} {x2:.1f},{y2:.1f} Z" style="fill:{C["mag"]};fill-opacity:0.25;stroke:{C["mag"]};stroke-width:2.5"/>')
        aoa_v = pitch - path
        b.append(text(cx, 234, f'pitch {pitch}°  ·  path {path:+d}°', 12, C['muted'], 'middle'))
        b.append(text(cx, 252, f'angle of attack {aoa_v}°', 14, C['mag'], 'middle', 700))
    b.append(text(20, 26, 'Same pitch attitude (10° nose up), three different angles of attack', 14, weight=700))
    b.append(text(20, 286, 'Dashed line through the wing = chord line. Angles are exaggerated for clarity; wing incidence ignored.', 11, C['muted']))
    return svg(W, H, 'Angle of attack versus pitch attitude',
               'Three wings all at 10 degrees nose-up pitch. Climbing on a 7-degree path gives an angle of attack of 3 degrees. Level flight gives 10 degrees. Sinking on a 6-degree descending path gives 16 degrees.',
               ''.join(b))

# ---------------------------------------------------------------- lift curve
def lift_curve():
    W, H = 620, 370
    x0, y0, x1, y1 = 70, 280, 580, 40
    amax, cmax = 24, 1.8
    X = lambda a: x0 + a / amax * (x1 - x0)
    Y = lambda c: y0 - c / cmax * (y0 - y1)
    def cl(a):  # illustrative: linear, rounded peak near 16°, then a smooth sharp drop
        if a <= 13: return 0.1 * a + 0.15
        pk = 16.2; top = 1.45 + 0.1 * (pk - 13) - 0.0156 * (pk - 13) ** 2
        if a <= pk: return 1.45 + 0.1 * (a - 13) - 0.0156 * (a - 13) ** 2
        return 0.95 + (top - 0.95) * math.exp(-((a - pk) / 2.6) ** 2)
    pts = [(X(a / 4), Y(cl(a / 4))) for a in range(0, int(amax * 4) + 1)]
    b = []
    peak_a = max(range(0, 97), key=lambda k: cl(k / 4)) / 4
    b.append(f'<rect x="{X(peak_a):.1f}" y="{y1}" width="{x1 - X(peak_a):.1f}" height="{y0 - y1}" style="fill:var(--fig-red-soft, #F7E3E0)"/>')
    b.append(text(X(peak_a) + 12, Y(0.55), 'stalled:', 12, C['red'], weight=700))
    b.append(text(X(peak_a) + 12, Y(0.55) + 16, 'airflow separates,', 12, C['red']))
    b.append(text(X(peak_a) + 12, Y(0.55) + 32, 'lift drops', 12, C['red']))
    b.append(line(x0, y0, x1, y0, C['ink'], 1.5)); b.append(line(x0, y0, x0, y1, C['ink'], 1.5))
    for a in range(0, 25, 4):
        b.append(line(X(a), y0, X(a), y0 + 5, C['ink'], 1)); b.append(text(X(a), y0 + 20, f'{a}°', 12, C['muted'], 'middle'))
    b.append(text((x0 + x1) / 2, y0 + 44, 'Angle of attack', 13, anchor='middle', weight=700))
    b.append(f'<text x="22" y="{(y0 + y1) / 2}" transform="rotate(-90 22 {(y0 + y1) / 2})" text-anchor="middle" style="fill:{C["ink"]};font-size:13px;font-weight:700">Lift coefficient</text>')
    b.append('<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" style="fill:none;stroke:{C["blue"]};stroke-width:3.5"/>')
    px, py = X(peak_a), Y(cl(peak_a))
    b.append(line(px, py, px, y0, C['mag'], 2, '5 4'))
    b.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="5" style="fill:{C["mag"]}"/>')
    b.append(text(px - 8, py - 14, 'critical angle of attack', 13, C['mag'], 'end', 700))
    b.append(text(X(2), Y(1.25), 'more angle of attack,', 12, C['muted']))
    b.append(text(X(2), Y(1.25) + 16, 'more lift', 12, C['muted']))
    b.append(text(x0, 356, 'Illustrative curve. Typical critical angles are about 16°–20°, depending on the wing (PHAK 5-25).', 11, C['muted']))
    return svg(W, H, 'Lift coefficient versus angle of attack',
               'Lift rises steadily as angle of attack increases, peaks at the critical angle of attack (about 16 degrees on this illustrative curve), then drops sharply as the wing stalls.',
               ''.join(b))

# ---------------------------------------------------------------- load factor
def load_factor():
    W, H = 620, 360
    x0, y0, x1, y1 = 70, 300, 580, 40
    bmax, nmax = 80, 6
    X = lambda bk: x0 + bk / bmax * (x1 - x0)
    Y = lambda n: y0 - n / nmax * (y0 - y1)
    n = lambda bk: 1 / math.cos(math.radians(bk))
    b = []
    for g in range(0, 7):
        b.append(line(x0, Y(g), x1, Y(g), C['line'], 1)); b.append(text(x0 - 10, Y(g) + 4, f'{g}', 12, C['muted'], 'end'))
    for bk in range(0, 81, 10):
        b.append(text(X(bk), y0 + 20, f'{bk}°', 12, C['muted'], 'middle'))
    b.append(line(x0, y0, x1, y0, C['ink'], 1.5)); b.append(line(x0, y0, x0, y1, C['ink'], 1.5))
    b.append(text((x0 + x1) / 2, y0 + 44, 'Bank angle (coordinated, level turn)', 13, anchor='middle', weight=700))
    b.append(f'<text x="24" y="{(y0 + y1) / 2}" transform="rotate(-90 24 {(y0 + y1) / 2})" text-anchor="middle" style="fill:{C["ink"]};font-size:13px;font-weight:700">Multiplier</text>')
    lf = [(X(k / 2), Y(n(k / 2))) for k in range(0, 161)]
    sv = [(X(k / 2), Y(math.sqrt(n(k / 2)))) for k in range(0, 161)]
    b.append('<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in lf) + f'" style="fill:none;stroke:{C["mag"]};stroke-width:3.5"/>')
    b.append('<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in sv) + f'" style="fill:none;stroke:{C["blue"]};stroke-width:3;stroke-dasharray:8 5"/>')
    for bk in (30, 45, 60):
        g = n(bk); s = math.sqrt(g)
        b.append(f'<circle cx="{X(bk):.1f}" cy="{Y(g):.1f}" r="5" style="fill:{C["mag"]}"/>')
        b.append(text(X(bk) - 6, Y(g) - 12, f'{g:.2f} G', 12.5, C['mag'], 'end', 700))
        b.append(f'<circle cx="{X(bk):.1f}" cy="{Y(s):.1f}" r="4" style="fill:{C["blue"]}"/>')
        b.append(text(X(bk) + 6, Y(s) + 18, f'×{s:.2f}', 12, C['blue'], 'start', 700))
    b.append(text(X(80) - 4, Y(n(80)) + 4, f'{n(80):.2f} G at 80°', 12, C['mag'], 'end', 700))
    b.append(line(x0 + 10, 62, x0 + 40, 62, C['mag'], 3.5)); b.append(text(x0 + 48, 66, 'Load factor (G) = 1 ÷ cos(bank)', 13))
    b.append(line(x0 + 10, 84, x0 + 40, 84, C['blue'], 3, '8 5')); b.append(text(x0 + 48, 88, 'Stall speed multiplier = √(load factor)', 13))
    return svg(W, H, 'Load factor and stall speed versus bank angle',
               'Load factor in a coordinated level turn: 1.15 G at 30 degrees, 1.41 G at 45 degrees, 2 G at 60 degrees, rising to 5.76 G at 80 degrees. Stall speed rises by the square root: times 1.07 at 30 degrees, 1.19 at 45 degrees, 1.41 at 60 degrees.',
               ''.join(b))

for name, fn in [('pitot-static-system', pitot_static), ('airspeed-indicator', asi), ('angle-of-attack', aoa), ('lift-curve', lift_curve), ('load-factor', load_factor)]:
    with open(os.path.join(OUT, name + '.svg'), 'w') as f:
        f.write(fn())
    print('wrote', name)
