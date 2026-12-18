import { Buffer } from "node:buffer";
import { crc32, deflateSync } from "node:zlib";

// One fixed-size RGBA frame. Building a fresh PNG means no uploaded file
// parser, embedded scripts, animation frames or EXIF data on the server.
function chunk(name: string, bytes: Uint8Array) {
  const result = Buffer.alloc(12 + bytes.length);
  result.writeUInt32BE(bytes.length, 0);
  result.write(name, 4);
  result.set(bytes, 8);
  result.writeUInt32BE(crc32(result.subarray(4, -4)), result.length - 4);
  return result;
}

export function encodeAvatar(pixels: Uint8Array, size: number) {
  const stride = size * 4;
  if (pixels.length !== size * stride) throw new Error("Invalid picture size");
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6; // RGBA
  // Use PNG filter 0 at the beginning of each scanline.
  const rows = Buffer.alloc(size * (stride + 1));
  for (let y = 0; y < size; y++)
    rows.set(
      pixels.subarray(y * stride, (y + 1) * stride),
      y * (stride + 1) + 1,
    );
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 3 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
