import { uploadImage, type Result } from "./actions";

const longestSide = 1800;

export async function sendPicture(file: File): Promise<Result<{ src: string }>> {
  try {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, longestSide / Math.max(picture.width, picture.height));
    const width = Math.max(1, Math.round(picture.width * scale));
    const height = Math.max(1, Math.round(picture.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(picture, 0, 0, width, height);
    picture.close();
    const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86));
    let blob = await encode("image/webp");
    if (blob?.type !== "image/webp") blob = await encode(file.type === "image/png" ? "image/png" : "image/jpeg");
    if (!blob) throw new Error("empty");
    const form = new FormData();
    form.set("file", blob, file.name);
    form.set("width", String(width));
    form.set("height", String(height));
    return await uploadImage(form).catch(() => ({ ok: false as const, error: "The picture could not be uploaded. Check your connection and try again." }));
  } catch {
    return { ok: false, error: `${file.name} could not be read. Use a JPG, PNG or WebP picture.` };
  }
}
