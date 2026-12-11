// Run with:  node tests/benchmarkLogic.test.js
const assert = require("assert");
const { modelKey, SUITE_GAME } = require("../utils/benchmarkConstants");
const { resolveKey, buildSettings, chooseRecommended } = require("../utils/benchmarkLogic");
const { validateBenchmarkFields } = require("../utils/benchmarkValidation");

let passed = 0;
const test = (name, fn) => { fn(); passed += 1; console.log("ok  -", name); };

/* ---------- modelKey ---------- */
test("vendor words and VRAM spacing are normalized", () => {
    assert.strictEqual(modelKey("NVIDIA GeForce RTX 4060 Ti 8 GB"), "rtx 4060 ti 8gb");
    assert.strictEqual(modelKey("RTX 4060 Ti 8GB"), "rtx 4060 ti 8gb");
    assert.strictEqual(modelKey("AMD Ryzen 7 9800X3D"), "ryzen 7 9800x3d");
});

/* ---------- resolveKey ---------- */
const gpus = ["rtx 4060", "rtx 4060 ti 8gb", "rtx 4060 ti 16gb", "rx 7600", "rx 7600 xt", "rtx 5090"];

test("exact key match", () => assert.strictEqual(resolveKey("rtx 5090", gpus), "rtx 5090"));
test("product name containing the model", () =>
    assert.strictEqual(resolveKey(modelKey("ASUS Dual GeForce RTX 4060 8GB OC"), gpus), "rtx 4060"));
test("VRAM variants are kept apart", () => {
    assert.strictEqual(resolveKey(modelKey("MSI RTX 4060 Ti Gaming 8GB"), gpus), "rtx 4060 ti 8gb");
    assert.strictEqual(resolveKey(modelKey("MSI RTX 4060 Ti Gaming 16 GB"), gpus), "rtx 4060 ti 16gb");
});
test("a Ti name without VRAM never falls back to the plain 4060", () =>
    assert.strictEqual(resolveKey(modelKey("RTX 4060 Ti"), gpus), null));
test("RX 7600 XT never falls back to RX 7600", () =>
    assert.strictEqual(resolveKey(modelKey("Sapphire RX 7600 XT 16GB"), gpus), "rx 7600 xt"));
test("unknown model and empty name return null", () => {
    assert.strictEqual(resolveKey("rtx 3050 8gb", gpus), null);
    assert.strictEqual(resolveKey("", gpus), null);
});

/* ---------- buildSettings: per-game rows ---------- */
const row = (o) => ({
    cpuKey: "ryzen 5 7600", cpuModel: "Ryzen 5 7600", gpuModel: "RTX 4060", scope: "game",
    game: "Game A", resolution: "1080p", preset: "High", avgFps: 100, lowFps: 80, source: "Test source", ...o
});
const rows = [
    row({ game: "Game A", avgFps: 120 }),
    row({ game: "Game B", cpuKey: "core i5 14400f", cpuModel: "Core i5-14400F", avgFps: 90 }),
    row({ game: "Game B", avgFps: 95, cpuKey: "ryzen 7 7800x3d", cpuModel: "Ryzen 7 7800X3D" }),
    row({ game: "Game A", resolution: "1440p", preset: "Ultra", avgFps: 55 }),
    row({ game: "Game A", resolution: "1440p", preset: "High", avgFps: 75 })
];
const gamesByCombo = new Map([
    ["1080p|High", new Set(["Game A", "Game B", "Game C"])],
    ["1440p|Ultra", new Set(["Game A"])],
    ["1440p|High", new Set(["Game A"])]
]);
const settings = buildSettings(rows, "ryzen 5 7600", gamesByCombo);

test("one entry per resolution and preset, in order", () =>
    assert.deepStrictEqual(settings.map((s) => `${s.resolution} ${s.preset}`), ["1080p High", "1440p High", "1440p Ultra"]));
test("exact CPU pair is preferred and flagged", () => {
    const a = settings[0].games.find((g) => g.game === "Game A");
    assert.strictEqual(a.matchType, "exact");
    assert.strictEqual(a.avgFps, 120);
});
test("another CPU is flagged approximate and uses the newest row", () => {
    const b = settings[0].games.find((g) => g.game === "Game B");
    assert.strictEqual(b.matchType, "gpu-only");
    assert.strictEqual(b.avgFps, 90);
    assert.strictEqual(b.testedWith.cpu, "Core i5-14400F");
});
test("headline is the average FPS across games; counts and missing games are right", () => {
    assert.deepStrictEqual(settings[0].headline, { metric: "average", fps: 105 });
    assert.strictEqual(settings[0].exactCount, 1);
    assert.strictEqual(settings[0].approxCount, 1);
    assert.deepStrictEqual(settings[0].missing, ["Game C"]);
});
test("unknown CPU gives approximate results only", () =>
    assert.strictEqual(buildSettings(rows, null, gamesByCombo)[0].exactCount, 0));

