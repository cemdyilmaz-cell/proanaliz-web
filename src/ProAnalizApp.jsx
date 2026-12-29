import React, { useMemo, useState } from 'react';
import { Award, Calculator, History, Scale, Trash2, X, Zap } from 'lucide-react';

export default function ProAnalizApp() {
  const [fbLeague, setFbLeague] = useState('Tümü');
  const [fbSearch, setFbSearch] = useState('');
  const [onlyValueBet, setOnlyValueBet] = useState(false);
  const [weights] = useState({ xg: 35, form: 25, injury: 20, oddsMove: 20 });
  const [footballData] = useState([
    {
      id: 'fb-1',
      league: 'Süper Lig',
      home: 'Fenerbahçe',
      away: 'Galatasaray',
      prediction: '2.5 Üst',
      modelProb: 0.64,
      targetOdds: 1.78,
      baseConfidence: 8.3,
      xg: { home: 1.85, away: 1.42 },
      probs: { p1: 46, px: 27, p2: 27 },
      referee: { avgCards: 5.4 },
      odds: { ms1: { open: 2.35, curr: 2.18 }, o25: { open: 1.85, curr: 1.72 } },
      factors: { xg: 0.86, form: 0.82, injury: 0.78, oddsMove: 0.88 }
    },
    {
      id: 'fb-2',
      league: 'Premier Lig',
      home: 'Arsenal',
      away: 'Liverpool',
      prediction: 'KG Var',
      modelProb: 0.68,
      targetOdds: 1.62,
      baseConfidence: 8.1,
      xg: { home: 1.76, away: 1.54 },
      probs: { p1: 42, px: 28, p2: 30 },
      referee: { avgCards: 4.1 },
      odds: { ms1: { open: 2.25, curr: 2.20 }, o25: { open: 1.72, curr: 1.65 } },
      factors: { xg: 0.84, form: 0.80, injury: 0.74, oddsMove: 0.72 }
    },
    {
      id: 'fb-3',
      league: 'La Liga',
      home: 'Real Madrid',
      away: 'Barcelona',
      prediction: 'MS 1',
      modelProb: 0.56,
      targetOdds: 1.92,
      baseConfidence: 7.9,
      xg: { home: 2.05, away: 1.38 },
      probs: { p1: 56, px: 22, p2: 22 },
      referee: { avgCards: 5.1 },
      odds: { ms1: { open: 2.08, curr: 1.92 }, o25: { open: 1.66, curr: 1.62 } },
      factors: { xg: 0.88, form: 0.76, injury: 0.75, oddsMove: 0.84 }
    },
    {
      id: 'fb-4',
      league: 'Şampiyonlar Ligi',
      home: 'Bayern Münih',
      away: 'PSG',
      prediction: '1 ve 2.5 Üst',
      modelProb: 0.59,
      targetOdds: 2.05,
      baseConfidence: 8.4,
      xg: { home: 2.22, away: 1.29 },
      probs: { p1: 59, px: 21, p2: 20 },
      referee: { avgCards: 4.4 },
      odds: { ms1: { open: 1.90, curr: 1.76 }, o25: { open: 1.58, curr: 1.52 } },
      factors: { xg: 0.90, form: 0.85, injury: 0.80, oddsMove: 0.86 }
    }
  ]);
  const [selectedMatch, setSelectedMatch] = useState(null);

  const [fbStrategyFilter, setFbStrategyFilter] = useState('all');
  const [betSlip, setBetSlip] = useState([]);
  const [slipStake, setSlipStake] = useState('100');
  const [isSlipOpen, setIsSlipOpen] = useState(false);

  const buildFootballMarkets = (m) => {
    const xgh = m.xg?.home ?? 1.5;
    const xga = m.xg?.away ?? 1.2;
    const totXg = xgh + xga;
    const p1 = m.probs?.p1 ?? 45;
    const px = m.probs?.px ?? 27;
    const p2 = m.probs?.p2 ?? 28;
    const avgCards = m.referee?.avgCards ?? 4.5;

    const kgVarPct = Math.min(84, Math.max(28, Math.round((Math.min(xgh, xga) / 1.4) * 58 + (totXg > 2.6 ? 12 : 0))));
    const kgYokPct = 100 - kgVarPct;
    const cornerAvg = Number((7.2 + totXg * 0.95).toFixed(1));
    const cornerLine = cornerAvg >= 9.6 ? '9.5 Üst' : cornerAvg >= 8.7 ? '8.5 Üst' : '9.5 Alt';
    const cornerPct = Math.min(80, Math.max(54, Math.round(52 + Math.abs(cornerAvg - 9.0) * 14)));
    const cardLine = avgCards >= 4.9 ? '4.5 Üst' : '4.5 Alt';
    const cardPct = Math.min(81, Math.max(55, Math.round(52 + Math.abs(avgCards - 4.7) * 16)));
    const htFt =
      p1 >= 55 ? { pick: '1 / 1', pct: Math.min(48, Math.round(p1 * 0.72)) } :
      p2 >= 50 ? { pick: '2 / 2', pct: Math.min(44, Math.round(p2 * 0.70)) } :
      { pick: '0 / 1', pct: 26 };
    const goalBand =
      totXg >= 3.2 ? { pick: '2-3 Gol', pct: 43, alt: '4-5 Gol (%28)' } :
      totXg >= 2.4 ? { pick: '2-3 Gol', pct: 49, alt: '4-5 Gol (%21)' } :
      { pick: '2-3 Gol', pct: 46, alt: '0-1 Gol (%32)' };
    const dcPick = p1 >= p2 ? { pick: '1-X', pct: p1 + px } : { pick: 'X-2', pct: p2 + px };
    const oddEven = Math.round(totXg) % 2 === 1 ? { pick: 'Tek', pct: 53 } : { pick: 'Çift', pct: 52 };
    const scores =
      xgh > xga + 0.5 ? [{ s: '2-1', p: 13 }, { s: '2-0', p: 12 }, { s: '3-1', p: 9 }] :
      xga > xgh + 0.2 ? [{ s: '1-2', p: 12 }, { s: '1-1', p: 11 }, { s: '2-2', p: 9 }] :
      [{ s: '1-1', p: 14 }, { s: '2-1', p: 12 }, { s: '1-0', p: 10 }];

    const smartMoneyDrop =
      m.odds?.ms1?.open && m.odds?.ms1?.curr
        ? Number((((m.odds.ms1.open - m.odds.ms1.curr) / m.odds.ms1.open) * 100).toFixed(1))
        : 0;
    const isSmartMoney = Math.abs(smartMoneyDrop) >= 4.0 || (m.odds?.o25?.open && m.odds?.o25?.curr && ((m.odds.o25.open - m.odds.o25.curr) / m.odds.o25.open) * 100 >= 4.0);

    return {
      kg: kgVarPct >= kgYokPct ? { pick: 'KG Var', pct: kgVarPct, odd: 1.68 } : { pick: 'KG Yok', pct: kgYokPct, odd: 1.92 },
      corner: { pick: cornerLine, pct: cornerPct, odd: 1.78, avg: cornerAvg },
      card: { pick: cardLine, pct: cardPct, odd: 1.82, avg: avgCards },
      htFt: { ...htFt, odd: htFt.pick === '0 / 1' ? 4.85 : 2.65 },
      goalBand: { ...goalBand, odd: 1.95 },
      dc: { ...dcPick, odd: 1.32 },
      oddEven: { ...oddEven, odd: 1.85 },
      scores,
      smartMoneyDrop,
      isSmartMoney
    };
  };

  const toggleSlipItem = (match, market, pick, odd) => {
    const key = `${match.id}-${market}`;
    setBetSlip((prev) => {
      const exists = prev.find((x) => x.key === key);
      if (exists && exists.pick === pick) {
        return prev.filter((x) => x.key !== key);
      }
      const next = prev.filter((x) => x.matchId !== match.id);
      return [...next, { key, matchId: match.id, matchName: `${match.home} - ${match.away}`, league: match.league, market, pick, odd: Number(odd) || 1.75 }];
    });
  };

  const slipTotalOdds = useMemo(() => {
    if (betSlip.length === 0) return 0;
    return betSlip.reduce((acc, item) => acc * item.odd, 1);
  }, [betSlip]);

  const slipPotentialWin = useMemo(() => {
    const s = parseFloat(slipStake) || 0;
    return s * slipTotalOdds;
  }, [slipStake, slipTotalOdds]);

  const filteredFootball = useMemo(() => {
    const totalW = weights.xg + weights.form + weights.injury + weights.oddsMove || 1;
    return (footballData || [])
      .map((m) => {
        const factorScore =
          m.factors
            ? ((m.factors.xg * weights.xg +
                m.factors.form * weights.form +
                m.factors.injury * weights.injury +
                m.factors.oddsMove * weights.oddsMove) /
                totalW) *
              10
            : m.baseConfidence || 7.5;
        const confidence = Number(
          Math.min(9.9, Math.max(4.5, (m.baseConfidence || 7.5) * 0.5 + factorScore * 0.5)).toFixed(1)
        );
        const ev = (m.modelProb || 0.5) * (m.targetOdds || 1.8);
        const edgePct = Number(((ev - 1) * 100).toFixed(1));
        const markets = buildFootballMarkets(m);
        return {
          ...m,
          confidence,
          edgePct,
          isValue: edgePct > 0,
          markets
        };
      })
      .filter((m) => {
        const matchLg = fbLeague === 'Tümü' || m.league === fbLeague;
        const matchQ =
          m.home.toLowerCase().includes(fbSearch.toLowerCase()) ||
          m.away.toLowerCase().includes(fbSearch.toLowerCase());
        const matchVal = !onlyValueBet || m.isValue;
        const matchStrategy =
          fbStrategyFilter === 'all' ||
          (fbStrategyFilter === 'banker' && m.confidence >= 8.0) ||
          (fbStrategyFilter === 'smart' && m.markets.isSmartMoney) ||
          (fbStrategyFilter === 'surprise' && m.edgePct >= 4.0);
        return matchLg && matchQ && matchVal && matchStrategy;
      });
  }, [footballData, weights, fbLeague, fbSearch, onlyValueBet, fbStrategyFilter]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      <main className="max-w-5xl mx-auto p-4 space-y-4">
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['Tümü', 'Süper Lig', 'Premier Lig', 'La Liga', 'Şampiyonlar Ligi'].map((lg) => (
              <button
                key={lg}
                onClick={() => setFbLeague(lg)}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition active:scale-95 ${
                  fbLeague === lg
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {lg}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all', label: 'Tüm Maçlar' },
              { id: 'banker', label: 'Günün Bankoları (8.0+)' },
              { id: 'smart', label: 'Oran Düşüş Radarı' },
              { id: 'surprise', label: 'Sürpriz / Value Avcısı' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFbStrategyFilter(st.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition active:scale-95 ${
                  fbStrategyFilter === st.id
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredFootball.map((m) => (
            <article
              key={m.id}
              onClick={() => setSelectedMatch(m)}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2 cursor-pointer hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-400">{m.league}</span>
                <div className="flex items-center gap-1.5">
                  {m.markets?.isSmartMoney && (
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[10px] font-bold">
                      Oran Düşüşü
                    </span>
                  )}
                  {m.isValue && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3" /> +{m.edgePct}%
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tabular-nums">
                    {m.confidence}/10
                  </span>
                </div>
              </div>
              <div className="text-sm font-bold text-white">
                {m.home} — {m.away}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span className="text-slate-400">En Yüksek Olasılık:</span>
                <span className="font-bold text-emerald-400">
                  {m.prediction} <span className="text-slate-400 font-normal">(%{Math.round((m.modelProb || 0.5) * 100)})</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2 text-[10px]">
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                  {m.markets.kg.pick} (%{m.markets.kg.pct})
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                  Korner: {m.markets.corner.pick}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                  Kart: {m.markets.card.pick}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
                  İY/MS: {m.markets.htFt.pick}
                </span>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSlipItem(m, 'Ana Tahmin', m.prediction, m.targetOdds);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition"
                >
                  + Kupona Ekle ({(m.targetOdds || 1.75).toFixed(2)})
                </button>
              </div>
            </article>
          ))}
        </div>

        {selectedMatch && selectedMatch.markets && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  {selectedMatch.home} — {selectedMatch.away}
                </h3>
                <button onClick={() => setSelectedMatch(null)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { m: 'Toplam Gol', p: selectedMatch.markets.goalBand.pick, pct: selectedMatch.markets.goalBand.pct, odd: selectedMatch.markets.goalBand.odd },
                  { m: 'Korner', p: selectedMatch.markets.corner.pick, pct: selectedMatch.markets.corner.pct, odd: selectedMatch.markets.corner.odd },
                  { m: 'Kart', p: selectedMatch.markets.card.pick, pct: selectedMatch.markets.card.pct, odd: selectedMatch.markets.card.odd },
                  { m: 'Çifte Şans', p: selectedMatch.markets.dc.pick, pct: selectedMatch.markets.dc.pct, odd: selectedMatch.markets.dc.odd },
                  { m: 'Tek / Çift', p: selectedMatch.markets.oddEven.pick, pct: selectedMatch.markets.oddEven.pct, odd: selectedMatch.markets.oddEven.odd }
                ].map((opt) => (
                  <button
                    key={opt.m}
                    type="button"
                    onClick={() => toggleSlipItem(selectedMatch, opt.m, opt.p, opt.odd)}
                    className="text-left p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/50 transition"
                  >
                    <div className="text-[10px] text-slate-400">{opt.m}</div>
                    <div className="font-bold text-white flex justify-between">
                      <span>{opt.p}</span>
                      <span className="text-emerald-400">%{opt.pct}</span>
                    </div>
                    <div className="text-[10px] text-amber-300">Oran: {opt.odd.toFixed(2)} • Kupona Ekle</div>
                  </button>
                ))}
              </div>
              <div className="pt-1 border-t border-slate-800">
                <div className="text-[10px] text-slate-400 mb-1">En Olası Doğru Skor Matrisi</div>
                <div className="flex gap-2">
                  {selectedMatch.markets.scores.map((sc) => (
                    <span key={sc.s} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-emerald-300 font-bold tabular-nums">
                      {sc.s} <span className="text-slate-400 font-normal">(%{sc.p})</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {betSlip.length > 0 && (
          <>
            <button
              type="button"
              onClick={() => setIsSlipOpen((o) => !o)}
              className="fixed bottom-20 md:bottom-5 right-4 z-40 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-xl flex items-center gap-2 transition active:scale-95"
            >
              <Calculator className="w-4 h-4" />
              <span>Kupon ({betSlip.length})</span>
              <span className="px-2 py-0.5 rounded-lg bg-slate-950 text-emerald-400 tabular-nums">
                {slipTotalOdds.toFixed(2)}
              </span>
            </button>

            {isSlipOpen && (
              <div className="fixed bottom-32 md:bottom-16 right-4 z-50 w-80 max-w-[92vw] bg-slate-900 border border-slate-700 rounded-2xl p-4 shadow-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">İddaa Kupon Sepeti</h4>
                  <button onClick={() => setIsSlipOpen(false)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                  {betSlip.map((item) => (
                    <div key={item.key} className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2">
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-white truncate">{item.matchName}</div>
                        <div className="text-[10px] text-emerald-400">{item.market}: {item.pick}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-amber-300 tabular-nums">{item.odd.toFixed(2)}</span>
                        <button
                          onClick={() => setBetSlip((prev) => prev.filter((x) => x.key !== item.key))}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <label className="text-slate-400 shrink-0">Misli (₺):</label>
                  <input
                    type="number"
                    min="10"
                    value={slipStake}
                    onChange={(e) => setSlipStake(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white tabular-nums"
                  />
                </div>
                <div className="flex justify-between text-xs pt-
