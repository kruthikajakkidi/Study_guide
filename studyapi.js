import express from "express";
import OpenAI from "openai";
import { StudyModel } from '../models/StudyModel.js';

export const studyApp = express.Router();

// Debug: Check if environment variables are loaded
console.log("🔍 Checking environment variables:");
console.log("GROQ_API_KEY exists:", !!process.env.GROQ_API_KEY);
console.log("OPENAI_API_KEY exists:", !!process.env.OPENAI_API_KEY);

// Fix: Ensure API key is properly set
const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;

if (!apiKey) {
    console.error("❌ No API key found! Please set GROQ_API_KEY in your .env file");
    process.exit(1);
}

const client = new OpenAI({
    apiKey: apiKey,  // Use the key we found
    baseURL: "https://api.groq.com/openai/v1"
});

// POST route: Generate and Save to DB
studyApp.post("/plans", async (req, res) => {
    try {
        const { topic, format, level } = req.body;

        // Validate input
        if (!topic || !format || !level) {
            return res.status(400).json({ 
                message: "Please provide topic, format, and level" 
            });
        }

        console.log(`📚 Generating study plan for: ${topic} (${format}, ${level})`);

        const prompt = `Create a study plan for topic: ${topic}. 
Format the response as: ${format}. 
Difficulty level: ${level}. 
Explain clearly for a student learning this topic for the first time.`;

        const completion = await client.chat.completions.create({
            model: "llama3-8b-8192",
            messages: [{ role: "user", content: prompt }]
        });

        const generatedPlan = completion.choices[0].message.content;

        // Save to MongoDB
        const newPlan = new StudyModel({ 
            topic, 
            format, 
            level,
            generatedPlan 
        });
        await newPlan.save();

        console.log("✅ Study plan saved to database");

        res.json({
            message: "✅ AI study plan generated and saved successfully!",
            plan: generatedPlan
        });

    } catch (err) {
        console.error("❌ Error in POST /plans:", err);
        res.status(500).json({ 
            message: "❌ LLM or Database error", 
            error: err.message 
        });
    }
});

// GET route: Fetch all plans
studyApp.get("/plans", async (req, res) => {
    try {
        const plans = await StudyModel.find().sort({ createdAt: -1 });
        res.json({ 
            message: "✅ Plans retrieved successfully", 
            payload: plans 
        });
    } catch (err) {
        console.error("❌ Error in GET /plans:", err);
        res.status(500).json({ 
            message: "❌ Error fetching plans", 
            error: err.message 
        });
    }
});