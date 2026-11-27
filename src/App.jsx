// src/App.jsx
import React, { useState, useEffect } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import OnboardingGuide from "./components/OnboardingGuide";
import StrategyCard from "./components/StrategyCard";
import { evaluateStrategy, NSE_CONSTANTS } from "./config/rulesConfig";

const DEFAULT_INPUTS = {
  spotPrice: 25607,
  ema20: 24975,
  adx14: 17.5,
  vix: 13.4,
  ivStructure: "normal",
  eventStatus: "clean",
  capital: 1000000,
  maxDrawdownPct: 3.5,
  monitoringStyle: "active",
  allowTrendH20: false,
};

export default function App() {
  const [inputs, setInputs] = useState(() => {
    try {
      const saved = localStorage.getItem("nifty_rulebook_inputs_v2");
      return saved ? { ...DEFAULT_INPUTS, ...JSON.parse(saved) } : DEFAULT_INPUTS;
    } catch {
      return DEFAULT_INPUTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("nifty_rulebook_inputs_v2", JSON.stringify(inputs));
    } catch {
      // Ignore storage errors
    }
  }, [inputs]);

  const handleChange = (field, value) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const evaluation = evaluateStrategy({
    spotPrice: Number(inputs.spotPrice) || 25607,
    ema20: Number(inputs.ema20) || 24975,
    adx14: Number(inputs.adx14) || 17.5,
    vix: Number(inputs.vix) || 13.4,
    ivStructure: inputs.ivStructure,
    eventStatus: inputs.eventStatus,
    capital: Number(inputs.capital) || 1000000,
    maxDrawdownPct: Number(inputs.maxDrawdownPct) || 3.5,
    monitoringStyle: inputs.monitoringStyle,
    allowTrendH20: Boolean(inputs.allowTrendH20),
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-2">
              <Activity className="w-3.5 h-3.5" />
              <span>{NSE_CONSTANTS.LAST_UPDATED}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Nifty Options Strategy Rule Book
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              H-17 • 45-DTE Double Calendar • Batman • Iron Condor • Ratios • H-12 & H-20
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Lot Size: {NSE_CONSTANTS.NIFTY_LOT_SIZE} | Defined-Risk Only</span>
          </div>
        </header>

        <OnboardingGuide />

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-white">
              Enter Live Market & Account Parameters
            </h2>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg">
              <input
                type="checkbox"
                checked={inputs.allowTrendH20}
                onChange={(e) => handleChange("allowTrendH20", e.target.checked)}
                className="accent-emerald-500 rounded"
              />
              <span>Enable H-20 Hedged Futures when ADX &gt; 30</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Nifty 50 Spot Price
              </label>
              <input
                type="number"
                value={inputs.spotPrice}
                onChange={(e) => handleChange("spotPrice", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500">Auto-rounds to nearest 50 strike</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                20 EMA Value (Red Line on 1D Chart)
              </label>
              <input
                type="number"
                value={inputs.ema20}
                onChange={(e) => handleChange("ema20", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500">Judges bullish vs bearish bias</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                14-Period ADX (White Line Value)
              </label>
              <input
                type="number"
                step="0.1"
                value={inputs.adx14}
                onChange={(e) => handleChange("adx14", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500">&lt;20 Sideways | 20-30 Trend | &gt;30 Breakout</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Current India VIX
              </label>
              <input
                type="number"
                step="0.1"
                value={inputs.vix}
                onChange={(e) => handleChange("vix", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500">11.5-15.5 is full-size sweet spot</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                ATM IV Term Structure
              </label>
              <select
                value={inputs.ivStructure}
                onChange={(e) => handleChange("ivStructure", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="normal">Normal (Next Expiry IV ≥ Current IV)</option>
                <option value="inverted">Inverted (Current IV &gt; Next by 1.5%+)</option>
              </select>
              <span className="text-[11px] text-slate-500">Compare ATM IV on Sensibull Chain</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                3-Star Economic Event (Next 5 Days)
              </label>
              <select
                value={inputs.eventStatus}
                onChange={(e) => handleChange("eventStatus", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="clean">Clean Week (No Major Event)</option>
                <option value="pre_event">Pre-Event (RBI / Fed / Budget in 1-3 Days)</option>
                <option value="post_event">Post-Event Day (IV Crush Window)</option>
              </select>
              <span className="text-[11px] text-slate-500">Check Red High-Impact badges on Events</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Total Trading Capital (₹)
              </label>
              <input
                type="number"
                step="50000"
                value={inputs.capital}
                onChange={(e) => handleChange("capital", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500">Scales lots automatically for Nifty 65</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Max Monthly Drawdown Limit (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={inputs.maxDrawdownPct}
                onChange={(e) => handleChange("maxDrawdownPct", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-slate-500">Sets hard cycle & monthly stop-losses</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Monitoring Bandwidth
              </label>
              <select
                value={inputs.monitoringStyle}
                onChange={(e) => handleChange("monitoringStyle", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="active">Active (Can roll weekly on Monday/Tuesday)</option>
                <option value="passive">Passive (Check 1-2 times daily only)</option>
              </select>
              <span className="text-[11px] text-slate-500">Active unlocks weekly ratios & Batman</span>
            </div>
          </div>
        </div>

        <StrategyCard evaluation={evaluation} inputs={inputs} />

        <footer className="mt-8 text-center text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Disclaimer: Built for educational and rule-based risk planning purposes only. Not SEBI-registered investment advice. Options trading involves market risk; always verify live margins and statutory charges on your broker terminal before placing orders.
        </footer>
      </div>
    </div>
  );
}
