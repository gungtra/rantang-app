import { fitWithin } from "@/lib/image-fit";

/** The browser could not decode the file (e.g. HEIC on some browsers, or not an image). */
export class PhotoDecodeError extends Error {}
/** Even at low quality the photo stays above the upload limit. */
export class PhotoTooBigError extends Error {}

const LIMIT = 900_000;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Shrinks a phone photo to at most `max` px on its long side and re-encodes it (WebP, else JPEG),
 * lowering the quality until it fits the upload limit. Runs in the browser; no dependency.
 */
export async function resizeImage(file: Blob, max = 1280): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoDecodeError();
  }
  const { width, height } = fitWithin(bitmap.width, bitmap.height, max);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  for (const type of ["image/webp", "image/jpeg"]) {
    for (const quality of [0.82, 0.7, 0.55]) {
      const blob = await toBlob(canvas, type, quality);
      if (!blob || blob.type !== type) break; // this browser can't encode the type
      if (blob.size <= LIMIT) return blob;
    }
  }
  throw new PhotoTooBigError();
}
