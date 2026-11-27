// src/config/rulesConfig.js
export const NSE_CONSTANTS = {
  NIFTY_LOT_SIZE: 65,
  STRIKE_STEP: 50,
  BENCHMARK_CAPITAL: 1000000,
  STT_OPTION_SELL_RATE: 0.0015,
  LAST_UPDATED: "v2.0 • NSE Lot Size 65 & FY27 STT Rules",
};

export const VIX_THRESHOLDS = {
  ULTRA_LOW: 11.5,
  SWEET_SPOT_MAX: 15.5,
  ELEVATED_MAX: 18.5,
  EXTREME_PAUSE: 19.5,
};

export const ADX_THRESHOLDS = {
  DEAD_FLAT: 16,
  SIDEWAYS_MAX: 20,
  TREND_MAX: 30,
};

export function roundToStrike(spot) {
  return Math.round(spot / NSE_CONSTANTS.STRIKE_STEP) * NSE_CONSTANTS.STRIKE_STEP;
}

function fmt(num) {
  return Number(num).toLocaleString("en-IN");
}

function buildH17(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const mLots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
  const wLots = mLots * 2;
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  return {
    id: "h17",
    strategyName: "Adapted H-17 (Weekly Short / Monthly Long 2:1 Ratio)",
    timeframe: "Weekly Tuesday Short / Monthly (30-45 DTE) Long",
    badgeColor: "emerald",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(7.0 * scaleFactor * vixMultiplier * 10) / 10) + " Lakhs",
      greeks: "Positive Theta • Positive Vega • Neutral Delta",
      payoffShape: "double_tent",
      breakevens: (atm - 420) + " to " + (atm + 420),
    },
    legs: [
      "1. BUY " + mLots + " Lots (" + (mLots * lotSize) + " qty) Monthly " + (atm + 600) + " CE & " + (atm - 600) + " PE (Hedge First)",
      "2. SELL " + wLots + " Lots (" + (wLots * lotSize) + " qty) Current Weekly " + (atm + 350) + " CE & " + (atm - 350) + " PE",
    ],
    adjustments: [
      "Touch Rule: If spot touches " + (atm + 350) + " CE or " + (atm - 350) + " PE on a 15-min close, roll the untested weekly leg 200 pts closer once.",
      "Breakout Rule: If spot pushes +100 pts past a short strike, close the entire weekly pair immediately.",
      "Rollover Rule: Exit weekly legs by Monday 3:15 PM (avoid Tuesday expiry 2% ELM spike); roll monthly hedge at 10 DTE.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book weekly at +₹" + fmt(Math.round(weeklyCycleSL * 0.75)) + " (Trail SL to +₹4k at +₹8.5k)",
      exitRule: "Mandatory exit of weekly legs by Monday 3:15 PM or Tuesday 10:30 AM.",
    },
  };
}

function buildDoubleCalendar45(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, regimeLabel, vixNote) {
  const lots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  return {
    id: "double_calendar_45",
    strategyName: "45-DTE OTM Strangle Double Calendar",
    timeframe: "Sell Current Monthly / Buy Next Monthly (45 DTE)",
    badgeColor: "indigo",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(1.7 * scaleFactor * vixMultiplier * 10) / 10) + "L Debit (~₹8L Margin)",
      greeks: "Steady Theta • Strong Positive Vega • Wide Plateau",
      payoffShape: "double_tent",
      breakevens: (atm - 580) + " to " + (atm + 580),
    },
    legs: [
      "1. BUY " + lots + " Lots (" + (lots * lotSize) + " qty) Next-Month " + (atm + 300) + " CE & " + (atm - 300) + " PE (Limit Order First)",
      "2. SELL " + lots + " Lots (" + (lots * lotSize) + " qty) Current-Month " + (atm + 300) + " CE & " + (atm - 300) + " PE",
    ],
    adjustments: [
      "Wide Cushion: Do nothing inside " + (atm - 300) + " to " + (atm + 300) + "; let theta build over 10-15 days.",
      "Single Adjustment: If spot touches " + (atm + 300) + " or " + (atm - 300) + ", roll the untested calendar side 200 pts closer once.",
      "Profit Trail: Once MTM hits +₹" + fmt(Math.round(maxMonthlyLoss * 0.7)) + ", trail exit at +₹" + fmt(Math.round(maxMonthlyLoss * 0.4)) + ".",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: maxMonthlyLoss,
      profitTarget: "Book full profit at +₹" + fmt(maxMonthlyLoss) + " (+20% ROI on debit)",
      exitRule: "Close all 4 legs 5 trading days before front-month expiry to avoid final-week Gamma.",
    },
  };
}

