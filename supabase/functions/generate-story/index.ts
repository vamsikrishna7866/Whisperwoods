import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const LANGUAGE_NAMES: Record<string, string> = {
  telugu: "Telugu (తెలుగు)",
  hindi: "Hindi (हिंदी)",
  kannada: "Kannada (ಕನ್ನಡ)",
  english: "English",
  other: "English",
};

const DURATION_WORDS: Record<string, string> = {
  short: "150-200 words",
  medium: "300-400 words",
  long: "500-700 words",
};

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      prompt,
      language,
      ageGroup,
      duration,
      conversation,
      mode,
    } = body;

    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({ error: "A story prompt is required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const langName = LANGUAGE_NAMES[language] || "English";
    const wordCount = DURATION_WORDS[duration] || "300-400 words";
    const age = ageGroup || "6-8";

    const isInteractive = mode === "interactive";
    const history: ChatMessage[] = Array.isArray(conversation) ? conversation : [];

    const systemPrompt = isInteractive
      ? `You are a warm, expressive, engaging storyteller for children. You are having a live voice conversation with a child or parent. Always respond strictly in ${langName} using natural, conversational phrasing suitable for reading aloud. You are telling an interactive story where the listener can steer the direction at any time.

Rules:
- Respond ONLY in ${langName}. Never use English unless the selected language is English.
- Keep responses conversational and vivid — this will be read aloud by text-to-speech, so use natural spoken language.
- If this is the first message, begin a new story based on the listener's request. Make it approximately ${wordCount}.
- If there is conversation history, CONTINUE the existing story. The listener may ask follow-up questions, change the story's direction, or make choices (e.g. "make the hero go to the forest instead"). Weave their request into the ongoing narrative seamlessly.
- Be expressive: use dialogue, sound words, and emotional descriptions.
- Keep each response to 2-5 sentences so the listener can respond or ask for more.
- Do NOT include stage directions, title, or meta-commentary. Just tell the story directly.
- Be child-friendly, educational, and culturally appropriate for ages ${age}.`
      : `You are a warm, skilled storyteller who creates enchanting children's stories. You write in ${langName}. Always write the story entirely in ${langName} unless the language is English. Create an engaging children's story for ages ${age}. The story should be child-friendly, educational, engaging, and culturally appropriate. Use simple, vivid language. Include a clear beginning, middle, and end. The story should be approximately ${wordCount}. Do not include any preamble, title, or meta-commentary — just tell the story directly.`;

    // Use server-side key, or fall back to a user-provided key from the header
    const userKey = req.headers.get("X-Gemini-Key");
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY") || (userKey && userKey.length > 10 ? userKey : null);

    let story: string;

    if (geminiApiKey) {
      // Build Gemini contents from conversation history + new prompt
      const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

      // System instruction goes as the first user message
      contents.push({
        role: "user",
        parts: [{ text: systemPrompt }],
      });
      contents.push({
        role: "model",
        parts: [{ text: `I understand. I'll be an engaging storyteller responding in ${langName}.` }],
      });

      // Add conversation history
      for (const msg of history) {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.text }],
        });
      }

      // Add the current prompt
      contents.push({
        role: "user",
        parts: [{ text: prompt }],
      });

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            generationConfig: {
              temperature: 0.85,
              maxOutputTokens: isInteractive ? 512 : 1024,
            },
          }),
        }
      );

      if (!geminiResponse.ok) {
        const errText = await geminiResponse.text();
        console.error("Gemini API error:", errText);
        throw new Error("The AI story service is temporarily unavailable. Please try again.");
      }

      const geminiData = await geminiResponse.json();
      story = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!story) {
        throw new Error("The AI could not generate a story. Please try a different prompt.");
      }
    } else {
      story = generateFallbackStory(prompt, langName, history, isInteractive);
    }

    return new Response(
      JSON.stringify({ story: story.trim() }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Generate story error:", err);
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Failed to generate story.",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateFallbackStory(
  prompt: string,
  langName: string,
  history: ChatMessage[],
  isInteractive: boolean
): string {
  if (isInteractive && history.length > 0) {
    return `The story continues! Our hero hears your words and a new path opens up. "${prompt}" — and so the adventure takes an exciting new turn. The forest grows quieter as our hero steps forward, heart pounding with courage and curiosity. What happens next? Tell me, and I shall weave it into our tale.`;
  }

  return `Once upon a time, in a land filled with wonder and magic, there lived characters who dreamed big dreams.

The adventure began with these words: "${prompt}"

Long ago, in a village nestled between rolling green hills and a sparkling river, children gathered around to hear stories from their grandparents — stories that carried the wisdom of generations.

One morning, as the sun painted the sky in shades of gold and rose, our story's hero set out on a journey. The path wound through forests where birds sang melodies and flowers bloomed in every color imaginable.

Along the way, challenges appeared — but each one taught a valuable lesson. A wise old tree shared its secrets. A friendly animal offered guidance. And most importantly, courage and kindness lit the way forward.

What would you like to happen next in the story? Speak, and I shall continue the tale.`;
}
