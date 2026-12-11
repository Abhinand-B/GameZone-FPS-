const express = require("express");

const {
    getOptions,
    getEstimate
} = require("../controller/benchmarkController");

const router = express.Router();

// Games, settings, GPUs and CPUs that have benchmark data
router.get("/options", getOptions);

// Benchmark results for a CPU + GPU pair: { matched, settings, recommended }
router.get("/estimate", getEstimate);

module.exports = router;