function buildClassicCalendar(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, regimeLabel, vixNote) {
  const lots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  return {
    id: "classic_calendar",
    strategyName: "Classic ATM Double Calendar (Dead-Flat Market)",
    timeframe: "Sell Current Monthly ATM / Buy Next Monthly ATM",
    badgeColor: "cyan",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(2.1 * scaleFactor * vixMultiplier * 10) / 10) + "L Debit (~₹8.5L Margin)",
      greeks: "Peak ATM Theta • High Positive Vega • Narrow Tent",
      payoffShape: "single_tent",
      breakevens: (atm - 320) + " to " + (atm + 320),
    },
    legs: [
      "1. BUY " + lots + " Lots (" + (lots * lotSize) + " qty) Next-Month " + atm + " CE & " + atm + " PE (ATM Straddle)",
      "2. SELL " + lots + " Lots (" + (lots * lotSize) + " qty) Current-Month " + atm + " CE & " + atm + " PE (ATM Straddle)",
    ],
    adjustments: [
      "Convert to OTM: If Nifty moves 250+ pts away from " + atm + ", shift the untested side toward spot to widen the tent.",
      "VIX Pop Exit: If India VIX jumps +2 points while Nifty stays near " + atm + ", book profits early on Vega expansion.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: Math.round(maxMonthlyLoss * 0.85),
      profitTarget: "Book at +18% ROI on debit paid (~+₹" + fmt(Math.round(maxMonthlyLoss * 0.9)) + ")",
      exitRule: "Exit 7 trading days before front-month expiry (ATM gamma accelerates fastest).",
    },
  };
}

function buildBatman(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const baseLots = Math.max(1, Math.floor(4 * scaleFactor * vixMultiplier));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  return {
    id: "batman",
    strategyName: "Batman Strategy (1x ATM Buy / 2x OTM Sell / 1x Wing Buy)",
    timeframe: "Bi-Weekly / Monthly (15-30 DTE)",
    badgeColor: "purple",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(6.2 * scaleFactor * vixMultiplier * 10) / 10) + " Lakhs",
      greeks: "High Reward-to-Risk • Short Vega • Defined Wings",
      payoffShape: "batman",
      breakevens: (atm - 520) + " to " + (atm + 520),
    },
    legs: [
      "1. BUY " + baseLots + " Lots (" + (baseLots * lotSize) + " qty) " + atm + " CE & " + atm + " PE (Inner ATM Core)",
      "2. SELL " + (baseLots * 2) + " Lots (" + (baseLots * 2 * lotSize) + " qty) " + (atm + 350) + " CE & " + (atm - 350) + " PE (2x Short Peaks)",
      "3. BUY " + baseLots + " Lots (" + (baseLots * lotSize) + " qty) " + (atm + 600) + " CE & " + (atm - 600) + " PE (Outer Tail Protection)",
    ],
    adjustments: [
      "Peak Sweet Spot: Maximum profit sits around " + (atm - 350) + " and " + (atm + 350) + "; minimal loss even if spot pins right at " + atm + ".",
      "Wing Defense: Only adjust if spot threatens " + (atm + 450) + " or " + (atm - 450) + " by rolling the untested butterfly inward.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book at +₹" + fmt(Math.round(weeklyCycleSL * 0.9)) + " (or 40% of max tent profit)",
      exitRule: "Exit 3 days before expiry to avoid pin-risk on the 2x short strikes.",
    },
  };
}

