import {expect, it} from 'vitest';

import Drawable from '../../src/Drawable.js';
import Rectangle from '../../src/Rectangle.js';
import MockSkin from '../fixtures/MockSkin.ts';

/**
 * Returns a Rectangle-like object, with dimensions rounded to the given number
 * of digits.
 */
const snap = (value: number, decimals: number): number => {
    const rounded = Number(value.toFixed(decimals));
    return Object.is(rounded, -0) ? 0 : rounded;
};

const snapToNearest = (rect: Rectangle, decimals = 3): Record<string, number> => ({
    left: snap(rect.left, decimals),
    right: snap(rect.right, decimals),
    bottom: snap(rect.bottom, decimals),
    top: snap(rect.top, decimals)
});

const mockRenderer = (drawable: Drawable): {skinWasAltered: () => void} => ({
    skinWasAltered: () => {
        drawable._skinWasAltered();
    }
});

const makeDrawable = (): Drawable => {
    const drawable = new Drawable(null, {});
    drawable.skin = new MockSkin(0, mockRenderer(drawable));
    return drawable;
};

it('translate by position', () => {
    const expected = new Rectangle();
    const drawable = makeDrawable();
    drawable.skin.size = [200, 50];

    expected.initFromBounds(0, 200, -50, 0);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.updateProperties({position: [1, 2]});
    expected.initFromBounds(1, 201, -48, 2);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));
});

it('translate by costume center', () => {
    const expected = new Rectangle();
    const drawable = makeDrawable();
    drawable.skin.size = [200, 50];

    drawable.skin.rotationCenter = [1, 0];
    expected.initFromBounds(-1, 199, -50, 0);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.skin.rotationCenter = [0, -2];
    expected.initFromBounds(0, 200, -52, -2);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));
});

it('translate and rotate', () => {
    const expected = new Rectangle();
    const drawable = makeDrawable();
    drawable.skin.size = [200, 50];

    drawable.updateProperties({position: [1, 2], direction: 0});
    expected.initFromBounds(1, 51, 2, 202);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.updateProperties({direction: 180});
    expected.initFromBounds(-49, 1, -198, 2);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.skin.rotationCenter = [100, 25];
    drawable.updateProperties({direction: 270, position: [0, 0]});
    expected.initFromBounds(-100, 100, -25, 25);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.updateProperties({direction: 90});
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));
});

it('rotate by non-right-angles', () => {
    const expected = new Rectangle();
    const drawable = makeDrawable();
    drawable.skin.size = [10, 10];
    drawable.skin.rotationCenter = [5, 5];

    expected.initFromBounds(-5, 5, -5, 5);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.updateProperties({direction: 45});
    expected.initFromBounds(-7.071, 7.071, -7.071, 7.071);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));
});

it('scale', () => {
    const expected = new Rectangle();
    const drawable = makeDrawable();
    drawable.skin.size = [200, 50];

    drawable.updateProperties({scale: [100, 50]});
    expected.initFromBounds(0, 200, -25, 0);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.skin.rotationCenter = [0, 25];
    expected.initFromBounds(0, 200, -12.5, 12.5);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.skin.rotationCenter = [150, 50];
    drawable.updateProperties({scale: [50, 50]});
    expected.initFromBounds(-75, 25, 0, 25);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));
});

it('rotate and scale', () => {
    const expected = new Rectangle();
    const drawable = makeDrawable();
    drawable.skin.size = [100, 1000];

    drawable.skin.rotationCenter = [50, 50];
    expected.initFromBounds(-50, 50, -950, 50);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));

    drawable.updateProperties({scale: [40, 60]});
    drawable.skin.rotationCenter = [50, 50];
    expected.initFromBounds(-20, 20, -570, 30);
    expect(snapToNearest(drawable.getAABB())).toEqual(snapToNearest(expected));
});
