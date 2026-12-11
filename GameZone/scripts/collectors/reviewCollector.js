// Usage:  node scripts/collectors/reviewCollector.js
// Reads scripts/review-input.json, checks every record, and writes the valid ones to
// scripts/review-benchmarks.json (ready for scripts/importBenchmarks.js).
const fs = require("fs");
const path = require("path");

const REVIEW_SOURCES = require("./reviewSources");
const { SUITE_GAME } = require("../../utils/benchmarkConstants");
const { validateBenchmarkFields, hasValue } = require("../../utils/benchmarkValidation");

const INPUT_FILE = path.join(__dirname, "../review-input.json");
const OUTPUT_FILE = path.join(__dirname, "../review-benchmarks.json");

const validateRecord = (record) => {
    const errors = validateBenchmarkFields(record);
    if (!record || typeof record !== "object") return errors;

    // every record must point at a registered review
    if (!hasValue(record.sourceUrl)) errors.push("sourceUrl is required");

    const sourceEntry = REVIEW_SOURCES.find((s) => s.name === record.source && s.enabled);
    if (!sourceEntry) {
        errors.push("Unregistered or disabled review source");
    } else if (hasValue(record.sourceUrl)) {
        try {
            const url = new URL(record.sourceUrl);
            if (url.protocol !== "https:" || !sourceEntry.allowedHosts.includes(url.hostname)) {
                errors.push("Review URL does not match its registered source");
            }
        } catch {
            // already reported by the field validation
        }
    }

    return errors;
};

const numberOrUndefined = (value) => (hasValue(value) ? Number(value) : undefined);

const run = () => {
    if (!fs.existsSync(INPUT_FILE)) {
        throw new Error("review-input.json not found");
    }

    const records = JSON.parse(fs.readFileSync(INPUT_FILE, "utf8"));
    if (!Array.isArray(records)) {
        throw new Error("Input must contain an array");
    }

    const validRecords = [];
    const seen = new Set();
    let skipped = 0;

    records.forEach((record, index) => {
        const errors = validateRecord(record);

        if (!errors.length) {
            const scope = record.scope || "game";
            const game = scope === "suite" ? SUITE_GAME : record.game.trim();
            const id = [record.cpuModel, record.gpuModel, game, record.resolution, record.preset, record.source]
                .map((v) => String(v).trim().toLowerCase())
                .join("|");

            if (seen.has(id)) errors.push("Duplicate of an earlier record");
            seen.add(id);
        }

        if (errors.length) {
            skipped += 1;
            console.log(`Skipped record ${index + 1}: ${errors.join("; ")}`);
            return;
        }

        const scope = record.scope || "game";

        validRecords.push({
            cpuModel: record.cpuModel.trim(),
            gpuModel: record.gpuModel.trim(),
            scope,
            game: scope === "suite" ? SUITE_GAME : record.game.trim(),
            resolution: record.resolution,
            preset: record.preset,
            avgFps: numberOrUndefined(record.avgFps),
            lowFps: numberOrUndefined(record.lowFps),
            source: record.source,
            sourceUrl: record.sourceUrl,
            gameVersion: record.gameVersion || undefined,
            testedAt: record.testedAt || undefined,
            notes: record.notes || undefined
        });
    });

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(validRecords, null, 4), "utf8");

    const gpus = new Set(validRecords.map((r) => r.gpuModel));
    const settings = new Set(validRecords.map((r) => `${r.resolution} ${r.preset}`));

    console.log("\n===== REVIEW COLLECTION REPORT =====");
    console.log(`Records received: ${records.length}`);
    console.log(`Valid records:    ${validRecords.length}`);
    console.log(`Skipped records:  ${skipped}`);
    console.log(`GPUs covered:     ${gpus.size}`);
    console.log(`Settings covered: ${[...settings].sort().join(", ") || "none"}`);
    console.log(`Output: ${OUTPUT_FILE}`);
    console.log("====================================\n");
};

run();
