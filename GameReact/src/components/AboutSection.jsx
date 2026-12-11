import { useId } from 'react';
import { Link } from 'react-router-dom';

/* ---------- content ---------- */

const STEPS = [
  { title: 'Set your budget', text: 'Type an amount or tap a preset. The homepage instantly shows the performance tier your budget targets and how the money should be split across parts.' },
  { title: 'Open the builder', text: 'Choose a processor, motherboard, memory, graphics card, storage, power supply and cabinet from the catalogue, or let Auto-build pick compatible parts for you.' },
  { title: 'Compatibility is checked live', text: 'Every change is validated as you build. Parts that do not work together glow red and tell you exactly why.' },
  { title: 'Watch your PC power on', text: 'Each part you add lights up on the rig. Once all seven are in and compatible, the build powers on, and the Gaming performance panel shows real benchmark results for your processor and graphics card.' },
  { title: 'Save and come back', text: 'Name your build and save it to My builds. Reopen it any time to tweak parts, compare options or delete it.' },
];

const FEATURES = [
  { icon: 'wallet', title: 'Budget tracking', text: 'See the total, what is left and a warning the moment a build goes over budget. Raise the budget in one click if you want to keep going.' },
  { icon: 'gauge', title: 'Real benchmark results', text: 'FPS from published reviews at 1080p, 1440p and 4K for your graphics card, with the source linked on every result.' },
  { icon: 'shield', title: 'Compatibility checker', text: 'Sockets, memory type, power and fit are verified against the catalogue so you do not discover a mismatch later.' },
  { icon: 'spark', title: 'Auto-build', text: 'Not sure where to start? Auto-build assembles a compatible set for your budget, and tells you the cheapest possible build if the budget is too low.' },
  { icon: 'list', title: 'Searchable catalogue', text: 'Search by name or brand, sort by price, see stock at a glance and filter to parts that fit your remaining budget.' },
  { icon: 'bookmark', title: 'Saved builds', text: 'Keep every plan in one place with a preview of the finished rig, the tier it reaches and the full parts list.' },
];

const TIER_ROWS = [
  { name: 'Rookie', budget: '₹65,000', target: '1080p · Medium', note: 'Esports and casual gaming' },
  { name: 'Challenger', budget: '₹1,01,000', target: '1080p · High', note: 'High-refresh 1080p' },
  { name: 'Elite', budget: '₹1,83,000', target: '1440p · Ultra', note: 'Smooth 1440p, streaming' },
  { name: 'Legend', budget: '₹2,86,000', target: '1440p Ultra · 4K High', note: '4K capable, no compromises' },
];

const FAQS = [
  { q: 'Is GameZone free to use?', a: 'Browsing components and planning a budget is free. You only need an account to save your builds.' },
  { q: 'Where do the FPS numbers come from?', a: 'From published review benchmarks, never from price. Each result shows its source, and results measured with a different processor than yours are marked as approximate. Real results still depend on the game, settings and drivers.' },
  { q: 'Why does a build need seven parts?', a: 'A working PC needs a processor, motherboard, memory, graphics card, storage, power supply and cabinet. Monitor and gadgets are listed in Components, but they do not affect the PC build or its benchmark results.' },
  { q: 'What happens if my build goes over budget?', a: 'You get a clear warning with the exact amount. You can save it anyway, raise your budget, or swap a part for a cheaper one.' },
  { q: 'How does Auto-build choose parts?', a: 'It picks a compatible set that fits your budget. If the budget is too low for any compatible build, it shows the minimum you need.' },
];

const ICONS = {
  wallet: 'M3 7a2 2 0 0 1 2-2h14v4M3 7v10a2 2 0 0 0 2 2h16V9H5a2 2 0 0 1-2-2zM16 14h2',
  gauge: 'M12 14l4-4M3.3 17a10 10 0 1 1 17.4 0',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  spark: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  list: 'M4 6h16M4 12h16M4 18h10',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/* ---------- the desk setup illustration ---------- */

const lerp = (a, b, t) => a + (b - a) * t;

// The keyboard lies on the desk in perspective: the back edge is narrower than the front edge.
const KB = { y0: 440, y1: 474, bl: 222, br: 498, fl: 204, fr: 516 };
const KEY_ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],
  [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7],
  [1.3, 1.3, 1.3, 6, 1.3, 1.3, 1.3, 1.3],
];

