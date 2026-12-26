export interface EncodedImage {
  base64: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  previewUrl: string;
}

/**
 * Downscales an uploaded or pasted screenshot on the client (preserving full natural color)
 * so AI vision requests stay well under serverless body limits and respond quickly on mobile.
 */
export async function encodeImageForAI(file: File, maxDim = 1600): Promise<EncodedImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  return new Promise<EncodedImage>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas unavailable in this browser."));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outUrl = canvas.toDataURL("image/jpeg", 0.85);
      const base64 = outUrl.split(",")[1] || "";
      resolve({
        base64,
        mimeType: "image/jpeg",
        previewUrl: outUrl,
      });
    };
    img.onerror = () => reject(new Error("Invalid or unsupported image."));
    img.src = dataUrl;
  });
}