function buildIronCondor(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const lots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  return {
    id: "iron_condor",
    strategyName: "Bi-Weekly Iron Condor (IV Crush & High-VIX Setup)",
    timeframe: "10-14 DTE (Next Weekly Expiry)",
    badgeColor: "amber",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(6.8 * scaleFactor * vixMultiplier * 10) / 10) + " Lakhs",
      greeks: "Strong Theta • Short Vega (Profits from VIX Drop)",
      payoffShape: "condor",
      breakevens: (atm - 510) + " to " + (atm + 510),
    },
    legs: [
      "1. BUY " + lots + " Lots (" + (lots * lotSize) + " qty) " + (atm + 750) + " CE & " + (atm - 750) + " PE (Outer Wings First)",
      "2. SELL " + lots + " Lots (" + (lots * lotSize) + " qty) " + (atm + 450) + " CE & " + (atm - 450) + " PE (Short Strangle)",
    ],
    adjustments: [
      "Unchallenged Side Roll: If spot moves 300+ pts toward one short strike, roll the untested short + wing 200 pts closer.",
      "Iron Fly Conversion: If spot touches a short strike with < 4 DTE left, convert untested side into an Iron Fly to lock credit.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book at +₹" + fmt(Math.round(maxMonthlyLoss * 0.6)) + " (or 55% max credit decay)",
      exitRule: "Exit by Monday 3:15 PM prior to Tuesday expiry to avoid ELM margin spikes.",
    },
  };
}

function buildDiagonal(atm, isBull, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const lots = Math.max(1, Math.floor(8 * scaleFactor * vixMultiplier));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  const buyStrike = isBull ? atm + 150 : atm - 150;
  const sellStrike = isBull ? atm + 350 : atm - 350;
  const optType = isBull ? "CE" : "PE";

  return {
    id: isBull ? "bull_diagonal" : "bear_diagonal",
    strategyName: (isBull ? "Bullish" : "Bearish") + " Diagonal Calendar Spread",
    timeframe: "Short Current Weekly / Long Monthly (30-45 DTE)",
    badgeColor: "blue",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(4.5 * scaleFactor * vixMultiplier * 10) / 10) + " Lakhs",
      greeks: (isBull ? "Positive" : "Negative") + " Delta • Positive Theta • Positive Vega",
      payoffShape: "diagonal",
      breakevens: isBull ? (atm - 120) + " to " + (atm + 540) : (atm - 540) + " to " + (atm + 120),
    },
    legs: [
      "1. BUY " + lots + " Lots (" + (lots * lotSize) + " qty) Monthly " + buyStrike + " " + optType + " (Directional Anchor)",
      "2. SELL " + lots + " Lots (" + (lots * lotSize) + " qty) Current Weekly " + sellStrike + " " + optType + " (Weekly Income)",
    ],
    adjustments: [
      "Trend Continuation: If spot rallies past " + sellStrike + ", roll the short weekly leg up/down 150 pts for extra credit.",
      "Trend Reversal Stop: If Nifty closes a daily candle on the opposite side of the 20 EMA, close the entire diagonal.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book weekly gain at +₹" + fmt(Math.round(weeklyCycleSL * 0.8)),
      exitRule: "Exit weekly short leg by Monday 3:15 PM; roll into next weekly expiry on Wednesday.",
    },
  };
}

