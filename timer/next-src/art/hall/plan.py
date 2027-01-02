"""Measures of the hall of windows, in metres. y is up and the hall stands around the origin. The first window is at -z, the doors
are opposite at +z. src/hall/place.ts repeats what the scene needs; tests/hall-place.test.ts compares the two."""
from __future__ import annotations

import math

# In the order of the menu; this is also their order in the picture of all windows.
WORLDS = ('castle', 'hoard', 'dive', 'larder', 'magpie', 'star', 'duel', 'angel', 'rider')
TILES = 4, 3                                 # columns and rows of that picture
TILE = 448, 963                              # points of one window
UPPER_TILE, ROSE_TILE, VAULT_TILE = 9, 10, 11

BAYS, RADIUS = 12, 16.0                      # middle of the hall to the face of the wall
STEP = math.tau / BAYS
SLOPE = math.tan(STEP / 2)
SILL, WIDE, HIGH = 1.1, 4.6, 9.89            # a window
SPRING = HIGH - WIDE * math.sqrt(3) / 2      # where its arch begins, above the sill
GLASS = 1.0                                  # how deep the glass lies behind the face of the wall

GALLERY = 13.15                              # its floor
RECESS = 1.4                                 # how far the upper wall stands back
UPPER_SILL, UPPER_WIDE = 14.5, 3.7
UPPER_HIGH = UPPER_WIDE * HIGH / WIDE
RIBS, CROWN, CROWN_RADIUS = 19.4, 34.0, 3.0  # where the vault begins, how high it goes, and its opening
GUARD_AT, GUARD_BASE, GUARD_TALL = 14.35, 1.75, 4.7
CANDLES_AT = 2.62, 1.25                      # beside every window: to the side, and in front of the wall

DOOR_WIDE, DOOR_SPRING, DOOR_TALL = 4.6, 6.816, 10.8
DOOR, FRONT, GROUND = 16.95, 18.6, -1.44     # z of the closed doors and of the front, height of the ground outside


def arch(wide: float, spring: float, grow: float = 0.0, steps: int = 20) -> list[tuple[float, float]]:
    """A pointed arch from its left foot over the point to its right foot; `grow` makes it larger on all sides."""
    half, reach = wide / 2 + grow, wide + grow
    top = math.sqrt(reach ** 2 - (wide / 2) ** 2)
    left = [(wide / 2 - reach * math.cos(a), spring + reach * math.sin(a)) for a in (math.atan2(top, wide / 2) * k / steps for k in range(steps + 1))]
    return [(-half, 0.0), *left, *[(-x, y) for x, y in reversed(left[:-1])], (half, 0.0)]
