const Half = () => (
  <g>
    <path d="M200 58C142 58 102 92 96 158L89 252C90 306 108 352 134 390L168 432H200Z" fill="url(#iron)" stroke="#0b100d" strokeWidth="4" />
    <path d="M200 58C150 58 110 86 100 140L200 172Z" fill="url(#crown)" />
    <path d="M97 160C130 158 166 172 200 196V214L186 222 100 200Z" fill="url(#brow)" stroke="#0b100d" strokeWidth="3" strokeLinejoin="round" />
    <path d="M106 207 182 228 176 258C154 264 126 258 110 244Z" fill="#020302" stroke="#0b100d" strokeWidth="5" strokeLinejoin="round" />
    <path d="M110 246C128 262 154 267 177 260" fill="none" stroke="#dfe8df" strokeWidth="2.5" opacity=".55" />
    <path d="M200 206 186 222 172 300 184 318H200Z" fill="url(#nose)" stroke="#0b100d" strokeWidth="3" strokeLinejoin="round" />
    <path d="M93 262C116 288 142 300 160 330L150 402" fill="none" stroke="#0b100d" strokeWidth="4" />
    <path d="M96 268C118 293 144 306 163 334" fill="none" stroke="#e8f0e8" strokeWidth="1.6" opacity=".4" />
    <path d="M200 338H156L150 352 156 384H200Z" fill="#0a0e0b" stroke="#0b100d" strokeWidth="4" strokeLinejoin="round" />
    {[161, 176, 191].map((x) => <path key={x} d={`M${x} 341V381`} stroke="url(#bar)" strokeWidth="7" />)}
    <path d="M160 361H200" stroke="#7d8a81" strokeWidth="5" />
    <path d="M166 404H200" stroke="#0b100d" strokeWidth="3" opacity=".7" />
    {[[112, 142], [133, 104], [170, 80], [101, 282], [112, 326], [132, 364], [162, 412]].map(([x, y]) => (
      <g key={y}><circle cx={x} cy={y} r="5.5" fill="#29322c" /><circle cx={x - 1} cy={y - 1.4} r="3.4" fill="#c3cec5" /></g>
    ))}
  </g>
);

export function Mask({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 400 480" aria-hidden="true">
      <defs>
        <linearGradient id="iron" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d8e0d8" /><stop offset=".42" stopColor="#8b978e" /><stop offset="1" stopColor="#3a453e" /></linearGradient>
        <linearGradient id="crown" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f3f7f2" stopOpacity=".75" /><stop offset="1" stopColor="#6d7a71" stopOpacity=".2" /></linearGradient>
        <linearGradient id="brow" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e4ebe4" /><stop offset="1" stopColor="#626f66" /></linearGradient>
        <linearGradient id="nose" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#59655d" /><stop offset="1" stopColor="#dbe4db" /></linearGradient>
        <linearGradient id="bar" gradientUnits="userSpaceOnUse" x1="0" y1="340" x2="0" y2="384"><stop stopColor="#b5c0b7" /><stop offset="1" stopColor="#4c5850" /></linearGradient>
        <linearGradient id="hood" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2f8a4a" /><stop offset=".5" stopColor="#14522a" /><stop offset="1" stopColor="#06230f" /></linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stopOpacity="0" /><stop offset="1" stopOpacity=".62" /></linearGradient>
        <radialGradient id="eye"><stop stopColor="#fff" /><stop offset=".3" stopColor="#b4ffc8" /><stop offset=".62" stopColor="#28e86c" stopOpacity=".75" /><stop offset="1" stopColor="#0aa33f" stopOpacity="0" /></radialGradient>
        <clipPath id="sockets"><path d="M106 207 182 228 176 258C154 264 126 258 110 244ZM294 207 218 228 224 258C246 264 274 258 290 244Z" /></clipPath>
        <g id="half"><Half /></g>
      </defs>
      <path d="M200 4C104 6 44 74 38 190C34 292 26 392 2 480H398C374 392 366 292 362 190C356 74 296 6 200 4Z" fill="url(#hood)" stroke="#031007" strokeWidth="5" />
      <path d="M200 36C124 38 78 92 74 186C70 300 88 392 130 480H270C312 392 330 300 326 186C322 92 276 38 200 36Z" fill="#020603" />
      <g fill="none" stroke="#031b0b" strokeWidth="4" strokeLinecap="round" opacity=".75">
        <path d="M58 170C48 280 48 380 34 478M66 300C70 370 84 430 96 478M342 170C352 280 352 380 366 478M334 300C330 370 316 430 304 478M120 34C88 62 70 98 64 140M280 34C312 62 330 98 336 140" />
      </g>
      <use href="#half" />
      <use href="#half" transform="matrix(-1 0 0 1 400 0)" />
      <path d="M200 58C142 58 102 92 96 158L89 252C90 306 108 352 134 390L168 432H232L266 390C292 352 310 306 311 252L304 158C298 92 258 58 200 58Z" fill="url(#shade)" />
      <g clipPath="url(#sockets)">
        <g data-lids=""><g data-gaze="">
          {[147, 253].map((x) => <circle key={x} cx={x} cy="238" r="25" fill="url(#eye)" />)}
        </g></g>
      </g>
    </svg>
  );
}
