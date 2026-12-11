const { Benchmark, modelKey } = require("../models/benchmark");
const {
    TARGET_FPS,
    RESOLUTION_ORDER,
    PRESET_ORDER,
    resolveKey,
    buildSettings,
    chooseRecommended
} = require("../utils/benchmarkLogic");

const MAX_NAME_LENGTH = 120;
const cleanName = (value) => (typeof value === "string" ? value.trim().slice(0, MAX_NAME_LENGTH) : "");

// GET /api/benchmark/options
// What the database contains: games with per-game results, settings, and the tested GPUs and CPUs.
const getOptions = async (req, res) => {
    try {
        const notSuite = { scope: { $ne: "suite" } };

        const [games, resolutions, presets, gpus, cpus] = await Promise.all([
            Benchmark.distinct("game", notSuite),
            Benchmark.distinct("resolution"),
            Benchmark.distinct("preset"),
            Benchmark.distinct("gpuModel"),
            Benchmark.distinct("cpuModel")
        ]);

        res.set("Cache-Control", "public, max-age=60");
        res.json({
            games: games.sort((a, b) => a.localeCompare(b)),
            resolutions: RESOLUTION_ORDER.filter((r) => resolutions.includes(r)),
            presets: PRESET_ORDER.filter((p) => presets.includes(p)),
            gpus: gpus.sort((a, b) => a.localeCompare(b)),
            cpus: cpus.sort((a, b) => a.localeCompare(b))
        });
    } catch (error) {
        res.status(500).json({ message: "Unable to load benchmark options" });
    }
};

// GET /api/benchmark/estimate?cpu=...&gpu=...
// Every recorded result for the GPU, grouped by resolution and preset, with the CPU pair preferred.
// Response: { matched, gpuModel, settings, recommended, target }
const getEstimate = async (req, res) => {
    try {
        const cpu = cleanName(req.query.cpu);
        const gpu = cleanName(req.query.gpu);

        if (!gpu) {
            return res.status(400).json({ message: "gpu is required" });
        }

        const [cpuKeys, gpuKeys] = await Promise.all([
            Benchmark.distinct("cpuKey"),
            Benchmark.distinct("gpuKey")
        ]);

        const gpuKey = resolveKey(modelKey(gpu), gpuKeys);
        const cpuKey = cpu ? resolveKey(modelKey(cpu), cpuKeys) : null;

        // an unknown GPU is a normal answer, not an error
        if (!gpuKey) {
            return res.json({
                matched: { gpu: false, cpu: Boolean(cpuKey), exactPair: false },
                gpuModel: null,
                settings: [],
                recommended: null,
                target: TARGET_FPS
            });
        }

        const [rows, combos] = await Promise.all([
            Benchmark.find({ gpuKey }).sort({ testedAt: -1, createdAt: -1 }).lean(),
            Benchmark.aggregate([
                { $match: { scope: { $ne: "suite" } } },
                { $group: { _id: { resolution: "$resolution", preset: "$preset", game: "$game" } } }
            ])
        ]);

        const gamesByCombo = new Map();
        for (const { _id } of combos) {
            const key = `${_id.resolution}|${_id.preset}`;
            if (!gamesByCombo.has(key)) gamesByCombo.set(key, new Set());
            gamesByCombo.get(key).add(_id.game);
        }

        const settings = buildSettings(rows, cpuKey, gamesByCombo);

        res.set("Cache-Control", "public, max-age=60");
        res.json({
            matched: {
                gpu: true,
                cpu: Boolean(cpuKey),
                exactPair: settings.some((s) => s.exactCount > 0)
            },
            gpuModel: rows[0].gpuModel,
            settings,
            recommended: chooseRecommended(settings),
            target: TARGET_FPS
        });
    } catch (error) {
        res.status(500).json({ message: "Unable to load benchmark results" });
    }
};

module.exports = { getOptions, getEstimate };
