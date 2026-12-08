import React, { memo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const CHANNEL_COLORS = ['#14532D', '#92400E', '#5E5A52'];

/**
 * Memoized Recharts visualizations for AnalyticsDashboard with accessible table alternatives.
 */
function AnalyticsCharts({ dailyTrend, channelShare, barData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-surface p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Weekly Reach &amp; Revenue</h2>
              <p className="text-xs text-muted">Direct comparison across active days</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-forest font-semibold">
                <span className="w-3 h-0.5 bg-forest inline-block" aria-hidden="true" /> Reach
              </span>
              <span className="inline-flex items-center gap-1.5 text-turmeric-ink font-semibold">
                <span className="w-3 h-0.5 bg-turmeric-ink inline-block" aria-hidden="true" /> Revenue (₹)
              </span>
            </div>
          </div>
          <div className="h-64 w-full" role="img" aria-label="Weekly reach and revenue line chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrend}>
                <CartesianGrid strokeDasharray="2 4" stroke="#D9D0C1" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#5E5A52' }}
                  axisLine={{ stroke: '#D9D0C1' }}
                  tickLine={false}
                />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#5E5A52' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    borderColor: '#1A1916',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="reach"
                  name="Reach"
                  stroke="#14532D"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: '#14532D' }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#92400E"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: '#92400E' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3 text-xs text-muted">
            <summary className="cursor-pointer font-semibold text-ink hover:underline">
              View weekly reach &amp; revenue table
            </summary>
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-rule text-[11px] uppercase">
                    <th scope="col" className="py-1.5 pr-3">Day</th>
                    <th scope="col" className="py-1.5 px-3">Reach</th>
                    <th scope="col" className="py-1.5 pl-3">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule font-mono">
                  {dailyTrend.map((d) => (
                    <tr key={d.day}>
                      <td className="py-1.5 pr-3">{d.day}</td>
                      <td className="py-1.5 px-3">{Number(d.reach || 0).toLocaleString('en-IN')}</td>
                      <td className="py-1.5 pl-3">₹{Number(d.revenue || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>

        <div className="lg:col-span-4 card-surface p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Channel Split</h2>
            <p className="text-xs text-muted mb-2">Where clicks are coming from</p>
          </div>
          <div className="h-56 w-full" role="img" aria-label="Channel click contribution pie chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelShare}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={74}
                  stroke="#FFFDF8"
                  strokeWidth={2}
                  label={({ name, value }) => `${name} ${value}%`}
                  labelLine={false}
                >
                  {channelShare.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHANNEL_COLORS[idx % CHANNEL_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-1 text-xs border-t border-rule pt-2">
            {channelShare.map((c) => (
              <li key={c.name} className="flex justify-between">
                <span className="text-ink font-medium">{c.name}</span>
                <span className="font-mono font-semibold text-ink">{c.value}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card-surface p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Clicks vs Conversions</h2>
            <p className="text-xs text-muted">Per campaign totals</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-forest font-semibold">
              <span className="w-2.5 h-2.5 bg-forest inline-block rounded-[2px]" aria-hidden="true" /> Clicks
            </span>
            <span className="inline-flex items-center gap-1.5 text-turmeric-ink font-semibold">
              <span className="w-2.5 h-2.5 bg-turmeric-ink inline-block rounded-[2px]" aria-hidden="true" /> Orders
            </span>
          </div>
        </div>
        <div className="h-64 w-full" role="img" aria-label="Campaign clicks and conversions bar chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} barGap={4}>
              <CartesianGrid strokeDasharray="2 4" stroke="#D9D0C1" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#5E5A52' }}
                axisLine={{ stroke: '#D9D0C1' }}
                tickLine={false}
              />
              <YAxis tick={{ fontSize: 11, fill: '#5E5A52' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFDF8',
                  borderColor: '#1A1916',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="Clicks" fill="#14532D" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Conversions" fill="#92400E" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default memo(AnalyticsCharts);
