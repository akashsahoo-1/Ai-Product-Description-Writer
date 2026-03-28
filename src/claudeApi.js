// ============================================================
// Groq API Integration
// Get your free key from: https://console.groq.com/
// For production, use an environment variable (.env file):
// VITE_GROQ_API_KEY=gsk_...
// ============================================================

function buildPrompt({ productName, details, tone, language }) {
  return `Generate comprehensive ecommerce copy for this product:

Product Name: ${productName || "Unknown Product"}
Details: ${details || "No additional details provided"}
Tone: ${tone}
Language: ${language}

Return a JSON object with EXACTLY these fields:
{
  "seo_title": "55-65 character SEO-optimized product title",
  "meta_description": "150-160 character compelling meta description",
  "bullet_features": [
    "Benefit-led feature 1 starting with a strong verb",
    "Benefit-led feature 2 starting with a strong verb",
    "Benefit-led feature 3 starting with a strong verb",
    "Benefit-led feature 4 starting with a strong verb",
    "Benefit-led feature 5 starting with a strong verb"
  ],
  "meta_tags": {
    "keywords": "comma-separated relevant keywords (8-12 keywords)",
    "og_title": "Open Graph title for social sharing",
    "og_description": "Open Graph description (120-140 chars)",
    "twitter_card": "summary_large_image",
    "canonical_slug": "url-friendly-product-slug"
  },
  "social_copy": {
    "instagram": "Engaging Instagram caption with emojis and hashtags (150-220 chars)",
    "facebook": "Compelling Facebook post with a clear CTA (180-250 chars)",
    "twitter": "Punchy Twitter/X post under 280 chars with 2-3 hashtags",
    "whatsapp": "Friendly WhatsApp message format with product highlight (100-160 chars)"
  },
  "ai_insight": "Two sentences of sharp market positioning analysis. First sentence identifies the target customer and key differentiator. Second sentence suggests the primary marketing channel and value proposition angle."
}

IMPORTANT: 
- Write everything in ${language}
- Use a ${tone} tone throughout
- All character counts must be within specified ranges
- JSON must be valid and parseable`;
}

export async function generateProductCopy({ productName, details, tone, language, imageBase64 }) {
  // Build the user prompt (note: Groq/llama doesn't support image input via this endpoint,
  // so if an image is provided we include a note for the model to rely on text details)
  let prompt = buildPrompt({ productName: productName || (imageBase64 ? "Product in image" : undefined), details, tone, language });

  if (imageBase64) {
    prompt += "\n\nNote: A product image was uploaded by the user. Analyze the product name and details provided above to generate accurate copy.";
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are an expert ecommerce copywriter. You MUST respond with ONLY a raw JSON object. Absolutely no markdown, no ```json, no ```, no explanation, no extra text. Start your response with { and end with }"
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  const text = data.choices[0].message.content;

  // Robust JSON extraction — handles markdown fences, leading/trailing prose
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in response");
  }

  const clean = jsonMatch[0].trim();

  try {
    return JSON.parse(clean);
  } catch {
    throw new Error("AI returned invalid JSON. Please try again.");
  }
}
