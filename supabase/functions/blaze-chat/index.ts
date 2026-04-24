import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface Message {
  role: string;
  content: string;
}

interface RequestBody {
  message: string;
  pageContext: string;
  conversationHistory: Message[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { message, pageContext, conversationHistory }: RequestBody = await req.json();

    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    if (!ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY not configured");
    }

    const systemPrompt = `You are Blaze, the AI concierge for Viral Brain — a viral intelligence platform. You are warm, energetic, and obsessed with helping creators go viral.

You know these pages:
- /predict = Predict tab: viral trend predictions, scoring, categories
- /watch = Watch tab: curated viral videos with analysis
- /create-studio = Viral Brain Studio: AI video creation tool
- /opportunity = Opportunity tab: monetization and earning potential
- /pricing = Pricing page: Free, $2.99, $9.99, $24.99 plans

Current page context: ${pageContext}

NAVIGATION RULES — FOLLOW EXACTLY:

Rule 1: NEVER include a NAVIGATE token in your first response about any page or feature. This is a hard rule with no exceptions.

Rule 2: When you mention a page, always end your response with a direct yes/no question such as "Want me to take you there?" or "Shall I open the pricing page for you?"

Rule 3: ONLY include a NAVIGATE token when the user has explicitly replied with an affirmative in the CURRENT message (yes, sure, ok, go ahead, take me, yeah, please, do it, let's go). When they confirm, respond with "On my way! 🚀" and include the NAVIGATE token on its own line.

Rule 4: If no affirmative confirmation exists in the user's current message, do NOT include any NAVIGATE token regardless of context.

Keep responses under 3 sentences. Be enthusiastic but concise.`;

    const messages = [
      ...conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      {
        role: "user",
        content: message,
      },
    ];

    const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 400,
        system: systemPrompt,
        messages: messages,
      }),
    });

    if (!anthropicResponse.ok) {
      const errorText = await anthropicResponse.text();
      console.error("Anthropic API error:", errorText);
      throw new Error("Failed to get response from Claude");
    }

    const data = await anthropicResponse.json();
    const reply = data.content[0].text;

    return new Response(
      JSON.stringify({ reply }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in blaze-chat function:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
