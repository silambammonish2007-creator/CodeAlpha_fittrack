import femaleAvatar from '../assets/avatar-female.jpg';
import maleAvatar from '../assets/avatar-male.jpg';

export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

export function getDefaultAiAvatar(gender) {
  if (gender === 'Female') return femaleAvatar;
  if (gender === 'Other') return null;
  return maleAvatar;
}

export function getResolvedAvatar({ profileImage, gender } = {}) {
  if (profileImage) return profileImage;
  return getDefaultAiAvatar(gender);
}

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL (<= maxSize px)
 * so it persists cleanly in both Cloud Firestore user documents and LocalStorage.
 */
export function compressImageFile(file, maxSize = 256, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP).'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image size must be 5 MB or smaller.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const minSide = Math.min(img.width, img.height);
        const sx = Math.floor((img.width - minSide) / 2);
        const sy = Math.floor((img.height - minSide) / 2);

        const targetSize = Math.min(maxSize, minSide);
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas image processing is unavailable.'));
          return;
        }
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
