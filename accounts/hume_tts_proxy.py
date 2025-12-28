import os
import requests
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
import json

@csrf_exempt
@require_POST
def hume_tts_proxy(request):
    try:
        data = json.loads(request.body)
        print("[HUME PROXY DEBUG] Incoming data:", data)
        text = data.get("text")
        voice_id = data.get("voice_id", "1fe215ab-513c-4fc8-9233-fa64b65073ab")
        if not text:
            return JsonResponse({"error": "Missing 'text'"}, status=400)
        api_key = os.environ.get("HUME_API_KEY")
        if not api_key:
            return JsonResponse({"error": "Missing Hume API key in backend env"}, status=500)
        payload = {"text": text, "voice_id": voice_id}
        print("[HUME PROXY DEBUG] Outbound payload:", payload)
        endpoint = "https://api.hume.ai/v0/stream/text-to-speech"
        print("[HUME PROXY DEBUG] Using endpoint:", endpoint)
        resp = requests.post(
            endpoint,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json=payload,
            stream=True
        )
        print("[HUME PROXY DEBUG] Hume response status:", resp.status_code)
        print("[HUME PROXY DEBUG] Hume response headers:", resp.headers)
        print("[HUME PROXY DEBUG] Hume response body:", resp.text)

        if not resp.ok:
            return JsonResponse({"error": "Failed to fetch from Hume", "status": resp.status_code, "body": resp.text}, status=502)
        audio = resp.content
        return HttpResponse(audio, content_type="audio/wav")
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
