import { useState } from 'react';
import { SLOTS } from '../data/homeData';

export function Fan({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className="gz-fan-ring" />
      <g className="gz-spin" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={cx} cy={cy - r * 0.5} rx={r * 0.24} ry={r * 0.42}
            transform={`rotate(${a} ${cx} ${cy})`} className="gz-blade" />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.16} className="gz-hub" />
    </g>
  );
}

/* ---------- Small illustration for each component card ---------- */
export function PartArt({ category }) {
  const art = {
    CPU: (
      <>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={i}>
            <line x1={62 + i * 11} y1="14" x2={62 + i * 11} y2="26" className="gz-pin" />
            <line x1={62 + i * 11} y1="94" x2={62 + i * 11} y2="106" className="gz-pin" />
            <line x1="52" y1={28 + i * 9} x2="64" y2={28 + i * 9} className="gz-pin" />
            <line x1="136" y1={28 + i * 9} x2="148" y2={28 + i * 9} className="gz-pin" />
          </g>
        ))}
        <rect x="64" y="26" width="72" height="68" rx="8" className="shape gz-cooler" />
        <rect x="76" y="38" width="48" height="44" rx="5" className="gz-heatspreader" />
        <text x="100" y="64" className="gz-chip-text">CPU</text>
        <circle cx="70" cy="32" r="2.5" className="gz-led" />
      </>
    ),
    GPU: (
      <>
        <rect x="14" y="24" width="172" height="62" rx="8" className="shape gz-gpu" />
        <Fan cx={62} cy={55} r={22} />
        <Fan cx={128} cy={55} r={22} />
        <rect x="160" y="30" width="20" height="4" rx="2" className="gz-led" />
        <rect x="26" y="86" width="90" height="8" rx="1" className="gz-gold" />
        <rect x="14" y="40" width="4" height="30" className="gz-gold" />
      </>
    ),
    RAM: (
      <>
        {[22, 62].map((y) => (
          <g key={y}>
            <rect x="14" y={y} width="172" height="30" rx="3" className="shape gz-ram-stick" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={26 + i * 24} y={y + 6} width="18" height="14" rx="2" className="gz-dram" />
            ))}
            <rect x="14" y={y + 26} width="172" height="4" className="gz-gold" />
            <rect x="170" y={y + 3} width="12" height="3" rx="1.5" className="gz-led" />
          </g>
        ))}
      </>
    ),
    Motherboard: (
      <>
        <rect x="30" y="10" width="140" height="100" rx="6" className="shape gz-board" />
        <rect x="48" y="24" width="30" height="30" rx="3" className="gz-socket" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={118 + i * 10} y="20" width="5" height="40" rx="1" className="gz-slot-ram" />
        ))}
        <rect x="46" y="72" width="100" height="6" rx="2" className="gz-slot-ram" />
        <rect x="46" y="88" width="100" height="6" rx="2" className="gz-slot-ram" />
        <rect x="90" y="30" width="16" height="16" rx="2" className="gz-slot-ram" />
        <path d="M40 62h60M100 62v-10M150 70v30" className="gz-trace" fill="none" />
      </>
    ),
    Storage: (
      <>
        <rect x="16" y="20" width="168" height="26" rx="4" className="shape gz-ssd" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={40 + i * 30} y="26" width="22" height="14" rx="2" className="gz-dram" />
        ))}
        <rect x="16" y="20" width="14" height="26" rx="2" className="gz-gold" />
        <circle cx="176" cy="33" r="3" className="gz-hub" />
        <rect x="30" y="62" width="140" height="44" rx="6" className="shape gz-ssd" />
        <text x="100" y="89" className="gz-chip-text">SSD</text>
        <circle cx="42" cy="74" r="2.5" className="gz-led" />
      </>
    ),
    PSU: (
      <>
        <rect x="30" y="22" width="140" height="76" rx="8" className="shape gz-psu" />
        <circle cx="76" cy="60" r="26" className="gz-fan-ring" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={58 + i * 7} y1="42" x2={58 + i * 7} y2="78" className="gz-vent" />
        ))}
        <rect x="124" y="38" width="30" height="10" rx="2" className="gz-slot-ram" />
        <rect x="124" y="54" width="30" height="10" rx="2" className="gz-slot-ram" />
        <rect x="124" y="70" width="30" height="10" rx="2" className="gz-slot-ram" />
      </>
    ),
    Cabinet: (
      <>
        <rect x="56" y="8" width="88" height="104" rx="8" className="shape gz-case" />
        <rect x="64" y="16" width="56" height="88" rx="4" className="gz-screen" />
        <Fan cx={82} cy={40} r={11} />
        <Fan cx={82} cy={78} r={11} />
        <rect x="124" y="20" width="14" height="80" rx="3" className="gz-slot-ram" />
        <circle cx="131" cy="30" r="2.5" className="gz-led" />
      </>
    ),
    Monitor: (
      <>
        <rect x="20" y="10" width="160" height="84" rx="6" className="shape gz-monitor" />
        <rect x="26" y="16" width="148" height="72" rx="3" className="gz-screen" />
        <path d="M34 78l30-26 24 16 28-32 36 40" className="gz-trace" fill="none" strokeWidth="2.5" />
        <path d="M100 94v12M76 110h48" className="gz-trace" fill="none" strokeWidth="3" />
      </>
    ),
    Gadgets: (
      <>
        <rect x="14" y="70" width="110" height="34" rx="5" className="shape gz-ssd" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <line x1={22 + i * 17} y1="80" x2={32 + i * 17} y2="80" className="gz-vent" />
            <line x1={22 + i * 17} y1="90" x2={32 + i * 17} y2="90" className="gz-vent" />
          </g>
        ))}
        <rect x="142" y="52" width="28" height="48" rx="14" className="shape gz-ssd" />
        <line x1="156" y1="52" x2="156" y2="70" className="gz-vent" />
        <path d="M40 54a28 28 0 0 1 56 0" className="gz-trace" fill="none" strokeWidth="4" />
        <rect x="32" y="48" width="12" height="20" rx="4" className="shape gz-ssd" />
        <rect x="92" y="48" width="12" height="20" rx="4" className="shape gz-ssd" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 200 120" className="gz-art" role="img" aria-label={`${category} illustration`}>
      {art[category]}
    </svg>
  );
}

