// src/components/StrategyCard.jsx
import React, { useState } from "react";
import { ShieldAlert, Layers, Target, Share2, Check } from "lucide-react";

const BADGE_STYLES = {
  red: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  amber: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  blue: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  indigo: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
};

export default function StrategyCard({ result, inputs }) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const shareText = [
      `📊 *Nifty Strategy Rule Book Verdict*`,
      `• Nifty Spot: ${inputs.spotPrice} | 20 EMA: ${inputs.ema20} | 14-ADX: ${inputs.adx14}`,
      `• India VIX: ${inputs.vix} | Regime: ${result.regimeLabel}`,
      `✅ *Strategy:* ${result.strategyName}`,
      `⏱ *Timeframe:* ${result.timeframe}`,
      `\n*Execution Legs:*`,
      ...result.legs.map((leg) => `  ${leg}`),
      `\n🛡 *Risk Rules (Capital: ₹${Number(inputs.capital).toLocaleString("en-IN")}):*`,
      `• Cycle Stop-Loss: -₹${result.riskRules.cycleSL.toLocaleString("en-IN")}`,
      `• Monthly Max Cap: -₹${result.riskRules.monthlyCap.toLocaleString("en-IN")}`,
      `• Exit Rule: ${result.riskRules.exitRule}`,
    ].join("\n");

    if (navigator.share) {
      navigator.share({ title: "Nifty Strategy Rule Book", text: shareText }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header & Share Button */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                BADGE_STYLES[result.badgeColor] || BADGE_STYLES.emerald
              }`}
            >
              {result.regimeLabel}
            </span>
            <span className="text-xs text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full">
              {result.timeframe}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {result.strategyName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">{result.vixNote}</p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold transition shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" /> Copied for WhatsApp!
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" /> Share Trade Card
            </>
          )}
        </button>
      </div>

      {/* Execution Legs */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>Exact Execution Legs (Always Enter Buy Hedges First)</span>
        </div>
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
          {result.legs.map((leg, idx) => (
            <div
              key={idx}
              className="text-xs sm:text-sm font-mono text-slate-200 bg-slate-900/90 px-3.5 py-2.5 rounded-lg border border-slate-800/80"
            >
              {leg}
            </div>
          ))}
        </div>
      </div>

      {/* Hard Stop-Loss & Profit Rules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Hard Cycle Stop-Loss</span>
          </div>
          <div className="text-lg font-bold text-white">
            -₹{result.riskRules.cycleSL.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Monthly Cap: -₹{result.riskRules.monthlyCap.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-1">
            <Target className="w-4 h-4" />
            <span>Profit Booking Rule</span>
          </div>
          <div className="text-sm font-semibold text-white leading-snug">
            {result.riskRules.profitTarget}
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-semibold text-amber-400 mb-1">
            Mandatory Time / Rollover Exit
          </div>
          <div className="text-xs text-slate-300 leading-relaxed">
            {result.riskRules.exitRule}
          </div>
        </div>
      </div>
    </div>
  );
}
