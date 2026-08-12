import dns from "node:dns";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import adminRoute from "./routes/admin.route.js";

dotenv.config({ path: [".env.local", ".env"] });

// Your local network needs public DNS for MongoDB SRV records. Hosted platforms
// such as Render should keep their platform-provided resolver.
if (process.env.NODE_ENV !== "production") {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();
const PORT = process.env.PORT || 8000;
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map(origin => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.set("trust proxy", 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
            return callback(null, true);
        }
        return callback(new Error("Origin is not allowed by CORS."));
    },
    credentials: true
}));

app.get("/", (_req, res) => res.json({ message: "Job Portal API is running.", success: true }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);
app.use("/api/v1/admin", adminRoute);

app.use((err, _req, res, _next) => {
    console.error(err);
    return res.status(500).json({ message: err.message || "Internal Server Error", success: false });
});

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, "0.0.0.0", () => console.log(`Server running at port ${PORT}`));
    } catch (error) {
        console.error("Unable to start the server:", error.message);
        process.exit(1);
    }
};

startServer();
