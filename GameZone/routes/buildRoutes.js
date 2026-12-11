const express = require("express");
const router = express.Router();

const {
    generateBuild,
    validateComponents,
    saveBuild,
    getMyBuilds,
    deleteBuild
} = require("../controller/buildController.js");

const auth = require("../middleware/auth.js");

router.post("/generate", auth, generateBuild);

router.post("/validate", auth, validateComponents);

router.post("/", auth, saveBuild);

router.get("/my-builds", auth, getMyBuilds);

router.delete("/:id", auth, deleteBuild);

module.exports = router;