# Gemini Buffett - Walkthrough

## Project Overview
Gemini Buffett is a real-time stock analysis web application that adopts the persona of Warren Buffett to provide investment insights. It uses Google's Gemini 2.5 Flash model with **Google Search Grounding** to fetch up-to-the-minute market data and news.

## Features
- **Real-time Data**: Uses Gemini's `googleSearch` tool to find current stock prices, market status, and financial data.
- **Buffett Persona**: Analysis is returned in the distinct voice of Warren Buffett ("The Oracle of Omaha").
- **Fintech Dark Mode**: A premium, dark-themed UI designed for financial data visibility.
- **Responsive Design**: Works on desktop and mobile.

## How to Run

1.  **Environment Setup**:
    Ensure you have your Gemini API key ready.
    ```bash
    export GEMINI_API_KEY="your_api_key_here"
    ```

2.  **Start the Development Server**:
    ```bash
    npm run dev
    ```

3.  **Open in Browser**:
    Navigate to [http://localhost:3000](http://localhost:3000).

4.  **Analyze a Stock**:
    Enter a symbol like `AAPL`, `TSLA`, or `GOOGL` and click "Analyze".

## Implementation Details
- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS 4.
- **Backend API**: `app/api/analyze/route.ts` using `@google/generative-ai`.
- **Styling**: Custom "Fintech Dark Mode" defined in `globals.css`.

## Verification
The project has been successfully built (`npm run build`) to ensure type safety and valid production logic.
