import assert from 'node:assert/strict';
import test from 'node:test';

import { Color } from '../src/app/model/color/color.model';
import { MATCHINGS } from '../src/app/model/matching/matching.model';
import { getClosestPaletteEntry, ImagePosition, reduceColor } from '../src/app/utils/utils';

const entry = (rgb: [number, number, number], enabled: boolean) => ({
    name: 'test',
    ref: 'T1',
    symbol: '!',
    prefix: 'T',
    enabled,
    color: new Color(rgb[0], rgb[1], rgb[2], 255),
});

const project = (entries: any[], dithering = false) => ({
    paletteConfiguration: { palettes: [{ name: 'Test', entries }] },
    matchingConfiguration: { matching: MATCHINGS.EUCLIDEAN },
    ditheringConfiguration: { enable: dithering, hardness: 100 },
}) as any;

const canvasWith = (data: number[]) => ({
    width: 1,
    height: 1,
    getContext: () => ({
        getImageData: () => ({ data: new Uint8ClampedArray(data) }),
    }),
}) as any;

test('getClosestPaletteEntry returns null when every palette entry is disabled', () => {
    const result = getClosestPaletteEntry(
        [{ entries: [entry([0, 0, 0], false)] }] as any,
        new Color(10, 20, 30, 255),
        MATCHINGS.EUCLIDEAN
    );
    assert.equal(result, null);
});

test('getClosestPaletteEntry ignores disabled entries', () => {
    const black = entry([0, 0, 0], false);
    const white = entry([255, 255, 255], true);
    const result = getClosestPaletteEntry(
        [{ entries: [black, white] }] as any,
        new Color(250, 250, 250, 255),
        MATCHINGS.EUCLIDEAN
    );
    assert.equal(result, white);
});

test('reduceColor keeps pixels and does not throw when no palette entry is enabled', () => {
    const data = [10, 20, 30, 255];
    const imageData = reduceColor(
        canvasWith(data),
        project([entry([0, 0, 0], false)]),
        new ImagePosition(0, 0, 1, 1)
    );
    assert.deepEqual(Array.from(imageData.data), data);
});

test('reduceColor still recolors when an enabled entry exists', () => {
    const data = [10, 20, 30, 255];
    const imageData = reduceColor(
        canvasWith(data),
        project([entry([0, 0, 0], true)]),
        new ImagePosition(0, 0, 1, 1)
    );
    assert.deepEqual(Array.from(imageData.data), [0, 0, 0, 255]);
});
