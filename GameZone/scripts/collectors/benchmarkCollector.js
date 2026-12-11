// Usage:
// node scripts/collectors/benchmarkCollector.js

require("dotenv").config();

const fs = require("fs");
const path = require("path");

// Output file for collected benchmark records
const OUTPUT_FILE = path.join(
    __dirname,
    "../benchmarks-collected.json"
);

// Benchmark source URL from .env
const SOURCE_URL = process.env.BENCHMARK_SOURCE_URL;

// Validate individual benchmark records
const validateRecord = (record) => {
    const errors = [];

    if (!record || typeof record !== "object" || Array.isArray(record)) {
        return ["Invalid benchmark record"];
    }

    const requiredFields = [
        "cpuModel",
        "gpuModel",
        "game",
        "resolution",
        "preset",
        "avgFps",
        "source"
    ];

    for (const field of requiredFields) {
        if (
            record[field] === undefined ||
            record[field] === null ||
            String(record[field]).trim() === ""
        ) {
            errors.push(`${field} is missing`);
        }
    }

    if (
        !["1080p", "1440p", "4K"].includes(record.resolution)
    ) {
        errors.push("Invalid resolution");
    }

    if (
        !["Low", "Medium", "High", "Ultra"].includes(record.preset)
    ) {
        errors.push("Invalid graphics preset");
    }

    const avgFps = Number(record.avgFps);

    if (!Number.isFinite(avgFps) || avgFps <= 0) {
        errors.push("Invalid average FPS");
    }

    if (record.lowFps != null && record.lowFps !== "") {
        const lowFps = Number(record.lowFps);

        if (!Number.isFinite(lowFps) || lowFps <= 0) {
            errors.push("Invalid 1% low FPS");
        } else if (lowFps > avgFps) {
            errors.push("1% low FPS cannot exceed average FPS");
        }
    }

    return errors;
};

// Fetch benchmark records from the configured provider
const collectBenchmarks = async () => {
    if (!SOURCE_URL) {
        throw new Error(
            "BENCHMARK_SOURCE_URL is missing from your .env file."
        );
    }

    console.log("Connecting to benchmark data source...");

    const response = await fetch(SOURCE_URL, {
        headers: {
            Accept: "application/json"
        },
        signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
        throw new Error(
            `Benchmark source returned HTTP ${response.status}`
        );
    }

    const data = await response.json();

    // Accept either an array or { records: [] }
    const records = Array.isArray(data)
        ? data
        : data.records;

    if (!Array.isArray(records)) {
        throw new Error(
            "Source must return an array or an object containing a records array."
        );
    }

    const validRecords = [];
    let skipped = 0;

    for (const [index, record] of records.entries()) {
        const errors = validateRecord(record);

        if (errors.length > 0) {
            skipped++;

            console.log(
                `Skipped record ${index + 1}: ${errors.join(", ")}`
            );

            continue;
        }

        validRecords.push({
            ...record,
            cpuModel: record.cpuModel.trim(),
            gpuModel: record.gpuModel.trim(),
            game: record.game.trim(),
            avgFps: Number(record.avgFps),

            lowFps:
                record.lowFps == null || record.lowFps === ""
                    ? undefined
                    : Number(record.lowFps),

            source: record.source.trim(),

            sourceUrl: record.sourceUrl || SOURCE_URL
        });
    }

    fs.writeFileSync(
        OUTPUT_FILE,
        JSON.stringify(validRecords, null, 4),
        "utf8"
    );

    console.log("\n========== COLLECTION REPORT ==========");
    console.log(`Records received: ${records.length}`);
    console.log(`Valid records: ${validRecords.length}`);
    console.log(`Skipped records: ${skipped}`);
    console.log(`Output: ${OUTPUT_FILE}`);
    console.log("=======================================\n");
};

// Run collector
collectBenchmarks().catch((error) => {
    console.error("Benchmark collection failed:", error.message);
    process.exit(1);
});