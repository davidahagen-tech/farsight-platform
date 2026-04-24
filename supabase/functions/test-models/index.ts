import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ModelResult {
  modelName: string;
  videoUrl: string | null;
  generationTimeSeconds: number;
  status: "success" | "failed" | "timeout";
  error?: string;
}

const TEST_PROMPT = "A stocky middle-aged man wearing a baseball cap and sunglasses is aggressively pushing a lawnmower across a suburban lawn at dawn. Golden sunrise light. Neighbors peek through curtains in the background. Comedic exaggerated energy. Photorealistic style.";

async function testKling(): Promise<ModelResult> {
  const startTime = Date.now();
  const falKey = Deno.env.get("FAL_KEY");

  try {
    console.log("Testing Kling 3.0...");

    const submitResponse = await fetch("https://queue.fal.run/fal-ai/kling-video/v3/text-to-video", {
      method: "POST",
      headers: {
        "Authorization": `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: TEST_PROMPT,
        duration: "5",
        aspect_ratio: "9:16",
      }),
    });

    const submitText = await submitResponse.text();
    console.log(`Kling submit response (${submitResponse.status}):`, submitText);

    if (!submitResponse.ok) {
      throw new Error(`Kling submit failed (${submitResponse.status}): ${submitText}`);
    }

    let submitData;
    try {
      submitData = JSON.parse(submitText);
    } catch (e) {
      throw new Error(`Kling submit JSON parse error: ${e.message}. Raw response: ${submitText}`);
    }

    const requestId = submitData.request_id;
    console.log(`Kling request ID: ${requestId}`);

    let attempts = 0;
    const maxAttempts = 60;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

      const statusResponse = await fetch(
        `https://queue.fal.run/fal-ai/kling-video/v3/text-to-video/requests/${requestId}/status`,
        {
          headers: {
            "Authorization": `Key ${falKey}`,
          },
        }
      );

      const statusText = await statusResponse.text();
      console.log(`Kling status response (attempt ${attempts}):`, statusText);

      let statusData;
      try {
        statusData = JSON.parse(statusText);
      } catch (e) {
        console.error(`Kling status JSON parse error: ${e.message}. Raw: ${statusText}`);
        continue;
      }

      console.log(`Kling status: ${statusData.status}`);

      if (statusData.status === "COMPLETED") {
        const resultResponse = await fetch(
          `https://queue.fal.run/fal-ai/kling-video/v3/text-to-video/requests/${requestId}`,
          {
            headers: {
              "Authorization": `Key ${falKey}`,
            },
          }
        );

        const resultText = await resultResponse.text();
        console.log(`Kling result response:`, resultText);

        let resultData;
        try {
          resultData = JSON.parse(resultText);
        } catch (e) {
          throw new Error(`Kling result JSON parse error: ${e.message}. Raw: ${resultText}`);
        }

        const videoUrl = resultData.video?.url || resultData.data?.video?.url;
        const endTime = Date.now();

        return {
          modelName: "Kling 3.0",
          videoUrl,
          generationTimeSeconds: (endTime - startTime) / 1000,
          status: "success",
        };
      } else if (statusData.status === "FAILED") {
        throw new Error("Generation failed");
      }
    }

    return {
      modelName: "Kling 3.0",
      videoUrl: null,
      generationTimeSeconds: (Date.now() - startTime) / 1000,
      status: "timeout",
      error: "Timeout after 300 seconds",
    };
  } catch (error) {
    console.error("Kling error:", error);
    return {
      modelName: "Kling 3.0",
      videoUrl: null,
      generationTimeSeconds: (Date.now() - startTime) / 1000,
      status: "failed",
      error: error.message,
    };
  }
}

async function testWan(): Promise<ModelResult> {
  const startTime = Date.now();
  const falKey = Deno.env.get("FAL_KEY");

  try {
    console.log("Testing Wan 2.1...");

    const submitResponse = await fetch("https://queue.fal.run/fal-ai/wan/v2.1/text-to-video", {
      method: "POST",
      headers: {
        "Authorization": `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: TEST_PROMPT,
        num_frames: 81,
        resolution: "480p",
        aspect_ratio: "9:16",
      }),
    });

    const submitText = await submitResponse.text();
    console.log(`Wan submit response (${submitResponse.status}):`, submitText);

    if (!submitResponse.ok) {
      throw new Error(`Wan submit failed (${submitResponse.status}): ${submitText}`);
    }

    let submitData;
    try {
      submitData = JSON.parse(submitText);
    } catch (e) {
      throw new Error(`Wan submit JSON parse error: ${e.message}. Raw response: ${submitText}`);
    }

    const requestId = submitData.request_id;
    console.log(`Wan request ID: ${requestId}`);

    let attempts = 0;
    const maxAttempts = 60;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

      const statusResponse = await fetch(
        `https://queue.fal.run/fal-ai/wan/v2.1/text-to-video/requests/${requestId}/status`,
        {
          headers: {
            "Authorization": `Key ${falKey}`,
          },
        }
      );

      const statusText = await statusResponse.text();
      console.log(`Wan status response (attempt ${attempts}):`, statusText);

      let statusData;
      try {
        statusData = JSON.parse(statusText);
      } catch (e) {
        console.error(`Wan status JSON parse error: ${e.message}. Raw: ${statusText}`);
        continue;
      }

      console.log(`Wan status: ${statusData.status}`);

      if (statusData.status === "COMPLETED") {
        const resultResponse = await fetch(
          `https://queue.fal.run/fal-ai/wan/v2.1/text-to-video/requests/${requestId}`,
          {
            headers: {
              "Authorization": `Key ${falKey}`,
            },
          }
        );

        const resultText = await resultResponse.text();
        console.log(`Wan result response:`, resultText);

        let resultData;
        try {
          resultData = JSON.parse(resultText);
        } catch (e) {
          throw new Error(`Wan result JSON parse error: ${e.message}. Raw: ${resultText}`);
        }

        const videoUrl = resultData.video?.url || resultData.data?.video?.url;
        const endTime = Date.now();

        return {
          modelName: "Wan 2.1",
          videoUrl,
          generationTimeSeconds: (endTime - startTime) / 1000,
          status: "success",
        };
      } else if (statusData.status === "FAILED") {
        throw new Error("Generation failed");
      }
    }

    return {
      modelName: "Wan 2.1",
      videoUrl: null,
      generationTimeSeconds: (Date.now() - startTime) / 1000,
      status: "timeout",
      error: "Timeout after 300 seconds",
    };
  } catch (error) {
    console.error("Wan error:", error);
    return {
      modelName: "Wan 2.1",
      videoUrl: null,
      generationTimeSeconds: (Date.now() - startTime) / 1000,
      status: "failed",
      error: error.message,
    };
  }
}

async function testHailuo(): Promise<ModelResult> {
  const startTime = Date.now();
  const falKey = Deno.env.get("FAL_KEY");

  try {
    console.log("Testing Hailuo 2.3...");

    const submitResponse = await fetch("https://queue.fal.run/fal-ai/minimax-video/video-01/text-to-video", {
      method: "POST",
      headers: {
        "Authorization": `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: TEST_PROMPT,
      }),
    });

    const submitText = await submitResponse.text();
    console.log(`Hailuo submit response (${submitResponse.status}):`, submitText);

    if (!submitResponse.ok) {
      throw new Error(`Hailuo submit failed (${submitResponse.status}): ${submitText}`);
    }

    let submitData;
    try {
      submitData = JSON.parse(submitText);
    } catch (e) {
      throw new Error(`Hailuo submit JSON parse error: ${e.message}. Raw response: ${submitText}`);
    }

    const requestId = submitData.request_id;
    console.log(`Hailuo request ID: ${requestId}`);

    let attempts = 0;
    const maxAttempts = 60;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

      const statusResponse = await fetch(
        `https://queue.fal.run/fal-ai/minimax-video/video-01/text-to-video/requests/${requestId}/status`,
        {
          headers: {
            "Authorization": `Key ${falKey}`,
          },
        }
      );

      const statusText = await statusResponse.text();
      console.log(`Hailuo status response (attempt ${attempts}):`, statusText);

      let statusData;
      try {
        statusData = JSON.parse(statusText);
      } catch (e) {
        console.error(`Hailuo status JSON parse error: ${e.message}. Raw: ${statusText}`);
        continue;
      }

      console.log(`Hailuo status: ${statusData.status}`);

      if (statusData.status === "COMPLETED") {
        const resultResponse = await fetch(
          `https://queue.fal.run/fal-ai/minimax-video/video-01/text-to-video/requests/${requestId}`,
          {
            headers: {
              "Authorization": `Key ${falKey}`,
            },
          }
        );

        const resultText = await resultResponse.text();
        console.log(`Hailuo result response:`, resultText);

        let resultData;
        try {
          resultData = JSON.parse(resultText);
        } catch (e) {
          throw new Error(`Hailuo result JSON parse error: ${e.message}. Raw: ${resultText}`);
        }

        const videoUrl = resultData.video?.url || resultData.data?.video?.url;
        const endTime = Date.now();

        return {
          modelName: "Hailuo 2.3",
          videoUrl,
          generationTimeSeconds: (endTime - startTime) / 1000,
          status: "success",
        };
      } else if (statusData.status === "FAILED") {
        throw new Error("Generation failed");
      }
    }

    return {
      modelName: "Hailuo 2.3",
      videoUrl: null,
      generationTimeSeconds: (Date.now() - startTime) / 1000,
      status: "timeout",
      error: "Timeout after 300 seconds",
    };
  } catch (error) {
    console.error("Hailuo error:", error);
    return {
      modelName: "Hailuo 2.3",
      videoUrl: null,
      generationTimeSeconds: (Date.now() - startTime) / 1000,
      status: "failed",
      error: error.message,
    };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    console.log("Starting parallel model tests...");

    const results = await Promise.all([
      testKling(),
      testWan(),
      testHailuo(),
    ]);

    console.log("All tests completed:", results);

    return new Response(
      JSON.stringify({ results }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in test-models:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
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
