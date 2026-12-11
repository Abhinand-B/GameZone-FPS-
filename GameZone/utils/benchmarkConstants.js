// Shared constants for the benchmark system (no database code, so scripts and tests can use it).

const RESOLUTIONS = ["1080p", "1440p", "4K"];
const PRESETS = ["Low", "Medium", "High", "Ultra"];

// "game"  = one result for one game
// "suite" = a result a reviewer published as an average across their whole game suite
const SCOPES = ["game", "suite"];
const SUITE_GAME = "All games (average)";

// Turns "NVIDIA GeForce RTX 4060 Ti 8 GB" and "RTX 4060 Ti 8GB" into the same key,
// so names match even when they are written slightly differently.
const modelKey = (name = "") =>
    String(name)
        .toLowerCase()
        .replace(/\b(amd|intel|nvidia|geforce|radeon)\b/g, " ")
        .replace(/(\d+)\s*gb\b/g, "$1gb")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

module.exports = { RESOLUTIONS, PRESETS, SCOPES, SUITE_GAME, modelKey };
