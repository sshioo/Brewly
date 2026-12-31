const CREAM = '#fff4e2'
const CRUST = '#d8923f'
const CRUST_DARK = '#a9641f'

function Citrus({ x, y, r, rind, flesh, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <circle r={r} fill={rind} />
      <circle r={r * 0.88} fill={CREAM} />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M${r * 0.08} 0L${r * 0.72} ${-r * 0.22}Q${r * 0.86} 0 ${r * 0.72} ${r * 0.22}z`}
          transform={`rotate(${i * 40})`}
          fill={flesh}
          stroke={flesh}
          strokeWidth={r * 0.05}
          strokeLinejoin="round"
        />
      ))}
    </g>
  )
}

function Leaf({ x, y, rotate, scale = 1, color = '#4f9a3a' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M0 0C20-42 70-48 110-20 84 20 34 30 0 0z" fill={color} />
      <path d="M6-2C38-14 66-20 96-18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".4" />
    </g>
  )
}

function Scoop({ x, y, r, color, shiny = true }) {
  const bumps = [-0.82, -0.42, 0, 0.42, 0.82]
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={color} />
      {bumps.map((bump, i) => (
        <circle key={bump} cx={bump * r} cy={r * (i % 2 ? 0.72 : 0.6)} r={r * 0.27} fill={color} />
      ))}
      {shiny && <path d={`M${-r * 0.66} ${-r * 0.1}A${r * 0.68} ${r * 0.68} 0 0 1 ${-r * 0.15} ${-r * 0.66}`} fill="none" stroke="#fff" strokeWidth={r * 0.11} strokeLinecap="round" opacity=".55" />}
    </g>
  )
}

function Bean({ x, y, rotate }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <ellipse rx="25" ry="17" fill="#2f170c" />
      <path d="M-23 2C-8-10 8 10 23-2" fill="none" stroke="#8a5530" strokeWidth="4" />
    </g>
  )
}

function Wheat({ x, y, rotate, color }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} fill={color}>
      <path d="M0 0V-250" stroke={color} strokeWidth="6" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(0 ${-130 - i * 30})`}>
          <path d="M0 0C-34-4-38-34-30-48-10-40 0-22 0 0zM0 0C34-4 38-34 30-48 10-40 0-22 0 0z" />
        </g>
      ))}
      <path d="M0-262c-14-18-10-38 0-52 10 14 14 34 0 52z" />
    </g>
  )
}

const HEART = 'M0 95C-120 20-95-80-38-80-14-80 0-62 0-46 0-62 14-80 38-80 95-80 120 20 0 95z'

