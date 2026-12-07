export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function messageFor(data: unknown, fallback: string): string {
  if (data && typeof data === "object" && typeof (data as { error?: unknown }).error === "string") {
    return (data as { error: string }).error;
  }
  return fallback;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("x-owner-request", "1");
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...init,
    headers,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, messageFor(data, "Something went wrong. Please try again."));
  }
  return data as T;
}

/** XHR upload so the owner sees real progress on a phone connection. */
export function uploadFile<T>(
  path: string,
  blob: Blob,
  filename: string,
  onProgress: (percent: number) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", blob, filename);

    const request = new XMLHttpRequest();
    request.open("POST", path);
    request.withCredentials = true;
    request.setRequestHeader("x-owner-request", "1");

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };

    request.onload = () => {
      let data: unknown = null;
      try {
        data = JSON.parse(request.responseText);
      } catch {
        data = null;
      }
      if (request.status >= 200 && request.status < 300) {
        resolve(data as T);
      } else {
        reject(new ApiError(request.status, messageFor(data, "Upload failed. Please try again.")));
      }
    };

    request.onerror = () => reject(new ApiError(0, "Upload failed. Please check your connection."));
    request.onabort = () => reject(new ApiError(0, "Upload cancelled."));
    request.send(form);
  });
}

/**
 * Center-crops a photo to the supplied aspect ratio and re-encodes it before
 * upload. The server validates and re-encodes everything again.
 */
export async function cropToRatio(file: File, ratio: number, maxWidth = 1200): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const sourceRatio = bitmap.width / bitmap.height;

  let cropWidth = bitmap.width;
  let cropHeight = bitmap.height;
  if (sourceRatio > ratio) cropWidth = Math.round(bitmap.height * ratio);
  else cropHeight = Math.round(bitmap.width / ratio);

  const sourceX = Math.round((bitmap.width - cropWidth) / 2);
  const sourceY = Math.round((bitmap.height - cropHeight) / 2);

  const targetWidth = Math.min(maxWidth, cropWidth);
  const targetHeight = Math.round(targetWidth / ratio);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");

  context.imageSmoothingQuality = "high";
  context.drawImage(
    bitmap,
    sourceX,
    sourceY,
    cropWidth,
    cropHeight,
    0,
    0,
    targetWidth,
    targetHeight,
  );
  bitmap.close?.();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  if (!blob) throw new Error("Could not prepare the photo.");
  return blob;
}