function buildRatioSpread(atm, isBull, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const baseLots = Math.max(1, Math.floor(5 * scaleFactor * vixMultiplier));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  const buyStrike = isBull ? atm + 100 : atm - 100;
  const sellStrike = isBull ? atm + 350 : atm - 350;
  const wingStrike = isBull ? atm + 650 : atm - 650;
  const optType = isBull ? "CE" : "PE";

  return {
    id: isBull ? "call_ratio" : "put_ratio",
    strategyName: "1:2 " + (isBull ? "Call" : "Put") + " Ratio Spread (Hedged Tail)",
    timeframe: "Weekly / Bi-Weekly (7-14 DTE)",
    badgeColor: "teal",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(5.8 * scaleFactor * vixMultiplier * 10) / 10) + " Lakhs",
      greeks: "Zero Loss on Opposite Side • High Sweet-Spot Payout",
      payoffShape: "ratio",
      breakevens: isBull ? "Zero Downside Risk | Upside Cap " + (atm + 580) : "Zero Upside Risk | Downside Cap " + (atm - 580),
    },
    legs: [
      "1. BUY " + baseLots + " Lots (" + (baseLots * lotSize) + " qty) " + buyStrike + " " + optType + " (Closer Strike)",
      "2. SELL " + (baseLots * 2) + " Lots (" + (baseLots * 2 * lotSize) + " qty) " + sellStrike + " " + optType + " (2x Short Sweet Spot)",
      "3. BUY " + baseLots + " Lots (" + (baseLots * lotSize) + " qty) " + wingStrike + " " + optType + " (Mandatory Margin & Tail Wing)",
    ],
    adjustments: [
      "Sweet Spot Pin: Maximum profit occurs right at " + sellStrike + " " + optType + ".",
      "Opposite Move: If Nifty reverses completely against your view, your net-credit entry keeps losses near zero.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book at +₹" + fmt(Math.round(weeklyCycleSL * 0.85)) + " when spot approaches " + sellStrike,
      exitRule: "Exit by Monday 3:15 PM before expiry to avoid 2x short-strike pin gamma.",
    },
  };
}

function buildH12Vertical(atm, isBear, capital, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const lots = Math.max(1, Math.min(10, Math.floor(capital / 75000)));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  const sellStrike = isBear ? atm + 250 : atm - 250;
  const buyStrike = isBear ? atm + 450 : atm - 450;
  const optType = isBear ? "CE" : "PE";

  return {
    id: "h12",
    strategyName: "H-12 Vertical Credit Spread (" + (isBear ? "Bear Call" : "Bull Put") + ")",
    timeframe: "Weekly / Bi-Weekly (7-14 DTE)",
    badgeColor: "emerald",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(lots * 0.45 * 10) / 10) + " Lakhs (Ultra-Low Margin)",
      greeks: "Defined Max Loss • Clean Theta Decay • Beginner-Safe",
      payoffShape: "vertical",
      breakevens: isBear ? "Safe below " + (sellStrike + 45) : "Safe above " + (sellStrike - 45),
    },
    legs: [
      "1. BUY " + lots + " Lots (" + (lots * lotSize) + " qty) Weekly " + buyStrike + " " + optType + " (Hedge First)",
      "2. SELL " + lots + " Lots (" + (lots * lotSize) + " qty) Weekly " + sellStrike + " " + optType,
    ],
    adjustments: [
      "Simple Rule: No complex rolling needed—either let it decay to 60% max credit or exit at hard SL.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book at 60% of max credit collected",
      exitRule: "Exit by Monday 3:15 PM before Tuesday expiry ELM margin spike.",
    },
  };
}