const KEYS = (() => {
  const out = [];
  KEY_ROWS.forEach((weights, r) => {
    const rows = KEY_ROWS.length;
    const t0 = r / rows + 0.014;
    const t1 = (r + 1) / rows - 0.014;
    const y0 = lerp(KB.y0, KB.y1, t0);
    const y1 = lerp(KB.y0, KB.y1, t1);
    const l0 = lerp(KB.bl, KB.fl, t0);
    const r0 = lerp(KB.br, KB.fr, t0);
    const l1 = lerp(KB.bl, KB.fl, t1);
    const r1 = lerp(KB.br, KB.fr, t1);
    const total = weights.reduce((s, w) => s + w, 0);
    let acc = 0;
    weights.forEach((w, i) => {
      const a = acc / total + 0.0045;
      acc += w;
      const b = acc / total - 0.0045;
      const pts = [
        [lerp(l0, r0, a), y0], [lerp(l0, r0, b), y0],
        [lerp(l1, r1, b), y1], [lerp(l1, r1, a), y1],
      ].map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
      out.push({ id: `${r}-${i}`, pts });
    });
  });
  return out;
})();

function SetupFan({ cx, cy, r, n = 7 }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className="ab-fan-ring" />
      <g className="ab-spin">
        <circle cx={cx} cy={cy} r={r * 0.92} fill="transparent" />
        {Array.from({ length: n }, (_, i) => (
          <ellipse key={i} cx={cx} cy={cy - r * 0.5} rx={r * 0.2} ry={r * 0.38}
            transform={`rotate(${(360 / n) * i} ${cx} ${cy})`} className="ab-blade" />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.18} className="ab-hub" />
    </g>
  );
}

function DeskSetup() {
  const id = useId().replace(/:/g, '');
  const u = (n) => `${id}-${n}`;
  const ref = (n) => `url(#${u(n)})`;

  return (
    <svg viewBox="0 0 900 540" className="ab-svg" role="img"
      aria-label="A gaming desk with a monitor, keyboard, mouse, headphones and a gaming PC tower">
      <defs>
        <radialGradient id={u('glow')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#00ff88" stopOpacity=".26" />
          <stop offset="1" stopColor="#00ff88" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u('desk')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b271f" />
          <stop offset="1" stopColor="#0e1510" />
        </linearGradient>
        <linearGradient id={u('edge')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24332a" />
          <stop offset="1" stopColor="#0a0f0c" />
        </linearGradient>
        <linearGradient id={u('mat')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0b110d" />
          <stop offset=".5" stopColor="#111c15" />
          <stop offset="1" stopColor="#0b110d" />
        </linearGradient>
        <linearGradient id={u('metal')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#17231b" />
          <stop offset=".5" stopColor="#2c4733" />
          <stop offset="1" stopColor="#17231b" />
        </linearGradient>
        <linearGradient id={u('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0620" />
          <stop offset=".55" stopColor="#2a0a45" />
          <stop offset="1" stopColor="#ff4f8b" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id={u('sun')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd24d" />
          <stop offset="1" stopColor="#ff4f8b" />
        </linearGradient>
        <linearGradient id={u('glass')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id={u('scan')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00ff88" stopOpacity="0" />
          <stop offset=".5" stopColor="#00ff88" stopOpacity=".22" />
          <stop offset="1" stopColor="#00ff88" stopOpacity="0" />
        </linearGradient>
        <clipPath id={u('clip')}><rect x="170" y="140" width="400" height="226" rx="4" /></clipPath>
        <filter id={u('blur')} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id={u('soft')} x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>

      {/* wall glow behind the monitor */}
      <ellipse cx="370" cy="250" rx="340" ry="205" fill={ref('glow')} />
      <g className="ab-rgb">
        <rect x="152" y="118" width="436" height="270" rx="20" fill="#00ff88" opacity=".2" filter={ref('blur')} />
      </g>

      {/* desk */}
      <polygon points="40,395 860,395 892,482 8,482" fill={ref('desk')} stroke="#26372a" strokeWidth="1.5" />
      <line x1="40" y1="396" x2="860" y2="396" stroke="#3a5a45" strokeOpacity=".5" />
      <rect x="8" y="482" width="884" height="18" fill={ref('edge')} stroke="#1c2b20" />
      <rect x="50" y="503" width="14" height="37" fill="#0a0f0c" />
      <rect x="836" y="503" width="14" height="37" fill="#0a0f0c" />
      <g className="ab-rgb">
        <rect x="14" y="500" width="872" height="10" rx="5" fill="#00ff88" opacity=".35" filter={ref('soft')} />
        <rect x="14" y="500" width="872" height="3" rx="1.5" fill="#00ff88" />
      </g>

      {/* light spill from the screen and desk mat */}
      <ellipse cx="370" cy="434" rx="250" ry="18" fill="#00ff88" opacity=".09" />
      <polygon points="176,436 740,436 762,480 154,480" fill={ref('mat')} stroke="#1f3a28" strokeWidth="1.2" />
      <line x1="154" y1="479" x2="762" y2="479" stroke="#00ff88" strokeOpacity=".35" />

      {/* ---------- monitor ---------- */}
      <ellipse cx="370" cy="434" rx="100" ry="6" fill="#000" opacity=".55" />
      <rect x="356" y="372" width="28" height="48" fill={ref('metal')} />
      <path d="M298 432 Q300 420 330 418 L410 418 Q440 420 442 432 Q370 441 298 432Z" fill={ref('metal')} stroke="#2c4733" />
      <rect x="160" y="130" width="420" height="246" rx="12" fill="#080b09" stroke="#26372a" strokeWidth="2" />

      <g clipPath={ref('clip')}>
        <rect x="170" y="140" width="400" height="226" fill={ref('sky')} />
        {[[196, 160], [248, 176], [300, 156], [468, 168], [520, 154], [548, 186], [226, 200]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="#fff" opacity=".7" />
        ))}
        <circle cx="370" cy="268" r="56" fill={ref('sun')} />
        <polygon points="170,306 214,268 258,296 306,252 358,300 410,274 462,304 510,262 570,302 570,312 170,312" fill="#1a0b33" />
        <polygon points="170,312 232,290 290,310 348,296 410,312 470,296 530,310 570,300 570,316 170,316" fill="#0d0518" />
        <rect x="170" y="312" width="400" height="54" fill="#0a0716" />
        {[318, 328, 342, 360].map((y) => (
          <line key={y} x1="170" y1={y} x2="570" y2={y} stroke="#ff4f8b" strokeOpacity=".55" />
        ))}
        {[-60, 20, 90, 160, 230, 300, 370, 440, 510, 580, 650, 720, 800].map((x) => (
          <line key={x} x1="370" y1="312" x2={x} y2="380" stroke="#ff4f8b" strokeOpacity=".45" />
        ))}
        {/* HUD */}
        <text x="184" y="170" className="ab-hud-big">165<tspan className="ab-hud-small"> FPS</tspan></text>
        <rect x="472" y="152" width="86" height="18" rx="3" fill="#000" opacity=".45" stroke="#00ff88" strokeOpacity=".6" />
        <text x="515" y="164.5" textAnchor="middle" className="ab-hud-tag">1440p · ULTRA</text>
        <rect x="184" y="340" width="86" height="7" rx="2" fill="#000" opacity=".5" />
        <rect x="184" y="340" width="62" height="7" rx="2" fill="#00ff88" />
        <g stroke="#00ff88" strokeWidth="1.4" strokeLinecap="round" opacity=".9">
          <line x1="370" y1="236" x2="370" y2="244" /><line x1="370" y1="256" x2="370" y2="264" />
          <line x1="356" y1="250" x2="364" y2="250" /><line x1="376" y1="250" x2="384" y2="250" />
        </g>
        <rect className="ab-scan" x="170" y="140" width="400" height="44" fill={ref('scan')} />
        <polygon points="170,140 340,140 240,366 170,366" fill="#fff" opacity=".04" />
      </g>
      <circle cx="560" cy="368" r="1.8" className="ab-led" />

      {/* ---------- headphones on a stand ---------- */}
      <ellipse cx="104" cy="436" rx="38" ry="8" fill="#000" opacity=".5" />
      <ellipse cx="104" cy="432" rx="32" ry="7" fill="#0f1712" stroke="#26372a" />
      <rect x="101" y="280" width="6" height="152" fill={ref('metal')} />
      <path d="M72 322 C72 262 136 262 136 322" fill="none" stroke="#0a0f0c" strokeWidth="11" strokeLinecap="round" />
      <path d="M72 322 C72 262 136 262 136 322" fill="none" stroke="#2c4733" strokeWidth="2" strokeLinecap="round" transform="translate(0 -3)" />
      <path d="M90 278 C98 272 110 272 118 278" fill="none" stroke="#17231b" strokeWidth="8" strokeLinecap="round" />
      {[70, 138].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="336" rx="16" ry="25" fill="#0d1410" stroke="#26372a" />
          <g className="ab-rgb">
            <ellipse cx={x} cy="336" rx="11" ry="19" fill="none" stroke="#00ff88" strokeWidth="2.2" />
            <ellipse cx={x} cy="336" rx="5" ry="9" fill="#00ff88" opacity=".4" />
          </g>
        </g>
      ))}

      {/* ---------- coffee mug ---------- */}
      <ellipse cx="520" cy="432" rx="17" ry="4" fill="#000" opacity=".5" />
      <rect x="508" y="406" width="24" height="26" rx="4" fill="#1a2a20" stroke="#2c4733" />
      <path d="M532 412 Q542 414 541 421 Q540 427 532 427" fill="none" stroke="#2c4733" strokeWidth="2.4" />
      <ellipse cx="520" cy="406" rx="12" ry="3" fill="#2a1a10" stroke="#2c4733" />
      <path className="ab-steam" d="M515 400 Q512 394 516 389" fill="none" stroke="#9fb0a5" strokeWidth="1.4" strokeLinecap="round" />
      <path className="ab-steam is-late" d="M524 400 Q527 394 523 388" fill="none" stroke="#9fb0a5" strokeWidth="1.4" strokeLinecap="round" />

      {/* ---------- cables ---------- */}
      <path d="M620 443 C618 423 652 426 686 414" fill="none" stroke="#05080a" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M360 438 C360 428 378 428 382 420" fill="none" stroke="#05080a" strokeWidth="2.6" strokeLinecap="round" />

      {/* ---------- PC tower (side panel, tempered glass) ---------- */}
      <ellipse cx="765" cy="432" rx="104" ry="9" fill="#000" opacity=".55" />
      <g transform="translate(680 130)">
        <rect x="14" y="295" width="26" height="7" rx="2" fill="#0a0d0b" />
        <rect x="130" y="295" width="26" height="7" rx="2" fill="#0a0d0b" />
        <rect x="0" y="0" width="170" height="295" rx="12" fill="#0d1310" stroke="#26372a" strokeWidth="1.5" />
        <g className="ab-rgb"><rect x="3" y="22" width="2" height="250" rx="1" fill="#00ff88" /></g>
        <rect x="8" y="8" width="154" height="279" rx="8" fill="#070b08" stroke="#1f3a28" />

        {/* front intake fans */}
        <g className="ab-rgb">
          <SetupFan cx={36} cy={44} r={22} />
          <SetupFan cx={36} cy={98} r={22} />
          <SetupFan cx={36} cy={152} r={22} />
        </g>

        {/* motherboard */}
        <rect x="66" y="20" width="88" height="184" rx="4" fill="#101a13" stroke="#1f3a28" />
        <path d="M72 120 H92 V108 M72 190 H110 M140 100 V196 M120 176 H140" fill="none" stroke="#1f3a28" strokeWidth="1.6" />
        <rect x="124" y="182" width="24" height="6" rx="1" fill="#0b110d" stroke="#2c4733" />

        {/* CPU cooler */}
        <circle cx="100" cy="64" r="27" fill="#0b110d" stroke="#2c4733" />
        <g className="ab-rgb"><SetupFan cx={100} cy={64} r={21} n={9} /></g>

        {/* RAM */}
        <g className="ab-rgb">
          {[130, 136, 142, 148].map((x) => (
            <rect key={x} x={x} y="26" width="4.4" height="58" rx="1" fill="#00ff88" />
          ))}
        </g>

        {/* graphics card */}
        <rect x="62" y="130" width="98" height="42" rx="4" fill="#0b110d" stroke="#2c4733" />
        <g className="ab-rgb">
          <SetupFan cx={88} cy={151} r={14} n={9} />
          <SetupFan cx={132} cy={151} r={14} n={9} />
          <rect x="66" y="168" width="90" height="2" rx="1" fill="#00ff88" />
        </g>

        {/* cables to the PSU */}
        <path d="M70 204 C70 214 82 216 82 224 M150 204 C150 216 140 216 140 224" fill="none" stroke="#05080a" strokeWidth="3" strokeLinecap="round" />

        {/* PSU shroud */}
        <rect x="8" y="212" width="154" height="75" rx="6" fill="#0a0f0c" stroke="#1f3a28" />
        <g className="ab-rgb"><rect x="14" y="213" width="142" height="2" rx="1" fill="#00ff88" /></g>
        {[232, 242, 252, 262].map((y) => (
          <line key={y} x1="60" y1={y} x2="152" y2={y} stroke="#1f3a28" strokeWidth="2.4" strokeLinecap="round" />
        ))}
        <text x="34" y="258" textAnchor="middle" className="ab-case-text">GZ</text>

        <polygon points="8,8 100,8 44,287 8,287" fill={ref('glass')} />
      </g>

      {/* ---------- keyboard ---------- */}
      <polygon points={`${KB.bl - 9},${KB.y0 - 5} ${KB.br + 9},${KB.y0 - 5} ${KB.fr + 9},${KB.y1 + 5} ${KB.fl - 9},${KB.y1 + 5}`}
        fill="#0b110d" stroke="#2c4733" strokeWidth="1.2" strokeLinejoin="round" />
      <g className="ab-rgb">
        {KEYS.map((k) => (
          <polygon key={k.id} points={k.pts} className="ab-key" />
        ))}
      </g>
      <line x1={KB.fl - 9} y1={KB.y1 + 5} x2={KB.fr + 9} y2={KB.y1 + 5} stroke="#3a5a45" strokeOpacity=".6" />

      {/* ---------- mouse ---------- */}
      <ellipse cx="622" cy="472" rx="19" ry="4" fill="#000" opacity=".55" />
      <path d="M606 458 C606 447 612 443 620 443 C628 443 634 447 634 458 C634 466 628 470 620 470 C612 470 606 466 606 458Z"
        fill="#121b15" stroke="#2c4733" strokeWidth="1.2" />
      <path d="M620 444 V454 M606 453 H634" stroke="#2c4733" strokeWidth="1" fill="none" />
      <g className="ab-rgb">
        <rect x="618" y="446" width="4" height="6" rx="2" fill="#00ff88" />
        <path d="M609 464 Q620 472 631 464" fill="none" stroke="#00ff88" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* ---------- section ---------- */

function AboutSection({ savedHref = '/login' }) {
  return (
    <section className="gz-section ab" id="about" aria-labelledby="ab-title">
      <div className="ab-top">
        <div className="ab-copy">
          <p className="ab-eyebrow">About GameZone</p>
          <h2 className="ab-title" id="ab-title">Plan the PC. <span>Know the performance.</span> Build it right.</h2>
          <p className="ab-lead">
            GameZone is a gaming PC planner built around your budget. Tell us what you can spend and
            we show the performance tier you can reach and the parts that get you there. Then build it
            piece by piece, with every choice checked for compatibility and real benchmark results.
          </p>
          <div className="ab-stats">
            <p className="ab-stat"><b>4</b><span>performance tiers</span></p>
            <p className="ab-stat"><b>7</b><span>parts checked together</span></p>
            <p className="ab-stat"><b>9</b><span>component categories</span></p>
            <p className="ab-stat"><b>₹</b><span>prices in rupees</span></p>
          </div>
        </div>

        <div className="ab-stage">
          <div className="ab-setup">
            <DeskSetup />
            <span className="ab-tag" style={{ left: '41%', top: '21%' }}>Monitor</span>
            <span className="ab-tag" style={{ left: '85%', top: '21%' }}>Gaming PC</span>
            <span className="ab-tag" style={{ left: '11.5%', top: '46%' }}>Headset</span>
            <span className="ab-tag is-below" style={{ left: '40%', top: '94.5%' }}>Keyboard</span>
            <span className="ab-tag is-below" style={{ left: '69%', top: '94.5%' }}>Mouse</span>
          </div>
        </div>
      </div>

      <div className="ab-block">
        <div className="ab-head">
          <h3>How GameZone works</h3>
          <p>From a number to a finished build in five steps.</p>
        </div>
        <ol className="ab-steps">
          {STEPS.map((s, i) => (
            <li className="ab-step" key={s.title}>
              <span className="ab-step-n">{i + 1}</span>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="ab-block">
        <div className="ab-head">
          <h3>Everything you need to plan with confidence</h3>
          <p>The tools behind the builder.</p>
        </div>
        <div className="ab-features">
          {FEATURES.map((f) => (
            <article className="ab-feature" key={f.title}>
              <span className="ab-icon"><Icon name={f.icon} /></span>
              <h4>{f.title}</h4>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="ab-block">
        <div className="ab-head">
          <h3>Performance tiers at a glance</h3>
          <p>Your budget sets the tier. Real FPS comes from benchmarks of the parts you pick.</p>
        </div>
        <div className="ab-tiers" role="table" aria-label="Performance tiers">
          <div className="ab-tier-row is-head" role="row">
            <span role="columnheader">Tier</span>
            <span role="columnheader">Budget</span>
            <span role="columnheader">Target</span>
          </div>
          {TIER_ROWS.map((t) => (
            <div className="ab-tier-row" role="row" data-tier={t.name.toLowerCase()} key={t.name}>
              <span role="cell" className="ab-tier-name"><i aria-hidden="true" />{t.name}<small>{t.note}</small></span>
              <span role="cell" data-label="Budget">{t.budget}</span>
              <span role="cell" data-label="Target">{t.target}</span>
            </div>
          ))}
        </div>
        <p className="ab-fine">
          The budget split covers the PC only, not the
          monitor or gadgets.
        </p>
      </div>

      <div className="ab-block ab-faq-wrap">
        <div className="ab-head">
          <h3>Questions, answered</h3>
        </div>
        <div className="ab-faq">
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="ab-cta">
        <div>
          <h3>Ready to build yours?</h3>
          <p>Start with a budget, finish with a PC you have already tested on paper.</p>
        </div>
        <div className="ab-cta-actions">
          <Link to="/buildpc" className="gz-btn gz-btn-solid gz-btn-lg">Build your PC</Link>
          <Link to={savedHref} className="gz-btn gz-btn-ghost gz-btn-lg">Saved builds</Link>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
