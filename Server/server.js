const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Opportunity = require("./Model/Opportunity");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors());
app.use(express.json());

// Temporary data
let opportunities = [
    {
        id: 1,
        title: "Frontend Developer Intern",
        company: "Tech Solutions",
        type: "Internship"
    },
    {
        id: 2,
        title: "React Developer",
        company: "WebWorks",
        type: "Full-time"
    }
];

app.get("/api/opportunities", async (req, res) => {
    try {
        const opportunities = await Opportunity.find()
        res.status(200).json({
            count: opportunities.length,
            opportunities: opportunities
        });

    } catch (error) {
        res.status(500).json({
            message: "failed to fetch opportunities",
            error: error.message
        });

    }

});

// POST API - Save Opportunity in MongoDB
app.post("/api/opportunities", async (req, res) => {
    try {
        const {
            title,
            company,
            type,
            location,
            deadline,
            link
        } = req.body;

        const newOpportunity = new Opportunity({
            title,
            company,
            type,
            location,
            deadline,
            link
        });

        const savedOpportunity = await newOpportunity.save();

        res.status(201).json({
            message: "Opportunity saved successfully!",
            opportunity: savedOpportunity
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to save opportunity",
            error: error.message
        });
    }
});


// PATCH API - Update Opportunity in MongoDB
app.patch("/api/opportunities/:id", async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "company",
            "type",
            "location",
            "deadline",
            "link"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        const updatedOpportunity =
            await Opportunity.findByIdAndUpdate(
                req.params.id,
                updates,
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!updatedOpportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.status(200).json({
            message: "Opportunity updated successfully",
            opportunity: updatedOpportunity
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update opportunity",
            error: error.message
        });
    }
});

app.delete("/api/opportunities/:id", async (req, res) => {
    try {
        const deletedOpportunity = await Opportunity.findByIdAndDelete(req.params.id);

        if (!deletedOpportunity) {
            res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.status(200).json({
            message: "opportunity deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete opportunity",
            error: error.message
        });
    }
});


//mongodb connection and start server

async function startserver() {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("mongodb connected successfully!");

        app.listen(PORT, () => {
            console.log(`server running on this http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("mongodb connection failed!", error.message);
        process.exit(1)

    }

}
startserver();