const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-20b";

export async function getSaranAI(pertanyaan: string): Promise<string> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) throw new Error("API key Groq belum diisi di .env");

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "system",
          content:
        "Kamu adalah asisten olahraga di aplikasi SportBuddy. Jawab dalam bahasa Indonesia, singkat, jelas, dan praktis. " +
        "Gunakan teks biasa saja: jangan pakai tabel, tanda bintang (**), tanda pagar (#), atau format Markdown lain. " +
        "Kalau perlu daftar, pakai tanda strip (-) di awal baris atau penomoran 1., 2., 3. Maksimal 150 kata.",
        },
        { role: "user", content: pertanyaan },
      ],
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Gagal mengambil saran");
  }
  const teks: string = data?.choices?.[0]?.message?.content ?? "";
  return bersihkanMarkdown(teks);
}

function bersihkanMarkdown(teks: string): string {
  return teks
    .replace(/\*\*(.*?)\*\*/g, "$1")   // hapus **tebal**
    .replace(/__(.*?)__/g, "$1")       // hapus __tebal__
    .replace(/^#{1,6}\s*/gm, "")       // hapus # judul
    .replace(/`/g, "")                 // hapus tanda `
    .trim();
}