// Only send a square of pixels, never a file name, original file or photo metadata.
export const avatarSize = 128;
export const avatarBytes = avatarSize * avatarSize * 4;
export const avatarPath = (id: string) =>
  "/api/avatar?id=" + encodeURIComponent(id);
