// src/components/StrategyCard.jsx
import React, { useState } from "react";
import {
  ShieldAlert,
  Layers,
  Target,
  Share2,
  Check,
  ExternalLink,
  Copy,
  TrendingUp,
  Sliders,
} from "lucide-react";

const BADGE_STYLES = {
  red: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  amber: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  blue: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  indigo: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  purple: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  cyan: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  teal: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  orange: "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

function PayoffVisual({ shape, breakevens }) {
  const paths = {
    double_tent: "M 10 85 L 65 85 L 105 22 L 150 38 L 195 22 L 235 85 L 290 85",
    single_tent: "M 10 85 L 85 85 L 150 18 L 215 85 L 290 85",
    batman: "M 10 82 L 55 82 L 95 20 L 150 52 L 205 20 L 245 82 L 290 82",
    condor: "M 10 82 L 65 82 L 95 28 L 205 28 L 235 82 L 290 82",
    diagonal: "M 10 82 L 110 82 L 185 22 L 240 42 L 290 42",
    ratio: "M 10 52 L 125 52 L 190 18 L 245 84 L 290 84",
    vertical: "M 10 82 L 105 82 L 165 28 L 290 28",
    collar: "M 10 78 L 95 78 L 205 22 L 290 22",
    flat: "M 10 55 L 290 55",
  };

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="font-semibold text-slate-300 flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          Payoff Profile Shape
        </span>
        <span className="text-emerald-400 font-mono text-[11px]">{breakevens}</span>
      </div>
      <svg viewBox="0 0 300 100" className="w-full h-24 overflow-visible">
        <line
          x1="10"
          y1="55"
          x2="290"
          y2="55"
          stroke="#334155"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <path
          d={paths[shape] || paths.double_tent}
          fill="none"
          stroke="#10b981"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
        <span>Downside (-1000 pts)</span>
        <span>Current Spot</span>
        <span>Upside (+1000 pts)</span>
      </div>
    </div>
  );
}

export default function StrategyCard({ evaluation, inputs }) {
  const [selectedTab, setSelectedTab] = useState("primary");
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedLegs, setCopiedLegs] = useState(false);

  const activeResult =
    selectedTab === "runnerUp" && evaluation.runnerUp
      ? evaluation.runnerUp
      : evaluation.primary;

  const handleShare = () => {
    const shareText = [
      "📊 *Nifty Strategy Rule Book v2.0*",
      "• Nifty Spot: " + inputs.spotPrice + " | 20 EMA: " + inputs.ema20 + " | 14-ADX: " + inputs.adx14,
      "• India VIX: " + inputs.vix + " | Regime: " + activeResult.regimeLabel,
      "✅ *Strategy:* " + activeResult.strategyName,
      "⏱ *Timeframe:* " + activeResult.timeframe,
      "",
      "*Execution Legs:*",
      ...activeResult.legs.map((leg) => "  " + leg),
      "",
      "🛡 *Risk Rules (Capital: ₹" + Number(inputs.capital).toLocaleString("en-IN") + "):*",
      "• Cycle Stop-Loss: -₹" + activeResult.riskRules.cycleSL.toLocaleString("en-IN"),
      "• Monthly Max Cap: -₹" + activeResult.riskRules.monthlyCap.toLocaleString("en-IN"),
      "• Exit Rule: " + activeResult.riskRules.exitRule,
    ].join("\n");

    if (navigator.share) {
      navigator.share({ title: "Nifty Strategy Rule Book", text: shareText }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleCopyLegs = () => {
    navigator.clipboard.writeText(activeResult.legs.join("\n"));
    setCopiedLegs(true);
    setTimeout(() => setCopiedLegs(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {evaluation.runnerUp && (
        <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setSelectedTab("primary")}
            className={
              "flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer " +
              (selectedTab === "primary"
                ? "bg-emerald-600 text-white shadow"
                : "text-slate-400 hover:text-white")
            }
          >
            #1 Primary Match: {evaluation.primary.strategyName.split("(")[0].trim()}
          </button>
          <button
            type="button"
            onClick={() => setSelectedTab("runnerUp")}
            className={
              "flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer " +
              (selectedTab === "runnerUp"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white")
            }
          >
            #2 Alternative: {evaluation.runnerUp.strategyName.split("(")[0].trim()}
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                "px-3 py-1 rounded-full text-xs font-semibold border " +
                (BADGE_STYLES[activeResult.badgeColor] || BADGE_STYLES.emerald)
              }
            >
              {activeResult.regimeLabel}
            </span>
            <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-1 rounded-full">
              {activeResult.timeframe}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {activeResult.strategyName}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">{activeResult.vixNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="https://web.sensibull.com/option-strategy-builder?instrument_symbol=NIFTY"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition"
          >
            <span>Open Sensibull Builder</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            {copiedShare ? (
              <>
                <Check className="w-4 h-4" /> Copied!
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" /> Share Card
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PayoffVisual
          shape={activeResult.summary.payoffShape}
          breakevens={activeResult.summary.breakevens}
        />

        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-center space-y-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              Estimated Capital / Margin Needed
            </div>
            <div className="text-sm sm:text-base font-bold text-white mt-0.5">
              {activeResult.summary.estMargin}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              Greek & Volatility Profile
            </div>
            <div className="text-xs sm:text-sm font-medium text-emerald-400 mt-0.5">
              {activeResult.summary.greeks}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              Estimated Safe Zone / Breakevens
            </div>
            <div className="text-xs sm:text-sm font-mono text-slate-200 mt-0.5">
              {activeResult.summary.breakevens}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Exact Execution Legs (Enter Buy Hedges First)</span>
          </div>
          <button
            type="button"
            onClick={handleCopyLegs}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium transition cursor-pointer"
          >
            {copiedLegs ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Legs Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Legs
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
          {activeResult.legs.map((leg, idx) => (
            <div
              key={idx}
              className="text-xs sm:text-sm font-mono text-slate-200 bg-slate-900/90 px-3.5 py-2.5 rounded-lg border border-slate-800/80"
            >
              {leg}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Hard Cycle Stop-Loss</span>
          </div>
          <div className="text-lg font-bold text-white">
            -₹{activeResult.riskRules.cycleSL.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Monthly Cap: -₹{activeResult.riskRules.monthlyCap.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-1">
            <Target className="w-4 h-4" />
            <span>Profit Booking Rule</span>
          </div>
          <div className="text-sm font-semibold text-white leading-snug">
            {activeResult.riskRules.profitTarget}
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-semibold text-amber-400 mb-1">
            Mandatory Time / Rollover Exit
          </div>
          <div className="text-xs text-slate-300 leading-relaxed">
            {activeResult.riskRules.exitRule}
          </div>
        </div>
      </div>

      <div className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
          <Sliders className="w-3.5 h-3.5" />
          <span>Adjustment & Management Playbook</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
          {activeResult.adjustments.map((rule, idx) => (
            <li key={idx}>• {rule}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
