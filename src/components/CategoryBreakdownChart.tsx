import { useEffect, useMemo, useState } from 'react';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Booking, SkillCategory, SkillOffer } from '../types/skillswap';
import { getOfferAverageRating, getOpenSlotsForOffer } from '../utils/skillswapLogic';

interface CategoryBreakdownChartProps {
  offers: SkillOffer[];
  bookings: Booking[];
  effectiveNowMs: number;
  selectedCategory: 'All' | SkillCategory;
  onSelectCategory: (category: 'All' | SkillCategory) => void;
}

type ChartMetric = 'supply' | 'demand' | 'rating';
type ChartViewMode = 'bars' | 'donut';

interface CategoryRow {
  category: SkillCategory;
  offersCount: number;
  openSlots: number;
  bookingsCount: number;
  avgRating: number;
  color: string;
  softColor: string;
}

const CATEGORY_ORDER: { category: SkillCategory; color: string; softColor: string }[] = [
  { category: 'Coding', color: '#38BDF8', softColor: '#0284C7' },
  { category: 'Music', color: '#FB923C', softColor: '#EA580C' },
  { category: 'Design', color: '#A78BFA', softColor: '#7C3AED' },
  { category: 'Languages', color: '#34D399', softColor: '#059669' },
  { category: 'Academics', color: '#FACC15', softColor: '#CA8A04' },
];

