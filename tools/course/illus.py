# Flat brand illustrations (SVG, no text) for the Work at Height course. viewBox 0 0 600 600.
NAVY = "#0E2F56"; DEEP = "#081B33"; GRN = "#22B38F"; AMB = "#F5A623"; LIGHT = "#F3F6F9"
STEEL = "#9AA9B8"; SKIN = "#E0A878"; VEST = "#F28C28"; RED = "#D64545"; WHITE = "#FFFFFF"; LINE = "#C9D3DE"

def svg(body, label, bg=None):
    b = f'<rect width="600" height="600" rx="36" fill="{bg}"/>' if bg else ''
    return (f'<svg class="ill" aria-label="{label}" viewBox="0 0 600 600" width="600" height="600" '
            f'xmlns="http://www.w3.org/2000/svg">{b}{body}</svg>')

def worker(x, y, s=1.0, harness=False, arm_up=False):
    """Standing worker, feet at (x, y)."""
    def S(v): return v * s
    g = [f'<g transform="translate({x},{y}) scale({s})">']
    g.append(f'<rect x="-22" y="-60" width="16" height="60" rx="7" fill="{NAVY}"/>')
    g.append(f'<rect x="6" y="-60" width="16" height="60" rx="7" fill="{NAVY}"/>')
    g.append(f'<rect x="-26" y="-6" width="22" height="10" rx="4" fill="{DEEP}"/><rect x="4" y="-6" width="22" height="10" rx="4" fill="{DEEP}"/>')
    g.append(f'<rect x="-28" y="-132" width="56" height="78" rx="16" fill="{VEST}"/>')
    g.append(f'<rect x="-28" y="-104" width="56" height="8" fill="{WHITE}" opacity=".85"/>')
    if harness:
        g.append(f'<path d="M-24 -128 L18 -60 M24 -128 L-18 -60" stroke="{DEEP}" stroke-width="6"/>')
        g.append(f'<path d="M-26 -62 H26" stroke="{DEEP}" stroke-width="6"/>')
        g.append(f'<circle cx="0" cy="-124" r="7" fill="none" stroke="{AMB}" stroke-width="5"/>')
    if arm_up:
        g.append(f'<rect x="20" y="-176" width="14" height="60" rx="7" fill="{VEST}" transform="rotate(20 27 -120)"/>')
    else:
        g.append(f'<rect x="24" y="-128" width="14" height="58" rx="7" fill="{VEST}"/>')
    g.append(f'<rect x="-38" y="-128" width="14" height="58" rx="7" fill="{VEST}"/>')
    g.append(f'<circle cx="0" cy="-156" r="22" fill="{SKIN}"/>')
    g.append(f'<path d="M-26 -160 A26 24 0 0 1 26 -160 Z" fill="{WHITE}"/><rect x="-30" y="-162" width="60" height="7" rx="3" fill="{WHITE}"/>')
    g.append('</g>')
    return ''.join(g)

def ground(y=540, c=LINE):
    return f'<rect x="20" y="{y}" width="560" height="14" rx="7" fill="{c}"/>'

def ladder():
    # wall, ladder at 75 degrees, 1:4 marks
    b = [f'<rect x="440" y="60" width="40" height="480" fill="{STEEL}"/>', ground()]
    x0, y0, x1, y1 = 330, 540, 440, 100  # base -> top (rise 440, run 110 = 1:4)
    b.append(f'<line x1="{x0-14}" y1="{y0}" x2="{x1-14}" y2="{y1-40}" stroke="{AMB}" stroke-width="12" stroke-linecap="round"/>')
    b.append(f'<line x1="{x0+14}" y1="{y0}" x2="{x1+14}" y2="{y1-40}" stroke="{AMB}" stroke-width="12" stroke-linecap="round"/>')
    for k in range(1, 12):
        t = k / 12
        xa = x0 - 14 + (x1 - x0) * t; ya = y0 + (y1 - 40 - y0) * t
        b.append(f'<line x1="{xa}" y1="{ya}" x2="{xa+28}" y2="{ya}" stroke="{AMB}" stroke-width="7"/>')
    b.append(f'<rect x="420" y="96" width="90" height="12" fill="{NAVY}"/>')  # landing
    b.append(f'<path d="M110 540 V100" stroke="{GRN}" stroke-width="6" stroke-dasharray="14 10"/>')
    b.append(f'<path d="M96 100 H124 M96 540 H124" stroke="{GRN}" stroke-width="6"/>')
    b.append(f'<path d="M330 580 H440" stroke="{GRN}" stroke-width="6"/><path d="M330 568 V592 M440 568 V592" stroke="{GRN}" stroke-width="6"/>')
    b.append(f'<path d="M290 540 A40 40 0 0 1 300 505" fill="none" stroke="{NAVY}" stroke-width="5"/>')
    return svg(''.join(b), 'Leaning ladder set at 1 out for every 4 up, extending above the landing')

