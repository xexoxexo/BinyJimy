import { NextResponse } from "next/server";

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-flash-lite-latest";

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY belum diatur pada file .env.local." },
        { status: 500 },
      );
    }

    const body = (await request.json()) as { imageDataUrl?: string };
    const imageDataUrl = body.imageDataUrl;

    const imageMatch = imageDataUrl?.match(
      /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/,
    );

    if (!imageMatch) {
      return NextResponse.json(
        { error: "Foto tidak valid. Pilih gambar JPG, PNG, atau WEBP." },
        { status: 400 },
      );
    }

    const [, mimeType, imageBase64] = imageMatch;
    const approximateBytes = Math.floor((imageBase64.length * 3) / 4);

    if (approximateBytes > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 5 MB." },
        { status: 413 },
      );
    }

    const prompt = `Analisis foto barang. Balas JSON:
{
  "category": "nama",
  "material": "material",
  "wasteType": "tipe",
  "conditionScore": 80,
  "isUsable": true,
  "recyclable": true,
  "action": "saran",
  "explanation": "alasan",
  "estimatedValue": "nilai",
  "reuseIdeas": ["ide"],
  "circularImpact": "dampak"
}`;

    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      },
    );

    const rawResponse = await apiResponse.text();
    let geminiResult: GeminiResponse;

    try {
      geminiResult = JSON.parse(rawResponse) as GeminiResponse;
    } catch {
      if (!apiResponse.ok) {
        const providerMessage = rawResponse.trim() || `HTTP ${apiResponse.status}`;
        console.error("Gemini API error:", apiResponse.status, providerMessage);

        return NextResponse.json(
          {
            error:
              process.env.NODE_ENV === "development"
                ? `Gemini API (${apiResponse.status}): ${providerMessage.slice(0, 500)}`
                : "Layanan AI gagal memproses foto.",
          },
          { status: 502 },
        );
      }

      console.error("Respons Gemini bukan JSON:", rawResponse);
      return NextResponse.json(
        { error: "Gemini mengirim respons yang tidak dapat dibaca." },
        { status: 502 },
      );
    }

    if (!apiResponse.ok) {
      const providerMessage =
        geminiResult.error?.message || `HTTP ${apiResponse.status}`;

      console.error("Gemini API error:", apiResponse.status, providerMessage);

      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV === "development"
              ? `Gemini API (${apiResponse.status}): ${providerMessage}`
              : "Layanan AI gagal memproses foto.",
        },
        { status: 502 },
      );
    }

    const responseText = geminiResult.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .find((text): text is string => Boolean(text));

    if (!responseText) {
      return NextResponse.json(
        { error: "Gemini tidak mengirim hasil klasifikasi." },
        { status: 502 },
      );
    }

    let parsed: any;

    try {
      const cleanedText = responseText.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(cleanedText);
    } catch {
      console.error("Hasil klasifikasi Gemini bukan JSON:", responseText);
      return NextResponse.json(
        { error: "Hasil klasifikasi Gemini tidak dapat dibaca." },
        { status: 502 },
      );
    }

    const classification = {
      category: parsed.category || "Tidak dapat dikenali",
      material: parsed.material || "Tidak diketahui",
      wasteType: parsed.wasteType || "Tidak diketahui",
      conditionScore: parsed.conditionScore || 0,
      isUsable: Boolean(parsed.isUsable),
      recyclable: Boolean(parsed.recyclable),
      action: parsed.action || "Periksa panduan pemilahan.",
      explanation: parsed.explanation || "AI tidak memberikan penjelasan.",
      estimatedValue: parsed.estimatedValue || "0",
      reuseIdeas: parsed.reuseIdeas || [],
      circularImpact: parsed.circularImpact || "Membantu menjaga ekosistem."
    };

    return NextResponse.json({ classification });
  } catch (error) {
    console.error("Classification route error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengklasifikasikan foto." },
      { status: 500 },
    );
  }
}