export function CategoryBreakdownChart({
  offers,
  bookings,
  effectiveNowMs,
  selectedCategory,
  onSelectCategory,
}: CategoryBreakdownChartProps) {
  const shouldReduceMotion = useReducedMotion();
  const [metric, setMetric] = useState<ChartMetric>('supply');
  const [chartMode, setChartMode] = useState<ChartViewMode>('bars');
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const [isHoveringChart, setIsHoveringChart] = useState<boolean>(false);

  useEffect(() => {
    if (shouldReduceMotion || isHoveringChart || selectedCategory !== 'All') return;
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % CATEGORY_ORDER.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, isHoveringChart, selectedCategory]);

  const data = useMemo<CategoryRow[]>(() => {
    return CATEGORY_ORDER.map(({ category, color, softColor }) => {
      const catOffers = offers.filter((o) => o.category === category);
      const openSlots = catOffers.reduce(
        (sum, offer) => sum + getOpenSlotsForOffer(offer, effectiveNowMs).length,
        0
      );
      const bookingsCount = bookings.filter(
        (b) => b.category === category && b.status !== 'Cancelled'
      ).length;

      const ratedOffers = catOffers.filter((o) => o.ratingCount > 0);
      const avgRating =
        ratedOffers.length > 0
          ? Number(
              (
                ratedOffers.reduce((sum, o) => sum + getOfferAverageRating(o), 0) /
                ratedOffers.length
              ).toFixed(2)
            )
          : 0;

      return {
        category,
        offersCount: catOffers.length,
        openSlots,
        bookingsCount,
        avgRating,
        color,
        softColor,
      };
    });
  }, [offers, bookings, effectiveNowMs]);

  const topCategory = useMemo(() => {
    return [...data].sort((a, b) => {
      if (metric === 'demand') return b.bookingsCount - a.bookingsCount;
      if (metric === 'rating') return b.avgRating - a.avgRating;
      return b.offersCount + b.openSlots - (a.offersCount + a.openSlots);
    })[0];
  }, [data, metric]);

  const maxMetricValue = useMemo(() => {
    if (metric === 'rating') return 5;
    if (metric === 'demand') return Math.max(1, ...data.map((d) => d.bookingsCount));
    return Math.max(1, ...data.map((d) => d.offersCount + d.openSlots));
  }, [data, metric]);

  const handleBarClick = (
    entry: { category?: SkillCategory; payload?: CategoryRow } | undefined,
    index?: number
  ) => {
    const clickedCategory =
      entry?.category ??
      entry?.payload?.category ??
      (typeof index === 'number' ? data[index]?.category : undefined);
    if (!clickedCategory) return;
    onSelectCategory(selectedCategory === clickedCategory ? 'All' : clickedCategory);
  };

  const activeCategoryName =
    selectedCategory !== 'All'
      ? selectedCategory
      : data[spotlightIdx]?.category ?? data[0]?.category;

  return (
    <motion.section
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 14 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden border border-neutral-800 bg-[#0D0D0D]/90 p-5 sm:p-6"
    >

      <div className="relative z-10 flex flex-col gap-4 border-b border-neutral-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-[#FACC15]/40 bg-[#181404] text-[#FACC15] shrink-0">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
              POPULAR SKILL <span className="text-[#FACC15]">CATEGORIES</span>
            </h2>
            <p className="font-mono text-xs text-neutral-400">
              CLICK BAR OR SLICE TO FILTER · LEADING:{' '}
              <strong className="text-[#FACC15]">{topCategory?.category.toUpperCase()}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 border border-neutral-800 bg-[#070707] p-1">
            <button
              type="button"
              onClick={() => setChartMode('bars')}
              aria-label="Bar and wave chart view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs font-bold uppercase transition-colors whitespace-nowrap ${
                chartMode === 'bars'
                  ? 'bg-[#FACC15] text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bars</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode('donut')}
              aria-label="Donut share chart view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs font-bold uppercase transition-colors whitespace-nowrap ${
                chartMode === 'donut'
                  ? 'bg-[#FACC15] text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <PieChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 border border-neutral-800 bg-[#070707] p-1">
            <button
              type="button"
              onClick={() => setMetric('supply')}
              className={`px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors whitespace-nowrap ${
                metric === 'supply'
                  ? 'bg-white text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Offers &amp; Slots
            </button>
            <button
              type="button"
              onClick={() => setMetric('demand')}
              className={`px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors whitespace-nowrap ${
                metric === 'demand'
                  ? 'bg-white text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => setMetric('rating')}
              className={`px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors whitespace-nowrap ${
                metric === 'rating'
                  ? 'bg-white text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Rating
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Left: Recharts Animated Bars + Wave OR Donut Share */}
        <div
          className="relative lg:col-span-8 h-[264px] w-full min-w-0 border border-neutral-800 bg-[#080808] p-2 sm:p-3"
          onMouseEnter={() => setIsHoveringChart(true)}
          onMouseLeave={() => setIsHoveringChart(false)}
        >
          {chartMode === 'donut' ? (
            <div className="relative h-full w-full">
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#FACC15]">
                  {metric === 'demand'
                    ? data.reduce((s, d) => s + d.bookingsCount, 0)
                    : metric === 'rating'
                      ? (
                          data.reduce((s, d) => s + d.avgRating, 0) /
                          Math.max(1, data.filter((d) => d.avgRating > 0).length)
                        ).toFixed(1)
                      : data.reduce((s, d) => s + d.offersCount + d.openSlots, 0)}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {metric === 'demand'
                    ? 'BOOKINGS'
                    : metric === 'rating'
                      ? 'AVG SCORE'
                      : 'OFFERS + SLOTS'}
                </span>
              </div>
              <ResponsiveContainer width="100%" height={240} minWidth={0}>
                <PieChart key={`donut-${metric}`}>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const row = payload[0].payload as CategoryRow;
                      return (
                        <div className="border-2 border-[#FACC15] bg-[#0B0B0B] px-3.5 py-2.5 text-xs shadow-2xl">
                          <p className="font-display text-base font-bold uppercase tracking-wide text-[#FACC15]">
                            {row.category}
                          </p>
                          <div className="mt-1.5 space-y-1 font-mono tabular-nums text-neutral-300">
                            <p>
                              Offers: <strong className="text-white">{row.offersCount}</strong>
                            </p>
                            <p>
                              Open Slots: <strong className="text-emerald-400">{row.openSlots}</strong>
                            </p>
                            <p>
                              Bookings: <strong className="text-white">{row.bookingsCount}</strong>
                            </p>
                            <p>
                              Avg Rating:{' '}
                              <strong className="text-[#FACC15]">
                                {row.avgRating > 0 ? `${row.avgRating.toFixed(1)} / 5` : 'New'}
                              </strong>
                            </p>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Pie
                    data={data.map((d) => ({
                      ...d,
                      shareValue:
                        metric === 'demand'
                          ? Math.max(0.2, d.bookingsCount)
                          : metric === 'rating'
                            ? Math.max(0.2, d.avgRating)
                            : d.offersCount + d.openSlots,
                    }))}
                    dataKey="shareValue"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={96}
                    paddingAngle={4}
                    cursor="pointer"
                    isAnimationActive={!shouldReduceMotion}
                    animationDuration={800}
                    onClick={(sliceData, index) =>
                      handleBarClick(
                        sliceData as unknown as { category?: SkillCategory; payload?: CategoryRow },
                        index
                      )
                    }
                  >
                    {data.map((row) => {
                      const isDimmed =
                        selectedCategory !== 'All' && selectedCategory !== row.category;
                      const isSpotlight = row.category === activeCategoryName;
                      return (
                        <Cell
                          key={`donut-${row.category}`}
                          fill={row.color}
                          fillOpacity={isDimmed ? 0.25 : isSpotlight ? 1 : 0.85}
                          stroke="#070707"
                          strokeWidth={2}
                        />
                      );
                    })}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <ComposedChart
                key={metric}
                data={data}
                margin={{ top: 14, right: 14, left: -16, bottom: 4 }}
                barGap={6}
              >
                <defs>
                  {CATEGORY_ORDER.map((cat) => (
                    <linearGradient
                      key={`grad-${cat.category}`}
                      id={`grad-${cat.category}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={cat.color} stopOpacity={0.98} />
                      <stop offset="100%" stopColor={cat.softColor} stopOpacity={0.35} />
                    </linearGradient>
                  ))}
                  <linearGradient id="waveAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FACC15" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#FACC15" stopOpacity={0.01} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#E5E5E5', fontSize: 12, fontWeight: 700 }}
                  axisLine={{ stroke: '#2A2A2A' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={metric === 'rating'}
                  domain={metric === 'rating' ? [0, 5] : [0, 'auto']}
                  tick={{ fill: '#A3A3A3', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(250, 204, 21, 0.08)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const row = payload[0].payload as CategoryRow;
                    return (
                      <div className="border-2 border-[#FACC15] bg-[#0B0B0B] px-3.5 py-2.5 text-xs shadow-2xl">
                        <p className="font-display text-base font-bold uppercase tracking-wide text-[#FACC15]">
                          {row.category}
                        </p>
                        <div className="mt-1.5 space-y-1 font-mono tabular-nums text-neutral-300">
                          <p>
                            Offers: <strong className="text-white">{row.offersCount}</strong>
                          </p>
                          <p>
                            Open Slots: <strong className="text-emerald-400">{row.openSlots}</strong>
                          </p>
                          <p>
                            Bookings: <strong className="text-white">{row.bookingsCount}</strong>
                          </p>
                          <p>
                            Avg Rating:{' '}
                            <strong className="text-[#FACC15]">
                              {row.avgRating > 0 ? `${row.avgRating.toFixed(1)} / 5` : 'New'}
                            </strong>
                          </p>
                        </div>
                      </div>
                    );
                  }}
                />

                {metric === 'supply' && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="openSlots"
                      stroke="#FACC15"
                      strokeWidth={2}
                      strokeOpacity={0.7}
                      fill="url(#waveAreaGrad)"
                      dot={{ r: 3.5, fill: '#070707', stroke: '#FACC15', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#FACC15', stroke: '#070707', strokeWidth: 2 }}
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={1000}
                      animationEasing="ease-out"
                    />
                    <Bar
                      dataKey="offersCount"
                      name="Skill Offers"
                      radius={[2, 2, 0, 0]}
                      cursor="pointer"
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={850}
                      animationEasing="ease-out"
                      onClick={(barData, index) =>
                        handleBarClick(
                          barData as unknown as { category?: SkillCategory; payload?: CategoryRow },
                          index
                        )
                      }
                    >
                      {data.map((row) => {
                        const isDimmed =
                          selectedCategory !== 'All' && selectedCategory !== row.category;
                        const isSpotlight = row.category === activeCategoryName;
                        return (
                          <Cell
                            key={`offer-${row.category}`}
                            fill={`url(#grad-${row.category})`}
                            fillOpacity={isDimmed ? 0.24 : isSpotlight ? 1 : 0.85}
                          />
                        );
                      })}
                    </Bar>
                    <Bar
                      dataKey="openSlots"
                      name="Open Slots"
                      radius={[2, 2, 0, 0]}
                      cursor="pointer"
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={980}
                      animationEasing="ease-out"
                      onClick={(barData, index) =>
                        handleBarClick(
                          barData as unknown as { category?: SkillCategory; payload?: CategoryRow },
                          index
                        )
                      }
                    >
                      {data.map((row) => {
                        const isDimmed =
                          selectedCategory !== 'All' && selectedCategory !== row.category;
                        return (
                          <Cell
                            key={`slot-${row.category}`}
                            fill={row.color}
                            fillOpacity={isDimmed ? 0.14 : 0.35}
                          />
                        );
                      })}
                    </Bar>
                  </>
                )}

                {metric === 'demand' && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="bookingsCount"
                      stroke="#FACC15"
                      strokeWidth={2}
                      strokeOpacity={0.7}
                      fill="url(#waveAreaGrad)"
                      dot={{ r: 3.5, fill: '#070707', stroke: '#FACC15', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#FACC15', stroke: '#070707', strokeWidth: 2 }}
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={1000}
                      animationEasing="ease-out"
                    />
                    <Bar
                      dataKey="bookingsCount"
                      name="Bookings"
                      radius={[2, 2, 0, 0]}
                      cursor="pointer"
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={850}
                      animationEasing="ease-out"
                      onClick={(barData, index) =>
                        handleBarClick(
                          barData as unknown as { category?: SkillCategory; payload?: CategoryRow },
                          index
                        )
                      }
                    >
                      {data.map((row) => {
                        const isDimmed =
                          selectedCategory !== 'All' && selectedCategory !== row.category;
                        const isSpotlight = row.category === activeCategoryName;
                        return (
                          <Cell
                            key={`demand-${row.category}`}
                            fill={`url(#grad-${row.category})`}
                            fillOpacity={isDimmed ? 0.25 : isSpotlight ? 1 : 0.85}
                          />
                        );
                      })}
                    </Bar>
                  </>
                )}

                {metric === 'rating' && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="avgRating"
                      stroke="#FACC15"
                      strokeWidth={2}
                      strokeOpacity={0.7}
                      fill="url(#waveAreaGrad)"
                      dot={{ r: 3.5, fill: '#070707', stroke: '#FACC15', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#FACC15', stroke: '#070707', strokeWidth: 2 }}
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={1000}
                      animationEasing="ease-out"
                    />
                    <Bar
                      dataKey="avgRating"
                      name="Average Rating"
                      radius={[2, 2, 0, 0]}
                      cursor="pointer"
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={850}
                      animationEasing="ease-out"
                      onClick={(barData, index) =>
                        handleBarClick(
                          barData as unknown as { category?: SkillCategory; payload?: CategoryRow },
                          index
                        )
                      }
                    >
                      {data.map((row) => {
                        const isDimmed =
                          selectedCategory !== 'All' && selectedCategory !== row.category;
                        const isSpotlight = row.category === activeCategoryName;
                        return (
                          <Cell
                            key={`rating-${row.category}`}
                            fill={`url(#grad-${row.category})`}
                            fillOpacity={isDimmed ? 0.25 : isSpotlight ? 1 : 0.85}
                          />
                        );
                      })}
                    </Bar>
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Right: Synchronized Animated Category Telemetry Rows */}
        <div className="lg:col-span-4 divide-y divide-neutral-800 border border-neutral-800 bg-[#0A0A0A]">
          {data.map((row, idx) => {
            const isSelected = selectedCategory === row.category;
            const isSpotlight =
              selectedCategory === 'All' && !isHoveringChart && spotlightIdx === idx;
            const rowRatio =
              metric === 'rating'
                ? Math.min(1, row.avgRating / 5)
                : metric === 'demand'
                  ? Math.min(1, row.bookingsCount / maxMetricValue)
                  : Math.min(1, (row.offersCount + row.openSlots) / maxMetricValue);

            return (
              <button
                key={row.category}
                type="button"
                onMouseEnter={() => {
                  setIsHoveringChart(true);
                  setSpotlightIdx(idx);
                }}
                onMouseLeave={() => setIsHoveringChart(false)}
                onClick={() => onSelectCategory(isSelected ? 'All' : row.category)}
                className={`relative flex w-full flex-col gap-1.5 px-4 py-3 text-left text-xs transition-colors ${
                  isSelected
                    ? 'bg-[#181404]'
                    : isSpotlight
                      ? 'bg-[#131313]'
                      : 'hover:bg-[#141414]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 transition-transform duration-150 ${
                        isSpotlight || isSelected ? 'scale-125' : 'scale-100'
                      }`}
                      style={{ backgroundColor: row.color }}
                      aria-hidden="true"
                    />
                    <span
                      className={`font-display text-sm font-bold uppercase tracking-wider truncate ${
                        isSelected ? 'text-[#FACC15]' : 'text-white'
                      }`}
                    >
                      {row.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono tabular-nums text-neutral-400 shrink-0">
                    {metric === 'demand' ? (
                      <span className="font-bold text-white">
                        {row.bookingsCount} {row.bookingsCount === 1 ? 'BOOKING' : 'BOOKINGS'}
                      </span>
                    ) : metric === 'rating' ? (
                      <span className="font-bold text-[#FACC15]">
                        {row.avgRating > 0 ? `${row.avgRating.toFixed(1)} / 5` : 'NEW'}
                      </span>
                    ) : (
                      <>
                        <span>{row.offersCount} OFFERS</span>
                        <span className="text-neutral-700" aria-hidden="true">
                          /
                        </span>
                        <span className="font-bold text-[#FACC15]">{row.openSlots} OPEN</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="h-1 w-full overflow-hidden bg-neutral-800">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.max(0.06, rowRatio) }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.7,
                      delay: shouldReduceMotion ? 0 : idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="h-full w-full origin-left"
                    style={{ backgroundColor: row.color, opacity: isSelected || isSpotlight ? 1 : 0.7 }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
