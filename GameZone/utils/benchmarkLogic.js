// Pure benchmark logic (no database access), so it can be tested on its own.
// Nothing here calculates or guesses an FPS number: it only selects, groups and averages
// results that were recorded from published tests.

const RESOLUTION_ORDER = ["1080p", "1440p", "4K"];
const PRESET_ORDER = ["Low", "Medium", "High", "Ultra"];

// the FPS a setting must reach to be recommended
const TARGET_FPS = 60;

// words that change a model's performance, so "rtx 4060" must never stand in for "rtx 4060 ti"
const VARIANT_WORDS = new Set(["ti", "super", "xt", "xtx", "gre"]);

const tokensOf = (key) => key.split(" ").filter(Boolean);

/**
 * Finds which benchmark model a product name refers to.
 * `key` is a normalized name, `knownKeys` are the keys that exist in the database.
 * 1. an exact key match wins;
 * 2. otherwise a known model whose words appear in the name, longest match first
 *    ("Asus Dual RTX 4060 8GB OC" contains "rtx 4060").
 */
const resolveKey = (key, knownKeys) => {
    if (!key) return null;
    if (knownKeys.includes(key)) return key;

    const query = tokensOf(key);
    let best = null;
    let bestLength = 0;

    for (const known of knownKeys) {
        const words = tokensOf(known);
        if (!words.length || words.length > query.length || words.length <= bestLength) continue;

        for (let i = 0; i + words.length <= query.length; i += 1) {
            if (!words.every((word, j) => query[i + j] === word)) continue;

            const next = query[i + words.length];
            const last = words[words.length - 1];
            if (next && VARIANT_WORDS.has(next) && !VARIANT_WORDS.has(last)) continue;

            best = known;
            bestLength = words.length;
            break;
        }
    }

    return best;
};

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const mean = (values) =>
    values.length ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length) : null;

// rows = every result for one entry at one setting, newest first
const pickResult = (rows, cpuKey) => {
    const exact = cpuKey ? rows.find((r) => r.cpuKey === cpuKey) : null;
    return { row: exact || rows[0], exact: Boolean(exact) };
};

const presentEntry = (name, scope, { row, exact }) => ({
    game: name,
    scope,
    matchType: exact ? "exact" : "gpu-only",
    avgFps: isNum(row.avgFps) ? row.avgFps : null,
    lowFps: isNum(row.lowFps) ? row.lowFps : null,
    testedWith: { cpu: row.cpuModel, gpu: row.gpuModel },
    source: row.source,
    sourceUrl: row.sourceUrl || null,
    gameVersion: row.gameVersion || null,
    testedAt: row.testedAt || null,
    notes: row.notes || null
});

// The one number shown for a setting. Priority: average FPS, then 1% low FPS.
const headlineOf = (games, suite) => {
    const avg = mean(games.map((g) => g.avgFps).filter(isNum));
    if (avg != null) return { metric: "average", fps: avg };
    if (suite && isNum(suite.avgFps)) return { metric: "average", fps: Math.round(suite.avgFps) };

    const low = mean(games.map((g) => g.lowFps).filter(isNum));
    if (low != null) return { metric: "low", fps: low };
    if (suite && isNum(suite.lowFps)) return { metric: "low", fps: Math.round(suite.lowFps) };

    return null;
};

const comboKey = (resolution, preset) => `${resolution}|${preset}`;
const byName = (a, b) => a.localeCompare(b);

/**
 * rows         every result for the chosen GPU, newest first
 * cpuKey       the chosen CPU's key, or null when the CPU has no benchmark data
 * gamesByCombo Map "resolution|preset" -> Set of every game tested at that setting (any GPU),
 *              used to list games that have no data for this GPU
 */
const buildSettings = (rows, cpuKey, gamesByCombo = new Map()) => {
    const groups = new Map();

    for (const row of rows) {
        const key = comboKey(row.resolution, row.preset);
        if (!groups.has(key)) groups.set(key, { games: new Map(), suite: [] });
        const group = groups.get(key);

        if (row.scope === "suite") {
            group.suite.push(row);
        } else {
            if (!group.games.has(row.game)) group.games.set(row.game, []);
            group.games.get(row.game).push(row);
        }
    }

    const settings = [];

    for (const [key, group] of groups) {
        const [resolution, preset] = key.split("|");

        const games = [...group.games.entries()]
            .sort(([a], [b]) => byName(a, b))
            .map(([game, list]) => presentEntry(game, "game", pickResult(list, cpuKey)));

        const suite = group.suite.length
            ? presentEntry(group.suite[0].game, "suite", pickResult(group.suite, cpuKey))
            : null;

        const entries = suite ? [...games, suite] : games;
        const exactCount = entries.filter((e) => e.matchType === "exact").length;
        const tested = gamesByCombo.get(key) || new Set();

        settings.push({
            resolution,
            preset,
            headline: headlineOf(games, suite),
            games,
            suite,
            exactCount,
            approxCount: entries.length - exactCount,
            missing: [...tested].filter((g) => !group.games.has(g)).sort(byName)
        });
    }

    return settings.sort(
        (a, b) =>
            RESOLUTION_ORDER.indexOf(a.resolution) - RESOLUTION_ORDER.indexOf(b.resolution) ||
            PRESET_ORDER.indexOf(a.preset) - PRESET_ORDER.indexOf(b.preset)
    );
};

/**
 * The setting to show first: the highest resolution at High or Ultra whose headline FPS reaches the target.
 * Otherwise the highest setting at any preset that reaches it; otherwise the setting with the best FPS.
 */
const chooseRecommended = (settings, target = TARGET_FPS) => {
    const usable = settings.filter((s) => s.headline);
    if (!usable.length) return null;

    const rank = (s) => RESOLUTION_ORDER.indexOf(s.resolution) * 10 + PRESET_ORDER.indexOf(s.preset);
    const highest = [...usable].sort((a, b) => rank(b) - rank(a));
    const highIndex = PRESET_ORDER.indexOf("High");

    const pick =
        highest.find((s) => PRESET_ORDER.indexOf(s.preset) >= highIndex && s.headline.fps >= target) ||
        highest.find((s) => s.headline.fps >= target);

    if (pick) {
        return { resolution: pick.resolution, preset: pick.preset, metric: pick.headline.metric, reason: "target" };
    }

    const best = [...usable].sort((a, b) => b.headline.fps - a.headline.fps)[0];
    return { resolution: best.resolution, preset: best.preset, metric: best.headline.metric, reason: "best-available" };
};

module.exports = {
    RESOLUTION_ORDER,
    PRESET_ORDER,
    TARGET_FPS,
    resolveKey,
    buildSettings,
    chooseRecommended
};
