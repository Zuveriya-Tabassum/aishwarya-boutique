/* eslint-disable @typescript-eslint/no-explicit-any */
import jpeg from "jpeg-js";
import UPNG from "upng-js";

/** jpeg-js expects a Buffer in a couple of spots; nodejs_compat provides it. */
const globalScope = globalThis as any;
if (!globalScope.Buffer) {
  globalScope.Buffer = {
    from: (value: any) =>
      value instanceof Uint8Array ? value : new Uint8Array(value as ArrayBuffer),
  };
}

export type ImageType = "jpeg" | "png";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_PIXELS = 20_000_000;
const MAX_EDGE = 1600;
const JPEG_QUALITY = 82;

/** Magic-byte detection, never file extensions or client-declared MIME. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  return null;
}

export function looksLikeBlockedFile(bytes: Uint8Array): boolean {
  const head = new TextDecoder().decode(bytes.subarray(0, 64)).trim().toLowerCase();
  return (
    head.startsWith("<svg") ||
    head.startsWith("<?xml") ||
    head.startsWith("<!doctype") ||
    head.startsWith("<html") ||
    head.startsWith("%pdf") ||
    head.startsWith("mz") ||
    head.startsWith("gif8")
  );
}

interface Decoded {
  width: number;
  height: number;
  data: Uint8Array;
}

function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24) return null;
  const width = ((bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19]) >>> 0;
  const height = ((bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23]) >>> 0;
  return { width, height };
}

function resize(src: Uint8Array, sw: number, sh: number, tw: number, th: number): Uint8Array {
  const out = new Uint8Array(tw * th * 4);
  const xRatio = sw / tw;
  const yRatio = sh / th;

  for (let y = 0; y < th; y += 1) {
    const y0 = Math.floor(y * yRatio);
    const y1 = Math.min(sh, Math.max(y0 + 1, Math.ceil((y + 1) * yRatio)));

    for (let x = 0; x < tw; x += 1) {
      const x0 = Math.floor(x * xRatio);
      const x1 = Math.min(sw, Math.max(x0 + 1, Math.ceil((x + 1) * xRatio)));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let count = 0;

      for (let sy = y0; sy < y1; sy += 1) {
        for (let sx = x0; sx < x1; sx += 1) {
          const index = (sy * sw + sx) * 4;
          r += src[index];
          g += src[index + 1];
          b += src[index + 2];
          a += src[index + 3];
          count += 1;
        }
      }

      const outIndex = (y * tw + x) * 4;
      out[outIndex] = Math.round(r / count);
      out[outIndex + 1] = Math.round(g / count);
      out[outIndex + 2] = Math.round(b / count);
      out[outIndex + 3] = Math.round(a / count);
    }
  }

  return out;
}

/**
 * Decodes, bounds, resizes and re-encodes the upload. Re-encoding to a fresh
 * JPEG drops EXIF/GPS and every other embedded metadata segment.
 */
export async function processImage(
  bytes: Uint8Array,
  type: ImageType,
): Promise<{ data: Uint8Array; width: number; height: number }> {
  let decoded: Decoded;

  if (type === "jpeg") {
    decoded = jpeg.decode(bytes, {
      useTArray: true,
      formatAsRGBA: true,
      maxResolutionInMP: 20,
      maxMemoryUsageInMB: 256,
    } as any) as Decoded;
  } else {
    const size = pngSize(bytes);
    if (!size) throw new Error("invalid-image");
    if (size.width * size.height > MAX_PIXELS) throw new Error("image-too-large");

    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const png = UPNG.decode(buffer as ArrayBuffer);
    const rgba = UPNG.toRGBA8(png)[0];
    decoded = {
      width: png.width,
      height: png.height,
      data: new Uint8Array(rgba),
    };
  }

  if (!decoded || !decoded.width || !decoded.height) throw new Error("invalid-image");
  if (decoded.width * decoded.height > MAX_PIXELS) throw new Error("image-too-large");

  const longest = Math.max(decoded.width, decoded.height);
  const scale = longest > MAX_EDGE ? MAX_EDGE / longest : 1;
  const width = Math.max(1, Math.round(decoded.width * scale));
  const height = Math.max(1, Math.round(decoded.height * scale));
  const data =
    scale < 1
      ? resize(decoded.data, decoded.width, decoded.height, width, height)
      : decoded.data;

  const encoded = jpeg.encode({ data, width, height }, JPEG_QUALITY);
  return {
    data: encoded.data instanceof Uint8Array ? encoded.data : new Uint8Array(encoded.data),
    width,
    height,
  };
}
