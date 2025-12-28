export async function getElevenLabsAudio(text: string): Promise<Blob> {
  // Get API key from environment variable for security
  const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ElevenLabs API key. Please set VITE_ELEVENLABS_API_KEY in your .env file.");
  }
  // Use Rachel's default ElevenLabs voice for testing
  const voiceId = "EXAVITQu4vr4xnSDxMaL";
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2"
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch audio from ElevenLabs");
  }

  return await response.blob();
}
