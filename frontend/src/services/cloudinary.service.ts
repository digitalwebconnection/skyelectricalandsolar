export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  quality?: number | string;
  format?: string;
  crop?: string;
}

/**
 * Generates an optimized Cloudinary delivery URL or returns local asset URL unchanged
 */
export function getOptimizedDeliveryUrl(
  url: string,
  options?: CloudinaryTransformOptions
): string {
  if (!url) return "";

  // If local asset or external non-cloudinary image, return as-is
  if (!url.includes("res.cloudinary.com")) {
    return url;
  }

  const transformations: string[] = ["f_auto", "q_auto"];

  if (options?.width) transformations.push(`w_${options.width}`);
  if (options?.height) transformations.push(`h_${options.height}`);
  if (options?.crop) transformations.push(`c_${options.crop}`);
  if (options?.quality) transformations.push(`q_${options.quality}`);
  if (options?.format) transformations.push(`f_${options.format}`);

  const transformString = transformations.join(",");
  return url.replace("/upload/", `/upload/${transformString}/`);
}

/**
 * Uploads an image file to the backend Cloudinary endpoint /api/upload/image
 */
export async function uploadImage(
  file: File,
  onProgress?: (percentage: number) => void
): Promise<{ url: string; public_id?: string; secure_url?: string }> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("image", file);

    const xhr = new XMLHttpRequest();
    const endpoint = "/api/upload/image";

    xhr.open("POST", endpoint);

    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        if (xhr.status >= 200 && xhr.status < 300) {
          const res = JSON.parse(xhr.responseText);
          if (res.success && res.data) {
            resolve({
              url: res.data.secure_url || res.data.url,
              public_id: res.data.public_id,
              secure_url: res.data.secure_url || res.data.url,
            });
          } else {
            reject(new Error(res.error || "Image upload failed."));
          }
        } else {
          const errRes = JSON.parse(xhr.responseText);
          reject(new Error(errRes.error || `Upload failed with HTTP ${xhr.status}`));
        }
      } catch (err) {
        reject(new Error("Failed to parse image upload response."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error during image upload."));
    };

    xhr.send(formData);
  });
}

export const cloudinaryService = {
  getOptimizedDeliveryUrl,
  uploadImage,
};

export default cloudinaryService;
