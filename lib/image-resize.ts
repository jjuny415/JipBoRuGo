// 프로필 사진 — Firestore 문서(최대 1MB)에 담을 수 있게 작은 JPEG data URL로 줄인다

const PROFILE_PHOTO_SIZE = 320;
const PROFILE_PHOTO_QUALITY = 0.82;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("이미지를 불러오지 못했어요."));
    img.src = src;
  });
}

/** 가운데를 정사각형으로 잘라 320px JPEG로 */
export async function toProfilePhotoDataUrl(src: string): Promise<string> {
  const img = await loadImage(src);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = PROFILE_PHOTO_SIZE;
  canvas.height = PROFILE_PHOTO_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("이미지를 줄이지 못했어요.");
  ctx.drawImage(img, sx, sy, side, side, 0, 0, PROFILE_PHOTO_SIZE, PROFILE_PHOTO_SIZE);
  return canvas.toDataURL("image/jpeg", PROFILE_PHOTO_QUALITY);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("이미지를 불러오지 못했어요."));
    reader.onerror = () => reject(new Error("이미지를 불러오지 못했어요."));
    reader.readAsDataURL(file);
  });
}
