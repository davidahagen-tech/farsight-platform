import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const VOICE_ID_MAP: Record<string, string> = {
  "Smooth Narrator": "21m00Tcm4TlvDq8ikWAM",
  "Excited Host": "AZnzlk1XvdvUeBnXmlld",
  "Deadpan Comic": "EXAVITQu4vr4xnSDxMaL",
  "Sassy Commentator": "MF3mGyEYCl7XYWbV9V6O",
};

interface SceneData {
  text: string;
  imagePrompt: string;
}

interface ScriptResponse {
  script: string;
  scenes: SceneData[];
  characterDescription?: string;
}

interface QuickScriptResponse {
  script: string;
  imagePrompt: string;
}

async function generateScriptQuick(subjectName: string, roastStyle: string): Promise<QuickScriptResponse> {
  const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!anthropicApiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const systemPrompt = `You are a professional comedy writer for viral short-form videos. Write a 25-30 second roast script about ${subjectName}. Style: ${roastStyle}. Make it punchy, quotable, and designed for TikTok/Reels. End with a memorable punchline.

Also create ONE vivid image description that visually represents the roast subject in a humorous way related to the roast. Use a wide shot or medium shot composition.

Return as JSON: { "script": "full script text", "imagePrompt": "vivid image description" }`;

  let lastError: string = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicApiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 1024,
          messages: [
            {
              role: "user",
              content: systemPrompt,
            },
          ],
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        if (response.status === 529 || responseText.includes("overloaded")) {
          lastError = `Claude API overloaded (attempt ${attempt}/3): ${responseText}`;
          console.log(lastError);
          if (attempt < 3) {
            await new Promise(resolve => setTimeout(resolve, 3000));
            continue;
          }
        }
        throw new Error(`Claude API error: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      const contentText = data.content[0].text;

      const jsonMatch = contentText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Failed to parse JSON from Claude response");
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      if (attempt === 3) {
        throw error;
      }
      lastError = error instanceof Error ? error.message : String(error);
    }
  }

  throw new Error(`Failed after 3 attempts. Last error: ${lastError}`);
}

async function generateScript(subjectName: string, roastStyle: string, needsCharacterConsistency: boolean, isVideo: boolean = false): Promise<ScriptResponse> {
  const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!anthropicApiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const systemPrompt = needsCharacterConsistency
    ? (isVideo
      ? `You are a professional comedy writer for viral short-form videos. Write a 25-30 second roast script about ${subjectName}. Style: ${roastStyle}. Make it punchy, quotable, and designed for TikTok/Reels. End with a memorable punchline.

CRITICAL: First, create a detailed character description (age, ethnicity, build, clothing style, hair style, facial features) for the subject. Then provide 4 vivid VIDEO scene descriptions that ALL use this EXACT character description so the same person appears in every scene.

VIDEO MOTION & CAMERA REQUIREMENT: Each scene MUST include:
1. SPECIFIC camera angle and movement (pan, zoom, tracking, static)
2. CHARACTER ACTION and movement (walking, gesturing, reacting, performing action)
3. DIFFERENT camera angles for visual variety
4. The EXACT character description for consistency

Camera angle examples:
- Wide shot, camera slowly panning right: [action]
- Close-up, camera static: [action]
- Over-the-shoulder shot, camera following: [action]
- Low angle hero shot, camera tilting up: [action]
- Medium shot, camera slowly zooming in: [action]
- High angle, camera static looking down: [action]

Example format: "Wide shot, camera slowly panning right: A stocky middle-aged man in his 40s wearing a grey baseball cap, dark sunglasses, and a stained white t-shirt aggressively pushes a red lawnmower across a suburban lawn at golden hour dawn. Neighbors peek through curtains in background. Comedic exaggerated energy. Photorealistic style."

EACH SCENE MUST:
- Start with camera angle and movement
- Include the EXACT SAME detailed character description
- Describe specific character action/movement
- Use DIFFERENT camera angles

Return as JSON: { "script": "full script text", "characterDescription": "detailed character description", "scenes": [{ "text": "scene 1 text", "imagePrompt": "video scene description with camera movement, character action, and exact character details" }, { "text": "scene 2 text", "imagePrompt": "DIFFERENT camera angle video scene with character action and exact character details" }, { "text": "scene 3 text", "imagePrompt": "DIFFERENT camera angle video scene with character action and exact character details" }, { "text": "scene 4 text", "imagePrompt": "DIFFERENT camera angle video scene with character action and exact character details" }] }`
      : `You are a professional comedy writer for viral short-form videos. Write a 25-30 second roast script about ${subjectName}. Style: ${roastStyle}. Make it punchy, quotable, and designed for TikTok/Reels. End with a memorable punchline.

CRITICAL: First, create a detailed character description (age, ethnicity, build, clothing style, hair style, facial features) for the subject. Then provide 4 vivid image descriptions that ALL use this EXACT character description so the same person appears in every scene.

CAMERA ANGLES & COMPOSITION REQUIREMENT: Each scene MUST use DIFFERENT camera angles, distances, and compositions to create visual variety. Example variations:
- Wide establishing shot (full body, environment visible)
- Close-up shot (face/upper body detail)
- Over-the-shoulder or POV angle
- Low angle hero shot looking up
- High angle looking down
- Medium shot (waist up)
- Extreme close-up (detail focus)
- Dutch angle (tilted frame)

Make each imagePrompt visually DISTINCT with specific camera terminology while keeping the EXACT character description consistent.

Example format: "Scene 1: Wide establishing shot showing [character description] mowing lawn at dawn with suburban houses in background. Scene 2: Close-up of the lawnmower wheels on grass with [character description] visible from waist down. Scene 3: Over-the-shoulder shot from a neighbor's window looking down at [character description] mowing. Scene 4: Low angle hero shot of [character description] standing proudly with arms crossed next to the mower."

Return as JSON: { "script": "full script text", "characterDescription": "detailed character description", "scenes": [{ "text": "scene 1 text", "imagePrompt": "image description with specific camera angle and exact character description" }, { "text": "scene 2 text", "imagePrompt": "image description with DIFFERENT camera angle and exact character description" }, { "text": "scene 3 text", "imagePrompt": "image description with DIFFERENT camera angle and exact character description" }, { "text": "scene 4 text", "imagePrompt": "image description with DIFFERENT camera angle and exact character description" }] }`)
    : `You are a professional comedy writer for viral short-form videos. Write a 25-30 second roast script about ${subjectName}. Style: ${roastStyle}. Make it punchy, quotable, and designed for TikTok/Reels. End with a memorable punchline. Also provide 4 vivid image descriptions (one per scene) that visually illustrate each part of the roast. Return as JSON: { "script": "full script text", "scenes": [{ "text": "scene 1 text", "imagePrompt": "vivid image description" }, { "text": "scene 2 text", "imagePrompt": "vivid image description" }, { "text": "scene 3 text", "imagePrompt": "vivid image description" }, { "text": "scene 4 text", "imagePrompt": "vivid image description" }] }`;

  let lastError: string = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicApiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 2048,
          messages: [
            {
              role: "user",
              content: systemPrompt,
            },
          ],
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        if (response.status === 529 || responseText.includes("overloaded")) {
          lastError = `Claude API overloaded (attempt ${attempt}/3): ${responseText}`;
          console.log(lastError);
          if (attempt < 3) {
            await new Promise(resolve => setTimeout(resolve, 3000));
            continue;
          }
        }
        throw new Error(`Claude API error: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      const contentText = data.content[0].text;

      const jsonMatch = contentText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Failed to parse JSON from Claude response");
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      if (attempt === 3) {
        throw error;
      }
      lastError = error instanceof Error ? error.message : String(error);
    }
  }

  throw new Error(`Failed after 3 attempts. Last error: ${lastError}`);
}

