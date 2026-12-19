require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const { getSecret } = require("./utils/token");
const { apiLimiter } = require("./middleware/rateLimiters");
const authRoutes = require("./routes/authRoutes");
const opportunityRoutes = require("./routes/opportunityRoutes");
const savedRoutes = require("./routes/savedRoutes");
const contactRoutes = require("./routes/contactRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Comma separated list of allowed frontend origins
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

// Needed behind a proxy (Vercel, Render) so rate limiting sees the real client IP
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

// Middleware
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "10kb" }));
app.use("/api", apiLimiter);

// Routes
app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }));

// Connect on demand (reuses the open connection). Needed for serverless hosting.
app.use("/api", async (req, res, next) => {
    await connectDB();
    next();
});

app.use("/api/auth", authRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/contact", contactRoutes);

app.use(notFound);
app.use(errorHandler);

// MongoDB connection and server start
async function startServer() {
    try {
        getSecret(); // fail early if JWT_SECRET is missing
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server failed to start:", error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    startServer();
}

module.exports = app;
