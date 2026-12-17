// src/components/views/HistoryView.jsx

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Clock, Layers, Trophy } from 'lucide-react';
import { formatTime } from '../../utilities/helpers';
import ShareProgress from '../ui/ShareProgress';
import Tabs from '../ui/Tabs';
import Card from '../ui/Card';
import StatCard from '../StatCard';
import EmptyState from '../ui/EmptyState';

const SafeRecharts = () => {
  const [Recharts, setRecharts] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    import('recharts')
      .then((mod) => setRecharts(mod))
      .catch(() => setError(true));
  }, []);

  return { Recharts, error };
};

const toDateObj = (ts) => {
  if (!ts) return null;
  const d = ts?.seconds ? new Date(ts.seconds * 1000) : new Date(ts);
  return isNaN(d.getTime()) ? null : d;
};

const HistoryView = ({ records = { sounds: [], varnmala: [], stories: [] } }) => {
  const { Recharts, error: rechartsError } = SafeRecharts();
  const [range, setRange] = useState('7d'); // '7d' | '30d' | 'all'
  const shareCardRef = useRef(null);

  const allRecords = useMemo(
    () => [
      ...(records?.sounds || []),
      ...(records?.varnmala || []),
      ...(records?.stories || []),
    ],
    [records]
  );

  const filteredRecords = useMemo(() => {
    if (range === 'all') return allRecords;
    const days = range === '7d' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    cutoff.setHours(0, 0, 0, 0);
    return allRecords.filter((r) => {
      const d = toDateObj(r.timestamp);
      return d && d >= cutoff;
    });
  }, [allRecords, range]);

  const stats = useMemo(() => {
    const totalSessions = filteredRecords.length;
    const totalDeci = filteredRecords.reduce((sum, r) => sum + (r.time || 0), 0);
    const totalMinutes = Math.round(totalDeci / 600);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const formattedTotal = hours > 0 ? `${hours}h ${mins}m` : `${totalMinutes}m`;

    const soundBest =
      (records?.sounds || []).length > 0
        ? Math.max(...records.sounds.map((r) => r.time || 0))
        : 0;

    return {
      totalSessions,
      totalTime: formattedTotal,
      bestSound: formatTime(soundBest),
    };
  }, [filteredRecords, records?.sounds]);

  const { chartData, trendStats, heatmapWeeks } = useMemo(() => {
    const secondsByDate = {};
    allRecords.forEach((r) => {
      const d = toDateObj(r.timestamp);
      if (!d) return;
      const key = d.toDateString();
      secondsByDate[key] = (secondsByDate[key] || 0) + Math.round((r.time || 0) / 10);
    });

    const chartDays = range === '30d' ? 30 : 7;
    const chartList = [];
    for (let i = chartDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      chartList.push({
        name:
          chartDays <= 7
            ? d.toLocaleDateString('en-US', { weekday: 'short' })
            : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        practiceTime: secondsByDate[key] || 0,
      });
    }

    // Weekly comparison (last 7d vs previous 7d)
    let thisWeek = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      thisWeek += secondsByDate[d.toDateString()] || 0;
    }
    let lastWeek = 0;
    for (let i = 13; i >= 7; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      lastWeek += secondsByDate[d.toDateString()] || 0;
    }

    let percentageChange = 0;
    if (lastWeek === 0 && thisWeek > 0) percentageChange = 100;
    else if (lastWeek > 0) {
      percentageChange = Math.round(((thisWeek - lastWeek) / lastWeek) * 100);
    }

    // 12-week heatmap (12 columns x 7 days = 84 days ending today)
    const weeks = [];
    const totalDays = 84;
    for (let w = 0; w < 12; w++) {
      const col = [];
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const offset = totalDays - 1 - (w * 7 + dayIdx);
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const sec = secondsByDate[d.toDateString()] || 0;
        col.push({
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          seconds: sec,
        });
      }
      weeks.push(col);
    }

    return {
      chartData: chartList,
      trendStats: {
        thisWeek,
        lastWeek,
        percentageChange,
        isHigher: percentageChange >= 0,
      },
      heatmapWeeks: weeks,
    };
  }, [allRecords, range]);

  const getHeatClass = (seconds) => {
    if (seconds === 0) return 'bg-surface-soft';
    if (seconds < 60) return 'bg-primary-soft';
    if (seconds < 300) return 'bg-primary/60';
    return 'bg-primary';
  };

  return (
    <div className="max-w-[1120px] mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
            Your progress
          </h1>
          <p className="text-[14px] text-muted">
            Steady practice over time builds confidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={range}
            onChange={setRange}
            ariaLabel="Time range"
            items={[
              { value: '7d', label: '7d' },
              { value: '30d', label: '30d' },
              { value: 'all', label: 'All' },
            ]}
          />
          <ShareProgress targetRef={shareCardRef} title="SpeechGood Progress" />
        </div>
      </div>

      {/* Dedicated Exportable Area (excludes the Share button) */}
      <div ref={shareCardRef} className="space-y-6 p-1">
        {/* 3 KPI StatCards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Sessions"
            value={stats.totalSessions}
            icon={<Layers size={20} strokeWidth={1.75} />}
            tone="primary"
          />
          <StatCard
            title="Practiced"
            value={stats.totalTime}
            icon={<Clock size={20} strokeWidth={1.75} />}
            tone="success"
          />
          <StatCard
            title="Best sound"
            value={stats.bestSound}
            icon={<Trophy size={20} strokeWidth={1.75} />}
            tone="reward"
          />
        </div>

        {allRecords.length === 0 ? (
          <EmptyState
            mood="happy"
            message="No practice saved yet. Start with one sound."
            actionLabel="Start practicing"
            actionTo="/varnmala"
          />
        ) : (
          <>
            {/* 2/3 Chart + 1/3 Weekly Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2 space-y-4">
                <h2 className="text-[18px] font-semibold font-display text-text">
                  Practice trend
                </h2>
                <div className="h-64 w-full flex items-center justify-center">
                  {Recharts ? (
                    <Recharts.ResponsiveContainer width="100%" height="100%">
                      <Recharts.AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                        <defs>
                          <linearGradient id="irisTrendFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.18} />
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <Recharts.CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <Recharts.XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: 'var(--muted)', fontSize: 12 }}
                        />
                        <Recharts.YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: 'var(--muted)', fontSize: 12 }}
                        />
                        <Recharts.Tooltip
                          contentStyle={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: '14px',
                            color: 'var(--text)',
                          }}
                          formatter={(value) => [`${value}s`, 'Practice time']}
                        />
                        <Recharts.Area
                          type="monotone"
                          dataKey="practiceTime"
                          stroke="var(--primary)"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#irisTrendFill)"
                        />
                      </Recharts.AreaChart>
                    </Recharts.ResponsiveContainer>
                  ) : rechartsError ? (
                    <p className="text-[14px] text-muted">Chart unavailable.</p>
                  ) : (
                    <p className="text-[14px] text-muted">Loading chart...</p>
                  )}
                </div>
              </Card>

              <Card className="flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <h2 className="text-[18px] font-semibold font-display text-text">
                    This week vs last
                  </h2>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[13px] text-muted">This week</p>
                      <p className="text-[28px] font-bold font-display text-text tabular-nums">
                        {trendStats.thisWeek}s
                      </p>
                    </div>
                    <div>
                      <p className="text-[13px] text-muted">Last week</p>
                      <p className="text-[20px] font-semibold font-display text-muted tabular-nums">
                        {trendStats.lastWeek}s
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-tile bg-surface-soft">
                  {trendStats.isHigher ? (
                    <p className="text-[14px] font-semibold text-success">
                      +{trendStats.percentageChange}% more practice this week
                    </p>
                  ) : (
                    <p className="text-[14px] font-medium text-muted">
                      {Math.abs(trendStats.percentageChange)}% quieter than last week — every minute counts.
                    </p>
                  )}
                </div>
              </Card>
            </div>

            {/* 12-Week Activity Heatmap */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-[18px] font-semibold font-display text-text">
                  Activity, last 12 weeks
                </h2>
                <div className="flex items-center gap-1.5 text-[12px] text-muted">
                  <span>Less</span>
                  <span className="w-3 h-3 rounded bg-surface-soft border border-border" />
                  <span className="w-3 h-3 rounded bg-primary-soft" />
                  <span className="w-3 h-3 rounded bg-primary/60" />
                  <span className="w-3 h-3 rounded bg-primary" />
                  <span>More</span>
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="grid grid-cols-12 gap-1.5 min-w-[420px]">
                  {heatmapWeeks.map((week, wIdx) => (
                    <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                      {week.map((day, dIdx) => (
                        <div
                          key={dIdx}
                          title={`${day.date}: ${day.seconds}s`}
                          className={`h-4 sm:h-5 rounded-[5px] ${getHeatClass(day.seconds)}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default HistoryView;
