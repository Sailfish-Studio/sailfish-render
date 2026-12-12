import {describe, expect, it} from 'vitest';

import {hsvToRgb, rgbToHsv} from '../../src/util/color-conversions.ts';

const colorsAlmostEqual = (found: ArrayLike<number>, wanted: ArrayLike<number>): void => {
    expect(found.length).toBe(wanted.length);
    for (let i = 0; i < found.length; i++) {
        // smallest meaningful difference -- detects changes in hue after rounding
        expect(Math.abs(found[i]! - wanted[i]!)).toBeLessThan(0.5 / 360);
    }
};

describe('color conversions', () => {
    it('converts RGB to HSV', () => {
        const dst = [0, 0, 0];
        colorsAlmostEqual(rgbToHsv([255, 255, 255], dst), [0, 0, 1]);
        colorsAlmostEqual(rgbToHsv([0, 0, 0], dst), [0, 0, 0]);
        colorsAlmostEqual(rgbToHsv([127, 127, 127], dst), [0, 0, 0.498]);
        colorsAlmostEqual(rgbToHsv([255, 255, 0], dst), [0.167, 1, 1]);
        colorsAlmostEqual(rgbToHsv([1, 0, 0], dst), [0, 1, 0.00392]);
    });

    it('converts HSV to RGB', () => {
        const dst = new Uint8ClampedArray(3);
        colorsAlmostEqual(hsvToRgb([0, 1, 1], dst), [255, 0, 0]);
        colorsAlmostEqual(hsvToRgb([1, 1, 1], dst), [255, 0, 0]); // hue of 1
        colorsAlmostEqual(hsvToRgb([0.5, 1, 1], dst), [0, 255, 255]);
        colorsAlmostEqual(hsvToRgb([1.5, 1, 1], dst), [0, 255, 255]); // hue of 1.5
        colorsAlmostEqual(hsvToRgb([0, 0, 0], dst), [0, 0, 0]);
        colorsAlmostEqual(hsvToRgb([0.5, 1, 0], dst), [0, 0, 0]);
        colorsAlmostEqual(hsvToRgb([0, 1, 0.00392], dst), [1, 0, 0]);
    });
});
