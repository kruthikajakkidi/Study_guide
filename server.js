import express from 'express';
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { studyApp } from './APIs/studyapi.js';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file explicitly
dotenv.config({ path: path.join(__dirname, '.env') });

console.log("📁 Current directory:", __dirname);
console.log("🔑 Environment variables loaded:");
console.log("  GROQ_API_KEY:", process.env.GROQ_API_KEY ? "✅ Present" : "❌ Missing");
console.log("  MONGO_URI:", process.env.MONGO_URI ? "✅ Present" : "❌ Missing");
console.log("  PORT:", process.env.PORT || "4000 (default)");

const app = express();

// Update CORS for your frontend
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'file://*'],
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use("/study-api", studyApp);

// Health check route
app.get("/health", (req, res) => {
    res.json({ 
        status: "OK", 
        message: "Server is running",
        env: {
            groqKey: process.env.GROQ_API_KEY ? "Set" : "Not set",
            mongoURI: process.env.MONGO_URI ? "Set" : "Not set"
        }
    });
});

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/study_db");
        console.log("✅ Database connection success");

        const port = process.env.PORT || 4000;
        app.listen(port, () => console.log(`🚀 Server running on http://localhost:${port}`));
    } catch (err) {
        console.log("❌ Database error:", err);
        process.exit(1);
    }
}

connectDB();