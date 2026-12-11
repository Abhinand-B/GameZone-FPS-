// One set of rules used by both the collector and the importer, so they can never disagree.
const { RESOLUTIONS, PRESETS, SCOPES } = require("./benchmarkConstants");

const MAX_FPS = 2000;

const isBlank = (value) => value === undefined || value === null || String(value).trim() === "";
const hasValue = (value) => !isBlank(value);

const validateBenchmarkFields = (record) => {
    const errors = [];

    if (!record || typeof record !== "object" || Array.isArray(record)) {
        return ["Record must be an object"];
    }

    for (const field of ["cpuModel", "gpuModel", "game", "source"]) {
        if (isBlank(record[field])) errors.push(`${field} is required`);
    }

    if (hasValue(record.scope) && !SCOPES.includes(record.scope)) {
        errors.push(`scope must be one of ${SCOPES.join(", ")}`);
    }
    if (!RESOLUTIONS.includes(record.resolution)) {
        errors.push(`resolution must be one of ${RESOLUTIONS.join(", ")}`);
    }
    if (!PRESETS.includes(record.preset)) {
        errors.push(`preset must be one of ${PRESETS.join(", ")}`);
    }

    const hasAvg = hasValue(record.avgFps);
    const hasLow = hasValue(record.lowFps);
    const avg = Number(record.avgFps);
    const low = Number(record.lowFps);

    if (!hasAvg && !hasLow) errors.push("an average FPS, a 1% low FPS, or both are required");

    if (hasAvg && !(Number.isFinite(avg) && avg > 0 && avg <= MAX_FPS)) {
        errors.push("avgFps must be a number above 0");
    }
    if (hasLow && !(Number.isFinite(low) && low > 0 && low <= MAX_FPS)) {
        errors.push("lowFps must be a number above 0");
    }
    if (hasAvg && hasLow && Number.isFinite(avg) && Number.isFinite(low) && low > avg) {
        errors.push("lowFps cannot be higher than avgFps");
    }

    if (hasValue(record.sourceUrl)) {
        try {
            if (!["http:", "https:"].includes(new URL(record.sourceUrl).protocol)) {
                errors.push("sourceUrl must be an http(s) link");
            }
        } catch {
            errors.push("sourceUrl is not a valid URL");
        }
    }

    if (hasValue(record.testedAt) && !Number.isFinite(new Date(record.testedAt).getTime())) {
        errors.push("testedAt is not a valid date");
    }

    return errors;
};

module.exports = { validateBenchmarkFields, hasValue, MAX_FPS };
