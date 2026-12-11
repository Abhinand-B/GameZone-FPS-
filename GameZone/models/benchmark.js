const mongoose = require("mongoose");

const {
    RESOLUTIONS,
    PRESETS,
    SCOPES,
    SUITE_GAME,
    modelKey
} = require("../utils/benchmarkConstants");

const benchmarkSchema = new mongoose.Schema(
    {
        cpuModel: { type: String, required: true, trim: true },
        gpuModel: { type: String, required: true, trim: true },
        cpuKey: { type: String, index: true },
        gpuKey: { type: String, index: true },

        // "game": one game. "suite": the reviewer's average across their whole game suite.
        scope: { type: String, enum: SCOPES, default: "game" },
        game: { type: String, required: true, trim: true },

        resolution: { type: String, enum: RESOLUTIONS, required: true },
        preset: { type: String, enum: PRESETS, required: true },

        // either or both may be missing; a missing value is never estimated
        avgFps: { type: Number, min: 1, max: 2000 },
        lowFps: { type: Number, min: 1, max: 2000 }, // 1% low

        source: { type: String, required: true, trim: true },
        sourceUrl: {
            type: String,
            trim: true,
            validate: {
                validator: (v) => !v || /^https?:\/\//i.test(v),
                message: "sourceUrl must be an http(s) link"
            }
        },
        gameVersion: { type: String, trim: true },
        testedAt: { type: Date },
        notes: { type: String, trim: true, maxlength: 300 }
    },
    { timestamps: true }
);

// Generate the normalized keys and check the FPS fields
benchmarkSchema.pre("validate", function (next) {
    this.cpuKey = modelKey(this.cpuModel);
    this.gpuKey = modelKey(this.gpuModel);

    if (this.scope === "suite") this.game = SUITE_GAME;

    if (this.avgFps == null && this.lowFps == null) {
        this.invalidate("avgFps", "Provide an average FPS, a 1% low FPS, or both");
    }
    if (this.avgFps != null && this.lowFps != null && this.lowFps > this.avgFps) {
        this.invalidate("lowFps", "1% low FPS cannot exceed average FPS");
    }

    next();
});

// Prevent duplicate records from the same source
benchmarkSchema.index(
    { cpuKey: 1, gpuKey: 1, game: 1, resolution: 1, preset: 1, source: 1 },
    { unique: true }
);

module.exports = {
    Benchmark: mongoose.models.Benchmark || mongoose.model("Benchmark", benchmarkSchema),
    RESOLUTIONS,
    PRESETS,
    SCOPES,
    SUITE_GAME,
    modelKey
};