def scaffold():
    b = [ground()]
    for x in (120, 300, 480):
        b.append(f'<rect x="{x-6}" y="40" width="12" height="500" fill="{STEEL}"/><rect x="{x-24}" y="532" width="48" height="10" fill="{NAVY}"/>')
    for y in (330, 140):
        b.append(f'<rect x="110" y="{y}" width="380" height="16" fill="{AMB}"/>')  # platform
        b.append(f'<rect x="110" y="{y-90}" width="380" height="8" fill="{GRN}"/>')  # top rail
        b.append(f'<rect x="110" y="{y-46}" width="380" height="8" fill="{GRN}"/>')  # mid rail
        b.append(f'<rect x="110" y="{y-18}" width="380" height="18" fill="{NAVY}"/>')  # toe board
    b.append(f'<path d="M120 540 L300 346 M300 540 L480 346 M120 330 L300 156" stroke="{STEEL}" stroke-width="7"/>')
    b.append(worker(390, 312, 0.95))
    b.append(f'<rect x="196" y="230" width="70" height="56" rx="8" fill="{GRN}"/><path d="M212 258 l14 14 l26 -28" stroke="{WHITE}" stroke-width="8" fill="none"/>')
    return svg(''.join(b), 'Scaffold with top guardrail, intermediate guardrail, toe boards and a green tag')

def tower():
    b = [ground()]
    b.append(f'<rect x="200" y="170" width="12" height="340" fill="{STEEL}"/><rect x="388" y="170" width="12" height="340" fill="{STEEL}"/>')
    for y in (510, 400, 290):
        b.append(f'<rect x="200" y="{y}" width="200" height="8" fill="{STEEL}"/>')
    b.append(f'<path d="M206 510 L394 400 M206 400 L394 290" stroke="{STEEL}" stroke-width="6"/>')
    b.append(f'<path d="M200 470 L110 530 M400 470 L490 530" stroke="{NAVY}" stroke-width="10" stroke-linecap="round"/>')
    for x in (206, 394, 110, 490):
        b.append(f'<circle cx="{x}" cy="532" r="12" fill="{DEEP}"/>')
    b.append(f'<rect x="196" y="270" width="208" height="16" fill="{AMB}"/>')
    b.append(f'<rect x="196" y="178" width="208" height="8" fill="{GRN}"/><rect x="196" y="222" width="208" height="8" fill="{GRN}"/>')
    b.append(worker(300, 270, 0.9, arm_up=True))
    return svg(''.join(b), 'Mobile access tower with outriggers, locked castors and full guardrails')

def mewp():
    b = [ground()]
    b.append(f'<rect x="90" y="450" width="220" height="70" rx="14" fill="{AMB}"/>')
    for x in (130, 270):
        b.append(f'<circle cx="{x}" cy="522" r="22" fill="{DEEP}"/>')
    b.append(f'<path d="M200 450 L300 300 L430 210" stroke="{NAVY}" stroke-width="26" stroke-linecap="round" fill="none"/>')
    b.append(f'<circle cx="300" cy="300" r="18" fill="{STEEL}"/>')
    b.append(f'<rect x="400" y="200" width="150" height="16" fill="{STEEL}"/>')
    b.append(f'<rect x="400" y="132" width="150" height="10" fill="{GRN}"/><rect x="400" y="166" width="150" height="10" fill="{GRN}"/>')
    b.append(f'<rect x="400" y="132" width="10" height="84" fill="{GRN}"/><rect x="540" y="132" width="10" height="84" fill="{GRN}"/>')
    b.append(worker(470, 200, 0.75, harness=True))
    b.append(f'<path d="M470 105 Q500 150 420 200" stroke="{AMB}" stroke-width="5" fill="none"/>')
    b.append(worker(70, 540, 0.75))
    return svg(''.join(b), 'Boom-type MEWP with operator in a harness and a trained ground person')

