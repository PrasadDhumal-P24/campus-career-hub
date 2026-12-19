const mongoose = require("mongoose");

let connecting = null;

// Safe to call many times: reuses the open connection. This matters on serverless
// hosts like Vercel, where a function instance can handle many requests.
async function connectDB() {
    if (mongoose.connection.readyState === 1) return;

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing. Add it to Server/.env");
    }

    if (!connecting) {
        connecting = mongoose
            .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000, maxPoolSize: 5 })
            .then(() => console.log("MongoDB connected successfully!"))
            .catch((error) => {
                connecting = null; // allow a retry on the next request
                throw error;
            });
    }
    await connecting;
}

module.exports = connectDB;
