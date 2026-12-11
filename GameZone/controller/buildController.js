const Build = require("../models/build.js");
const Product = require("../models/product.js");
const checkCompatibility = require("../utils/compatibility.js");

const CATEGORIES = [
    "CPU",
    "Motherboard",
    "RAM",
    "GPU",
    "PSU",
    "Cabinet",
    "Storage"
];

const TIER_BUDGETS = {
    Rookie: 65000,
    Challenger: 101000,
    Elite: 183000,
    Legend: 286000
};


// GENERATE AUTOMATIC PC BUILD

const generateBuild = async (req, res) => {
    try {
        const { tier, budget: customBudget } = req.body;

        const TIER_BUDGETS = {
            Rookie: 65000,
            Challenger: 101000,
            Elite: 183000,
            Legend: 286000
        };

        let budget;
        let selectedTier;

        if (tier && TIER_BUDGETS[tier]) {
            budget = TIER_BUDGETS[tier];
            selectedTier = tier;
        } else if (customBudget && Number(customBudget) > 0) {
            budget = Number(customBudget);
            selectedTier = "Custom";
        } else {
            return res.status(400).json({
                message: "Please select a valid tier or enter a valid budget"
            });
        }

        const CATEGORIES = [
            "CPU", "Motherboard", "RAM",
            "GPU", "PSU", "Cabinet", "Storage"
        ];

        const products = await Product.find({
            category: { $in: CATEGORIES },
            stock: { $gt: 0 }
        });

        const groups = {};

        CATEGORIES.forEach(category => {
            groups[category] = products
                .filter(item => item.category === category)
                .sort((a, b) => a.price - b.price);
        });

        const missingCategories = CATEGORIES.filter(
            category => groups[category].length === 0
        );

        if (missingCategories.length > 0) {
            return res.status(400).json({
                message: "Some component categories have no available products",
                missingCategories
            });
        }

        const getNumber = (value) => {
            const number = parseFloat(value);
            return isNaN(number) ? 0 : number;
        };

        const getRAMCapacity = (ram) => {
            return getNumber(ram?.specifications?.capacity);
        };

        const getQualityScore = (build) => {
            let score = 0;

            const getComponent = (category) =>
                build.find(item => item.category === category);

            const getNumber = (value) => {
                const number = parseFloat(value);
                return isNaN(number) ? 0 : number;
            };

            const getPerformance = (product, category) => {
                const benchmark = getNumber(
                    product?.specifications?.benchmark
                );

                // Use benchmark when available
                if (benchmark > 0) {
                    return benchmark;
                }

                // Otherwise use relative product price as an estimate
                const products = groups[category];
                const maxPrice = Math.max(
                    ...products.map(item => Number(item.price))
                );

                if (maxPrice === 0) return 0;

                return (Number(product.price) / maxPrice) * 100;
            };

            const cpu = getComponent("CPU");
            const gpu = getComponent("GPU");
            const ram = getComponent("RAM");
            const storage = getComponent("Storage");

            // GPU performance has the highest priority
            score += getPerformance(gpu, "GPU") * 0.60;

            // CPU performance
            score += getPerformance(cpu, "CPU") * 0.30;

            // RAM capacity
            const ramCapacity = getNumber(
                ram?.specifications?.capacity
            );

            if (ramCapacity >= 32) {
                score += 15;
            } else if (ramCapacity >= 16) {
                score += 10;
            } else if (ramCapacity >= 8) {
                score += 3;
            }

            // Storage capacity preference
            const storageCapacity = getNumber(
                storage?.specifications?.capacity
            );

            score += Math.min(storageCapacity / 1000, 2);

            return score;
        };
        let minimumBuild = null;
        let minimumPrice = Infinity;

        let bestBuild = null;
        let bestPrice = 0;
        let bestScore = -Infinity;

        const selected = [];

        const findBuild = (index, totalPrice) => {

            if (index === CATEGORIES.length) {

                const compatibility = checkCompatibility(selected);

                if (!compatibility.compatible) {
                    return;
                }

                // Find cheapest complete compatible build
                if (totalPrice < minimumPrice) {
                    minimumPrice = totalPrice;
                    minimumBuild = [...selected];
                }

                // Find best build within budget
                if (totalPrice <= budget) {

                    const score = getQualityScore(selected);

                    
                    if (score > bestScore) {
                        bestScore = score;
                        bestPrice = totalPrice;
                        bestBuild = [...selected];
                    }
                }

                return;
            }

            const category = CATEGORIES[index];

            for (const product of groups[category]) {

                const newTotal = totalPrice + Number(product.price);

                selected.push(product);

                const compatibility = checkCompatibility(selected);

                if (compatibility.compatible) {
                    findBuild(index + 1, newTotal);
                }

                selected.pop();
            }
        };

        findBuild(0, 0);

        if (!minimumBuild) {
            return res.status(404).json({
                message: "No complete compatible PC build is available with current products"
            });
        }

        if (!bestBuild) {
            return res.status(400).json({
                message: "Your budget is insufficient",
                requestedBudget: budget,
                minimumBudget: minimumPrice,
                additionalAmountNeeded: minimumPrice - budget
            });
        }

        res.status(200).json({
            message: "PC build generated successfully",
            tier: selectedTier,
            requestedBudget: budget,
            minimumBudget: minimumPrice,
            totalPrice: bestPrice,
            remainingBudget: budget - bestPrice,
            components: bestBuild,
            compatibility: checkCompatibility(bestBuild)
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Unable to generate PC build"
        });
    }
};


