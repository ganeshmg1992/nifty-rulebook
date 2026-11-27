// src/config/rulesConfig.js
// ============================================================================
// CENTRALIZED NIFTY STRATEGY RULE BOOK CONFIGURATION
// Edit ONLY this file when NSE changes lot sizes, STT rules, or VIX thresholds
// ============================================================================

export const NSE_CONSTANTS = {
  NIFTY_LOT_SIZE: 65,            // Updated NSE lot size
  STRIKE_STEP: 50,               // Nifty strike interval
  BENCHMARK_CAPITAL: 1000000,    // ₹10 Lakhs base calibration
  STT_OPTION_SELL_RATE: 0.0015,  // 0.15% FY27 STT on sell side
  LAST_UPDATED: "Nov 2026 (NSE Lot Size 65 & FY27 STT Rules)",
};

export const VIX_THRESHOLDS = {
  ULTRA_LOW: 11.5,
  SWEET_SPOT_MAX: 15.5,
  ELEVATED_MAX: 18.5,
  EXTREME_PAUSE: 19.5,
};

export const ADX_THRESHOLDS = {
  SIDEWAYS_MAX: 20,
  TREND_MAX: 30,
};

// Helper: Rounds any Nifty spot price to the nearest 50-point strike
export function roundToStrike(spot) {
  return Math.round(spot / NSE_CONSTANTS.STRIKE_STEP) * NSE_CONSTANTS.STRIKE_STEP;
}

