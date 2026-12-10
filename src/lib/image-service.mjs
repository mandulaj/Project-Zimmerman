/**
 * Image service used for every image Astro publishes (components and Markdown):
 * - caps the longest side at MAX_SIDE px (originals in src/assets stay untouched),
 * - defaults to a slightly reduced quality,
 * - drops all source metadata (camera, GPS, dates) and writes a copyright notice into EXIF.
 * Wraps Astro's built-in sharp service; resizing/cropping is done by it losslessly (PNG),
 * then the image is encoded once to the requested format with the copyright EXIF.
 */
import sharpService from 'astro/assets/services/sharp';
import sharp from 'sharp';

const MAX_SIDE = 2000;
const QUALITY = 78;
// EXIF text fields are ASCII.
const EXIF = {
  IFD0: {
    Copyright: 'Copyright (c) Katerina Mandulova, mandulova.cz. All rights reserved.',
    Artist: 'Katerina Mandulova',
  },
};

/** Scale requested width/height down so the longest side is at most MAX_SIDE. */
function cap(options) {
  const src = options.src;
  if (!src || typeof src !== 'object' || !src.width || !src.height) return options;
  const ratio = src.height / src.width;
  const w = options.width ?? (options.height ? options.height / ratio : src.width);
  const h = options.height ?? w * ratio;
  const scale = Math.min(1, MAX_SIDE / w, MAX_SIDE / h);
  if (scale < 1) {
    options.width = Math.round(w * scale);
    if (options.height) options.height = Math.round(h * scale);
  } else if (options.width === undefined && options.height === undefined && Math.max(src.width, src.height) > MAX_SIDE) {
    options.width = Math.round(src.width * Math.min(MAX_SIDE / src.width, MAX_SIDE / src.height));
  }
  return options;
}

const service = {
  ...sharpService,

  validateOptions(options, config) {
    const validated = sharpService.validateOptions(options, config);
    validated.quality ??= QUALITY;
    return cap(validated);
  },

  async transform(inputBuffer, transformOptions, config, logger) {
    const target = transformOptions.format ?? 'webp';
    if (!['webp', 'jpeg', 'jpg', 'png', 'avif'].includes(target)) {
      return sharpService.transform(inputBuffer, transformOptions, config, logger);
    }
    // 1) resize/crop/rotate with Astro's own logic, losslessly
    const intermediate = await sharpService.transform(
      inputBuffer,
      { ...transformOptions, format: 'png', quality: undefined },
      config,
      logger,
    );
    if (intermediate.format !== 'png') return intermediate; // something unusual – pass through
    // 2) single lossy encode, with the copyright EXIF (source metadata is already gone)
    const quality = typeof transformOptions.quality === 'number' ? transformOptions.quality : QUALITY;
    let img = sharp(intermediate.data).withExif(EXIF);
    if (target === 'webp') img = img.webp({ quality });
    else if (target === 'avif') img = img.avif({ quality });
    else if (target === 'png') img = img.png();
    else img = img.jpeg({ quality, mozjpeg: true });
    return { data: await img.toBuffer(), format: target };
  },
};

export default service;
