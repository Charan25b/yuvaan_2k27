import type { CSSProperties } from "react";
import { colors } from "@/lib/rules";

const sprites = {
  arrow: (
    <path
      fill="currentColor"
      d="M4 1h3v2h2v2h2v2h2v2h-2v2H9v2H7v2H4v-3h2v-2h2V6H6V4H4z"
    />
  ),
  down: (
    <path
      fill="currentColor"
      d="M1 4h3v2h2v2h4V6h2V4h3v3h-2v2h-2v2H9v2H7v-2H5V9H3V7H1z"
    />
  ),
  menu: <path fill="currentColor" d="M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z" />,
  external: <path fill="currentColor" d="M5 2h9v9h-2V6l-8 8-2-2 8-8H5z" />,
  home: (
    <>
      <path fill="#eb9850" d="M3 8h10v6H3z" />
      <path fill="#fff5ab" d="M4 8h8v5H4z" />
      <path fill="#783621" d="M6 10h3v4H6z" />
      <path
        fill="#ec4430"
        d="M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-3V8h-2V6H6v2H4v1H1z"
      />
    </>
  ),
  sword: (
    <>
      <path fill="#117b83" d="M4 10 13 1h2v3l-8 8z" />
      <path fill="#68faff" d="M4 9h2V7h2V5h2V3h2V1h3v2h-2v2h-2v2H9v2H7v2H4z" />
      <path fill="#fff" d="M12 1h3v1h-3zM9 5h2v1H9z" />
      <path fill="#9e572b" d="M1 13h2v-2h2v2H4v2H1z" />
      <path fill="#ffcd44" d="M2 7h2v2h2v2h2v2h1v2H7v-2H5v-2H3V9H2z" />
    </>
  ),
  cup: (
    <>
      <path
        fill="#e88b09"
        d="M2 3h12v4h-1v1h-2v1H5V8H3V7H2zM7 9h2v4H7zM5 13h6v2H5z"
      />
      <path fill="#58330d" d="M3 4h10v2h-1v1H4V6H3z" />
      <path fill="#ffcf21" d="M4 2h8v5h-1v2H9v1H7V9H5V7H4zM6 12h4v2H6z" />
      <path fill="#fff79d" d="M4 2h8v1H4zM5 4h1v3H5z" />
      <path fill="#bd6410" d="M10 3h2v4h-1v1h-1z" />
    </>
  ),
  chest: (
    <>
      <path fill="#9c4720" d="M1 4h1V3h12v1h1v10H1z" />
      <path fill="#d3792a" d="M2 4h10v9H2z" />
      <path fill="#ffbb4c" d="M2 4h10v1H2zM2 9h10v1H2z" />
      <path fill="#412413" d="M1 7h14v2H1z" />
      <path fill="#ffda65" d="M6 7h3v4H6z" />
      <path fill="#fff4ac" d="M6 7h3v1H6z" />
    </>
  ),
  ticket: (
    <g transform="translate(8 8) rotate(-28) scale(.93) translate(-8 -8)">
      <path fill="#b63d4a" d="M1 4h14v9H1z" />
      <path fill="#ff7561" d="M1 3h14v8H1z" />
      <path
        fill="#ffe19c"
        d="M2 4h7v1H2zm0 5h7v1H2zm8-6h1v2h-1zm0 3h1v2h-1zm0 3h1v2h-1z"
      />
    </g>
  ),
  book: (
    <>
      <path fill="#933f2b" d="M1 3h6v1h2V3h6v11H9v1H7v-1H1z" />
      <path fill="#fff1be" d="M2 2h5v1h2V2h5v10H9v1H7v-1H2z" />
      <path
        fill="#bc884d"
        d="M7 3h2v10H7zM3 5h3v1H3zm0 2h3v1H3zm7-2h3v1h-3zm0 2h3v1h-3z"
      />
    </>
  ),
  coin: (
    <>
      <path
        fill="#c86a08"
        d="M5 1h6v1h2v2h1v8h-1v1h-2v2H5v-1H3v-2H2V4h1V2h2z"
      />
      <path fill="#ffcf0c" d="M5 1h6v1h2v9h-2v2H5v-1H3V3h2z" />
      <path fill="#fffaba" d="M5 2h5v1H6v1H5v6H4V4h1z" />
      <path fill="#eb890a" d="M7 4h3v1h1v5h-1v1H7z" />
      <path fill="#ffed62" d="M8 5h1v5H8z" />
    </>
  ),
  crystal: (
    <>
      <path fill="#158aba" d="M4 2h8v2h2v1h1v3L8 15 1 8V5h1V4h2z" />
      <path fill="#5df8ff" d="M4 2h8v2h2v2h-3l-3 8L5 6H1V5h1V4h2z" />
      <path fill="#34cde5" d="M5 6h6L8 2zM1 6h4l3 8z" />
      <path fill="#fff" d="M4 3h3v1H5v2H3V4h1zM6 7h3l-1 3z" />
    </>
  ),
  shield: (
    <>
      <path
        fill="#d7dcf4"
        d="M2 2h3V1h6v1h3v8h-1v1h-1v1h-1v1H9v2H7v-2H5v-1H4v-1H3v-1H2z"
      />
      <path
        fill="#9153dd"
        d="M3 3h3V2h4v1h3v6h-1v1h-1v1H9v1H7v-1H5v-1H4V9H3z"
      />
      <path fill="#6438ab" d="M8 2h2v1h3v6h-1v1h-1v1H9v1H8z" />
      <path fill="#fff" d="M7 4h2v2h2v1H9v2H7V7H5V6h2z" />
    </>
  ),
  map: (
    <>
      <path fill="#bc732e" d="M1 3h4V2h6v1h4v11h-4v-1H5v1H1z" />
      <path fill="#ffe69b" d="M1 2h4V1h6v1h4v10h-4v-1H5v1H1z" />
      <path fill="#e6ae5f" d="M5 1h5v10H5z" />
      <path fill="#578631" d="M2 3h4v2H4v2H2zm2 6h3v2H4z" />
      <path fill="#c21c1c" d="M9 4h2v2h1V4h2v2h-1v2h1v2h-2V8h-1v2H9V8h1V6H9z" />
    </>
  ),
  star: (
    <path
      fill="#ffe052"
      d="M7 1h2v3h2v2h4v2h-2v2h-2v3h1v2h-2v-1H9v-1H7v1H6v1H4v-2h1v-3H3V8H1V6h4V4h2z"
    />
  ),
  bell: (
    <>
      <path
        fill="#ffae18"
        d="M7 1h2v2h2v1h1v6h2v2H2v-2h2V4h1V3h2zM6 13h4v2H6z"
      />
      <path fill="#ffef67" d="M5 4h2v5H5zM3 10h9v1H3z" />
    </>
  ),
  pad: (
    <>
      <path fill="#2775c8" d="M2 4h12v2h1v8h-3v-1h-2v-2H6v2H4v1H1V6h1z" />
      <path fill="#65c2ff" d="M3 3h10v1h1v2h1v6h-3v-2H4v2H1V6h1V4h1z" />
      <path fill="#163459" d="M4 5h1v2h2v1H5v2H4V8H2V7h2z" />
      <path fill="#f33e45" d="M11 5h2v2h-2z" />
      <path fill="#ffea45" d="M9 7h2v2H9z" />
    </>
  ),
  people: (
    <>
      <path
        fill="#3c9937"
        d="M1 4h5v5H1zM0 10h6v3H0zM10 4h5v5h-5zM10 10h6v3h-6z"
      />
      <path fill="#122815" d="M4 2h8v12H4z" />
      <path fill="#8eed49" d="M5 2h6v6H5zM5 9h6v1h1v4H4v-4h1z" />
      <path fill="#d8ff92" d="M5 2h6v1H5zM4 10h2v2H4z" />
    </>
  ),
  play: (
    <path
      fill="currentColor"
      d="M3 1h2v1h2v2h2v1h2v1h2v1h2v2h-2v1h-2v1H9v1H7v2H5v1H3z"
    />
  ),
};
export type Icon = keyof typeof sprites | "face" | "cube";
export function Pixel({
  name,
  team = -1,
  size = 26,
}: {
  name: Icon;
  team?: number;
  size?: number;
}) {
  const style = {
    width: `var(--icon-size, ${size}px)`,
    height: `var(--icon-size, ${size}px)`,
    "--helmet": colors[team] ?? "#7ad553",
  } as CSSProperties;
  if (name === "cube")
    return <span aria-hidden style={style} className="pixel grass" />;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      className="pixel"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      style={style}
    >
      {name === "face" ? (
        <>
          <path fill="#412818" d="M1 1h14v14H1z" />
          <path fill="#cd8350" d="M2 4h12v10H2z" />
          <path fill="#ffbf82" d="M2 4h10v8H2z" />
          <path fill="var(--helmet)" d="M1 1h14v6h-2V5h-3v1H7V5H3v2H1z" />
          <path opacity=".27" d="M8 1h7v6h-2V5H8z" />
          <path fill="#fff" d="M3 8h4v2H3zm6 0h4v2H9z" />
          <path fill="#1c2833" d="M5 8h2v2H5zm4 0h2v2H9z" />
          <path fill="#844325" d="M6 12h4v1H6z" />
        </>
      ) : (
        sprites[name]
      )}
    </svg>
  );
}
