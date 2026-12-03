import { describe, it, expect } from 'vitest';
import { blend } from '@mui/system';

import {
  recomposeColor,
  hexToRgb,
  rgbToHex,
  hslToRgb,
  darken,
  decomposeColor,
  emphasize,
  alpha,
  getContrastRatio,
  getLuminance,
  lighten,
  colorChannel,
} from '@mui/system/colorManipulator';

describe('utils/colorManipulator', () => {
  describe('recomposeColor', () => {
    it('converts a decomposed rgb color object to a string', () => {
      expect(
        recomposeColor({
          type: 'rgb',
          values: [255, 255, 255],
        }),
      ).to.equal('rgb(255, 255, 255)');
    });

    it('converts a decomposed rgba color object to a string', () => {
      expect(
        recomposeColor({
          type: 'rgba',
          values: [255, 255, 255, 0.5],
        }),
      ).to.equal('rgba(255, 255, 255, 0.5)');
    });

    it('converts a decomposed CSS4 color object to a string', () => {
      expect(
        recomposeColor({
          type: 'color',
          colorSpace: 'display-p3',
          values: [0.5, 0.3, 0.2],
        }),
      ).to.equal('color(display-p3 0.5 0.3 0.2)');
    });

    it('converts a decomposed alpha CSS4 color object to a string', () => {
      expect(
        recomposeColor({
          type: 'color',
          colorSpace: 'display-p3',
          values: [0.5, 0.3, 0.2, 0.4],
        }),
      ).to.equal('color(display-p3 0.5 0.3 0.2 /0.4)');
    });

    it('converts a decomposed hsl color object to a string', () => {
      expect(
        recomposeColor({
          type: 'hsl',
          values: [100, 50, 25],
        }),
      ).to.equal('hsl(100, 50%, 25%)');
    });

    it('converts a decomposed hsla color object to a string', () => {
      expect(
        recomposeColor({
          type: 'hsla',
          values: [100, 50, 25, 0.5],
        }),
      ).to.equal('hsla(100, 50%, 25%, 0.5)');
    });

    it('does not modify the decomposed hsl color object', () => {
      const color = { type: 'hsl', values: [100, 50, 25] };

      expect(recomposeColor(color)).to.equal('hsl(100, 50%, 25%)');
      expect(recomposeColor(color)).to.equal('hsl(100, 50%, 25%)');
      expect(color.values).to.deep.equal([100, 50, 25]);
    });
  });

  describe('hexToRgb', () => {
    it('converts a short hex color to an rgb color', () => {
      expect(hexToRgb('#9f3')).to.equal('rgb(153, 255, 51)');
    });

    it('converts a long hex color to an rgb color', () => {
      expect(hexToRgb('#a94fd3')).to.equal('rgb(169, 79, 211)');
    });

    it('converts a long alpha hex color to an argb color', () => {
      expect(hexToRgb('#111111f8')).to.equal('rgba(17, 17, 17, 0.973)');
    });
  });

  describe('rgbToHex', () => {
    it('converts an rgb color to a hex color', () => {
      expect(rgbToHex('rgb(169, 79, 211)')).to.equal('#a94fd3');
    });

    it('converts an rgba color to a hex color', () => {
      expect(rgbToHex('rgba(169, 79, 211, 1)')).to.equal('#a94fd3ff');
    });

    it('idempotent', () => {
      expect(rgbToHex('#A94FD3')).to.equal('#A94FD3');
    });

    it('rounds decimal channel values', () => {
      expect(rgbToHex('rgb(127.5, 79.2, 210.8)')).to.equal('#804fd3');
      expect(rgbToHex('rgba(169, 79, 211, 1.5)')).to.equal('#a94fd3ff');
    });

    it('clamps channel values to the 0 - 255 range', () => {
      expect(rgbToHex('rgb(300, -20, 211)')).to.equal('#ff00d3');
    });
  });

  describe('hslToRgb', () => {
    it('converts an hsl color to an rgb color', () => {
      expect(hslToRgb('hsl(281, 60%, 57%)')).to.equal('rgb(169, 80, 211)');
    });

    it('converts an hsla color to an rgba color', () => {
      expect(hslToRgb('hsla(281, 60%, 57%, 0.5)')).to.equal('rgba(169, 80, 211, 0.5)');
    });

    it('allow to convert values only', () => {
      expect(hslToRgb(decomposeColor('hsl(281, 60%, 57%)'))).to.equal('rgb(169, 80, 211)');
    });

    it('wraps negative hues', () => {
      expect(hslToRgb('hsl(-240, 100%, 50%)')).to.equal('rgb(0, 255, 0)');
      expect(hslToRgb('hsla(-480, 100%, 50%, 0.5)')).to.equal('rgba(0, 0, 255, 0.5)');
    });
  });

  describe('decomposeColor', () => {
    it('converts an rgb color string to an object with `type` and `value` keys', () => {
      const { type, values } = decomposeColor('rgb(255, 255, 255)');
      expect(type).to.equal('rgb');
      expect(values).to.deep.equal([255, 255, 255]);
    });

    it('converts an rgba color string to an object with `type` and `value` keys', () => {
      const { type, values } = decomposeColor('rgba(255, 255, 255, 0.5)');
      expect(type).to.equal('rgba');
      expect(values).to.deep.equal([255, 255, 255, 0.5]);
    });

    it('converts an hsl color string to an object with `type` and `value` keys', () => {
      const { type, values } = decomposeColor('hsl(100, 50%, 25%)');
      expect(type).to.equal('hsl');
      expect(values).to.deep.equal([100, 50, 25]);
    });

    it('converts an hsla color string to an object with `type` and `value` keys', () => {
      const { type, values } = decomposeColor('hsla(100, 50%, 25%, 0.5)');
      expect(type).to.equal('hsla');
      expect(values).to.deep.equal([100, 50, 25, 0.5]);
    });

    it('converts a space-separated rgb color string', () => {
      const { type, values } = decomposeColor('rgb(255 255 255)');
      expect(type).to.equal('rgb');
      expect(values).to.deep.equal([255, 255, 255]);
    });

    it('converts a space-separated rgb color string with an alpha value', () => {
      const { type, values } = decomposeColor('rgb(255 255 255 / 0.5)');
      expect(type).to.equal('rgba');
      expect(values).to.deep.equal([255, 255, 255, 0.5]);
    });

    it('converts a space-separated hsl color string', () => {
      const { type, values } = decomposeColor('hsl(100deg 50% 25%)');
      expect(type).to.equal('hsl');
      expect(values).to.deep.equal([100, 50, 25]);
    });

    it('converts a space-separated hsl color string with an alpha value', () => {
      const { type, values } = decomposeColor('hsl(100 50% 25% / 0.5)');
      expect(type).to.equal('hsla');
      expect(values).to.deep.equal([100, 50, 25, 0.5]);
    });

    it('converts a percentage alpha value to a number', () => {
      expect(decomposeColor('rgb(255 255 255 / 50%)').values).to.deep.equal([255, 255, 255, 0.5]);
      expect(decomposeColor('rgba(255, 255, 255, 50%)').values).to.deep.equal([255, 255, 255, 0.5]);
    });

    it('converts CSS4 color with color space display-3', () => {
      const { type, values, colorSpace } = decomposeColor('color(display-p3 0 1 0)');
      expect(type).to.equal('color');
      expect(colorSpace).to.equal('display-p3');
      expect(values).to.deep.equal([0, 1, 0]);
    });

    it('converts an alpha CSS4 color with color space display-3', () => {
      const { type, values, colorSpace } = decomposeColor('color(display-p3 0 1 0 /0.4)');
      expect(type).to.equal('color');
      expect(colorSpace).to.equal('display-p3');
      expect(values).to.deep.equal([0, 1, 0, 0.4]);
    });

    it('converts an alpha CSS4 color with spaces around the slash', () => {
      const { type, values, colorSpace } = decomposeColor('color(display-p3 0 1 0 / 0.4)');
      expect(type).to.equal('color');
      expect(colorSpace).to.equal('display-p3');
      expect(values).to.deep.equal([0, 1, 0, 0.4]);
    });

    it('should throw error with inexistent color color space', () => {
      const decomposeWithError = () => decomposeColor('color(foo 0 1 0)');
      expect(decomposeWithError).to.throw();
    });

    it('idempotent', () => {
      const output1 = decomposeColor('hsla(100, 50%, 25%, 0.5)');
      const output2 = decomposeColor(output1);
      expect(output1).to.deep.equal(output2);
    });

    it('converts rgba hex', () => {
      const decomposed = decomposeColor('#111111f8');
      expect(decomposed).to.deep.equal({
        type: 'rgba',
        colorSpace: undefined,
        values: [17, 17, 17, 0.973],
      });
    });
  });

  describe('getContrastRatio', () => {
    it('returns a ratio for black : white', () => {
      expect(getContrastRatio('#000', '#FFF')).to.equal(21);
    });

    it('returns a ratio for black : black', () => {
      expect(getContrastRatio('#000', '#000')).to.equal(1);
    });

    it('returns a ratio for white : white', () => {
      expect(getContrastRatio('#FFF', '#FFF')).to.equal(1);
    });

    it('returns a ratio for dark-grey : light-grey', () => {
      expect(getContrastRatio('#707070', '#E5E5E5')).to.be.approximately(3.93, 0.01);
    });

    it('returns a ratio for black : light-grey', () => {
      expect(getContrastRatio('#000', '#888')).to.be.approximately(5.92, 0.01);
    });
  });

  describe('getLuminance', () => {
    it('returns a valid luminance for rgb black', () => {
      expect(getLuminance('rgba(0, 0, 0)')).to.equal(0);
      expect(getLuminance('rgb(0, 0, 0)')).to.equal(0);
      expect(getLuminance('color(display-p3 0 0 0)')).to.equal(0);
    });

    it('returns a valid luminance for rgb white', () => {
      expect(getLuminance('rgba(255, 255, 255)')).to.equal(1);
      expect(getLuminance('rgb(255, 255, 255)')).to.equal(1);
    });

    it('returns a valid luminance for hsla black', () => {
      expect(getLuminance('hsla(0, 100%, 0%, 1)')).to.equal(0);
    });

    it('returns a valid luminance for hsla white', () => {
      expect(getLuminance('hsla(0, 100%, 100%, 1)')).to.equal(1);
    });

    it('returns a valid luminance for rgb mid-grey', () => {
      expect(getLuminance('rgba(127, 127, 127)')).to.equal(0.212);
      expect(getLuminance('rgb(127, 127, 127)')).to.equal(0.212);
    });

    it('returns a valid luminance for an rgb color', () => {
      expect(getLuminance('rgb(255, 127, 0)')).to.equal(0.364);
    });

    it('returns a valid luminance from an hsl color', () => {
      expect(getLuminance('hsl(100, 100%, 50%)')).to.equal(0.735);
    });

    it('returns a valid luminance from an hsla color', () => {
      expect(getLuminance('hsla(100, 100%, 50%, 1)')).to.equal(0.735);
    });

    it('returns an equal luminance for the same color in different formats', () => {
      const hsl = 'hsl(100, 100%, 50%)';
      const rgb = 'rgb(85, 255, 0)';
      expect(getLuminance(hsl)).to.equal(getLuminance(rgb));
    });

    it('returns a valid luminance from an CSS4 color', () => {
      expect(getLuminance('color(display-p3 1 1 0.1)')).to.equal(0.929);
    });

    it('throw on invalid colors', () => {
      expect(() => {
        getLuminance('black');
      }).toThrowMinified('MUI: Unsupported `black` color');
    });
  });

  describe('emphasize', () => {
    it('lightens a dark rgb color with the coefficient provided', () => {
      expect(emphasize('rgb(1, 2, 3)', 0.4)).to.equal(lighten('rgb(1, 2, 3)', 0.4));
    });

    it('darkens a light rgb color with the coefficient provided', () => {
      expect(emphasize('rgb(250, 240, 230)', 0.3)).to.equal(darken('rgb(250, 240, 230)', 0.3));
    });

    it('lightens a dark rgb color with the coefficient 0.15 by default', () => {
      expect(emphasize('rgb(1, 2, 3)')).to.equal(lighten('rgb(1, 2, 3)', 0.15));
    });

    it('darkens a light rgb color with the coefficient 0.15 by default', () => {
      expect(emphasize('rgb(250, 240, 230)')).to.equal(darken('rgb(250, 240, 230)', 0.15));
    });

    it('lightens a dark CSS4 color with the coefficient 0.15 by default', () => {
      expect(emphasize('color(display-p3 0.1 0.1 0.1)')).to.equal(
        lighten('color(display-p3 0.1 0.1 0.1)', 0.15),
      );
    });

    it('darkens a light CSS4 color with the coefficient 0.15 by default', () => {
      expect(emphasize('color(display-p3 1 1 0.1)')).to.equal(
        darken('color(display-p3 1 1 0.1)', 0.15),
      );
    });
  });

  describe('alpha', () => {
    it('converts an rgb color to an rgba color with the value provided', () => {
      expect(alpha('rgb(1, 2, 3)', 0.4)).to.equal('rgba(1, 2, 3, 0.4)');
    });

    it('updates an CSS4 color with the alpha value provided', () => {
      expect(alpha('color(display-p3 1 2 3)', 0.4)).to.equal('color(display-p3 1 2 3 /0.4)');
    });

    it('replaces the alpha of a CSS4 color with spaces around the slash', () => {
      expect(alpha('color(display-p3 1 2 3 / 0.2)', 0.4)).to.equal('color(display-p3 1 2 3 /0.4)');
    });

    it('converts a space-separated rgb color to an rgba color with the value provided', () => {
      expect(alpha('rgb(1 2 3)', 0.4)).to.equal('rgba(1, 2, 3, 0.4)');
    });

    it('replaces the alpha of a space-separated rgb color', () => {
      expect(alpha('rgb(1 2 3 / 80%)', 0.4)).to.equal('rgba(1, 2, 3, 0.4)');
    });

    it('updates an rgba color with the alpha value provided', () => {
      expect(alpha('rgba(255, 0, 0, 0.2)', 0.5)).to.equal('rgba(255, 0, 0, 0.5)');
    });

    it('converts an hsl color to an hsla color with the value provided', () => {
      expect(alpha('hsl(0, 100%, 50%)', 0.1)).to.equal('hsla(0, 100%, 50%, 0.1)');
    });

    it('updates an hsla color with the alpha value provided', () => {
      expect(alpha('hsla(0, 100%, 50%, 0.2)', 0.5)).to.equal('hsla(0, 100%, 50%, 0.5)');
    });

    it('throw on invalid colors', () => {
      expect(() => {
        alpha('white', 0.4);
      }).toThrowMinified('MUI: Unsupported `white` color');
    });

    it('warns if the color contains space at the end', () => {
      let result;
      expect(() => {
        result = alpha('#aa0099 ', 0.5);
      }).toErrorDev([
        'MUI: The color: "aa0099 " is invalid. Make sure the color input doesn\'t contain leading/trailing space.',
      ]);
      expect(result).to.equal('rgba(170, 0, 153, 0.5)');
    });
  });

  describe('darken', () => {
    it("doesn't modify rgb black", () => {
      expect(darken('rgb(0, 0, 0)', 0.1)).to.equal('rgb(0, 0, 0)');
    });

    it("doesn't overshoot if an above-range coefficient is supplied", () => {
      expect(() => {
        expect(darken('rgb(0, 127, 255)', 1.5)).to.equal('rgb(0, 0, 0)');
      }).toErrorDev('MUI: The value provided 1.5 is out of range [0, 1].');
    });

    it("doesn't overshoot if a below-range coefficient is supplied", () => {
      expect(() => {
        expect(darken('rgb(0, 127, 255)', -0.1)).to.equal('rgb(0, 127, 255)');
      }).toErrorDev('MUI: The value provided -0.1 is out of range [0, 1].');
    });

    it('darkens rgb white to black when coefficient is 1', () => {
      expect(darken('rgb(255, 255, 255)', 1)).to.equal('rgb(0, 0, 0)');
    });

    it('retains the alpha value in an rgba color', () => {
      expect(darken('rgb(0, 0, 0, 0.5)', 0.1)).to.equal('rgb(0, 0, 0, 0.5)');
    });

    it('darkens rgb white by 10% when coefficient is 0.1', () => {
      expect(darken('rgb(255, 255, 255)', 0.1)).to.equal('rgb(229, 229, 229)');
    });

    it('darkens rgb red by 50% when coefficient is 0.5', () => {
      expect(darken('rgb(255, 0, 0)', 0.5)).to.equal('rgb(127, 0, 0)');
    });

    it('darkens rgb grey by 50% when coefficient is 0.5', () => {
      expect(darken('rgb(127, 127, 127)', 0.5)).to.equal('rgb(63, 63, 63)');
    });

    it("doesn't modify rgb colors when coefficient is 0", () => {
      expect(darken('rgb(255, 255, 255)', 0)).to.equal('rgb(255, 255, 255)');
    });

    it('darkens hsl red by 50% when coefficient is 0.5', () => {
      expect(darken('hsl(0, 100%, 50%)', 0.5)).to.equal('hsl(0, 100%, 25%)');
    });

    it("doesn't modify hsl colors when coefficient is 0", () => {
      expect(darken('hsl(0, 100%, 50%)', 0)).to.equal('hsl(0, 100%, 50%)');
    });

    it("doesn't modify hsl colors when l is 0%", () => {
      expect(darken('hsl(0, 50%, 0%)', 0.5)).to.equal('hsl(0, 50%, 0%)');
    });

    it('darkens CSS4 color red by 50% when coefficient is 0.5', () => {
      expect(darken('color(display-p3 1 0 0)', 0.5)).to.equal('color(display-p3 0.5 0 0)');
    });

    it("doesn't modify CSS4 color when coefficient is 0", () => {
      expect(darken('color(display-p3 1 0 0)', 0)).to.equal('color(display-p3 1 0 0)');
    });

    it('keeps the alpha of a CSS4 color', () => {
      expect(darken('color(display-p3 1 0 0 /0.4)', 0.5)).to.equal(
        'color(display-p3 0.5 0 0 /0.4)',
      );
      expect(darken('color(display-p3 1 0 0 / 0.4)', 0.5)).to.equal(
        'color(display-p3 0.5 0 0 /0.4)',
      );
    });
  });

  describe('lighten', () => {
    it("doesn't modify rgb white", () => {
      expect(lighten('rgb(255, 255, 255)', 0.1)).to.equal('rgb(255, 255, 255)');
    });

    it("doesn't overshoot if an above-range coefficient is supplied", () => {
      expect(() => {
        expect(lighten('rgb(0, 127, 255)', 1.5)).to.equal('rgb(255, 255, 255)');
      }).toErrorDev('MUI: The value provided 1.5 is out of range [0, 1].');
    });

    it("doesn't overshoot if a below-range coefficient is supplied", () => {
      expect(() => {
        expect(lighten('rgb(0, 127, 255)', -0.1)).to.equal('rgb(0, 127, 255)');
      }).toErrorDev('MUI: The value provided -0.1 is out of range [0, 1].');
    });

    it('lightens rgb black to white when coefficient is 1', () => {
      expect(lighten('rgb(0, 0, 0)', 1)).to.equal('rgb(255, 255, 255)');
    });

    it('retains the alpha value in an rgba color', () => {
      expect(lighten('rgb(255, 255, 255, 0.5)', 0.1)).to.equal('rgb(255, 255, 255, 0.5)');
    });

    it('lightens rgb black by 10% when coefficient is 0.1', () => {
      expect(lighten('rgb(0, 0, 0)', 0.1)).to.equal('rgb(25, 25, 25)');
    });

    it('lightens rgb red by 50% when coefficient is 0.5', () => {
      expect(lighten('rgb(255, 0, 0)', 0.5)).to.equal('rgb(255, 127, 127)');
    });

    it('lightens rgb grey by 50% when coefficient is 0.5', () => {
      expect(lighten('rgb(127, 127, 127)', 0.5)).to.equal('rgb(191, 191, 191)');
    });

    it("doesn't modify rgb colors when coefficient is 0", () => {
      expect(lighten('rgb(127, 127, 127)', 0)).to.equal('rgb(127, 127, 127)');
    });

    it('lightens hsl red by 50% when coefficient is 0.5', () => {
      expect(lighten('hsl(0, 100%, 50%)', 0.5)).to.equal('hsl(0, 100%, 75%)');
    });

    it("doesn't modify hsl colors when coefficient is 0", () => {
      expect(lighten('hsl(0, 100%, 50%)', 0)).to.equal('hsl(0, 100%, 50%)');
    });

    it("doesn't modify hsl colors when `l` is 100%", () => {
      expect(lighten('hsl(0, 50%, 100%)', 0.5)).to.equal('hsl(0, 50%, 100%)');
    });

    it('lightens CSS4 color red by 50% when coefficient is 0.5', () => {
      expect(lighten('color(display-p3 1 0 0)', 0.5)).to.equal('color(display-p3 1 0.5 0.5)');
    });

    it("doesn't modify CSS4 color when coefficient is 0", () => {
      expect(lighten('color(display-p3 1 0 0)', 0)).to.equal('color(display-p3 1 0 0)');
    });

    it('keeps the alpha of a CSS4 color', () => {
      expect(lighten('color(display-p3 1 0 0 /0.4)', 0.5)).to.equal(
        'color(display-p3 1 0.5 0.5 /0.4)',
      );
    });
  });

  describe('colorChannel', () => {
    it('converts a short hex color to a color channel', () => {
      expect(colorChannel('#9f3')).to.equal('153 255 51');
    });

    it('converts a long hex color to a colorChannel', () => {
      expect(colorChannel('#a94fd3')).to.equal('169 79 211');
    });

    it('converts a long alpha hex color to a color channel', () => {
      expect(colorChannel('#111111f8')).to.equal('17 17 17');
    });

    it('converts rgb to a color channel', () => {
      expect(colorChannel('rgb(169, 79, 211)')).to.equal('169 79 211');
    });

    it('converts rgba to a color channel', () => {
      expect(colorChannel('rgba(255, 11, 13, 0.5)')).to.equal('255 11 13');
    });

    it('converts hsl to a color channel', () => {
      expect(colorChannel('hsl(170, 45%, 50%)')).to.equal('170 45% 50%');
    });

    it('converts hsla to a color channel', () => {
      expect(colorChannel('hsla(235, 100%, 50%, .5)')).to.equal('235 100% 50%');
    });
  });

  describe('blend', () => {
    it('works', () => {
      expect(blend('rgb(90, 90, 90)', 'rgb(10, 100, 255)', 0.5)).to.equal('rgb(50, 95, 173)');
    });

    it('works with a gamma correction factor', () => {
      expect(blend('rgb(90, 90, 90)', 'rgb(10, 100, 255)', 0.5, 2.2)).to.equal('rgb(39, 95, 161)');
    });

    it('selects only the background color with an opacity of 0.0', () => {
      expect(blend('rgb(90, 90, 90)', 'rgb(10, 100, 255)', 0.0)).to.equal('rgb(90, 90, 90)');
    });

    it('selects only the overlay color with an opacity of 1.0', () => {
      expect(blend('rgb(90, 90, 90)', 'rgb(10, 100, 255)', 1.0)).to.equal('rgb(10, 100, 255)');
    });

    it('converts hsl colors to rgb before blending', () => {
      expect(blend('#fff', 'hsl(0, 100%, 50%)', 0.5)).to.equal('rgb(255, 128, 128)');
      expect(blend('hsl(0, 0%, 100%)', 'rgb(255, 0, 0)', 0.5)).to.equal('rgb(255, 128, 128)');
      expect(blend('#fff', 'hsla(0, 100%, 50%, 0.4)', 0.5)).to.equal('rgb(255, 128, 128)');
    });

    it('converts color() colors to rgb before blending', () => {
      expect(blend('#fff', 'color(srgb 1 0 0)', 0.5)).to.equal('rgb(255, 128, 128)');
      expect(blend('color(srgb 1 1 1)', 'rgb(255, 0, 0)', 0.5)).to.equal('rgb(255, 128, 128)');
    });
  });
});
