import Skin from '../../src/Skin.js';

/**
 * Minimal `Skin` implementation that only tracks its size and rotation center,
 * enough to exercise `Drawable` geometry.
 */
class MockSkin extends Skin {
    dimensions: number[] = [0, 0];

    override set size (dimensions: number[]) {
        this.dimensions = dimensions;
    }

    override get size (): number[] {
        return this.dimensions || [0, 0];
    }

    override set rotationCenter (center: number[]) {
        this._rotationCenter[0] = center[0]!;
        this._rotationCenter[1] = center[1]!;
        this.emitWasAltered();
    }

    override get rotationCenter (): number[] {
        return this._rotationCenter;
    }
}

export default MockSkin;
