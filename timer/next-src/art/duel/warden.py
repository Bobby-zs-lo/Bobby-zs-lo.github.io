"""Vharok, the Warden of the Rift, an original monster: a horned giant of charred stone with four arms, a mask of bone and armour that breaks
plate by plate. Drawn about ten high, front is +z. Every function gives parts drawn around the joint they hang on (src/duel/warden.ts).
Its wings are skin and bones of the scene, because they bend."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import BRASS, Kit, basis, column, hoop, mirrored, plate, shield, spike, turn, unit
from geo import hx, mix
from hoard.kit import loft
from shapes import cut, sweep

IRON, IRON2, BONE, BONE2 = hx('#8a7cc0'), hx('#2c2450'), hx('#f0e2d2'), hx('#8a6a7a')
COAL, PLUM, HORN, HORN2, IVORY = hx('#2a2036'), hx('#2a0f3e'), hx('#4a3a52'), hx('#e8c8a8'), hx('#fff8ea')


def guard(w: float, h: float, bulge: float, studs: int = 0, n: int = 15, **form: float) -> Kit:
    """One plate of dark steel with a brass edge."""
    k, shape = Kit(), shield(w, h, bulge, **form)
    plate(k, shape, (IRON2, IRON), .055, .10, edge=BRASS, n=n)
    for i in range(studs):
        for s in (-1, 1):
            x, y, z = shape(np.array(s * .72), np.array(.14 + .24 * i))
            k['gold'].ball((float(x), float(y), float(z) + .04), .075, BRASS, 7, 5)
    return k


def trunk() -> Kit:
    """Chest, belly and hips under the armour. Origin at the hips."""
    k = Kit()
    column(k['flesh'], [(4.15, .6, .6, 0, .55), (3.85, 1.5, 1.05, 0, .35), (3.25, 2.15, 1.45, 0, .15), (2.4, 1.95, 1.42, 0, .10), (1.5, 1.30, 1.05, 0, .05), (.7, 1.10, .92), (-.1, 1.35, 1.0), (-.8, 1.1, .85), (-1.1, .4, .4)], COAL, 2.4, 44, 5)
    k['core'].ball((0, 2.75, 1.36), (.60, .66, .30), hx('#ffe2a0'), 20, 12)   # the core in its chest
    for i in range(6):                                                         # claws of brass around the core
        a = i * math.tau / 6 + .3
        d = np.array([math.sin(a), math.cos(a), 0])
        spike(k['gold'], np.array([0, 2.75, 1.40]) + d * .95, np.array([0, 2.75, 1.72]) + d * .32, .14, BRASS, bow=(d[0] * .1, d[1] * .1, .22))
    for s in (1, -1):
        k.put(guard(.95, 2.3, .35, point=.30, flare=.45, n=11), (s * .75, .35, -.85), turn(0, math.pi - s * .5))
    for i in range(7):                                                         # thorns down the back
        y = 3.9 - .55 * i
        spike(k['bone'], (0, y, -1.0 + .10 * abs(i - 2)), (0, y + .75, -2.1 + .16 * i), .26 - .02 * i, BONE2, BONE, (0, -.18, -.1))
    hoop(k['gold'], .42, 1.26, 1.02, .13, BRASS)
    return k


def collar(side: int) -> Kit:
    """A third of the standing collar: the middle or one side."""
    k, angles = Kit(), np.linspace(-2.4, 2.4, 7)
    for a in angles[2:5] if side == 0 else angles[5:] if side > 0 else angles[:2]:
        k.put(guard(.62, 1.05, .16, point=.55, ridge=.10, n=11), (math.sin(a) * 1.05, .75, math.cos(a) * .85), turn(-.55, a))
    return Kit().put(k, (0, 3.75, .45))


def trunk_plates() -> dict[str, Kit]:
    out = {'collar': collar(0), 'collar_left': collar(1), 'collar_right': collar(-1), 'skirt': Kit().put(guard(.85, 2.6, .35, 2, point=.30, flare=.30), (0, .25, .92))}
    for i in range(3):
        out[f'belly{i + 1}'] = Kit().put(guard(1.10 - .10 * i, .95, .45, point=.40), (0, 1.95 - .62 * i, 1.02 - .10 * i), turn(.06))
    for s, side in ((1, 'left'), (-1, 'right')):
        out[f'chest_{side}'] = Kit().put(guard(1.05, 1.75, .45, 2, point=.30, ridge=.10, n=19), (s * 1.12, 3.72, 1.18), turn(-.10, s * .42, s * -.16))
        out[f'skirt_{side}'] = Kit().put(guard(.85, 2.3, .35, 2, point=.30, flare=.35), (s * 1.18, .30, .45), turn(0, s * .95, s * .10))
    return out


def horn() -> Kit:
    """The left of the two great horns, that sweep out and forward."""
    k = Kit()
    path = [(.55, 1.05, -.25), (1.35, 1.55, -.55), (2.10, 2.35, -.25), (2.25, 3.25, .55), (1.75, 3.95, 1.35)]
    sweep(k['bone'], path, (.46, .42, .33, .21, .01), HORN, 11, 14, lambda t, ring: np.tile(mix(HORN, HORN2, t ** 1.2) * (1 - .35 * (math.sin(t * 75) > .55)), (len(ring), 1)))
    return k


def eye(x: float, y: float, z: float, w: float, a: float, s: int) -> Kit:
    """A burning eye in a dark socket."""
    k, e = Kit(), Kit()
    e['mane'].ball((0, 0, 0), (w * 1.35, w * .58, .12), COAL * .15, 14, 8)
    e['light'].ball((0, -.01, .08), (w * .95, w * .16, .09), hx('#ffd070'), 12, 6)
    return k.put(e, (s * x, y, z), basis((s * -a, 1, .1), (s * .65, .35, 1)))


def skull() -> Kit:
    """Head with a mask of bone. Origin at the neck, looks to +z."""
    k = Kit()
    loft(k['flesh'], [(-1.0, .45, .55, .55, .5), (-.4, .60, .95, .75, .55), (.3, .55, .90, .62, .42), (.9, .35, .62, .42, .25), (1.6, .18, .46, .30, .18)], COAL, 2.4, 28, 5)
    mask = [(-.20, .80, .84, .55, .10), (.30, .74, .92, .56, .12), (.80, .50, .64, .42, .12), (1.35, .32, .47, .29, .12), (1.85, .20, .36, .24, .16), (2.30, -.02, .17, .14, .22)]
    loft(k['bone'], mask, BONE, 2.6, 36, 6, lambda px, py, z: np.tile(BONE, (len(px), 1)) * (1 - .45 * np.clip(-py, 0, 1))[:, None] * (1 - .25 * np.clip(.2 - z, 0, 1)))
    for s in (-1, 1):
        k.put(eye(.47, .74, .88, .33, .55, s)).put(eye(.60, 1.02, .40, .20, .75, s))
        spike(k['bone'], (s * .20, .98, .95), (s * .98, 1.28, .60), .17, BONE, BONE, (0, .06, .16))  # brow
        k['mane'].ball((s * .15, .30, 1.98), (.055, .06, .16), COAL * .1, 8, 5)
        for i in range(5):                                                     # swept back like a frill
            spike(k['bone'], (s * (.80 - .03 * i), .95 - .27 * i, -.05 - .06 * i), (s * (1.95 + .10 * i), 1.75 - .62 * i, -1.5 + .1 * i), .15, HORN, HORN2, (s * .12, .10, .22))
        spike(k['bone'], (s * .82, .35, .30), (s * 1.25, -.35, .55), .22, BONE, BONE2, (s * .15, 0, .05))  # cheek
        for x, z, long, r in ((.66, .72, .40, .12), (.53, 1.22, .34, .11), (.33, 1.90, 1.0, .15), (.12, 2.12, .32, .09)):  # few and large teeth, one great fang on each side
            spike(k['bone'], (s * x, .14, z), (s * x * 1.04, .06 - long, z + .05), r, BONE, IVORY, (s * .07, 0, .03))
        for i, (x, y, z, h) in enumerate(((.42, 1.25, .35, .95), (.80, .95, .05, 1.0), (.95, .55, -.35, .9))):  # a crown of small horns
            spike(k['bone'], (s * x, y, z), (s * (x + .35 + .2 * i), y + h, z - .55), .17, HORN, HORN2, (s * .12, 0, -.1))
    k['flesh'].ball((0, -.42, .12), (.60, .62, .52), COAL * .6, 18, 10)        # throat, with fire deep inside
    k['core'].ball((0, -.34, .50), (.30, .24, .20), hx('#ff7a24'), 12, 8)
    spike(k['bone'], (0, .62, 1.45), (0, 1.35, 2.05), .16, BONE2, BONE, (0, -.06, .12))
    return k


def jaw() -> Kit:
    k = Kit()
    loft(k['flesh'], [(-.2, -.15, .70, .16, .30), (.5, -.20, .62, .12, .28), (1.2, -.18, .46, .10, .24), (1.7, -.10, .34, .10, .20), (1.92, -.06, .20, .06, .12)], COAL, 2.4, 22, 4)
    loft(k['bone'], [(.9, -.30, .48, .10, .26), (1.4, -.26, .44, .10, .24), (1.90, -.16, .33, .10, .22), (2.18, -.06, .18, .08, .14)], BONE, 2.4, 22, 4)
    for s in (-1, 1):
        for x, z, long, r in ((.54, .80, .34, .11), (.44, 1.28, .30, .10), (.30, 1.78, .78, .14), (.10, 2.02, .24, .08)):
            spike(k['bone'], (s * x, -.14, z), (s * x * 1.10, -.10 + long, z + .06), r, BONE, IVORY, (s * .08, 0, 0))
        spike(k['bone'], (s * .2, -.36, 1.7), (s * .28, -.95, 1.75), .13, BONE, BONE2)
    return k


def mane() -> Kit:
    """Dark flames from neck and shoulders. The scene lets them burn: the tip is bright."""
    k, rng = Kit(), np.random.default_rng(6)
    for _ in range(84):
        a, d = rng.uniform(-2.3, 2.3) + math.pi, rng.random()
        root = np.array([math.sin(a) * (.5 + 1.25 * d), .75 - 1.2 * d, math.cos(a) * (.55 + .55 * d) - .2])
        way = unit(np.array([math.sin(a) * .55, .75 - .5 * d, math.cos(a) * .7]) + rng.normal(0, .16, 3))
        long = rng.uniform(1.3, 3.1)
        tip = root + way * long + np.array([.10, .28, -.30]) * long
        spike(k['fire'], root, tip, rng.uniform(.18, .36), PLUM * .7, mix(PLUM, hx('#ff6a24'), .35 + .65 * rng.random()), np.array([0, .30, 0]) + rng.normal(0, .12, 3), 5, 2)
    return k


def claw(curl: float) -> Kit:
    """Hand with four clawed fingers and a thumb. It hangs down from the origin, palm to +z."""
    k = Kit()
    k['flesh'].ball((0, -.42, 0), (.52, .55, .30), COAL, 14, 9)
    for i in range(5):
        x, base = ((i - 1.5) * .27, -.80) if i < 4 else (.50, -.30)
        a = np.array([x, base, .05]); way, q = np.array([.10 * (i - 1.5) if i < 4 else .9, -1, .15]), a
        pts, bend = [a], .25
        for long in (.42, .36):
            bend += curl
            q = q + unit(np.array([way[0] * .5, -math.cos(bend), math.sin(bend)])) * long
            pts.append(q)
        sweep(k['flesh'], pts, (.155, .150, .125), COAL, 3, 8)
        bend += curl * .8
        spike(k['bone'], q, q + unit(np.array([way[0] * .4, -math.cos(bend), math.sin(bend)])) * .62, .125, BONE2, BONE, (0, -.05, -.05), 7)
        k.put(guard(.17, .42, .10, point=.4, ridge=.04, n=5), a + [0, .10, -.10], turn(0, math.pi) @ turn(-.2))
    return k


def arm() -> dict[str, Kit]:
    u, f = Kit(), Kit()
    column(u['flesh'], [(.35, .55, .55), (0, .78, .78), (-.8, .66, .70), (-1.7, .50, .52), (-2.3, .46, .46)], COAL, 2.2, 24, 4)
    column(f['flesh'], [(.35, .40, .40), (0, .55, .55), (-.7, .64, .62), (-1.6, .44, .44), (-2.2, .36, .36)], COAL, 2.2, 24, 4)
    spike(f['bone'], (0, .05, -.40), (0, .95, -1.25), .28, BONE2, BONE, (0, -.05, -.22))
    return {'upper': u, 'fore': f}


def wrist() -> Kit:
    k = Kit()
    for i, yaw in enumerate((0, 2.1, -2.1)):
        k.put(guard(.62, 1.75, .28, 2 if i == 0 else 0, point=.35, n=13), (math.sin(yaw) * .50, -.10, math.cos(yaw) * .50), turn(-.04, yaw))
    return k


def shoulder(i: int) -> Kit:
    """One of three layered plates on the left shoulder; the uppermost has thorns."""
    k, r = Kit(), 1.25 + .16 * (2 - i)
    plate(k, lambda u, v: (r * np.sin(-.35 + 1.75 * v) * (1 - .10 * u * u), r * np.cos(-.35 + 1.75 * v) * (1 - .10 * u * u) - .42 * i - .16 * (1 - np.abs(u)) * v, 1.18 * u * (1 - .22 * v) + .08), (IRON2, IRON), .065, .12, edge=BRASS, n=17)
    if i == 0:
        for z in (-.6, 0, .6):
            spike(k['bone'], (.15, r - .05, z), (.75, r + 1.15 - .3 * abs(z), z * 1.35), .22, BONE2, BONE, (-.08, .05, 0))
    return k


def leg() -> dict[str, Kit]:
    a, b, c = Kit(), Kit(), Kit()
    column(a['flesh'], [(.3, .80, .80), (-.4, .98, 1.0), (-1.4, .74, .78), (-2.2, .55, .60)], COAL, 2.2, 24, 4)
    column(b['flesh'], [(.4, .50, .50), (0, .62, .66), (-.8, .66, .72, 0, -.10), (-1.7, .42, .46), (-2.2, .44, .50)], COAL, 2.2, 24, 4)
    spike(b['bone'], (0, .10, .50), (0, .85, 1.45), .32, BONE2, BONE, (0, -.12, .12))
    c['flesh'].ball((0, -.10, .25), (.62, .42, .85), COAL, 14, 8)
    for x in (-.40, 0, .40):
        sweep(c['flesh'], [(x * .8, -.05, .6), (x * 1.25, -.05, 1.15), (x * 1.4, -.26, 1.45)], (.27, .25, .18), COAL, 3, 8)
        spike(c['bone'], (x * 1.4, -.20, 1.42), (x * 1.6, -.46, 2.05), .17, BONE2, BONE, (0, .10, .04))
    return {'thigh': a, 'shin': b, 'foot': c}


def rune_line(k: Kit, side: int, start: float, end: float) -> None:
    """Fire that runs along the blade: a wavering channel with small signs beside it."""
    n = cut(30, 12)
    y = np.linspace(start, end, n)
    sweep(k['core'], np.stack([np.full(n, side * .165), y, .12 + .07 * np.sin(y * 3.1)], -1), np.linspace(.026, .016, n), hx('#ffc860'), 1, 4)
    for i, q in enumerate(np.arange(start + .3, end - .1, .30)):
        z, h = -.16 + .04 * math.sin(i * 2.2), .10 + .05 * math.sin(i * 1.7)
        k['core'].box((side * .165, q, z), (.012, h * .6, .014), hx('#ff9a40'), bevel=.004)
        k['core'].box((side * .165, q + (.05 if i % 2 else -.04), z - .07), (.012, .013, .07), hx('#ff9a40'), bevel=.004)


BREAK = ((1.06, 3.9), (.70, 3.5), (.40, 3.95), (.05, 3.35), (-.20, 3.75), (-.55, 3.4))


def slab(k: Kit, outline: list[tuple[float, float]], edge: slice, runes: tuple[float, float]) -> None:
    """Flat piece of the great blade; outline as (depth, height)."""
    p, mid = np.array([(0, y, z) for z, y in outline], float), np.array([(0, y, z * .55 + .02) for z, y in outline])
    n = len(p)
    for s in (-1, 1):
        face, q = mid + [s * .16, 0, 0], [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        k['steel'].add(np.vstack([p, face]), [f[::-1] for f in q] if s > 0 else q, np.vstack([np.tile(hx('#fff0dc'), (n, 1)), np.tile(IRON, (n, 1))]))
        centre = face.mean(0)
        fan = [[n, i, (i + 1) % n] for i in range(n)]
        k['steel'].add(np.vstack([face, centre]), [f[::-1] for f in fan] if s > 0 else fan, mix(IRON2, IRON, .35))
        rune_line(k, s, *runes)
    line = np.array([(0, y, z) for z, y in outline[edge]], float)
    sweep(k['core'], line, np.full(len(line), .034), hx('#ffb050'), 3, 5)      # the cutting edge glows


def cleaver() -> dict[str, Kit]:
    """Its great blade in two halves: held at the origin, it points up and the edge faces +z."""
    low, tip = Kit(), Kit()
    low['steel'].tube((0, -1.9, 0), (0, .8, 0), .15, .17, IRON2, 10)
    for y in np.linspace(-1.7, .55, 6):
        low['gold'].torus((0, y, 0), .165, .045, BRASS, 12, 5)
    spike(low['bone'], (0, -1.9, 0), (0, -2.8, 0), .22, BONE2, BONE)
    slab(low, [(-.30, .7), (-.62, 1.1), (-.50, 2.2), (-.78, 2.5), *BREAK[::-1], (1.02, 2.8), (1.10, 1.5), (.45, .7)], slice(9, 12), (1.2, 3.3))
    slab(tip, [*BREAK, (-.86, 3.8), (-.60, 4.8), (-.95, 5.3), (-.55, 6.3), (.55, 7.4), (1.05, 6.2), (1.22, 4.6)], slice(10, 13), (3.9, 6.2))
    return {'cleaver': low, 'cleaver_tip': tip}


def bones() -> dict[str, Kit]:
    """Part by the name of the joint that carries it."""
    arms, legs = arm(), leg()
    left = {'upper': arms['upper'], 'fore': arms['fore'], 'low_upper': arms['upper'], 'low_fore': arms['fore'], 'low_hand': claw(.45), 'thigh': legs['thigh'], 'shin': legs['shin'], 'foot': legs['foot']}
    both = {f'{name}_{side}': k if side == 'left' else mirrored(k) for name, k in left.items() for side in ('left', 'right')}
    return {'trunk': trunk(), 'mane': mane(), 'skull': skull(), 'jaw': jaw(), 'hand_left': claw(.38), 'fist_left': claw(1.02), 'hand_right': mirrored(claw(.75)), **both}


def pieces() -> dict[str, Kit]:
    """What can break off, by its name in src/duel/story.ts."""
    out = {'brow': Kit().put(guard(.42, 1.0, .10, point=.5, ridge=.10, n=11), (0, 1.24, .62), turn(-1.05)), 'horn_left': horn(), 'horn_right': mirrored(horn()), **trunk_plates(), **cleaver()}
    for i in range(3):
        out |= {f'left{i + 1}': shoulder(i), f'right{i + 1}': mirrored(shoulder(i))}
    thigh = Kit().put(guard(.92, 1.7, .40, 2), (0, -.25, .72), turn(-.06))
    shin = Kit().put(guard(.70, 1.95, .32, 2, ridge=.20), (0, .10, .52), turn(-.02))
    for side in ('left', 'right'):
        out |= {f'{side}_wrist': wrist(), f'{side}_thigh': thigh, f'{side}_shin': shin}
    return out
