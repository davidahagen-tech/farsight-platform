import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!YOUTUBE_API_KEY) {
      throw new Error("YOUTUBE_API_KEY not configured");
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase configuration missing");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: topics, error: topicsError } = await supabase
      .from("vie_topics")
      .select("id, topic_name");

    if (topicsError) {
      throw new Error(`Failed to fetch topics: ${topicsError.message}`);
    }

    if (!topics || topics.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          videos_stored: 0,
          topics_processed: 0,
          message: "No topics found",
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    let totalVideosStored = 0;
    let topicsProcessed = 0;

    for (const topic of topics) {
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
        topic.topic_name
      )}&type=video&maxResults=3&relevanceLanguage=en&key=${YOUTUBE_API_KEY}`;

      const youtubeResponse = await fetch(searchUrl);

      if (!youtubeResponse.ok) {
        console.error(
          `Failed to fetch YouTube videos for topic ${topic.topic_name}:`,
          await youtubeResponse.text()
        );
        continue;
      }

      const youtubeData = await youtubeResponse.json();

      if (!youtubeData.items || youtubeData.items.length === 0) {
        continue;
      }

      const videosToUpsert = youtubeData.items.map((item: any) => ({
        video_id: item.id.videoId,
        title: item.snippet.title,
        channel_title: item.snippet.channelTitle,
        thumbnail_url: `https://img.youtube.com/vi/${item.id.videoId}/mqdefault.jpg`,
        embed_url: `https://www.youtube.com/embed/${item.id.videoId}`,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        topic_name: topic.topic_name,
        platform: "youtube",
      }));

      const { error: upsertError } = await supabase
        .from("vie_source_videos")
        .upsert(videosToUpsert, {
          onConflict: "video_id",
        });

      if (upsertError) {
        console.error(
          `Failed to upsert videos for topic ${topic.topic_name}:`,
          upsertError.message
        );
        continue;
      }

      totalVideosStored += videosToUpsert.length;
      topicsProcessed++;
    }

    return new Response(
      JSON.stringify({
        success: true,
        videos_stored: totalVideosStored,
        topics_processed: topicsProcessed,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in fetch-topic-videos:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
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