async function generateAudio(script: string, voiceStyle: string): Promise<ArrayBuffer> {
  const elevenlabsApiKey = Deno.env.get('ELEVENLABS_API_KEY') ?? '';
  if (!elevenlabsApiKey) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  const voiceId = VOICE_ID_MAP[voiceStyle] || VOICE_ID_MAP["Smooth Narrator"];

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "xi-api-key": elevenlabsApiKey,
    },
    body: JSON.stringify({
      text: script,
      model_id: "eleven_monolingual_v1",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`ElevenLabs API error: ${error}`);
  }

  return await response.arrayBuffer();
}

async function generateImage(prompt: string): Promise<string> {
  const runwayApiKey = Deno.env.get("RUNWAYML_API_SECRET");
  if (!runwayApiKey) {
    throw new Error("RUNWAYML_API_SECRET not configured");
  }

  console.log("Generating image with prompt:", prompt);

  const createResponse = await fetch("https://api.dev.runwayml.com/v1/text_to_image", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${runwayApiKey}`,
      "X-Runway-Version": "2024-11-06",
    },
    body: JSON.stringify({
      model: "gen4_image",
      promptText: prompt,
      ratio: "720:1280",
    }),
  });

  if (!createResponse.ok) {
    const error = await createResponse.text();
    throw new Error(`Runway API error: ${error}`);
  }

  const createData = await createResponse.json();
  console.log("Runway task created:", JSON.stringify(createData, null, 2));

  const taskId = createData.id;
  if (!taskId) {
    throw new Error("No task ID returned from Runway API");
  }

  let imageUrl = null;
  let attempts = 0;
  const maxAttempts = 60;

  while (!imageUrl && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 2000));

    const statusResponse = await fetch(`https://api.dev.runwayml.com/v1/tasks/${taskId}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${runwayApiKey}`,
        "X-Runway-Version": "2024-11-06",
      },
    });

    if (!statusResponse.ok) {
      const error = await statusResponse.text();
      throw new Error(`Runway task status error: ${error}`);
    }

    const statusData = await statusResponse.json();
    console.log(`Runway task status (attempt ${attempts + 1}):`, JSON.stringify(statusData, null, 2));

    if (statusData.status === "SUCCEEDED") {
      imageUrl = statusData.output?.[0] || statusData.output;
    } else if (statusData.status === "FAILED") {
      throw new Error(`Runway image generation failed: ${JSON.stringify(statusData)}`);
    }

    attempts++;
  }

  if (!imageUrl) {
    throw new Error(`Runway image generation timed out after ${attempts} attempts`);
  }

  return imageUrl;
}