function buildH20HedgedFutures(atm, isBull, scaleFactor, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote) {
  const futLots = Math.max(1, Math.floor(2 * scaleFactor));
  const lotSize = NSE_CONSTANTS.NIFTY_LOT_SIZE;
  const hedgeOpt = isBull ? "PE" : "CE";
  const capOpt = isBull ? "CE" : "PE";
  const capStrike = isBull ? atm + 500 : atm - 500;

  return {
    id: "h20",
    strategyName: "H-20 Hedged Futures Collar (" + (isBull ? "Bullish" : "Bearish") + " Momentum)",
    timeframe: "Current Monthly Futures + Monthly Options Collar",
    badgeColor: "orange",
    regimeLabel,
    vixNote,
    summary: {
      estMargin: "~₹" + (Math.round(3.8 * scaleFactor * 10) / 10) + " Lakhs (Hedged SPAN)",
      greeks: "Strong Directional Delta • Hard Floor Protection",
      payoffShape: "collar",
      breakevens: isBull ? "Floor at " + atm + " | Target " + capStrike : "Ceiling at " + atm + " | Target " + capStrike,
    },
    legs: [
      "1. BUY " + futLots + " Lots (" + (futLots * lotSize) + " qty) Current-Month Nifty " + atm + " " + hedgeOpt + " (Crash Floor First)",
      "2. " + (isBull ? "BUY " : "SELL ") + futLots + " Lots (" + (futLots * lotSize) + " qty) Current-Month NIFTY FUTURES",
      "3. SELL " + futLots + " Lots (" + (futLots * lotSize) + " qty) Current-Month Nifty " + capStrike + " " + capOpt + " (Finances Hedge)",
    ],
    adjustments: [
      "Trailing Floor: For every +250 pts Nifty moves in your favor, roll the protective " + hedgeOpt + " up/down by 200 pts to lock profit.",
      "Momentum Exit: Close entire collar once 14-ADX hooks downward below 28 on the Daily chart.",
    ],
    riskRules: {
      monthlyCap: maxMonthlyLoss,
      cycleSL: weeklyCycleSL,
      profitTarget: "Book when Nifty reaches " + capStrike + " or ADX drops below 28",
      exitRule: "Exit 4 days before monthly expiry to avoid physical/expiry settlement margins.",
    },
  };
}

