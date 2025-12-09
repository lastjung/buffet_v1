
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const runtime = "edge"; // Optional: Use edge runtime for faster response if supported, or remove for default Node

const generateAnalysis = async (modelName: string, prompt: string) => {
    const model = genAI.getGenerativeModel({
        model: modelName,
        tools: [
            {
                // @ts-expect-error - googleSearch is a valid tool
                googleSearch: {},
            },
        ],
    });
    return model.generateContent(prompt);
};

export async function POST(req: Request) {
    try {
        const { symbol } = await req.json();

        if (!symbol) {
            return NextResponse.json(
                { error: "Stock symbol is required" },
                { status: 400 }
            );
        }

        const prompt = `
      당신은 전설적인 투자자 워렌 버핏입니다.
      구글 검색 도구를 사용하여 "${symbol}"의 오늘 현재 주가, 최신 뉴스, 재무 정보를 검색하세요.
      
      [중요: 뉴스 링크 관련 규칙]
      1. 검색 결과에서 제공된 실제 URL만 사용하십시오.
      2. 절대로 링크를 추측하거나 생성하지 마십시오. 유효한 링크를 찾을 수 없다면 해당 뉴스 항목을 제외하십시오.
      3. 각 뉴스 항목에는 반드시 출처(source)와 제목(title)이 포함되어야 합니다.
      4. **뉴스 검색은 반드시 '영어(English)' 또는 '한국어(Korean)'로 된 기사만 찾으십시오. 독일어 등 다른 언어 기사는 제외하십시오.**
      
      버핏 특유의 위트 있고 통찰력 있는 말투로 투자 의견을 제시하세요.
      
      응답은 반드시 아래 JSON 형식을 따라야 합니다. 마크다운 코드는 포함하지 마세요.
      
      {
        "symbol": "${symbol}",
        "currentPrice": "현재가 (통화 포함)",
        "marketStatus": "시장 상황 (예: 장중, 장마감)",
        "buffettOpinion": "버핏의 한줄 평 (예: '자네, 이 기업은 해자가 깊구만...')",
        "keyFinancials": { "revenue": "매출", "operatingIncome": "영업이익" },
        "news": [
          { "title": "뉴스 제목", "source": "언론사", "link": "검색된 실제 기사 링크 (필수)" }
        ]
      }
    `;

        let text = "";
        let usedModel = "gemini-2.5-flash"; // Default

        try {
            // Try primary model
            console.log("Attempting analysis with gemini-2.5-flash...");
            const result = await generateAnalysis("gemini-2.5-flash", prompt);
            const response = await result.response;
            text = response.text();
            usedModel = "gemini-2.5-flash";
        } catch (error: any) {
            console.warn("gemini-2.5-flash failed:", error.message);
            // If quota exceeded or other error, try lite model
            if (error.status === 429 || error.message?.includes("429")) {
                console.log("Falling back to gemini-2.5-flash-lite...");
                try {
                    const result = await generateAnalysis("gemini-2.5-flash-lite", prompt);
                    const response = await result.response;
                    text = response.text();
                    usedModel = "gemini-2.5-flash-lite";
                } catch (liteError: any) {
                    console.error("gemini-2.5-flash-lite also failed:", liteError.message);
                    throw liteError; // Rethrow if both fail
                }
            } else {
                throw error;
            }
        }

        // Clean up response to ensure valid JSON
        // Sometimes Gemini wraps JSON in ```json ... ```
        let jsonString = text;
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonString = jsonMatch[0];
        }

        let data;
        try {
            data = JSON.parse(jsonString);
            // Inject usedModel into the response data
            data.usedModel = usedModel;
        } catch (e) {
            console.error("Failed to parse JSON:", jsonString);
            // Fallback if JSON parsing fails, though prompt asks for strictly JSON
            data = {
                symbol,
                error: "Failed to parse analysis data",
                raw: text,
                usedModel // Include even if parsing fails for debugging
            };
        }

        return NextResponse.json(data);
    } catch (error: any) {
        console.error("Analysis failed:", error);

        // Check for rate limit error
        if (error.status === 429 || error.message?.includes("429")) {
            return NextResponse.json(
                { error: "⚠️ API Quota Exceeded. Please wait 20-30 seconds and try again." },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