async function convertScriptToVisualScene(scriptText: string): Promise<string> {
  const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!anthropicApiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  console.log("Converting roast script to visual scene description");

  const systemPrompt = `You are a visual scene description writer for an AI video generator. Convert the roast script into a 1-2 sentence visual scene description.

CRITICAL REQUIREMENTS:
- ALWAYS start with "Photorealistic, cinematic footage."
- Describe real people in real settings - NEVER mention animation, cartoon, or illustrated styles
- Describe the scene as if it were filmed with a real camera
- Include lighting details (golden hour, studio lighting, natural light, etc.)
- Describe realistic human actions and expressions

Roast script: ${scriptText}

Return ONLY the visual scene description, nothing else.

Example format: "Photorealistic, cinematic footage. A man standing in a suburban backyard next to a lawnmower, looking frustrated while his neighbor watches from the fence, golden hour lighting."`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": anthropicApiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 256,
      messages: [
        {
          role: "user",
          content: systemPrompt,
        },
      ],
    }),
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`Claude API error: ${responseText}`);
  }

  const data = JSON.parse(responseText);
  const visualScene = data.content[0].text.trim();

  console.log("Generated visual scene:", visualScene);
  return visualScene;
}

async function submitWanVideoJob(prompt: string): Promise<{ requestId: string; responseUrl: string }> {
  const falKey = Deno.env.get("FAL_KEY");
  if (!falKey) {
    throw new Error("FAL_KEY not configured");
  }

  console.log("Submitting Wan 2.1 video job with prompt:", prompt);

  const submitResponse = await fetch("https://queue.fal.run/fal-ai/wan-t2v", {
    method: "POST",
    headers: {
      "Authorization": `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: prompt,
      num_frames: 81,
      aspect_ratio: "9:16",
      resolution: "720p",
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
  const responseUrl = submitData.response_url;

  if (!requestId) {
    throw new Error(`No request_id in response: ${submitText}`);
  }

  console.log(`Wan request ID: ${requestId}`);
  console.log(`Wan response URL: ${responseUrl}`);

  return { requestId, responseUrl };
}

async function generateVideoFromImage(imageUrl: string, prompt: string): Promise<string> {
  const runwayApiKey = Deno.env.get("RUNWAYML_API_SECRET");
  if (!runwayApiKey) {
    throw new Error("RUNWAYML_API_SECRET not configured");
  }

  console.log("Generating video from image:", imageUrl);

  const createResponse = await fetch("https://api.dev.runwayml.com/v1/image_to_video", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${runwayApiKey}`,
      "X-Runway-Version": "2024-11-06",
    },
    body: JSON.stringify({
      model: "gen4_turbo",
      promptImage: imageUrl,
      promptText: prompt,
      ratio: "720:1280",
      duration: 5,
    }),
  });

  if (!createResponse.ok) {
    const error = await createResponse.text();
    throw new Error(`Runway video API error: ${error}`);
  }

  const createData = await createResponse.json();
  console.log("Runway video task created:", JSON.stringify(createData, null, 2));

  const taskId = createData.id;
  if (!taskId) {
    throw new Error("No task ID returned from Runway video API");
  }

  let videoUrl = null;
  let attempts = 0;
  const maxAttempts = 120;

  while (!videoUrl && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 3000));

    const statusResponse = await fetch(`https://api.dev.runwayml.com/v1/tasks/${taskId}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${runwayApiKey}`,
        "X-Runway-Version": "2024-11-06",
      },
    });

    if (!statusResponse.ok) {
      const error = await statusResponse.text();
      throw new Error(`Runway video task status error: ${error}`);
    }

    const statusData = await statusResponse.json();
    console.log(`Runway video task status (attempt ${attempts + 1}):`, JSON.stringify(statusData, null, 2));

    if (statusData.status === "SUCCEEDED") {
      videoUrl = statusData.output?.[0] || statusData.output;
    } else if (statusData.status === "FAILED") {
      throw new Error(`Runway video generation failed: ${JSON.stringify(statusData)}`);
    }

    attempts++;
  }

  if (!videoUrl) {
    throw new Error(`Runway video generation timed out after ${attempts} attempts`);
  }

  return videoUrl;
}

