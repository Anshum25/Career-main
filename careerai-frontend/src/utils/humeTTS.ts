// getHumeTTS: Uses Hume TTS API via Django proxy to play AI voice
export async function getHumeTTS(text: string, voice_id: string = "ebba4902-69de-4e01-9846-d8feba5a1a3f"): Promise<void> {
  try {
    const res = await fetch("/api/hume-tts/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice_id })
    });
    if (!res.ok) throw new Error("Failed to fetch Hume TTS audio");
    const audioBlob = await res.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    await audio.play();
    // Clean up
    audio.onended = () => URL.revokeObjectURL(audioUrl);
  } catch (e) {
    console.error("[HumeTTS] Error playing TTS:", e);
  }
}