/* ---------- buildSettings: suite rows with only a 1% low value ---------- */
const suiteRow = (o) => ({
    cpuKey: "ryzen 7 9800x3d", cpuModel: "Ryzen 7 9800X3D", gpuModel: "RTX 4060", scope: "suite",
    game: SUITE_GAME, resolution: "1080p", preset: "Ultra", avgFps: null, lowFps: 66.5, source: "TechPowerUp", ...o
});
const suiteSettings = buildSettings([
    suiteRow({}),
    suiteRow({ resolution: "1440p", lowFps: 48.3 }),
    suiteRow({ resolution: "4K", lowFps: 25.8 })
], "ryzen 7 9800x3d");

test("a suite row with no average uses the 1% low as the headline and never invents an average", () => {
    const s = suiteSettings[0];
    assert.deepStrictEqual(s.headline, { metric: "low", fps: 67 });
    assert.strictEqual(s.suite.avgFps, null);
    assert.strictEqual(s.suite.lowFps, 66.5);
    assert.strictEqual(s.games.length, 0);
    assert.strictEqual(s.exactCount, 1);
});
test("suite rows from a different CPU are approximate", () =>
    assert.strictEqual(buildSettings([suiteRow({})], "core i5 14400f")[0].approxCount, 1));
test("recommendation works from 1% low data", () => {
    const rec = chooseRecommended(suiteSettings);
    assert.deepStrictEqual(rec, { resolution: "1080p", preset: "Ultra", metric: "low", reason: "target" });
});

/* ---------- chooseRecommended ---------- */
const s = (resolution, preset, fps, metric = "average") => ({ resolution, preset, headline: { metric, fps } });

test("picks the highest High/Ultra setting that reaches 60 FPS", () => {
    const rec = chooseRecommended([s("1080p", "Ultra", 110), s("1440p", "High", 75), s("1440p", "Ultra", 55), s("4K", "Low", 64)]);
    assert.deepStrictEqual(rec, { resolution: "1440p", preset: "High", metric: "average", reason: "target" });
});
test("falls back to a lower preset when no High/Ultra setting reaches the target", () => {
    const rec = chooseRecommended([s("1080p", "Low", 90), s("1080p", "High", 50)]);
    assert.strictEqual(rec.preset, "Low");
    assert.strictEqual(rec.reason, "target");
});
test("falls back to the best available when nothing reaches the target", () => {
    const rec = chooseRecommended([s("1080p", "Low", 45), s("1440p", "Low", 30)]);
    assert.deepStrictEqual(rec, { resolution: "1080p", preset: "Low", metric: "average", reason: "best-available" });
});
test("no usable settings gives null", () => {
    assert.strictEqual(chooseRecommended([]), null);
    assert.strictEqual(chooseRecommended([{ resolution: "1080p", preset: "Low", headline: null }]), null);
});

/* ---------- validation ---------- */
const good = {
    cpuModel: "Ryzen 7 9800X3D", gpuModel: "RT  X 4060", game: SUITE_GAME, scope: "suite", resolution: "1080p",
    preset: "Ultra", avgFps: null, lowFps: 66.5, source: "TechPowerUp", sourceUrl: "https://www.techpowerup.com/review/x/"
};
test("a 1% low only record is valid", () => assert.deepStrictEqual(validateBenchmarkFields(good), []));
test("a record with neither average nor 1% low is rejected", () =>
    assert.ok(validateBenchmarkFields({ ...good, lowFps: null }).length > 0));
test("1% low above the average is rejected", () =>
    assert.ok(validateBenchmarkFields({ ...good, avgFps: 50, lowFps: 60 }).some((e) => e.includes("lowFps"))));
test("bad resolution, preset, scope, url and date are rejected", () => {
    assert.ok(validateBenchmarkFields({ ...good, resolution: "720p" }).length);
    assert.ok(validateBenchmarkFields({ ...good, preset: "Max" }).length);
    assert.ok(validateBenchmarkFields({ ...good, scope: "all" }).length);
    assert.ok(validateBenchmarkFields({ ...good, sourceUrl: "ftp://x" }).length);
    assert.ok(validateBenchmarkFields({ ...good, testedAt: "not a date" }).length);
});
test("the blank import template is rejected", () =>
    assert.ok(validateBenchmarkFields({ cpuModel: "", gpuModel: "", game: "", resolution: "1080p", preset: "High", avgFps: null, lowFps: null, source: "" }).length >= 5));

console.log(`\nAll ${passed} tests passed.`);