async function generateAudioQuick(script: string): Promise<ArrayBuffer> {
  const elevenlabsApiKey = Deno.env.get('ELEVENLABS_API_KEY') ?? '';
  if (!elevenlabsApiKey) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  const voiceId = "pNInz6obpgDQGcFmaJgB";

  console.log("Generating audio with ElevenLabs (Adam voice)");

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "xi-api-key": elevenlabsApiKey,
    },
    body: JSON.stringify({
      text: script,
      model_id: "eleven_multilingual_v2",
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`ElevenLabs API error: ${error}`);
  }

  return await response.arrayBuffer();
}

async function renderVideoQuick(imageUrl: string, scriptText: string): Promise<string> {
  const creatomateApiKey = Deno.env.get("CREATOMATE_API_KEY");
  if (!creatomateApiKey) {
    throw new Error("CREATOMATE_API_KEY not configured");
  }

  console.log("Rendering Free tier video with one AI image + voiceover + subtitles + watermark");

  const modifications: Record<string, string> = {
    "Image-1": imageUrl,
    "Image-2": imageUrl,
    "Image-3": imageUrl,
    "Image-4": imageUrl,
    "Voiceover-1": scriptText,
    "Subtitles-1": scriptText,
    "Voiceover-2": "",
    "Subtitles-2": "",
    "Voiceover-3": "",
    "Subtitles-3": "",
    "Voiceover-4": "",
    "Subtitles-4": "",
    "Logo": "roastbattleclips.com",
  };

  const requestBody = {
    template_id: "43688286-d402-4d01-91c3-dc2179947c12",
    modifications
  };

  console.log("Creatomate request body:", JSON.stringify(requestBody, null, 2));

  const response = await fetch("https://api.creatomate.com/v1/renders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${creatomateApiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  const responseText = await response.text();
  console.log("Creatomate API response status:", response.status);
  console.log("Creatomate API response body:", responseText);

  if (!response.ok) {
    throw new Error(`Creatomate API error (${response.status}): ${responseText}`);
  }

  const data = JSON.parse(responseText);
  const renderId = data[0].id;
  console.log("Render ID:", renderId);

  let videoUrl = null;
  let attempts = 0;
  while (!videoUrl && attempts < 60) {
    await new Promise(resolve => setTimeout(resolve, 2000));

    const statusResponse = await fetch(`https://api.creatomate.com/v1/renders/${renderId}`, {
      headers: {
        "Authorization": `Bearer ${creatomateApiKey}`,
      },
    });

    const statusData = await statusResponse.json();
    console.log(`Render status (attempt ${attempts + 1}):`, JSON.stringify(statusData, null, 2));

    if (statusData.status === "succeeded") {
      videoUrl = statusData.url;
    } else if (statusData.status === "failed") {
      const errorDetails = JSON.stringify(statusData, null, 2);
      console.error("Video rendering failed with details:", errorDetails);
      throw new Error(`Video rendering failed. Details: ${errorDetails}`);
    }

    attempts++;
  }

  if (!videoUrl) {
    throw new Error(`Video rendering timed out after ${attempts} attempts (2 minutes)`);
  }

  return videoUrl;
}

async function renderVideo(scenes: SceneData[], mediaUrls: string[]): Promise<string> {
  const creatomateApiKey = Deno.env.get("CREATOMATE_API_KEY");
  if (!creatomateApiKey) {
    throw new Error("CREATOMATE_API_KEY not configured");
  }

  console.log("Rendering video with scenes and media");

  const modifications: Record<string, string> = {
    "Voiceover-1": scenes[0].text,
    "Subtitles-1": scenes[0].text,
    "Image-1": mediaUrls[0],
    "Voiceover-2": scenes[1].text,
    "Subtitles-2": scenes[1].text,
    "Image-2": mediaUrls[1],
    "Voiceover-3": scenes[2].text,
    "Subtitles-3": scenes[2].text,
    "Image-3": mediaUrls[2],
    "Voiceover-4": scenes[3].text,
    "Subtitles-4": scenes[3].text,
    "Image-4": mediaUrls[3],
  };

  const requestBody = {
    template_id: "43688286-d402-4d01-91c3-dc2179947c12",
    modifications
  };

  console.log("Creatomate request body:", JSON.stringify(requestBody, null, 2));

  const response = await fetch("https://api.creatomate.com/v1/renders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${creatomateApiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  const responseText = await response.text();
  console.log("Creatomate API response status:", response.status);
  console.log("Creatomate API response body:", responseText);

  if (!response.ok) {
    throw new Error(`Creatomate API error (${response.status}): ${responseText}`);
  }

  const data = JSON.parse(responseText);
  const renderId = data[0].id;
  console.log("Render ID:", renderId);

  let videoUrl = null;
  let attempts = 0;
  while (!videoUrl && attempts < 60) {
    await new Promise(resolve => setTimeout(resolve, 2000));

    const statusResponse = await fetch(`https://api.creatomate.com/v1/renders/${renderId}`, {
      headers: {
        "Authorization": `Bearer ${creatomateApiKey}`,
      },
    });

    const statusData = await statusResponse.json();
    console.log(`Render status (attempt ${attempts + 1}):`, JSON.stringify(statusData, null, 2));

    if (statusData.status === "succeeded") {
      videoUrl = statusData.url;
    } else if (statusData.status === "failed") {
      const errorDetails = JSON.stringify(statusData, null, 2);
      console.error("Video rendering failed with details:", errorDetails);
      throw new Error(`Video rendering failed. Details: ${errorDetails}`);
    }

    attempts++;
  }

  if (!videoUrl) {
    throw new Error(`Video rendering timed out after ${attempts} attempts (2 minutes)`);
  }

  return videoUrl;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase credentials not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { videoId, subject_name, roast_style, voice_style, user_email, tier = 'free' } = await req.json();

    if (tier === 'free') {
      const { data: usage } = await supabase
        .from("user_usage")
        .select("free_generations_used")
        .eq("email", user_email)
        .maybeSingle();

      const freeGenerationsUsed = usage?.free_generations_used || 0;

      if (freeGenerationsUsed >= 2) {
        return new Response(
          JSON.stringify({
            error: "You've used your 2 free roasts! Upgrade to Video Roast to keep creating.",
            limitReached: true
          }),
          {
            status: 403,
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
            },
          }
        );
      }

      await supabase
        .from("user_usage")
        .upsert({
          email: user_email,
          free_generations_used: freeGenerationsUsed + 1,
          last_generation_at: new Date().toISOString()
        });
    }

    await supabase
      .from("videos")
      .update({ status: "processing" })
      .eq("id", videoId);

    let videoUrl: string | null = null;

    if (tier === 'free') {
      console.log("Processing Free tier: Script + Audio only");

      const scriptData = await generateScriptQuick(subject_name, roast_style);

      await supabase
        .from("videos")
        .update({ script_text: scriptData.script })
        .eq("id", videoId);

      console.log("Generating audio with ElevenLabs...");
      const audioBuffer = await generateAudio(scriptData.script, voice_style);

      const audioFileName = `${videoId}.mp3`;
      const { error: audioUploadError } = await supabase.storage
        .from("roast-videos")
        .upload(audioFileName, audioBuffer, {
          contentType: "audio/mpeg",
        });

      if (audioUploadError) throw audioUploadError;

      const { data: { publicUrl: audioUrl } } = supabase.storage
        .from("roast-videos")
        .getPublicUrl(audioFileName);

      await supabase
        .from("videos")
        .update({
          audio_url: audioUrl,
          status: "complete"
        })
        .eq("id", videoId);

      return new Response(
        JSON.stringify({
          success: true,
          videoId,
          script: scriptData.script,
          audioUrl: audioUrl
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );

    } else if (tier === 'video') {
      console.log("Processing Video tier: Submitting WAN 2.1 Video job");

      const { data: existingVideo } = await supabase
        .from("videos")
        .select("script_text, audio_url")
        .eq("id", videoId)
        .maybeSingle();

      if (!existingVideo || !existingVideo.script_text) {
        throw new Error("No existing script found for this video");
      }

      const scriptText = existingVideo.script_text;
      console.log("Reusing existing script for video generation");

      console.log("Converting script to visual scene description...");
      const visualScene = await convertScriptToVisualScene(scriptText);

      console.log("Submitting video job to WAN 2.1 with visual scene...");
      const { requestId: falRequestId, responseUrl: falResponseUrl } = await submitWanVideoJob(visualScene);

      await supabase
        .from("videos")
        .update({
          fal_request_id: falRequestId,
          fal_response_url: falResponseUrl,
          tier: "video",
          status: "processing",
        })
        .eq("id", videoId);

      return new Response(
        JSON.stringify({
          success: true,
          videoId,
          falRequestId
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );

    } else {
      throw new Error(`Invalid tier: ${tier}`);
    }

    return new Response(
      JSON.stringify({ success: true, videoId }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);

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
