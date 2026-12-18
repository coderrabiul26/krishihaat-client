import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import type { CategoryRevenue } from "@/types/dashboard";

function shortLabel(label: string) {
  return label.length > 18 ? `${label.slice(0, 17)}…` : label;
}

export function RevenueChart({ data }: { data: CategoryRevenue[] }) {
  const rows = [...data].sort((a, b) => b.revenue - a.revenue).slice(0, 8);
  const max = rows.reduce((largest, row) => Math.max(largest, row.revenue), 0);
  const width = 700;
  const labelWidth = 150;
  const valueWidth = 110;
  const barWidth = width - labelWidth - valueWidth;
  const rowHeight = 46;
  const height = Math.max(110, rows.length * rowHeight + 30);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by crop category</CardTitle>
        <p className="text-sm text-slate-600">Generated from validated SSLCommerz payments in MongoDB.</p>
      </CardHeader>
      <CardContent>
        {!rows.length ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
            No validated revenue to chart yet.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              width="100%"
              height={height}
              role="img"
              aria-label="Bar chart of revenue by crop category"
              className="min-w-[560px]"
            >
              {rows.map((row, index) => {
                const y = 18 + index * rowHeight;
                const length = max > 0 ? Math.max(2, (row.revenue / max) * barWidth) : 2;
                return (
                  <g key={row.category}>
                    <text x={labelWidth - 10} y={y + 16} textAnchor="end" className="fill-slate-600 text-[12px]">
                      {shortLabel(row.category)}
                    </text>
                    <rect x={labelWidth} y={y} width={barWidth} height={22} rx={5} className="fill-slate-100" />
                    <rect x={labelWidth} y={y} width={length} height={22} rx={5} className="fill-green-600" />
                    <text x={labelWidth + barWidth + 10} y={y + 16} className="fill-slate-800 text-[12px] font-medium">
                      {formatMoney(row.revenue)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
