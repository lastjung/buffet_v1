## Project: Gemini Buffett (Real-time Stock Analyst)
## Tech Stack: Next.js 14 (App Router), Tailwind CSS, TypeScript
## Role: Expert Full-Stack Developer

다음 요구사항에 맞춰 실제 작동하는 주식 분석 웹앱을 구축해줘. 가짜 데이터(Mock Data)를 절대 사용하지 말고, Gemini API의 'Google Search Grounding' 기능을 사용하여 실시간 데이터를 가져와야 한다.

### 1. 프로젝트 설정 및 패키지
- Next.js 14 App Router 프로젝트 구조로 생성.
- 필수 패키지 설치: `npm install @google/generative-ai lucide-react clsx tailwind-merge`
- 스타일링: Tailwind CSS를 사용하여 'Fintech Dark Mode' (배경: #0a0a0a, 카드: #171717, 텍스트: #ededed, 강조: #22c55e) 적용.

### 2. Backend Logic (`app/api/analyze/route.ts`)
- Google Search Grounding 필수 적용:
  - `@google/generative-ai`를 설정할 때, `model` 설정의 `tools` 옵션에 반드시 `{ googleSearch: {} }`를 추가하여 실시간 웹 검색 권한을 부여한다.
  - 모델은 `gemini-2.5-flash`를 사용한다. 보조 모델로 gemini-2.5-flash-lite
- *System Instruction (Persona):*
  - "당신은 전설적인 투자자 워렌 버핏입니다. 구글 검색 도구를 사용하여 [사용자 입력 종목]의 오늘 현재 주가, 최신 뉴스, 재무 정보를 검색하세요. 그리고 버핏 특유의 위트 있고 통찰력 있는 말투로 투자 의견을 제시하세요."
- *Output Format (JSON Parsing):*
  - Gemini의 응답을 반드시 아래 JSON 스키마로 파싱하여 클라이언트에 전달한다. (응답 텍스트에서 JSON만 추출하는 로직 포함)
  ```json
  {
    "symbol": "종목명",
    "currentPrice": "현재가 (통화 포함)",
    "marketStatus": "시장 상황 (예: 장중, 장마감)",
    "buffettOpinion": "버핏의 한줄 평 (예: '자네, 이 기업은 해자가 깊구만...')",
    "keyFinancials": { "revenue": "매출", "operatingIncome": "영업이익" },
    "news": [
      { "title": "뉴스 제목", "source": "언론사", "link": "기사 링크(groundingMetadata 활용 또는 검색된 링크)" }
    ]
  }
 