// VALIDATE SELECTED COMPONENTS

const validateComponents = async (req, res) => {

    try {

        const { components } = req.body;

        if (!Array.isArray(components)) {

            return res.status(400).json({
                message: "Components must be an array"
            });

        }

        if (components.length === 0) {

            return res.status(200).json({
                compatible: true,
                errors: [],
                warnings: [],
                totalPrice: 0
            });

        }

        const uniqueIds = [...new Set(components)];

        if (uniqueIds.length !== components.length) {

            return res.status(400).json({
                message: "Duplicate components are not allowed"
            });

        }

        const products = await Product.find({
            _id: { $in: uniqueIds }
        });

        if (products.length !== uniqueIds.length) {

            return res.status(404).json({
                message: "One or more products were not found"
            });

        }

        const outOfStock = products.filter(
            item => item.stock <= 0
        );

        if (outOfStock.length > 0) {

            return res.status(400).json({
                message: "Some selected components are out of stock",
                outOfStock
            });

        }

        const categories = products.map(
            item => item.category.toLowerCase()
        );

        if (new Set(categories).size !== categories.length) {

            return res.status(400).json({
                message: "Only one product per category is allowed"
            });

        }

        const compatibility = checkCompatibility(products);

        const totalPrice = products.reduce(
            (total, item) => total + Number(item.price),
            0
        );

        res.status(200).json({

            compatible: compatibility.compatible,

            errors: compatibility.errors,

            warnings: compatibility.warnings,

            totalPrice,

            selectedCount: products.length

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to validate components"
        });

    }

};


// SAVE PC BUILD

const saveBuild = async (req, res) => {

    try {

        const {
            name,
            tier,
            budget,
            components,
            budgetExceededConfirmed
        } = req.body;

        if (!Array.isArray(components) || components.length !== CATEGORIES.length) {

            return res.status(400).json({
                message: "Please select all seven PC components"
            });

        }

        const uniqueIds = [...new Set(components)];

        if (uniqueIds.length !== components.length) {

            return res.status(400).json({
                message: "Duplicate components are not allowed"
            });

        }

        const products = await Product.find({
            _id: { $in: uniqueIds }
        });

        if (products.length !== uniqueIds.length) {

            return res.status(404).json({
                message: "One or more selected products were not found"
            });

        }

        const outOfStock = products.filter(
            item => item.stock <= 0
        );

        if (outOfStock.length > 0) {

            return res.status(400).json({
                message: "Some selected components are out of stock"
            });

        }

        const categories = products.map(
            item => item.category.toLowerCase()
        );

        if (
            new Set(categories).size !== categories.length ||
            CATEGORIES.some(category =>
                !categories.includes(category.toLowerCase())
            )
        ) {

            return res.status(400).json({
                message: "Please select exactly one product from each required category"
            });

        }

        const compatibility = checkCompatibility(products);

        if (!compatibility.compatible) {

            return res.status(400).json({
                message: "Selected components are incompatible",
                compatibility
            });

        }

        const totalPrice = products.reduce(
            (total, item) => total + Number(item.price),
            0
        );

        const selectedBudget = Number(budget || 0);

        // Allow budget overrun only after user confirmation

        if (
            selectedBudget > 0 &&
            totalPrice > selectedBudget &&
            budgetExceededConfirmed !== true
        ) {

            return res.status(400).json({

                message: "Your PC build exceeds the selected budget",

                totalPrice,

                budget: selectedBudget,

                requiresConfirmation: true

            });

        }

        const build = await Build.create({

            user: req.user._id,

            name: name || "My Gaming PC",

            tier: tier || "Custom",

            budget: selectedBudget,

            components: uniqueIds,

            totalPrice

        });

        res.status(201).json({

            message: "PC build saved successfully",

            build

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to save PC build"
        });

    }

};


// GET USER BUILDS

const getMyBuilds = async (req, res) => {

    try {

        const builds = await Build.find({
            user: req.user._id
        })
            .populate("components")
            .sort({ createdAt: -1 });

        res.status(200).json(builds);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to fetch saved builds"
        });

    }

};


// DELETE BUILD

const deleteBuild = async (req, res) => {

    try {

        const build = await Build.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!build) {

            return res.status(404).json({
                message: "Build not found"
            });

        }

        await Build.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Build deleted successfully"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to delete build"
        });

    }

};


module.exports = {
    generateBuild,
    validateComponents,
    saveBuild,
    getMyBuilds,
    deleteBuild
};