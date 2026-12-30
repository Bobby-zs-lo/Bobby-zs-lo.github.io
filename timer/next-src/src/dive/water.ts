// The sea of The Dive: where it begins and ends, and its waves.

/** Heights of the sea and of its floor; art/dive/spire.py knows them too. */
export const SURFACE = 9.2, FLOOR = -12.4;
/** Here the sea is cut open towards the viewer. */
export const CUT = 3.4;
/** The middle of the spire. */
export const MID = -1.5;

/** Waves as [along x, along z, speed, height, begin]; dive/scene/sea.ts adds them up. */
export const WAVES = [[0.9, 0.35, 0.9, 0.13, 0], [1.9, -0.8, 1.4, 0.08, 1.3], [3.7, 1.9, 2.1, 0.05, 0.6]] as const;
