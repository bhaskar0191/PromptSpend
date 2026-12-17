import { useEffect, useRef, useState } from 'react'
import axios from 'axios'

export type CostBreakdownWorkload = {
  provider: string
  model: string
  requests_month: number
  input_tokens: number
  output_tokens: number
}

export type CostBreakdownResult = {
  current_monthly_cost: number
  optimized_cost: number
  annual_savings: number
}

type CostBreakdownProps = {
  workloads: CostBreakdownWorkload[]
  onCalculated?: (costs: CostBreakdownResult | null) => void
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatCurrency(value: number) {
  return currencyFormatter.format(value)
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Could not calculate costs. Check the API connection and try again.'
}

export default function CostBreakdown({ workloads, onCalculated }: CostBreakdownProps) {
  const [costs, setCosts] = useState<CostBreakdownResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const onCalculatedRef = useRef(onCalculated)
  onCalculatedRef.current = onCalculated
  const workloadKey = JSON.stringify(workloads)

  useEffect(() => {
    if (workloads.length === 0) {
      setCosts(null)
      setError('')
      setIsLoading(false)
      onCalculatedRef.current?.(null)
      return
    }

    const controller = new AbortController()
    setCosts(null)
    setError('')
    setIsLoading(true)
    onCalculatedRef.current?.(null)

    axios
      .post<CostBreakdownResult>(
        `${apiBaseUrl}/api/calculate`,
        { workloads },
        { signal: controller.signal },
      )
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setCosts(data)
          onCalculatedRef.current?.(data)
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [workloadKey])

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby="cost-breakdown-title"
      className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          Cost analysis
        </p>
        <h2 id="cost-breakdown-title" className="mt-1 text-2xl font-bold text-slate-900">
          Cost breakdown
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Monthly costs and annual savings calculated from your workloads.
        </p>
      </div>

      {workloads.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Save a workload with a provider, model, monthly request count, and input/output
          tokens to see your cost breakdown.
        </p>
      ) : isLoading ? (
        <p role="status" className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Calculating costs…
        </p>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : costs ? (
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-4">
            <dt className="text-sm font-medium text-slate-600">Current monthly cost</dt>
            <dd className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(costs.current_monthly_cost)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <dt className="text-sm font-medium text-slate-600">Optimized monthly cost</dt>
            <dd className="mt-2 text-2xl font-bold text-slate-900">
              {formatCurrency(costs.optimized_cost)}
            </dd>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <dt className="text-sm font-medium text-emerald-800">Annual savings</dt>
            <dd className="mt-2 text-2xl font-bold text-emerald-900">
              {formatCurrency(costs.annual_savings)}
            </dd>
          </div>
        </dl>
      ) : null}
    </section>
  )
}