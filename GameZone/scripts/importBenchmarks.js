// Usage:
//   node scripts/importBenchmarks.js scripts/review-benchmarks.json            import into MongoDB
//   node scripts/importBenchmarks.js scripts/review-benchmarks.json --dry-run  check only, no database changes
require("dotenv").config();

const fs = require("fs");
const mongoose = require("mongoose");

const { Benchmark, modelKey, SUITE_GAME } = require("../models/benchmark");
const { validateBenchmarkFields, hasValue } = require("../utils/benchmarkValidation");

const file = process.argv[2];
const dryRun = process.argv.includes("--dry-run");

if (!file || file.startsWith("--")) {
    console.error("Give the JSON file to import, e.g. node scripts/importBenchmarks.js scripts/review-benchmarks.json");
    process.exit(1);
}

const run = async () => {
    const records = JSON.parse(fs.readFileSync(file, "utf8"));

    if (!Array.isArray(records)) {
        throw new Error("Benchmark JSON must contain an array of records.");
    }

    if (!dryRun) {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from your .env file.");
        }
        await mongoose.connect(process.env.MONGO_URI);
    }

    let inserted = 0;
    let updated = 0;
    let unchanged = 0;
    let skipped = 0;

    for (const [i, r] of records.entries()) {
        const issues = validateBenchmarkFields(r);

        if (issues.length) {
            skipped += 1;
            console.log(`Skipped record ${i + 1}: ${issues.join("; ")}`);
            continue;
        }

        const scope = r.scope || "game";

        const doc = {
            cpuModel: r.cpuModel.trim(),
            gpuModel: r.gpuModel.trim(),
            cpuKey: modelKey(r.cpuModel),
            gpuKey: modelKey(r.gpuModel),
            scope,
            game: scope === "suite" ? SUITE_GAME : r.game.trim(),
            resolution: r.resolution,
            preset: r.preset,
            avgFps: hasValue(r.avgFps) ? Number(r.avgFps) : undefined,
            lowFps: hasValue(r.lowFps) ? Number(r.lowFps) : undefined,
            source: r.source.trim(),
            sourceUrl: r.sourceUrl?.trim() || undefined,
            gameVersion: r.gameVersion?.trim() || undefined,
            testedAt: r.testedAt ? new Date(r.testedAt) : undefined,
            notes: r.notes?.trim() || undefined
        };

        if (dryRun) {
            inserted += 1;
            continue;
        }

        const result = await Benchmark.updateOne(
            {
                cpuKey: doc.cpuKey,
                gpuKey: doc.gpuKey,
                game: doc.game,
                resolution: doc.resolution,
                preset: doc.preset,
                source: doc.source
            },
            { $set: doc },
            { upsert: true }
        );

        if (result.upsertedCount) inserted += 1;
        else if (result.modifiedCount) updated += 1;
        else unchanged += 1;
    }

    console.log("\n===== BENCHMARK IMPORT REPORT =====");
    console.log(dryRun ? "(dry run: nothing was written)" : "Written to MongoDB");
    console.log(`${dryRun ? "Would import" : "Inserted"}: ${inserted}`);
    if (!dryRun) {
        console.log(`Updated:   ${updated}`);
        console.log(`Unchanged: ${unchanged}`);
    }
    console.log(`Skipped:   ${skipped}`);
    console.log("===================================\n");

    if (!dryRun) await mongoose.disconnect();
};

run().catch(async (err) => {
    console.error("Benchmark import failed:", err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
});
