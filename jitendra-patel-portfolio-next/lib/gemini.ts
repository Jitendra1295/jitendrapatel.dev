export async function generateGemini(instructions: string, input: string, schema?: object): Promise<string> {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error("Gemini is not configured")
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite"
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: [{ role: "user", parts: [{ text: input }] }],
        generationConfig: {
          maxOutputTokens: 4096,
          ...(schema ? { responseMimeType: "application/json", responseJsonSchema: schema } : {}),
        },
      }),
      signal: AbortSignal.timeout(30000),
    }
  )
  if (!response.ok) throw new Error("Gemini request failed")
  const result = await response.json()
  const text = (result.candidates?.[0]?.content?.parts || [])
    .filter((part: { thought?: boolean; text?: string }) => !part.thought && typeof part.text === "string")
    .map((part: { text: string }) => part.text).join("").trim()
  if (!text) throw new Error("Gemini returned no text")
  return text
}
