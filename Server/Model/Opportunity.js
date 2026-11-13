const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    company: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        required: true,
        enum: ["Internship", "Full-time", "Part-time"]
    },

    location: {
        type: String,
        default: "Not specified"
    },

    deadline: {
        type: Date
    },

    link: {
        type: String
    }
}, {
    timestamps: true
});

const Opportunity = mongoose.model("Opportunity", opportunitySchema);

module.exports = Opportunity;