export function evaluateStrategy({
  spotPrice,
  ema20,
  adx14,
  vix,
  ivStructure,
  eventStatus,
  capital,
  maxDrawdownPct,
  monitoringStyle,
  allowTrendH20 = false,
}) {
  const atm = roundToStrike(spotPrice);
  const maxMonthlyLoss = Math.round(capital * (maxDrawdownPct / 100));
  const weeklyCycleSL = Math.round(maxMonthlyLoss * 0.4);
  const scaleFactor = capital / NSE_CONSTANTS.BENCHMARK_CAPITAL;

  let regimeLabel = "Tight Sideways Range (ADX < 20)";
  let regimeCode = "sideways";
  if (adx14 > ADX_THRESHOLDS.TREND_MAX) {
    regimeLabel = "Strong Breakout / Trend (ADX > 30)";
    regimeCode = "strong_trend";
  } else if (adx14 >= ADX_THRESHOLDS.SIDEWAYS_MAX && spotPrice >= ema20) {
    regimeLabel = "Mild Uptrend (ADX 20-30, Above 20 EMA)";
    regimeCode = "mild_bull";
  } else if (adx14 >= ADX_THRESHOLDS.SIDEWAYS_MAX && spotPrice < ema20) {
    regimeLabel = "Mild Downtrend (ADX 20-30, Below 20 EMA)";
    regimeCode = "mild_bear";
  }

  let vixMultiplier = 1.0;
  let vixNote = "Normal VIX Sweet Spot (100% Position Size)";
  if (vix < VIX_THRESHOLDS.ULTRA_LOW) {
    vixMultiplier = 0.5;
    vixNote = "Ultra-Low VIX (< 11.5): Size halved to protect against sudden VIX spikes.";
  } else if (vix > VIX_THRESHOLDS.SWEET_SPOT_MAX && vix <= VIX_THRESHOLDS.EXTREME_PAUSE) {
    vixMultiplier = 0.5;
    vixNote = "Elevated VIX (15.5-19.5): Size halved & strikes widened for safety.";
  }

  if (vix > VIX_THRESHOLDS.EXTREME_PAUSE || eventStatus === "pre_event" || regimeCode === "strong_trend") {
    const reasons = [];
    if (vix > VIX_THRESHOLDS.EXTREME_PAUSE) reasons.push("India VIX (" + vix + ") > 19.5");
    if (eventStatus === "pre_event") reasons.push("Major Economic Event within 48-72 hrs");
    if (regimeCode === "strong_trend") reasons.push("14-ADX (" + adx14 + ") > 30 (High momentum risk)");

    const isBull = spotPrice >= ema20;
    const h20Alt = buildH20HedgedFutures(atm, isBull, scaleFactor, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote);
    const h12Alt = buildH12Vertical(atm, !isBull, capital, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote);

    const cashPause = {
      id: "cash_pause",
      strategyName: "STAND ASIDE / 100% CASH (Capital Preservation)",
      timeframe: "Wait for ADX < 25 & VIX < 18",
      badgeColor: "red",
      regimeLabel,
      vixNote: "Neutral calendars paused due to: " + reasons.join(" + ") + ".",
      summary: {
        estMargin: "₹0 Deployed (100% Liquid Buffer)",
        greeks: "Zero Gamma Risk • Earning ~6.3% Liquid Fund Yield",
        payoffShape: "flat",
        breakevens: "Capital Protected",
      },
      legs: [
        "1. Do NOT enter neutral Double Calendars, Iron Condors, or H-17 Strangles right now.",
        "2. Keep funds parked in Liquidbees / Overnight Funds while momentum cools.",
        "3. Check the Runner-Up tab if you want a defined-risk trend setup (H-20 or H-12).",
      ],
      adjustments: [
        "Re-Entry Trigger: Wait until the white 14-ADX line hooks downward below 25 on the 1D chart.",
      ],
      riskRules: {
        monthlyCap: maxMonthlyLoss,
        cycleSL: 0,
        profitTarget: "Preserve 100% of capital for high-probability setups",
        exitRule: "Re-evaluate tomorrow at 9:30 AM & 3:15 PM.",
      },
    };

    if (allowTrendH20 && regimeCode === "strong_trend" && eventStatus !== "pre_event" && capital >= 350000) {
      return { primary: h20Alt, runnerUp: cashPause };
    }
    return {
      primary: cashPause,
      runnerUp: capital >= 350000 && eventStatus !== "pre_event" ? h20Alt : h12Alt,
    };
  }

  if (capital < 300000) {
    const isBear = regimeCode === "mild_bear";
    return {
      primary: buildH12Vertical(atm, isBear, capital, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
      runnerUp: buildClassicCalendar(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, regimeLabel, vixNote),
    };
  }

  if ((vix > VIX_THRESHOLDS.SWEET_SPOT_MAX && vix <= VIX_THRESHOLDS.EXTREME_PAUSE) || eventStatus === "post_event" || ivStructure === "inverted") {
    return {
      primary: buildIronCondor(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
      runnerUp: buildBatman(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
    };
  }

  if (regimeCode === "mild_bull" || regimeCode === "mild_bear") {
    const isBull = regimeCode === "mild_bull";
    return {
      primary: buildDiagonal(atm, isBull, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
      runnerUp: buildRatioSpread(atm, isBull, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
    };
  }

  if (vix >= 14.8 && vix <= VIX_THRESHOLDS.SWEET_SPOT_MAX && monitoringStyle === "active") {
    return {
      primary: buildBatman(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
      runnerUp: buildH17(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
    };
  }

  if (vix < 12.0 || monitoringStyle === "passive") {
    return {
      primary: buildDoubleCalendar45(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, regimeLabel, vixNote),
      runnerUp: adx14 < ADX_THRESHOLDS.DEAD_FLAT
        ? buildClassicCalendar(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, regimeLabel, vixNote)
        : buildH17(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
    };
  }

  return {
    primary: buildH17(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, weeklyCycleSL, regimeLabel, vixNote),
    runnerUp: buildDoubleCalendar45(atm, scaleFactor, vixMultiplier, maxMonthlyLoss, regimeLabel, vixNote),
  };
}
