// One-off helper: gives listings that have no owner to a recruiter account,
// so that recruiter can edit or delete them.
// Usage: npm run claim -- recruiter@example.com
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../Model/User");
const Opportunity = require("../Model/Opportunity");

async function claim() {
    const email = (process.argv[2] || "").trim().toLowerCase();
    if (!email) throw new Error("Usage: npm run claim -- recruiter@example.com");

    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email, role: "recruiter" });
    if (!user) throw new Error(`No recruiter account found for ${email}. Register one first.`);

    const result = await Opportunity.updateMany(
        { createdBy: { $exists: false } },
        { $set: { createdBy: user._id } }
    );
    console.log(`Assigned ${result.modifiedCount} listing(s) to ${email}.`);
}

claim()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
