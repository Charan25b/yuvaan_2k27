"use client";

import { useEffect, useRef, useState } from "react";
import { avatarPath, avatarSize } from "@/lib/avatar";
import type { Player } from "@/lib/rules";
import { Pixel } from "./Pixel";

export const guestPictureKey = "world-guest-picture";

export function Picture({
  player,
  guest,
  size = 26,
}: {
  player?: Player | null;
  guest?: string;
  size?: number;
}) {
  const [failed, setFailed] = useState("");
  const src = player ? player.avatar && avatarPath(player.avatar) : guest;
  if (!src || failed === src)
    return <Pixel name="face" team={player?.team} size={size} />;
  // These thumbnails are already sized, and guest images never leave this browser.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={src}
      className="pixel portrait"
      width={size}
      height={size}
      style={{
        width: `var(--icon-size, ${size}px)`,
        height: `var(--icon-size, ${size}px)`,
      }}
      onError={() => setFailed(src)}
    />
  );
}

export function PictureEditor({
  player,
  guest,
  onChange,
}: {
  player?: Player | null;
  guest: string;
  onChange: (value: string | null) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<ImageBitmap>();
  const [position, setPosition] = useState(50);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const custom = player ? player.avatar : guest;

  useEffect(() => () => image?.close(), [image]);
  useEffect(() => {
    if (!image || !canvas.current) return;
    const { width, height } = image;
    const side = Math.min(width, height);
    const ctx = canvas.current.getContext("2d")!;
    ctx.clearRect(0, 0, avatarSize, avatarSize);
    ctx.drawImage(
      image,
      ((width - side) * position) / 100,
      ((height - side) * position) / 100,
      side,
      side,
      0,
      0,
      avatarSize,
      avatarSize,
    );
  }, [image, position]);

  async function choose(file: File) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setStatus("Choose a JPG, PNG or WebP file up to 5 MB.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const next = await createImageBitmap(file);
      if (!picker.current) {
        next.close();
        return;
      }
      setPosition(50);
      setImage(next);
    } catch {
      setStatus("Couldn’t read that image. Try another photo.");
    } finally {
      setBusy(false);
    }
  }

  async function save(remove = false) {
    setBusy(true);
    setStatus("");
    try {
      if (player) {
        const response = await fetch(
          "/api/avatar",
          remove
            ? { method: "DELETE" }
            : {
                method: "PUT",
                headers: { "Content-Type": "application/octet-stream" },
                body: canvas
                  .current!.getContext("2d")!
                  .getImageData(0, 0, avatarSize, avatarSize).data,
              },
        );
        const result = (await response.json()) as {
          avatar: string | null;
          error?: string;
        };
        if (!response.ok) throw new Error(result.error);
        onChange(result.avatar);
      } else {
        const url = remove ? null : canvas.current!.toDataURL("image/png");
        if (url) localStorage.setItem(guestPictureKey, url);
        else localStorage.removeItem(guestPictureKey);
        onChange(url);
      }
      setImage(undefined);
      setStatus(remove ? "Default picture restored." : "Picture saved.");
    } catch {
      setStatus(
        player
          ? "Picture couldn’t be saved. Please try again."
          : "Allow storage in this browser to save your picture.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pictureEditor">
      <div className="portraitFrame">
        {image ? (
          <canvas
            ref={canvas}
            width={avatarSize}
            height={avatarSize}
            aria-label="New profile picture preview"
          />
        ) : (
          <Picture player={player} guest={guest} size={104} />
        )}
      </div>
      <div>
        <h3>Profile picture</h3>
        <p>
          {player
            ? "Visible to other players on the leaderboard."
            : "Guest picture · Only saved in this browser. Sign in and create a player to share a picture."}
        </p>
        <input
          hidden
          type="file"
          ref={picker}
          accept="image/jpeg,image/png,image/webp"
          aria-label="Choose profile picture"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void choose(file);
          }}
        />
        {image && image.height !== image.width && (
          <label>
            Adjust crop
            <input
              type="range"
              min={0}
              max={100}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
            />
          </label>
        )}
        <div className="actions">
          {image ? (
            <>
              <button
                disabled={busy}
                className="btn green"
                onClick={() => save()}
              >
                {player ? "Save picture" : "Save on device"}
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  setImage(undefined);
                  setStatus("");
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                disabled={busy}
                className="btn"
                onClick={() => picker.current?.click()}
              >
                {custom ? "Change picture" : "Add picture"}
              </button>
              {custom && (
                <button disabled={busy} onClick={() => save(true)}>
                  Remove
                </button>
              )}
            </>
          )}
        </div>
        <small role="status">{status || "JPG, PNG or WebP · Up to 5 MB"}</small>
      </div>
    </section>
  );
}
