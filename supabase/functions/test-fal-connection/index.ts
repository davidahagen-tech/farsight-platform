import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const FAL_KEY = Deno.env.get("FAL_KEY");

    if (!FAL_KEY) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "FAL_KEY not found in environment variables"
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

    // Test the fal.ai API with a simple request to list models or get status
    const response = await fetch("https://fal.run/fal-ai/fast-sdxl/image-to-image", {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: "https://storage.googleapis.com/falserverless/model_tests/remove_bg/elephant.jpg",
        prompt: "test connection",
        sync_mode: true,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "fal.ai connection successful",
          status: response.status,
          hasKey: true,
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          message: "fal.ai API returned an error",
          status: response.status,
          error: data,
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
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