def abc():
    b = [f'<rect x="60" y="60" width="480" height="40" fill="{STEEL}"/>', ground()]
    b.append(f'<rect x="280" y="96" width="40" height="30" rx="6" fill="{NAVY}"/><circle cx="300" cy="140" r="16" fill="none" stroke="{AMB}" stroke-width="8"/>')
    b.append(f'<path d="M300 156 C300 210 300 240 300 290" stroke="{AMB}" stroke-width="9" fill="none"/>')
    b.append(f'<rect x="288" y="200" width="24" height="44" rx="6" fill="{NAVY}"/>')
    b.append(worker(300, 540, 1.3, harness=True))
    return svg(''.join(b), 'Fall arrest system: anchorage above the worker, full body harness and energy-absorbing lanyard')

def clearance():
    b = [f'<rect x="40" y="70" width="220" height="30" fill="{STEEL}"/>', ground(560)]
    b.append(f'<circle cx="150" cy="112" r="12" fill="none" stroke="{AMB}" stroke-width="6"/>')
    b.append(f'<path d="M150 124 V250" stroke="{AMB}" stroke-width="8"/><rect x="138" y="250" width="24" height="90" rx="6" fill="{NAVY}"/>')
    b.append(worker(150, 520, 1.0, harness=True))
    cols = [(100, 250, AMB), (250, 340, NAVY), (340, 480, VEST), (480, 560, GRN)]
    for (y0, y1, c) in cols:
        b.append(f'<rect x="360" y="{y0}" width="60" height="{y1-y0-6}" rx="8" fill="{c}"/>')
    b.append(f'<path d="M470 100 V560" stroke="{DEEP}" stroke-width="6"/><path d="M455 100 H485 M455 560 H485" stroke="{DEEP}" stroke-width="6"/>')
    return svg(''.join(b), 'Fall clearance below the anchor: lanyard length, absorber deployment, body height and safety margin')

def swing():
    b = [f'<rect x="200" y="60" width="200" height="30" fill="{STEEL}"/>', ground()]
    b.append(f'<circle cx="300" cy="100" r="12" fill="none" stroke="{AMB}" stroke-width="6"/>')
    b.append(f'<path d="M300 112 L120 330" stroke="{AMB}" stroke-width="6" stroke-dasharray="14 10"/>')
    b.append(f'<path d="M300 112 L300 380" stroke="{AMB}" stroke-width="6"/>')
    b.append(f'<path d="M120 330 A280 280 0 0 0 300 392" fill="none" stroke="{RED}" stroke-width="6" stroke-dasharray="6 10"/>')
    b.append(f'<rect x="470" y="200" width="70" height="340" fill="{NAVY}"/>')
    b.append(worker(120, 470, 0.8, harness=True))
    b.append(worker(300, 560, 0.8, harness=True))
    b.append(f'<path d="M520 160 l20 -36 l20 36 z" fill="{RED}"/>')
    return svg(''.join(b), 'Swing fall: a worker far to the side of the anchor swings into structures when arrested')

def falling():
    b = [ground()]
    b.append(f'<rect x="60" y="150" width="300" height="16" fill="{AMB}"/><rect x="60" y="136" width="300" height="14" fill="{NAVY}"/>')
    b.append(f'<rect x="60" y="80" width="300" height="8" fill="{GRN}"/>')
    b.append(worker(160, 136, 0.7))
    b.append(f'<g transform="rotate(30 300 280)"><rect x="285" y="250" width="20" height="70" rx="6" fill="{STEEL}"/><rect x="275" y="240" width="40" height="22" rx="6" fill="{DEEP}"/></g>')
    b.append(f'<path d="M300 180 V230" stroke="{RED}" stroke-width="5" stroke-dasharray="8 8"/>')
    for x in (230, 330, 430, 530):
        b.append(f'<path d="M{x} 540 l18 -70 l18 70 z" fill="{VEST}"/><rect x="{x+6}" y="500" width="24" height="8" fill="{WHITE}"/>')
    b.append(f'<rect x="230" y="482" width="320" height="8" fill="{RED}"/>')
    return svg(''.join(b), 'Exclusion zone below work at height protects people from falling objects')

def opening():
    b = [f'<path d="M40 380 L300 300 L560 380 L300 460 Z" fill="{LINE}"/>']
    b.append(f'<path d="M230 360 L330 330 L410 360 L310 392 Z" fill="{AMB}"/>')
    b.append(f'<path d="M248 360 L330 336 M268 368 L352 342 M288 376 L372 350" stroke="{DEEP}" stroke-width="6"/>')
    for (x, y) in ((140, 350), (460, 350), (300, 420)):
        b.append(f'<rect x="{x-6}" y="{y-110}" width="12" height="110" fill="{STEEL}"/>')
    b.append(f'<path d="M140 270 L300 310 L460 270" stroke="{GRN}" stroke-width="10" fill="none"/>')
    b.append(worker(470, 520, 0.9))
    return svg(''.join(b), 'Floor opening protected by a secured, marked cover and barriers')