// Core Strategy Evaluation Engine
export function evaluateStrategy({
  spotPrice,
  ema20,
  adx14,
  vix,
  ivStructure,   // 'normal' | 'inverted'
  eventStatus,   // 'clean' | 'pre_event' | 'post_event'
  capital,
  maxDrawdownPct,
  monitoringStyle, // 'passive' | 'active'
}) {
  const atm = roundToStrike(spotPrice);
  const maxMonthlyLoss = Math.round(capital * (maxDrawdownPct / 100));
  const weeklyCycleSL = Math.round(maxMonthlyLoss * 0.4); // 40% of monthly cap per week
  const scaleFactor = capital / NSE_CONSTANTS.BENCHMARK_CAPITAL;

  // 1. Detect Objective Chart Regime (20 EMA + 14 ADX)
  let regimeLabel = "Tight Sideways Range (ADX < 20)";
  let regimeCode = "sideways";
  if (adx14 > ADX_THRESHOLDS.TREND_MAX) {
    regimeLabel = "Strong Breakout / Trend (ADX > 30)";
    regimeCode = "strong_trend";
  } else if (adx14 >= ADX_THRESHOLDS.SIDEWAYS_MAX && spotPrice > ema20) {
    regimeLabel = "Mild Uptrend (ADX 20–30, Above 20 EMA)";
    regimeCode = "mild_bull";
  } else if (adx14 >= ADX_THRESHOLDS.SIDEWAYS_MAX && spotPrice < ema20) {
    regimeLabel = "Mild Downtrend (ADX 20–30, Below 20 EMA)";
    regimeCode = "mild_bear";
  }

  // 2. VIX Sizing Multiplier
  let vixMultiplier = 1.0;
  let vixNote = "Normal VIX Sweet Spot (100% Position Size)";
  if (vix < VIX_THRESHOLDS.ULTRA_LOW) {
    vixMultiplier = 0.5;
    vixNote = "Ultra-Low VIX (< 11.5): Size halved to protect against sudden VIX spikes.";
  } else if (vix > VIX_THRESHOLDS.SWEET_SPOT_MAX && vix <= VIX_THRESHOLDS.EXTREME_PAUSE) {
    vixMultiplier = 0.5;
    vixNote = "Elevated VIX (15.5–19.5): Size halved & strikes widened for safety.";
  }

  // 3. Hard Safety Gates (Stand Aside / Cash)
  if (vix > VIX_THRESHOLDS.EXTREME_PAUSE || eventStatus === "pre_event" || regimeCode === "strong_trend") {
    const reasons = [];
    if (vix > VIX_THRESHOLDS.EXTREME_PAUSE) reasons.push(`India VIX (${vix}) > 19.5`);
    if (eventStatus === "pre_event") reasons.push("Major Economic Event within 48–72 hrs");
    if (regimeCode === "strong_trend") reasons.push(`14-ADX (${adx14}) > 30 (High momentum risk)`);

    return {
      status: "PAUSE",
      strategyName: "STAND ASIDE / 100% CASH (Or Micro H-12 Hedge)",
      timeframe: "Wait for ADX < 25 & VIX < 18",
      badgeColor: "red",
      regimeLabel,
      vixNote: `Capital Preservation Mode triggered due to: ${reasons.join(" + ")}.`,
      legs: [
        "No neutral calendars or short strangles allowed in this regime.",
        "Keep capital parked in Liquid Funds / T-Bills (~6.3% yield).",
        "Optional: If directional conviction is high, risk max 0.5% on a 2-leg H-12 Vertical Spread.",
      ],
      riskRules: {
        monthlyCap: maxMonthlyLoss,
        cycleSL: weeklyCycleSL,
        profitTarget: "N/A (Capital Preservation)",
        exitRule: "Re-evaluate once 14-ADX hooks downward below 25 on the Daily chart.",
      },
    };
  }

  // 4. Low-Capital Rule (< ₹3 Lakhs) -> H-12 Vertical Credit Spread
  if (capital < 300000) {
    const lots = Math.max(1, Math.floor(capital / 75000));
    const isBear = regimeCode === "mild_bear";
    const sellStrike = isBear ? atm + 250 : atm - 250;
    const buyStrike = isBear ? atm + 450 : atm - 450;
    const optType = isBear ? "CE" : "PE";

    return {
      status: "ACTIVE",
      strategyName: `H-12 Vertical Credit Spread (${isBear ? "Bear Call" : "Bull Put"})`,
      timeframe: "Weekly / Bi-Weekly (7–14 DTE)",
      badgeColor: "emerald",
      regimeLabel,
      vixNote,
      legs: [
        `1. BUY ${lots} Lots (${lots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Current Weekly ${buyStrike} ${optType} (Hedge First)`,
        `2. SELL ${lots} Lots (${lots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Current Weekly ${sellStrike} ${optType}`,
      ],
      riskRules: {
        monthlyCap: maxMonthlyLoss,
        cycleSL: weeklyCycleSL,
        profitTarget: `Book at 60% of max credit collected`,
        exitRule: "Exit by Monday 3:15 PM before Tuesday expiry ELM margin spike.",
      },
    };
  }

  // 5. Post-Event or High VIX (15.5 - 19.5) -> Bi-Weekly Iron Condor
  if ((vix > VIX_THRESHOLDS.SWEET_SPOT_MAX && vix <= VIX_THRESHOLDS.EXTREME_PAUSE) || eventStatus === "post_event" || ivStructure === "inverted") {
    const baseLots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
    return {
      status: "ACTIVE",
      strategyName: "Bi-Weekly Iron Condor (IV Crush Setup)",
      timeframe: "10–14 DTE (Next Weekly Expiry)",
      badgeColor: "amber",
      regimeLabel,
      vixNote,
      legs: [
        `1. BUY ${baseLots} Lots (${baseLots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) ${atm + 750} CE & ${atm - 750} PE (Outer Wings)`,
        `2. SELL ${baseLots} Lots (${baseLots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) ${atm + 450} CE & ${atm - 450} PE (Short Strangle)`,
      ],
      riskRules: {
        monthlyCap: maxMonthlyLoss,
        cycleSL: weeklyCycleSL,
        profitTarget: `Book at +₹${Math.round(maxMonthlyLoss * 0.6).toLocaleString("en-IN")} (or 50% credit decay)`,
        exitRule: "Exit 3 days before expiry or if spot touches either short strike.",
      },
    };
  }

  // 6. Mild Trend (ADX 20–30) -> Directional Diagonal Calendar
  if (regimeCode === "mild_bull" || regimeCode === "mild_bear") {
    const isBull = regimeCode === "mild_bull";
    const lots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
    const buyStrike = isBull ? atm + 150 : atm - 150;
    const sellStrike = isBull ? atm + 350 : atm - 350;
    const optType = isBull ? "CE" : "PE";

    return {
      status: "ACTIVE",
      strategyName: `${isBull ? "Bullish" : "Bearish"} Diagonal Calendar Spread`,
      timeframe: "Short Current Weekly / Long Monthly (30–45 DTE)",
      badgeColor: "blue",
      regimeLabel,
      vixNote,
      legs: [
        `1. BUY ${lots} Lots (${lots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Monthly ${buyStrike} ${optType} (Long Anchor)`,
        `2. SELL ${lots} Lots (${lots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Current Weekly ${sellStrike} ${optType} (Theta Harvester)`,
      ],
      riskRules: {
        monthlyCap: maxMonthlyLoss,
        cycleSL: weeklyCycleSL,
        profitTarget: `Book weekly gain at +₹${Math.round(weeklyCycleSL * 0.8).toLocaleString("en-IN")}`,
        exitRule: "Roll weekly leg every Monday 3:15 PM; exit if Nifty closes below/above 20 EMA.",
      },
    };
  }

  // 7. Sideways Range (ADX < 20) + Ultra-Low VIX (< 12) OR Passive Monitoring -> 45-DTE Double Calendar
  if (vix < 12.0 || monitoringStyle === "passive") {
    const lots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
    return {
      status: "ACTIVE",
      strategyName: "45-DTE OTM Strangle Double Calendar",
      timeframe: "Sell Current Monthly / Buy Next Monthly (45 DTE)",
      badgeColor: "indigo",
      regimeLabel,
      vixNote,
      legs: [
        `1. BUY ${lots} Lots (${lots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Next-Month ${atm + 300} CE & ${atm - 300} PE`,
        `2. SELL ${lots} Lots (${lots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Current-Month ${atm + 300} CE & ${atm - 300} PE`,
      ],
      riskRules: {
        monthlyCap: maxMonthlyLoss,
        cycleSL: maxMonthlyLoss,
        profitTarget: `Book full profit at +₹${maxMonthlyLoss.toLocaleString("en-IN")} (+20% ROI on debit)`,
        exitRule: "Exit 5 trading days before front-month expiry; trail SL to +₹15k once MTM hits +₹25k.",
      },
    };
  }

  // 8. Default Sweet Spot (Sideways ADX < 20 + Normal VIX 12–15.5 + Active) -> Adapted H-17
  const monthlyLots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
  const weeklyLots = monthlyLots * 2;

  return {
    status: "ACTIVE",
    strategyName: "Adapted H-17 (Weekly Short / Monthly Long 2:1 Ratio)",
    timeframe: "Weekly Tuesday Short / Monthly (30–45 DTE) Long",
    badgeColor: "emerald",
    regimeLabel,
    vixNote,
    legs: [
      `1. BUY ${monthlyLots} Lots (${monthlyLots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Monthly ${atm + 600} CE & ${atm - 600} PE (Hedge First)`,
      `2. SELL ${weeklyLots} Lots (${weeklyLots * NSE_CONSTANTS.NIFTY_LOT_SIZE} qty) Current Weekly ${atm + 350} CE & ${atm - 350} PE`,
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: `Book weekly at +₹${Math.round(weeklyCycleSL * 0.75).toLocaleString("en-IN")} (Trail SL to +₹4k at +₹8.5k)`,
      exitRule: "Exit weekly legs by Monday 3:15 PM (avoid Tuesday ELM spike); roll monthly hedge at 10 DTE.",
    },
  };
}
