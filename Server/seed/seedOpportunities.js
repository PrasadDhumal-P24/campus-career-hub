// Optional: loads clearly labelled demo listings. Run with: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const Opportunity = require("../Model/Opportunity");

const demo = (title, company, type, domain, location, mode, pay, eligibility) => ({
    title,
    company: `${company} (Demo)`,
    type, domain, location, mode, pay, eligibility,
    description: `${company} is a fictional organisation. This sample listing shows how a ${title} opportunity looks on Campus Career Hub. It is demonstration data, not a real vacancy.`,
    link: "https://example.com/apply",
    deadline: new Date("2027-03-31"),
    isDemo: true
});

const listings = [
    demo("Marketing Intern", "BrightLeaf Media", "Internship", "Marketing", "Pune", "Hybrid", "Rs 8,000 / month", "Any stream, final-year students welcome"),
    demo("Junior Accounts Executive", "Northwind Finance", "Full-time", "Finance & Accounts", "Mumbai", "On-site", "Rs 2.4 - 3 LPA", "BCom or BBA graduates"),
    demo("Frontend Developer Intern", "PixelNest Labs", "Internship", "Software & IT", "Remote", "Remote", "Rs 10,000 / month", "BCA, BSc CS or engineering, basic React"),
    demo("Content Writer", "StoryLoom", "Part-time", "Content & Media", "Nashik", "Remote", "Rs 400 / article", "BA or any graduate with good English"),
    demo("HR Assistant Trainee", "PeopleFirst Co", "Internship", "HR", "Jalgaon", "On-site", "Rs 6,000 / month", "BBA, BA or MBA students"),
    demo("Data Analyst Trainee", "Orbit Analytics", "Full-time", "Data", "Bengaluru", "Hybrid", "Rs 3.5 - 4.5 LPA", "BSc, BCA or Statistics graduates"),
    demo("Graphic Design Intern", "Canvas Studio", "Internship", "Design", "Pune", "Hybrid", "Rs 7,000 / month", "Any stream with a design portfolio"),
    demo("Sales Associate", "MarketMile Retail", "Part-time", "Sales", "Nagpur", "On-site", "Rs 12,000 / month", "12th pass or graduates, weekend shifts"),
    demo("Maths Tutor (School)", "LearnBridge", "Part-time", "Teaching", "Remote", "Remote", "Rs 350 / hour", "BSc Maths or B.Ed students"),
    demo("Operations Executive", "SwiftShip Logistics", "Full-time", "Operations", "Hyderabad", "On-site", "Rs 2.8 - 3.4 LPA", "Any graduate")
];

async function seed() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Seeding is disabled when NODE_ENV=production");
    }
    await mongoose.connect(process.env.MONGO_URI);
    const result = await Opportunity.bulkWrite(
        listings.map((item) => ({
            updateOne: {
                filter: { title: item.title, company: item.company },
                update: { $setOnInsert: item },
                upsert: true
            }
        }))
    );
    console.log(`Seed complete. Inserted ${result.upsertedCount}, skipped ${listings.length - result.upsertedCount} existing.`);
}

seed()
    .catch((error) => {
        console.error("Seed failed:", error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