def rescue():
    b = [f'<rect x="60" y="60" width="480" height="30" fill="{STEEL}"/>', ground()]
    b.append(f'<path d="M200 90 V230" stroke="{AMB}" stroke-width="7"/>')
    b.append(f'<g transform="rotate(-8 200 400)">{worker(200, 420, 0.95, harness=True)}</g>')
    b.append(f'<rect x="360" y="440" width="170" height="60" rx="12" fill="{AMB}"/><circle cx="390" cy="508" r="18" fill="{DEEP}"/><circle cx="500" cy="508" r="18" fill="{DEEP}"/>')
    b.append(f'<path d="M440 440 L330 290" stroke="{NAVY}" stroke-width="20" stroke-linecap="round"/>')
    b.append(f'<rect x="250" y="250" width="110" height="14" fill="{STEEL}"/><rect x="250" y="196" width="110" height="8" fill="{GRN}"/>')
    b.append(worker(310, 250, 0.7, arm_up=True))
    b.append(f'<circle cx="520" cy="130" r="40" fill="{RED}"/><path d="M520 108 V152 M498 130 H542" stroke="{WHITE}" stroke-width="12"/>')
    return svg(''.join(b), 'Planned rescue of a suspended worker using a MEWP')

def pyramid():
    b = []
    rows = [("M300 70 L380 210 L220 210 Z", GRN), ("M220 222 L380 222 L460 362 L140 362 Z", NAVY), ("M140 374 L460 374 L540 514 L60 514 Z", AMB)]
    for d, c in rows:
        b.append(f'<path d="{d}" fill="{c}"/>')
    b.append(f'<path d="M300 110 V180 M268 150 l32 32 l32 -32" stroke="{WHITE}" stroke-width="10" fill="none" stroke-linecap="round"/>')
    b.append(f'<rect x="250" y="270" width="100" height="50" rx="10" fill="none" stroke="{WHITE}" stroke-width="10"/>')
    b.append(f'<path d="M200 430 H400 M200 470 H400 M240 410 V490 M300 410 V490 M360 410 V490" stroke="{DEEP}" stroke-width="7"/>')
    return svg(''.join(b), 'Hierarchy for work at height: avoid, prevent, minimise')

def permit():
    b = [f'<rect x="150" y="70" width="300" height="440" rx="20" fill="{WHITE}" stroke="{LINE}" stroke-width="6"/>',
         f'<rect x="230" y="50" width="140" height="50" rx="12" fill="{NAVY}"/>']
    for k in range(5):
        y = 150 + k * 66
        b.append(f'<rect x="190" y="{y}" width="34" height="34" rx="6" fill="{GRN}"/><path d="M198 {y+17} l9 9 l17 -19" stroke="{WHITE}" stroke-width="6" fill="none"/>')
        b.append(f'<rect x="240" y="{y+8}" width="{170 - (k%2)*40}" height="16" rx="8" fill="{LINE}"/>')
    b.append(f'<path d="M300 480 q30 -40 60 0 t60 0" stroke="{NAVY}" stroke-width="6" fill="none"/>')
    return svg(''.join(b), 'Permit to work with checked controls and signature')

def fall_hero():
    b = [f'<rect x="300" y="60" width="240" height="480" fill="{NAVY}"/>', ground()]
    for y in (140, 260, 380):
        b.append(f'<rect x="320" y="{y}" width="60" height="70" fill="{STEEL}" opacity=".5"/><rect x="420" y="{y}" width="60" height="70" fill="{STEEL}" opacity=".5"/>')
    b.append(f'<rect x="180" y="200" width="160" height="14" fill="{AMB}"/><rect x="180" y="130" width="160" height="8" fill="{GRN}"/><rect x="180" y="166" width="160" height="8" fill="{GRN}"/><rect x="180" y="130" width="8" height="84" fill="{GRN}"/>')
    b.append(worker(250, 200, 0.85, harness=True))
    b.append(f'<path d="M250 96 Q300 60 330 90" stroke="{AMB}" stroke-width="5" fill="none"/>')
    b.append(f'<path d="M60 540 L60 300 L130 300" stroke="{STEEL}" stroke-width="10" fill="none"/>')
    return svg(''.join(b), 'Worker protected by guardrails and a harness at height')

ALL = dict(ladder=ladder, scaffold=scaffold, tower=tower, mewp=mewp, abc=abc, clearance=clearance, swing=swing,
           falling=falling, opening=opening, rescue=rescue, pyramid=pyramid, permit=permit, hero=fall_hero)
