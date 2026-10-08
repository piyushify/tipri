# Tipri AI setup

Tipri AI and Scan use **Groq** for both text and vision. No Google/Gemini or Mistral API is required.

## Environment variables

```env
GROQ_API_KEY=your_groq_api_key
GROQ_VISION_MODEL=qwen/qwen3.8-27b
GROQ_MODEL=openai/gpt-oss-20b
```

Keep these keys server-side only. Do not prefix them with `NEXT_PUBLIC_`.

The scanner accepts a camera capture or uploaded image, sends it to the Groq vision model, then uses the returned search terms against Tipri's existing Supabase knowledge records. AI identification is educational and must not be treated as proof of plant identity or safety.
