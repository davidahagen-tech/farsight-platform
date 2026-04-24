import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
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
    const { request_id, video_id } = await req.json();

    if (!request_id) {
      return new Response(
        JSON.stringify({ error: "request_id is required" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    if (!video_id) {
      return new Response(
        JSON.stringify({ error: "video_id is required" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase credentials not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const FAL_KEY = Deno.env.get("FAL_KEY");

    console.log(`Checking status for fal.ai request_id: ${request_id}`);

    const statusResponse = await fetch(
      `https://queue.fal.run/fal-ai/wan-t2v/requests/${request_id}/status`,
      {
        method: "GET",
        headers: {
          'Authorization': `Key ${FAL_KEY}`,
        },
      }
    );

    const statusText = await statusResponse.text();
    console.log(`Fal.ai raw response for ${request_id} (${statusResponse.status}):`, statusText);

    let statusData;
    try {
      statusData = JSON.parse(statusText);
    } catch (parseError) {
      console.error("Failed to parse fal.ai response as JSON:", parseError);
      return new Response(
        JSON.stringify({
          error: "Failed to parse fal.ai response",
          rawResponse: statusText,
          parseError: parseError instanceof Error ? parseError.message : String(parseError)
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

    console.log('Fal.ai FULL STATUS RESPONSE:', JSON.stringify(statusData, null, 2));
    console.log('STATUS DATA KEYS:', Object.keys(statusData));

    if (statusData.status === 'COMPLETED') {
      const videoUrlFromStatus = statusData.video?.url ||
                                 statusData.output?.video?.url ||
                                 statusData.data?.video?.url ||
                                 statusData.video;

      if (videoUrlFromStatus) {
        console.log('Found video URL directly in status response:', videoUrlFromStatus);
        return new Response(
          JSON.stringify({
            status: 'COMPLETED',
            videoUrl: videoUrlFromStatus,
            rawResult: statusData,
            debugResultUrl: 'N/A - found in status response',
          }),
          {
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
            },
          }
        );
      }

      const resultUrl = `https://queue.fal.run/fal-ai/wan-t2v/requests/${request_id}`;

      console.log('Video not in status response, fetching from result URL:', resultUrl);

      const resultResponse = await fetch(
        resultUrl,
        {
          method: "GET",
          headers: {
            'Authorization': `Key ${FAL_KEY}`,
          },
        }
      );

      const resultText = await resultResponse.text();
      console.log('Fal.ai raw result response:', resultText);

      let resultData;
      try {
        resultData = JSON.parse(resultText);
      } catch (parseError) {
        console.error("Failed to parse fal.ai result as JSON:", parseError);
        return new Response(
          JSON.stringify({
            error: "Failed to parse fal.ai result",
            rawResponse: resultText,
            parseError: parseError instanceof Error ? parseError.message : String(parseError)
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

      console.log('Fal.ai FULL RESULT DATA:', JSON.stringify(resultData, null, 2));

      const videoUrl = resultData.video?.url ||
                       resultData.data?.video?.url ||
                       resultData.output?.video?.url ||
                       resultData.video ||
                       resultData.data?.output?.video?.url ||
                       resultData.images?.[0]?.url ||
                       resultData.data?.images?.[0]?.url;

      console.log('Extracted video URL:', videoUrl);

      return new Response(
        JSON.stringify({
          status: 'COMPLETED',
          videoUrl: videoUrl,
          rawResult: resultData,
          debugResultUrl: resultUrl,
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    } else {
      return new Response(
        JSON.stringify({
          status: statusData.status,
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }
  } catch (error) {
    console.error("Error checking video status:", error);

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "An error occurred",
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