export function PcRig() {
  const [part, setPart] = useState('GPU');
  const info = SLOTS.find((s) => s.category === part);
  const p = (c) => ({
    className: `gz-part ${part === c ? 'is-on' : ''}`,
    onMouseEnter: () => setPart(c),
    onClick: () => setPart(c),
  });

  return (
    <div className="gz-rig">
      <svg viewBox="0 0 360 520" role="img" aria-label="Gaming setup with the main components labelled">
        <g {...p('Cabinet')}>
          <rect x="30" y="8" width="300" height="414" rx="16" className="gz-case" />
        </g>

        {[90, 175, 260].map((y) => <Fan key={y} cx={62} cy={y} r={17} />)}

        <g {...p('Motherboard')}>
          <rect x="95" y="28" width="220" height="300" rx="8" className="shape gz-board" />
          <path d="M110 300h40M110 310h70" className="gz-trace" />
        </g>

        <g {...p('CPU')}>
          <rect x="125" y="50" width="100" height="100" rx="12" className="shape gz-cooler" />
          <Fan cx={175} cy={100} r={36} />
        </g>

        <g {...p('RAM')}>
          {[246, 258, 270, 282].map((x) => (
            <g key={x}>
              <rect x={x} y="48" width="8" height="96" rx="2" className="shape gz-ram" />
              <rect x={x + 2} y="52" width="4" height="6" className="gz-led" />
            </g>
          ))}
        </g>

        <g {...p('Storage')}>
          <rect x="125" y="166" width="70" height="12" rx="3" className="shape gz-ssd" />
          <rect x="205" y="166" width="30" height="12" rx="3" className="shape gz-ssd" />
        </g>

        <g {...p('GPU')}>
          <rect x="88" y="196" width="232" height="58" rx="8" className="shape gz-gpu" />
          <Fan cx={150} cy={225} r={21} />
          <Fan cx={235} cy={225} r={21} />
          <rect x="278" y="204" width="34" height="4" className="gz-led" />
        </g>

        <g {...p('PSU')}>
          <rect x="50" y="352" width="260" height="56" rx="8" className="shape gz-psu" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <line key={i} x1={70 + i * 10} y1="366" x2={70 + i * 10} y2="394" className="gz-vent" />
          ))}
          <text x="262" y="386" className="gz-psu-text">PSU</text>
        </g>

        <g {...p('Monitor')}>
          <rect x="40" y="438" width="150" height="56" rx="6" className="shape gz-monitor" />
          <rect x="46" y="444" width="138" height="44" rx="3" className="gz-screen" />
          <path d="M115 494v10M95 506h40" className="gz-trace" />
        </g>

        <g {...p('Gadgets')}>
          <rect x="206" y="476" width="116" height="26" rx="4" className="shape gz-ssd" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={214 + i * 18} y1="484" x2={222 + i * 18} y2="484" className="gz-vent" />
          ))}
          <ellipse cx="226" cy="450" rx="9" ry="13" className="shape gz-ssd" />
          <path d="M268 466a18 18 0 0 1 36 0" className="gz-trace" fill="none" strokeWidth="3" />
          <rect x="262" y="462" width="9" height="14" rx="3" className="shape gz-ssd" />
          <rect x="301" y="462" width="9" height="14" rx="3" className="shape gz-ssd" />
        </g>
      </svg>

      <div className="gz-rig-info" aria-live="polite">
        <strong>{info.name}</strong>
        <span>{info.text}</span>
      </div>

      <div className="gz-rig-chips" role="group" aria-label="Inspect a part">
        {SLOTS.map((s) => (
          <button key={s.category} type="button"
            className={`gz-chip ${part === s.category ? 'is-on' : ''}`}
            onClick={() => setPart(s.category)}>{s.category}</button>
        ))}
      </div>
    </div>
  );
}
