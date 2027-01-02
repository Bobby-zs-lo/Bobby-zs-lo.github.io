"""All models of the world by name."""
from __future__ import annotations

from collections.abc import Callable
from functools import lru_cache

from rider import dragon, engines, forged, giants, horse, lion
from rider.skin import Piece, joined


@lru_cache
def _horse() -> horse.Body:
    return horse.body()


WHITE = (horse.hx('#aab4d8'), horse.hx('#ffffff'), horse.hx('#ffffff'))


def _bare_horse() -> list[Piece]:
    """The body that three mounts share: the warhorse, the greys before the chariot and the horse of starlight."""
    b = _horse()
    return [b.skin('skin', 'fur'), *horse.hooves(b, horse.HOOF, horse.GOLD), *horse.eyes(b, horse.hx('#0a0a18')), *horse.feathering(b, horse.PALE)]


MOUNTS: dict[str, Callable[[], list[Piece]]] = {
    'horse': _bare_horse,
    'warhorse': lambda: [*horse.hair(_horse(), WHITE), *horse.warhorse(_horse())],
    'grey': lambda: [*horse.hair(_horse(), WHITE, manes=100, tails=70, long=.42), *horse.harness(_horse())],
    'stars': lambda: horse.stars(_horse()),
    'steam': lambda: _forged(forged.iron_body(), 'iron', 'plain', forged.steam, forged.IRON2, forged.BRASS),
    'lion': lambda: (lambda b: [b.skin('skin', 'fur'), *lion.war(b)])(lion.body(False)),
    'lava': lambda: (lambda b: [b.skin('hide', 'lava'), *lion.lava(b)])(lion.body(True)),
    'mammoth': lambda: (lambda b: [b.skin('skin', 'fur'), *giants.mammoth(b)])(giants.mammoth_body()),
    'saurian': lambda: (lambda b: [b.skin('scale', 'scale'), *giants.saurian(b)])(giants.saurian_body()),
    'dragon': lambda: (lambda b: [b.skin('scale', 'scale'), *dragon.dragon(b)])(dragon.dragon_body()),
    'bike': engines.bike,
    'car': engines.car,
    'wooden': lambda: _forged(forged.oak_body(), 'wood', 'wood', forged.wooden, forged.OAK2, forged.LEAF),
}


def _forged(b: horse.Body, finish: str, kind: str, extra: Callable[[horse.Body], list[Piece]], tone: object, metal: object) -> list[Piece]:
    return [b.skin(finish, kind), *horse.hooves(b, tone, metal), *extra(b)]


def preview(name: str) -> tuple[tuple, tuple[float, float, float]]:
    return joined((MOUNTS['horse']() if name in ('warhorse', 'grey', 'stars') else []) + MOUNTS[name]()), {'car': (0, 1.1, .6), 'dragon': (0, 1.5, -1.2), 'bike': (0, .8, -.1), 'lion': (0, 1.5, -.3), 'lava': (0, 1.5, -.3), 'mammoth': (0, 1.7, .2), 'saurian': (0, 2.1, -.8)}.get(name, (0, 1.25, -.15))
