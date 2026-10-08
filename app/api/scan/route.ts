import { getKnowledgeEntries, type KnowledgeEntry } from "@/lib/knowledge";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const GROQ_MODEL = process.env.GROQ_VISION_MODEL?.trim() || "qwen/qwen3.8-27b";

const SYSTEM = `You are Tipri's plant and traditional-knowledge image analysis assistant.
Analyze the supplied image conservatively. Identify only what the visual evidence supports.
Never claim a plant is safe to eat, safe to use medicinally, or scientifically proven from an image alone.
Return ONLY valid JSON with this exact shape:
{"identified_name":"string","scientific_name":"string or empty","confidence":"low|medium|high","observations":["string"],"search_terms":["string"],"safety_note":"string"}
If identification is uncertain, use an uncertainty-aware name and low confidence.
Use common/scientific names only when reasonably supported by the image. search_terms should contain up to 5 useful names or descriptors for matching Tipri's database.`;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

function cleanDataUrl(value: string) {
  const match = value.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (!match) return null;
  const mimeType = match[1].toLowerCase().replace("image/jpg", "image/jpeg");
  const data = match[2];
  if (data.length > 14_000_000) return null;
  return { mimeType, data, url: `data:${mimeType};base64,${data}` };
}

type ScanAnalysis = {
  identified_name?: unknown;
  scientific_name?: unknown;
  confidence?: unknown;
  observations?: unknown;
  search_terms?: unknown;
  safety_note?: unknown;
};

function extractJson(text: string): ScanAnalysis {
  const cleaned = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
  try { return JSON.parse(cleaned); } catch {}
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
  throw new Error("Invalid AI JSON");
}

async function askGroq(imageUrl: string) {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return null;
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.1,
      max_completion_tokens: 600,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: SYSTEM }, { role: "user", content: [
        { type: "text", text: "Identify the plant in this image for Tipri's educational knowledge explorer." },
        { type: "image_url", image_url: { url: imageUrl } },
      ] }],
    }),
    signal: AbortSignal.timeout(35000),
  });
  if (!response.ok) throw new Error(`Groq returned ${response.status}`);
  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const image = typeof body?.image === "string" ? cleanDataUrl(body.image) : null;
    if (!image) return json({ error: "Please provide a valid plant photo (JPEG, PNG, or WebP)." }, 400);
    if (!process.env.GROQ_API_KEY?.trim()) return json({ error: "Configure GROQ_API_KEY on the server to enable the scanner." }, 503);

    let raw: string | null = null;
    try { raw = await askGroq(image.url); } catch (error) { console.error("Groq scanner error", error); }
    if (!raw) return json({ error: "The scanner AI is temporarily unavailable. Please try again shortly." }, 503);

    let analysis: ScanAnalysis;
    try { analysis = extractJson(raw); } catch { return json({ error: "The scanner returned an unreadable result. Please retake the photo." }, 502); }

    const terms = Array.from(new Set([analysis.identified_name, analysis.scientific_name ?? "", ...(Array.isArray(analysis.search_terms) ? analysis.search_terms : [])].map((term) => String(term).trim()).filter(Boolean))).slice(0, 6);
    const matches: KnowledgeEntry[] = [];
    for (const term of terms) {
      const found = await getKnowledgeEntries(term, 6);
      for (const entry of found) if (!matches.some((item) => item.id === entry.id)) matches.push(entry);
      if (matches.length >= 6) break;
    }

    const confidence = typeof analysis.confidence === "string" && ["low", "medium", "high"].includes(analysis.confidence)
      ? analysis.confidence
      : "low";

    return json({
      analysis: {
        identified_name: String(analysis.identified_name || "Possible plant match"),
        scientific_name: String(analysis.scientific_name || ""),
        confidence,
        observations: Array.isArray(analysis.observations) ? analysis.observations.slice(0, 5).map(String) : [],
        safety_note: String(analysis.safety_note || "Do not consume or use a plant based only on an AI identification."),
      },
      matches: matches.slice(0, 6).map((entry) => ({ id: entry.id, slug: entry.slug, title: entry.title, summary: entry.summary, knowledge_type: entry.knowledge_type, evidence_status: entry.evidence_status })),
    });
  } catch (error) {
    console.error("Scanner error", error);
    return json({ error: "The scanner could not process this image. Please try again with a clearer photo." }, 500);
  }
}
