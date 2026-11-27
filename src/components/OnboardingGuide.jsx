// src/components/OnboardingGuide.jsx
import React, { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, ExternalLink, CheckCircle2 } from "lucide-react";

export default function OnboardingGuide() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg mb-6">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 bg-slate-900/90 hover:bg-slate-800/70 transition text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-white">
              One-Time 60-Second Chart & Data Setup (Read First)
            </h2>
            <p className="text-xs text-slate-400">
              Configure your Kite / TradingView layout once so every input below takes 10 seconds
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-5 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          {/* Step 1 */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>1. Chart Setup (Save Once)</span>
            </div>
            <ul className="text-slate-300 space-y-1.5 text-xs leading-relaxed">
              <li>• Open <strong>NIFTY 50</strong> on <strong>1D (Daily)</strong> timeframe.</li>
              <li>• Add <strong>Moving Average</strong>: Period <code>20</code>, Field <code>Close</code>, Type <strong><code>Exponential</code></strong> (Red Line).</li>
              <li>• Add <strong>ADX</strong>: Period <code>14</code>. Read ONLY the <strong>White Line</strong> (ignore green/red DI lines).</li>
            </ul>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-blue-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>2. Check ATM IV Term Structure</span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Compare <strong>Current Expiry ATM IV</strong> vs. <strong>Next Expiry ATM IV</strong>. Normal = Next ≥ Current.
            </p>
            <div className="pt-1 flex flex-wrap gap-2">
              <a
                href="https://sensibull.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-medium"
              >
                Sensibull Chain <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://nseindia.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium"
              >
                NSE Chain <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-amber-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>3. Check 3-Star Events (Next 5 Days)</span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Check for RBI Policy, US Fed FOMC, CPI, or Union Budget before deploying neutral calendars.
            </p>
            <div className="pt-1 flex flex-wrap gap-2">
              <a
                href="https://sensibull.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-medium"
              >
                Sensibull Events <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://investing.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium"
              >
                Investing Calendar <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
