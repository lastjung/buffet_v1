"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, TrendingUp, DollarSign, Newspaper, Loader2, Quote, ArrowUpRight } from "lucide-react";
import clsx from "clsx";

interface AnalysisData {
  symbol: string;
  currentPrice: string;
  marketStatus: string;
  buffettOpinion: string;
  keyFinancials: {
    revenue: string;
    operatingIncome: string;
  };
  news: Array<{
    title: string;
    source: string;
    link: string;
  }>;
  usedModel?: string;
  error?: string;
}

export default function Home() {
  const [symbol, setSymbol] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AnalysisData | null>(null);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim()) return;

    setLoading(true);
    setError("");
    setData(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol }),
      });

      const result = await res.json();

      if (!res.ok || result.error) {
        throw new Error(result.error || "Failed to analyze");
      }

      setData(result);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground p-4 md:p-8 flex flex-col items-center relative">
      {/* Model Indicator */}
      {data?.usedModel && (
        <div className="absolute top-4 left-4 text-[10px] uppercase tracking-wider text-zinc-600 bg-zinc-900/50 px-2 py-1 rounded border border-zinc-800">
          Model: {data.usedModel}
        </div>
      )}

      {/* Header */}
      <header className="w-full max-w-4xl mb-12 flex flex-col items-center text-center space-y-6 pt-10">
        <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-zinc-800 shadow-2xl bg-zinc-900">
          <Image
            src="/buffett.jpg"
            alt="Warren Buffett"
            fill
            className="object-cover grayscale contrast-[1.2] brightness-110"
            priority
          />
          {/* Paper texture overlay effect for drawing look */}
          <div className="absolute inset-0 bg-zinc-900/10 mix-blend-multiply pointer-events-none"></div>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-accent flex items-center justify-center gap-3">
            Gemini Buffett <TrendingUp className="w-10 h-10" />
          </h1>
          <p className="text-zinc-400 text-lg">
            Ask the Oracle of Omaha about any stock.
          </p>
        </div>
      </header>

      {/* Search Input */}
      <div className="w-full max-w-xl mb-12">
        <form onSubmit={handleSearch} className="relative group">
          <input
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            placeholder="Enter stock symbol (e.g., AAPL, TSLA)"
            className="w-full bg-card border border-zinc-800 focus:border-accent text-xl py-4 pl-12 pr-4 rounded-2xl outline-none transition-all placeholder:text-zinc-600 shadow-lg"
            disabled={loading}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-6 h-6" />
          <button
            type="submit"
            disabled={loading || !symbol}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-accent text-black font-semibold px-4 py-2 rounded-xl hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : "Analyze"}
          </button>
        </form>
        {error && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-900/50 text-red-400 rounded-xl text-center">
            {error}
          </div>
        )}
      </div>

      {/* Results Display */}
      {data && (
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

          {/* Main Price Card */}
          <div className="md:col-span-2 bg-card border border-zinc-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white">{data.symbol}</h2>
              <p className="text-zinc-500">{data.marketStatus}</p>
            </div>
            <div className="text-right w-full md:w-auto">
              <div className="text-4xl font-mono font-bold text-accent">{data.currentPrice}</div>
              <div className="text-sm text-zinc-500 mt-1">Real-time Data via Google</div>
            </div>
          </div>

          {/* Buffett's Opinion */}
          <div className="md:col-span-2 bg-gradient-to-br from-card to-zinc-900 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden">
            <Quote className="absolute top-4 left-4 w-12 h-12 text-zinc-800 -z-0" />
            <div className="relative z-10">
              <h3 className="text-xl font-semibold mb-4 text-zinc-300">The Oracle Speaks</h3>
              <p className="text-xl md:text-2xl font-serif italic leading-relaxed text-zinc-100">
                &quot;{data.buffettOpinion}&quot;
              </p>
              <p className="text-right mt-4 text-sm font-semibold text-zinc-500">- Warren Buffett (Persona)</p>
            </div>
          </div>

          {/* Key Financials */}
          <div className="bg-card border border-zinc-800 p-6 rounded-3xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-zinc-900 rounded-lg text-accent">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold">Key Financials</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-zinc-900/50 rounded-xl">
                <span className="text-zinc-400">Revenue</span>
                <span className="font-mono font-medium">{data.keyFinancials.revenue}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-zinc-900/50 rounded-xl">
                <span className="text-zinc-400">Operating Income</span>
                <span className="font-mono font-medium">{data.keyFinancials.operatingIncome}</span>
              </div>
            </div>
          </div>

          {/* Recent News */}
          <div className="bg-card border border-zinc-800 p-6 rounded-3xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-zinc-900 rounded-lg text-blue-400">
                <Newspaper className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold">Latest News</h3>
            </div>
            <div className="space-y-3">
              {data.news.slice(0, 3).map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 bg-zinc-900/30 hover:bg-zinc-800 rounded-xl transition-colors group"
                >
                  <div className="text-sm font-medium text-zinc-200 line-clamp-2 group-hover:text-accent transition-colors">
                    {item.title}
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-zinc-500">{item.source}</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-600 group-hover:text-accent" />
                  </div>
                </a>
              ))}
            </div>
          </div>

        </div>
      )}
    </main>
  );
}

