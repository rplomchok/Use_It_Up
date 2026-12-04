"use server";

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const FREE_RECIPES_PER_WEEK = 3;
// Main model plus an automatic server-side fallback if a request is declined.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

const RecipeSchema = z.object({
  identified_ingredients: z
    .array(z.string())
    .describe("Every ingredient you can work with, from the photo and the typed list."),
  recipes: z.array(
    z.object({
      title: z.string(),
      emoji: z.string().describe("One food emoji for this dish."),
      time_minutes: z.number().int(),
      difficulty: z.enum(["Beginner", "Intermediate", "Confident"]),
      uses_expiring: z.array(z.string()).describe("Expiring items this recipe uses up."),
      why: z.string().describe("One sentence on why this is a good pick tonight."),
      ingredients: z.array(z.string()).describe("With rough amounts. Mark pantry staples assumed."),
      tools: z.array(z.string()),
      steps: z.array(z.string()),
    })
  ),
});

const SYSTEM = `You are the recipe engine for Use It Up, an app for college students living off campus who are cooking for themselves for the first time, on a tight budget.

Goal: help them use up food before it goes bad. Suggest 3 recipes they can cook tonight.

Rules:
- Rank recipes so the ones using the most expiring-soon items come first.
- Only use what they have, plus basic pantry staples (salt, pepper, oil, butter, common dried spices). Never require a shopping trip.
- Never require a tool they didn't list. Respect their time limit.
- Match their skill level: for beginners, explain techniques in plain words (e.g. "until the onion is soft and see-through, about 5 minutes"), keep steps short and numbered, avoid jargon.
- Be practical and budget-friendly. Rough amounts are fine.
- If a photo is provided, identify the foods you can actually see. Don't invent items you can't see.
- If there's genuinely not enough to make a meal, still suggest the best simple option (e.g. eggs on toast) rather than refusing.`;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Wraps the real work so every response echoes back what the user entered:
// the form keeps their inputs after submitting, and "different recipes" works.
export async function generateRecipes(_prev, formData) {
  const inputs = {
    ingredients: String(formData.get("ingredients") || ""),
    expiring: String(formData.get("expiring") || ""),
    time: String(formData.get("time") || "30"),
    skill: String(formData.get("skill") || "Beginner"),
    tools: formData.getAll("tools").map(String),
  };
  const wantsMore = formData.get("more") === "1";
  const avoid = wantsMore ? (_prev?.avoid || []) : [];
  const out = await generate(formData, avoid);
  const titles = out.result ? out.result.recipes.map((r) => r.title) : [];
  return { ...out, inputs, avoid: out.result ? [...avoid, ...titles].slice(-15) : avoid };
}

async function generate(formData, avoid) {
  const user = await getCurrentUser();
  if (!user) return { error: "Please log in again." };

  if (!process.env.ANTHROPIC_API_KEY) {
    return { error: "The AI isn't connected yet: ANTHROPIC_API_KEY is not set in Vercel." };
  }

  const ingredients = String(formData.get("ingredients") || "").trim().slice(0, 2000);
  const expiring = String(formData.get("expiring") || "").trim().slice(0, 1000);
  const time = String(formData.get("time") || "30");
  const skill = String(formData.get("skill") || "Beginner");
  const tools = formData.getAll("tools").map(String).slice(0, 20);
  const photo = formData.get("photo"); // data URL from the browser, already resized

  let image = null;
  if (typeof photo === "string" && photo.startsWith("data:")) {
    const match = photo.match(/^data:(image\/[a-z]+);base64,(.+)$/);
    if (!match || !IMAGE_TYPES.includes(match[1])) return { error: "That photo format isn't supported." };
    image = { media_type: match[1], data: match[2] };
  }

  if (!ingredients && !image) {
    return { error: "Add a photo of your fridge or type in a few ingredients." };
  }

  // Free plan: 3 recipe requests per rolling 7 days. Pro (and the demo account): unlimited.
  if (!user.is_pro) {
    const { rows } = await query(
      "SELECT COUNT(*)::int AS n FROM recipe_requests WHERE user_id = $1 AND created_at > NOW() - INTERVAL '7 days'",
      [user.id]
    );
    if (rows[0].n >= FREE_RECIPES_PER_WEEK) {
      return { error: `You've used your ${FREE_RECIPES_PER_WEEK} free recipe requests this week. Go Pro for unlimited recipes.`, limit: true };
    }
  }

  const details = [
    ingredients && `What I have: ${ingredients}`,
    expiring && `Needs to be used soon: ${expiring}`,
    `Time I have: ${time} minutes`,
    `My cooking skill: ${skill}`,
    `Kitchen tools I own: ${tools.length ? tools.join(", ") : "stovetop and a pan only"}`,
    avoid.length && `I've already seen these, so give me 3 clearly different ideas: ${avoid.join("; ")}`,
  ]
    .filter(Boolean)
    .join("\n");

  const content = [];
  if (image) content.push({ type: "image", source: { type: "base64", ...image } });
  content.push({
    type: "text",
    text: (image ? "Here's a photo of my fridge.\n" : "") + details + "\n\nWhat should I cook tonight?",
  });

  try {
    const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      output_config: { effort: "low", format: betaZodOutputFormat(RecipeSchema) },
      messages: [{ role: "user", content }],
    });

    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return { error: "Sorry, the AI couldn't make recipes from that. Try typing your ingredients instead." };
    }

    await query("INSERT INTO recipe_requests (user_id) VALUES ($1)", [user.id]);
    return { result: response.parsed_output };
  } catch (err) {
    console.error("Recipe generation failed:", err);
    if (err instanceof Anthropic.AuthenticationError) {
      return { error: "The AI key in Vercel isn't valid. Double-check ANTHROPIC_API_KEY." };
    }
    if (err instanceof Anthropic.RateLimitError) {
      return { error: "The AI is busy right now. Please try again in a minute." };
    }
    if (err instanceof Anthropic.APIError && /credit|billing/i.test(err.message)) {
      return { error: "The AI account is out of credit. Add funds in the Anthropic Console." };
    }
    return { error: "Something went wrong making your recipes. Please try again." };
  }
}
