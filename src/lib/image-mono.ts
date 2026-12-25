/**
 * Automatically converts uploaded images into crisp Leica-style monochrome JPEG
 * in the browser before storing to Supabase Storage or previewing locally.
 * Non-image files (e.g., videos) pass through untouched.
 */
export async function convertImageToMonochrome(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 2000;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(file);
          return;
        }

        // Rich Leica-style B&W filter baked directly into the uploaded pixels
        ctx.filter = "grayscale(100%) contrast(1.08) brightness(0.98)";
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "");
            const monoFile = new File([blob], `${baseName}-mono.jpg`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            resolve(monoFile);
          },
          "image/jpeg",
          0.9
        );
      } catch {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}
