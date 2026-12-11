const mongoose = require("mongoose");

const buildSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    name: {
        type: String,
        default: "My Gaming PC",
        trim: true
    },

    tier: {
        type: String,
        enum: ["Rookie", "Challenger", "Elite", "Legend", "Custom"],
        default: "Custom"
    },

    budget: {
        type: Number,
        default: 0
    },

    components: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "product",
    required: true
}],

    totalPrice: {
        type: Number,
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Build", buildSchema);