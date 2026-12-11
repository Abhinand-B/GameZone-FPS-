// Shared data and helpers for the homepage.

// impact = how much this part moves your frame rate (out of 10)
export const SLOTS = [
  { name: 'Processor', category: 'CPU', impact: 8, text: 'Feeds the GPU every frame. A weak CPU causes stutter in esports and open-world games.' },
  { name: 'Graphics card', category: 'GPU', impact: 10, text: 'Decides your resolution, settings and FPS. Spend here first.' },
  { name: 'Memory', category: 'RAM', impact: 5, text: '16 GB is the floor. 32 GB keeps streaming and Discord running beside the game.' },
  { name: 'Motherboard', category: 'Motherboard', impact: 3, text: 'Sets which parts fit together and how far you can upgrade later.' },
  { name: 'Storage', category: 'Storage', impact: 4, text: 'NVMe SSDs cut load times and hold your growing game library.' },
  { name: 'Power supply', category: 'PSU', impact: 2, text: 'Stable power for every other part. Never the place to cut corners.' },
  { name: 'Cabinet', category: 'Cabinet', impact: 2, text: 'Holds everything together. Good airflow keeps temperatures low so parts hold their boost clocks.' },
  { name: 'Monitor', category: 'Monitor', impact: 6, text: 'Refresh rate and resolution decide how many of your frames you actually see. Match it to your GPU.' },
  { name: 'Gadgets', category: 'Gadgets', impact: 1, text: 'Mouse, keyboard, headphones and other accessories. They don’t add FPS, but they decide how a game feels.' },
];

export const TIERS = [
  { id: 'rookie', name: 'Rookie', min: 0, spec: '1080p · Medium',
    blurb: 'Entry-level gaming PC. Perfect for esports titles, casual gaming and everyday performance.' },
  { id: 'challenger', name: 'Challenger', min: 101000, spec: '1080p · High',
    blurb: 'Mid-range gaming PC. Smooth gameplay, high-refresh gaming and excellent 1080p performance.' },
  { id: 'elite', name: 'Elite', min: 183000, spec: '1440p · Ultra',
    blurb: 'High-performance gaming PC. Excellent 1440p gaming with high frame rates and premium visuals.' },
  { id: 'legend', name: 'Legend', min: 286000, spec: '1440p Ultra · 4K High',
    blurb: 'Ultimate gaming experience. Premium hardware, high-refresh gaming, 4K capability and exceptional multitasking performance.' },
];

// Recommended spec class for each tier. These describe the class of part to aim for;
// the exact models come from your store catalogue when the user builds.
export const SPECS = {
  rookie: {
    plays: 'Built for esports titles and 1080p gaming at Medium settings.',
    monitor: '1080p, 75–144 Hz',
    parts: [
      { label: 'Processor', value: '6-core, 12-thread class (Ryzen 5 5600 or Core i5-12400F level)' },
      { label: 'Graphics card', value: '6–8 GB VRAM (RTX 3050 or RX 6600 level)' },
      { label: 'Memory', value: '16 GB DDR4-3200, 2 × 8 GB' },
      { label: 'Storage', value: '500 GB – 1 TB NVMe SSD' },
      { label: 'Motherboard', value: 'B550 / B660 class, 4 RAM slots, 1 NVMe slot' },
      { label: 'Power supply', value: '550 W, 80+ Bronze' },
      { label: 'Cabinet', value: 'Mid tower with a mesh front and 2 fans' },
    ],
  },
  challenger: {
    plays: 'Built for high-refresh 1080p gaming at High settings, with light 1440p as a stretch.',
    monitor: '1080p 165 Hz, or 1440p 144 Hz',
    parts: [
      { label: 'Processor', value: '6 to 8 cores on a current platform (Ryzen 5 7600 or Core i5-14400F level)' },
      { label: 'Graphics card', value: '8–12 GB VRAM (RTX 4060 Ti, RTX 5060 or RX 7700 XT level)' },
      { label: 'Memory', value: '16 GB DDR5-5600 (32 GB if you stream)' },
      { label: 'Storage', value: '1 TB NVMe SSD (Gen 4)' },
      { label: 'Motherboard', value: 'B650 / B760 class, DDR5, room to upgrade the CPU' },
      { label: 'Power supply', value: '650 W, 80+ Bronze or Gold' },
      { label: 'Cabinet', value: 'Airflow case with 3 fans and a tower cooler' },
    ],
  },
  elite: {
    plays: 'Built for 1440p gaming at Ultra settings, with room for streaming and heavy multitasking.',
    monitor: '1440p, 144–240 Hz',
    parts: [
      { label: 'Processor', value: '8-core gaming CPU (Ryzen 7 7800X3D or Core i7-14700K level)' },
      { label: 'Graphics card', value: '16 GB VRAM (RTX 5070 Ti or RX 9070 XT level)' },
      { label: 'Memory', value: '32 GB DDR5-6000, 2 × 16 GB' },
      { label: 'Storage', value: '2 TB NVMe SSD (Gen 4)' },
      { label: 'Motherboard', value: 'X670 / Z790 class with solid power delivery' },
      { label: 'Power supply', value: '850 W, 80+ Gold' },
      { label: 'Cabinet', value: 'Airflow case with 4+ fans and a 240/360 mm liquid cooler' },
    ],
  },
  legend: {
    plays: 'Built for 1440p Ultra and 4K at High settings, plus streaming, editing and everything running at once.',
    monitor: '1440p 240 Hz, or 4K 144 Hz',
    parts: [
      { label: 'Processor', value: 'Top-end 8 to 16 cores (Ryzen 7 9800X3D or Core i9 level)' },
      { label: 'Graphics card', value: '16–24 GB+ VRAM (RTX 5080 or RX 9070 XT-and-above level)' },
      { label: 'Memory', value: '32–64 GB DDR5-6000 or faster' },
      { label: 'Storage', value: '2 TB NVMe SSD (Gen 4/5), with a second drive for games' },
      { label: 'Motherboard', value: 'X870 / Z890 class with Wi-Fi 7 and fast USB' },
      { label: 'Power supply', value: '1000 W, 80+ Gold or Platinum' },
      { label: 'Cabinet', value: 'Premium case, 360 mm liquid cooler and strong airflow' },
    ],
  },
};

export const POWER = [
  { label: 'GPU', share: 40 },
  { label: 'CPU', share: 20 },
  { label: 'Motherboard', share: 10 },
  { label: 'SSD', share: 8 },
  { label: 'RAM', share: 8 },
  { label: 'PSU', share: 7 },
  { label: 'Case + cooling', share: 7 },
];
export const MAX_SHARE = Math.max(...POWER.map((r) => r.share));

// one preset per tier: Rookie, Challenger, Elite, Legend (target budgets)
export const PRESETS = [65000, 101000, 183000, 286000];
export const tierFor = (b) => [...TIERS].reverse().find((t) => b >= t.min) || TIERS[0];
export const inr = (n) => '₹' + (Math.round(n / 100) * 100).toLocaleString('en-IN');
