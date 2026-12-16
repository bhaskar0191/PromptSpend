import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CostBreakdownResult } from './CostBreakdown'

type SavingsChartProps = {
  costs: CostBreakdownResult | null
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatCurrency(value: number) {
  return currencyFormatter.format(value)
}

function formatAxisCurrency(value: number) {
  return `$${new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value)}`
}

export default function SavingsChart({ costs }: SavingsChartProps) {
  const chartData = costs
    ? [
        {
          name: 'Monthly cost',
          current: costs.current_monthly_cost,
          optimized: costs.optimized_cost,
        },
      ]
    : []
  const annualSavingsIsPositive = costs !== null && costs.annual_savings >= 0

  return (
    <section
      aria-labelledby="savings-chart-title"
      className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          Savings overview
        </p>
        <h2 id="savings-chart-title" className="mt-1 text-2xl font-bold text-slate-900">
          Monthly cost comparison
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Current and optimized costs calculated by the backend.
        </p>
      </div>

      {costs === null ? (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Calculate workload costs to see your comparison chart.
        </p>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Current monthly cost ${formatCurrency(costs.current_monthly_cost)}; optimized monthly cost ${formatCurrency(costs.optimized_cost)}`}
            className="h-72 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tickLine={false} />
                <YAxis
                  tickFormatter={formatAxisCurrency}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{ borderRadius: '0.75rem', borderColor: '#e2e8f0' }}
                />
                <Legend />
                <Bar
                  dataKey="current"
                  name="Current monthly cost"
                  fill="#64748b"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="optimized"
                  name="Optimized monthly cost"
                  fill="#4f46e5"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className={`mt-4 rounded-xl border p-4 ${
              annualSavingsIsPositive
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-amber-200 bg-amber-50'
            }`}
          >
            <p
              className={`text-sm font-medium ${
                annualSavingsIsPositive ? 'text-emerald-800' : 'text-amber-800'
              }`}
            >
              {annualSavingsIsPositive ? 'Projected annual savings' : 'Projected annual cost increase'}
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${
                annualSavingsIsPositive ? 'text-emerald-900' : 'text-amber-900'
              }`}
            >
              {formatCurrency(Math.abs(costs.annual_savings))}
            </p>
          </div>
        </>
      )}
    </section>
  )
}