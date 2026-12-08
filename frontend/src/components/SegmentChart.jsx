import React, { memo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const CHART_COLORS = ['#14532D', '#92400E', '#5E5A52', '#7C6F5B', '#2D6A4F'];

/**
 * Memoized Recharts donut chart for Customer Segmentation.
 */
function SegmentChart({ segments }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Customer segment share pie chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={segments}
            dataKey="size_percent"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={48}
            outerRadius={82}
            stroke="#FFFDF8"
            strokeWidth={2}
            label={({ size_percent: pct }) => `${pct}%`}
            labelLine={false}
          >
            {segments.map((seg, idx) => (
              <Cell key={seg.id || seg.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(val) => `${val}%`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default memo(SegmentChart);