const SCENES = {
  restaurante: (accent) => (
    <>
      <circle cx="310" cy="316" r="246" fill="#000" opacity=".16" />
      <circle cx="300" cy="300" r="244" fill="#fffaf2" />
      <circle cx="300" cy="300" r="196" fill="none" stroke={accent} strokeWidth="7" />
      <circle cx="300" cy="300" r="180" fill="#f4e9da" />
      <path d="M170 268c10-68 84-104 138-80 30 14 34 60 2 92-32 34-60 70-98 62-34-8-46-40-42-74z" fill="#fffdf6" />
      <path d="M198 250l14 6M232 216l14-4M262 246l4 14M224 292l14-4M288 214l12 8M200 300l10 8M262 206l12-2" stroke="#e6d8be" strokeWidth="8" strokeLinecap="round" />
      <g fill="#f3b63c">
        {[[330, 200, 24], [366, 214, 52], [398, 250, 78], [348, 232, 8], [410, 296, 104], [382, 282, 40]].map(([x, y, a]) => (
          <rect key={a} x={x - 48} y={y - 10} width="96" height="21" rx="5" transform={`rotate(${a} ${x} ${y})`} stroke="#d58f1e" strokeWidth="3" />
        ))}
      </g>
      <g fill="#6e3218">
        {[[262, 352, -18], [318, 332, 28], [354, 372, -34], [292, 398, 12], [384, 346, 62], [238, 398, 44], [340, 414, -8]].map(([x, y, a]) => (
          <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}>
            <rect x="-44" y="-16" width="88" height="32" rx="14" />
            <path d="M-28-5H16" stroke="#a4603a" strokeWidth="6" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g fill="none" stroke="#a8477f" strokeWidth="10" strokeLinecap="round">
        <path d="M250 326c22-26 56-22 70 2M330 384c26-14 48 0 52 24M226 372c8 22 34 30 52 18M356 316c22 0 34 14 34 32" />
      </g>
      <g fill="#dd3d2a">
        <path d="M282 360c14-24 48-22 56 4-18 14-42 14-56-4zM382 394c20-16 44-2 42 22-20 6-38-4-42-22zM206 344c-4 24 12 40 34 36 2-20-12-36-34-36z" />
      </g>
      <g fill="#4f9a3a">
        {[[300, 316, 10], [268, 296, 80], [404, 328, 40], [318, 440, 200], [352, 292, 140]].map(([x, y, a]) => (
          <path key={a} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 0c-16-4-20-20-10-28 4 4 6 6 10 4 4 2 6 0 10-4 10 8 6 24-10 28z" />
        ))}
      </g>
      <circle cx="520" cy="112" r="66" fill="#3a1a10" />
      <circle cx="520" cy="112" r="50" fill={accent} />
      <path d="M492 104c14-22 44-20 54 0" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".6" />
      <Citrus x={84} y={502} r={58} rind="#4f9a3a" flesh="#b8d957" rotate={12} />
      <Citrus x={172} y={556} r={40} rind="#4f9a3a" flesh="#b8d957" rotate={30} />
      <Leaf x={470} y={516} rotate={-24} scale={1.05} />
      <Leaf x={462} y={530} rotate={22} scale={0.9} color="#3d7f2d" />
    </>
  ),
  heladeria: (accent) => (
    <>
      <path d="M196 356h208L300 590z" fill="#e3a251" />
      <path d="M214 394L324 536M244 360L352 474M296 360L378 420M386 394L276 536M356 360L248 474M304 360L222 420" stroke="#bb772d" strokeWidth="8" />
      <Scoop x={226} y={286} r={96} color="#f9e2b4" />
      <Scoop x={376} y={286} r={96} color="#7a4329" shiny={false} />
      <Scoop x={300} y={164} r={106} color={accent} />
      <path d="M196 352c0-16 208-16 208 0 0 30-26 30-32 12-4 54-34 54-38 6-6 22-30 22-34 0-4 34-32 34-36 0-8 20-26 18-32-2-8 24-36 18-36-16z" fill="#f9e2b4" />
      <path d="M228 128c20-70 124-70 146 0 4 34-24 34-32 10-4 44-34 44-40 4-6 26-32 26-36-2-10 22-40 18-38-12z" fill="#5d2c1a" />
      <path d="M262 98c10-14 26-20 42-20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".5" />
      <circle cx="306" cy="42" r="32" fill="#d11f3f" />
      <path d="M310 14c8-26 28-34 48-34" fill="none" stroke="#3d7f2d" strokeWidth="8" strokeLinecap="round" />
      <circle cx="296" cy="32" r="8" fill="#fff" opacity=".7" />
      {[[286, 116, 20, '#ffd84d'], [332, 104, -40, '#69c7d6'], [350, 130, 30, '#fff'], [312, 128, 80, '#ff8fb0'], [256, 128, -20, '#69c7d6']].map(([x, y, a, c]) => (
        <rect key={`${x}`} x={x - 11} y={y - 4} width="22" height="8" rx="4" fill={c} transform={`rotate(${a} ${x} ${y})`} />
      ))}
      <g fill="#fff" opacity=".9">
        <circle cx="86" cy="180" r="12" /><circle cx="520" cy="150" r="16" /><circle cx="484" cy="440" r="10" /><circle cx="112" cy="420" r="18" />
      </g>
      <g fill={accent}>
        <circle cx="124" cy="110" r="20" /><circle cx="500" cy="60" r="10" /><circle cx="540" cy="330" r="22" /><circle cx="66" cy="316" r="10" />
      </g>
    </>
  ),
  jugueria: (accent) => (
    <>
      <Leaf x={420} y={150} rotate={-32} scale={1.5} color="#6cbb45" />
      <Leaf x={420} y={180} rotate={14} scale={1.3} color="#4f9a3a" />
      <path d="M352 250L402 20h84" fill="none" stroke="#ef4f64" strokeWidth="24" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M386 92l24 6M376 140l24 6M366 186l24 6" stroke="#fff" strokeWidth="12" />
      <path d="M168 176h268l-34 404a26 26 0 0 1-26 24H228a26 26 0 0 1-26-24z" fill="#fff" opacity=".45" />
      <path d="M176 250c42-30 84 22 128 0s84-26 126 0l-28 326a18 18 0 0 1-18 16H222a18 18 0 0 1-18-16z" fill={accent} />
      <path d="M176 250c42-30 84 22 128 0s84-26 126 0l-3 34c-42-24-80 20-122 2s-84 18-126-4z" fill="#ffd36b" />
      <g fill="#fff" opacity=".45">
        <rect x="226" y="300" width="74" height="74" rx="14" transform="rotate(-14 262 336)" />
        <rect x="316" y="340" width="70" height="70" rx="14" transform="rotate(18 350 376)" />
        <rect x="244" y="406" width="62" height="62" rx="14" transform="rotate(30 274 436)" />
      </g>
      <path d="M212 320l18 190" stroke="#fff" strokeWidth="14" strokeLinecap="round" opacity=".6" />
      <Citrus x={168} y={190} r={104} rind="#f28a1c" flesh="#ffab3d" rotate={8} />
      <Citrus x={506} y={500} r={92} rind="#4f9a3a" flesh="#b8d957" rotate={20} />
      <g transform="translate(92 496) rotate(-18)">
        <path d="M0 78C-70 30-66-40-24-52 0-58 0-58 24-52 66-40 70 30 0 78z" fill="#e5304a" />
        <path d="M-42-46c18-18 30-6 42-22 12 16 24 4 42 22-20 16-32 2-42 14-10-12-22 2-42-14z" fill="#4f9a3a" />
        <path d="M-26-8v8M2-14v8M28-8v8M-14 20v8M14 20v8M0 46v6" stroke="#ffd36b" strokeWidth="7" strokeLinecap="round" />
      </g>
      <g fill={accent}><circle cx="490" cy="300" r="14" /><circle cx="526" cy="256" r="9" /><circle cx="66" cy="340" r="12" /><circle cx="104" cy="376" r="7" /></g>
    </>
  ),
  cafeteria: (accent) => (
    <>
      <circle cx="308" cy="318" r="242" fill="#000" opacity=".18" />
      <circle cx="296" cy="302" r="240" fill="#f7ead9" />
      <circle cx="296" cy="302" r="204" fill="#eadac5" />
      <rect x="420" y="112" width="150" height="54" rx="27" transform="rotate(-42 430 140)" fill="#fffaf2" />
      <circle cx="296" cy="302" r="176" fill="#fffaf2" />
      <circle cx="296" cy="302" r="154" fill="#5f3216" />
      <circle cx="296" cy="302" r="142" fill="#a9662f" />
      {[[1.12, CREAM], [0.92, '#a9662f'], [0.76, CREAM], [0.57, '#a9662f'], [0.42, CREAM]].map(([scale, color]) => (
        <path key={scale} d={HEART} fill={color} transform={`translate(296 ${306 + (1.12 - scale) * 46}) rotate(-28) scale(${scale})`} />
      ))}
      <g transform="translate(128 476) rotate(140)">
        <ellipse rx="44" ry="30" fill={accent} />
        <rect x="36" y="-8" width="190" height="16" rx="8" fill={accent} />
        <ellipse rx="28" ry="17" fill="#fff" opacity=".35" />
      </g>
      <Bean x={76} y={110} rotate={30} /><Bean x={132} y={62} rotate={-24} /><Bean x={40} y={186} rotate={80} />
      <Bean x={540} y={440} rotate={-40} /><Bean x={492} y={506} rotate={18} /><Bean x={556} y={516} rotate={70} />
    </>
  ),
  panaderia: (accent) => (
    <>
      <Wheat x={150} y={470} rotate={-26} color={accent} />
      <Wheat x={232} y={440} rotate={-6} color={accent} />
      <Wheat x={470} y={470} rotate={24} color={accent} />
      <g transform="translate(330 226) rotate(-34)">
        <rect x="-250" y="-46" width="500" height="92" rx="46" fill="#c57d2e" />
        {[-180, -100, -20, 60, 140].map((x) => (
          <path key={x} d={`M${x} 26C${x + 14}-6 ${x + 40}-24 ${x + 66}-28 ${x + 54} 2 ${x + 30} 22 ${x} 26z`} fill="#f7dcaa" />
        ))}
      </g>
      <ellipse cx="316" cy="560" rx="270" ry="26" fill="#000" opacity=".16" />
      <path d="M62 452c0-96 88-150 180-150s180 54 180 150c0 62-42 104-104 104H166C104 556 62 514 62 452z" fill={CRUST} />
      <path d="M62 452c0 62 42 104 104 104h152c62 0 104-42 104-104-20 44-66 62-110 62H172c-44 0-90-18-110-62z" fill={CRUST_DARK} />
      <path d="M128 372c34 16 46 58 38 104-34-18-52-62-38-104zM214 336c40 22 54 78 44 134-40-24-60-84-44-134zM312 344c36 22 48 70 40 118-36-22-54-72-40-118z" fill="#fbe6bd" />
      <circle cx="466" cy="468" r="96" fill="#c57d2e" />
      <path d="M466 392c-10 50-10 100 0 152M390 468c50-10 100-10 152 0" fill="none" stroke="#fbe6bd" strokeWidth="18" strokeLinecap="round" />
      <path d="M396 430a80 80 0 0 1 32-36" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".45" />
      <g fill="#fff" opacity=".7">
        <circle cx="90" cy="250" r="6" /><circle cx="120" cy="286" r="4" /><circle cx="516" cy="330" r="6" /><circle cx="544" cy="300" r="4" /><circle cx="70" cy="330" r="4" />
      </g>
    </>
  ),
  otro: (accent) => (
    <>
      <ellipse cx="300" cy="570" rx="280" ry="22" fill="#000" opacity=".18" />
      <path d="M86 200h428v368H86z" fill="#fff4e2" />
      <rect x="122" y="312" width="216" height="158" rx="10" fill="#8fc1c9" />
      <path d="M150 456l110-130h46L196 456z" fill="#fff" opacity=".35" />
      <path d="M110 470h240v22H110z" fill="#a9641f" />
      <path d="M376 568V330a22 22 0 0 1 22-22h64a22 22 0 0 1 22 22v238z" fill="#7a4329" />
      <rect x="396" y="330" width="68" height="104" rx="8" fill="#8fc1c9" />
      <circle cx="402" cy="466" r="8" fill={accent} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${54 + i * 70} 236L${100 + i * 57} 96h57L${124 + i * 70} 236a35 35 0 0 1-70 0z`} fill={i % 2 ? '#fffaf2' : accent} />
      ))}
      <rect x="180" y="28" width="240" height="60" rx="14" fill="#fff4e2" />
      <path d="M216 58h168" stroke="#7a4329" strokeWidth="12" strokeLinecap="round" />
      <path d="M36 500h64l-10 68H46z" fill="#d0683a" />
      <Leaf x={66} y={502} rotate={-100} scale={1.1} /><Leaf x={66} y={502} rotate={-60} scale={0.8} color="#3d7f2d" /><Leaf x={70} y={502} rotate={-140} scale={0.8} color="#6cbb45" />
      <path d="M508 500h64l-10 68h-44z" fill="#d0683a" />
      <Leaf x={540} y={502} rotate={-80} scale={1.1} /><Leaf x={540} y={502} rotate={-40} scale={0.7} color="#6cbb45" /><Leaf x={540} y={502} rotate={-125} scale={0.8} color="#3d7f2d" />
    </>
  ),
}

export default function HeroScene({ rubro, accent, className = '' }) {
  if (!Object.hasOwn(SCENES, rubro)) return null
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true" overflow="visible" className={className}>
      {SCENES[rubro](accent)}
    </svg>
  )
}
