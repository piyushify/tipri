import { getKnowledgeContext } from "@/lib/knowledge";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const GROQ_MODEL = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";
const SYSTEM = `You are Tipri AI, the knowledge assistant inside Tipri, a public-first platform for Meghalaya's indigenous and traditional knowledge.
Use the supplied Tipri records as the primary factual source. Never invent local names, medicinal claims, doses, cultural facts, research findings, sources, or community practices.
Clearly distinguish documented Tipri knowledge, traditional/community knowledge, and scientific evidence.
If the records do not contain enough information, say that clearly instead of filling the gap from memory.
Do not diagnose, prescribe, or give unsafe medical instructions. Encourage qualified medical/scientific/community expertise where appropriate.
Stay focused on Meghalaya traditional knowledge, medicinal plants, agriculture, food traditions, language, culture, field documentation, biodiversity and research connections.
Answer clearly and concisely, usually in 2-5 short paragraphs or bullets.`;
const fallback = "Tipri AI is currently unavailable. Please try again, or browse the documented knowledge library.";

function json(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }); }

async function askGroq(question: string, contextText: string) {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return null;
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: GROQ_MODEL, temperature: 0.2, max_completion_tokens: 800, messages: [{ role: "system", content: `${SYSTEM}\n${contextText}` }, { role: "user", content: question }] }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Groq returned ${response.status}`);
  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = typeof body?.question === "string" ? body.question.trim() : "";
    if (!question) return json({ error: "Please enter a question." }, 400);
    if (question.length > 700) return json({ error: "Please keep your question under 700 characters." }, 400);
    if (!process.env.GROQ_API_KEY?.trim()) return json({ error: "Configure GROQ_API_KEY on the server to enable Tipri AI." }, 503);

    const context = await getKnowledgeContext(question);
    const contextText = context.length ? `Relevant Tipri records:\n${context.map((x: any) => {
      const names = (x.names ?? []).map((n: any) => `${n.name} (${n.language})`).join(", ");
      const sources = (x.sources ?? []).map((s: any) => s.source?.title).filter(Boolean).join("; ");
      const verification = (x.verifications ?? []).map((v: any) => `${v.verification_type}: ${v.outcome}`).join("; ");
      return `[${x.id}] ${x.title}
Category: ${x.category?.name ?? x.knowledge_type}
${x.summary ?? ""}
${x.body}
Traditional context/use: ${x.cultural_context ?? ""} ${x.traditional_use ?? ""}
Safety: ${x.safety_notes ?? ""}
Evidence status: ${x.evidence_status}
Local names: ${names || "none documented"}
Sources: ${sources || "none linked"}
Verification: ${verification || "none recorded"}`;
    }).join("\n\n")}` : "No directly matching Tipri record was found. Say that clearly rather than inventing a source.";
    let answer: string | null = null;
    const provider = "groq";
    try { answer = await askGroq(question, contextText); } catch (error) { console.error("Groq Tipri AI error", error); }
    if (!answer) return json({ error: fallback, fallback: true }, 503);
    return json({ answer, provider, contextIds: context.map((x) => x.id) });
  } catch (error) {
    console.error("Tipri AI error", error);
    return json({ error: fallback, fallback: true }, 500);
  }
}
