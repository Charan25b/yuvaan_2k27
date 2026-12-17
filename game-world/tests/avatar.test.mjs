import test from "node:test";
import assert from "node:assert/strict";
import { inflateSync } from "node:zlib";
import { avatarBytes, avatarSize } from "../lib/avatar.ts";
import { encodeAvatar } from "../lib/avatar-png.ts";

test("only a complete square RGBA frame is accepted", () => {
  for (const n of [0, avatarBytes - 1, avatarBytes + 1])
    assert.throws(
      () => encodeAvatar(new Uint8Array(n), avatarSize),
      /Invalid picture size/,
    );
});

test("the PNG preserves each row of the cropped portrait", () => {
  const input = Buffer.alloc(avatarBytes);
  for (let i = 0; i < input.length; i++) input[i] = (i * 37) % 251;
  const png = encodeAvatar(input, avatarSize);
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), avatarSize);
  assert.equal(png.readUInt32BE(20), avatarSize);
  const raw = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
  const stride = avatarSize * 4;
  for (let i = 0; i < avatarSize; i++) {
    const start = i * (stride + 1);
    assert.equal(raw[start], 0);
    assert.deepEqual(
      raw.subarray(start + 1, start + 1 + stride),
      input.subarray(i * stride, (i + 1) * stride),
    );
  }
});
