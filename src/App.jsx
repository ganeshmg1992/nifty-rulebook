// src/App.jsx
import React, { useState, useEffect } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import OnboardingGuide from "./components/OnboardingGuide";
import StrategyCard from "./components/StrategyCard";
import { evaluateStrategy, NSE_CONSTANTS } from "./config/rulesConfig";

const DEFAULT_INPUTS = {
  spotPrice: 25650,
  ema20: 25580,
  adx14: 17.5,
  vix: 13.4,
  ivStructure: "normal",
  eventStatus: "clean",
  capital: 1000000,
  maxDrawdownPct: 3.5,
  monitoringStyle: "active",
};

export default function App() {
  const [inputs, setInputs] = useState(() => {
    try {
      const saved = localStorage.getItem("nifty_rulebook_inputs_v1");
      return saved ? { ...DEFAULT_INPUTS, ...JSON.parse(saved) } : DEFAULT_INPUTS;
    } catch {
      return DEFAULT_INPUTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("nifty_rulebook_inputs_v1", JSON.stringify(inputs));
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

  const result = evaluateStrategy({
    spotPrice: Number(inputs.spotPrice) || 25650,
    ema20: Number(inputs.ema20) || 25580,
    adx14: Number(inputs.adx14) || 17.5,
    vix: Number(inputs.vix) || 13.4,
    ivStructure: inputs.ivStructure,
    eventStatus: inputs.eventStatus,
    capital: Number(inputs.capital) || 1000000,
    maxDrawdownPct: Number(inputs.maxDrawdownPct) || 3.5,
    monitoringStyle: inputs.monitoringStyle,
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Top App Header */}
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
              Objective VIX + 20 EMA + 14-ADX decision engine for hedged income strategies
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Lot Size: {NSE_CONSTANTS.NIFTY_LOT_SIZE} | Defined-Risk Only</span>
          </div>
        </header>

        {/* One-Time Chart & Data Setup Guide */}
        <OnboardingGuide />

        {/* Live Market Input Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-base font-bold text-white mb-4">
            Enter Live Market & Account Parameters
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Nifty Spot */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Nifty 50 Spot Price
              </label>
              <input
                type="number"
                value={inputs.spotPrice}
                onChange={(e) => handleChange("spotPrice", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* 20 EMA */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                20 EMA Value (Red Line on 1D Chart)
              </label>
              <input
                type="number"
                value={inputs.ema20}
                onChange={(e) => handleChange("ema20", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* 14 ADX */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                14-Period ADX (White Line Value)
              </label>
              <input
                type="number"
                step="0.1"
                value={inputs.adx14}
                onChange={(e) => handleChange("adx14", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* India VIX */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Current India VIX
              </label>
              <input
                type="number"
                step="0.1"
                value={inputs.vix}
                onChange={(e) => handleChange("vix", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* IV Term Structure */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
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
            </div>

            {/* Event Status */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                3-Star Economic Event (Next 5 Days)
              </label>
              <select
                value={inputs.eventStatus}
                onChange={(e) => handleChange("eventStatus", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="clean">Clean Week (No Major Event)</option>
                <option value="pre_event">Pre-Event (RBI / Fed / Budget in 1–3 Days)</option>
                <option value="post_event">Post-Event Day (IV Crush Window)</option>
              </select>
            </div>

            {/* Trading Capital */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Total Trading Capital (₹)
              </label>
              <input
                type="number"
                step="50000"
                value={inputs.capital}
                onChange={(e) => handleChange("capital", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Max Monthly Drawdown */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Max Monthly Drawdown Limit (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={inputs.maxDrawdownPct}
                onChange={(e) => handleChange("maxDrawdownPct", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Monitoring Bandwidth */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Monitoring Bandwidth
              </label>
              <select
                value={inputs.monitoringStyle}
                onChange={(e) => handleChange("monitoringStyle", e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="active">Active (Can roll weekly on Monday/Tuesday)</option>
                <option value="passive">Passive (Check 1–2 times daily only)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Strategy Output Card */}
        <StrategyCard result={result} inputs={inputs} />

        {/* SEBI Educational Disclaimer */}
        <footer className="mt-8 text-center text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Disclaimer: Built for educational and rule-based risk planning purposes only. Not SEBI-registered investment advice. Options trading involves market risk; always verify live margins and statutory charges on your broker terminal before placing orders.
        </footer>
      </div>
    </div>
  );
}
