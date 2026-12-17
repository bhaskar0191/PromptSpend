import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import CostBreakdown, {
  type CostBreakdownResult,
  type CostBreakdownWorkload,
} from '../components/CostBreakdown'
import RecommendationCard from '../components/RecommendationCard'
import SavingsChart from '../components/SavingsChart'

type ResultsLocationState = {
  workloads?: CostBreakdownWorkload[]
}

function readSavedWorkloads() {
  const saved = sessionStorage.getItem('meterline-workloads')
  if (!saved) return []

  try {
    return JSON.parse(saved) as CostBreakdownWorkload[]
  } catch {
    return []
  }
}

export default function Results() {
  const location = useLocation()
  const locationState = (location.state as ResultsLocationState | null) ?? {}
  const [costs, setCosts] = useState<CostBreakdownResult | null>(null)
  const workloads = useMemo(
    () =>
      locationState.workloads?.length
        ? locationState.workloads
        : readSavedWorkloads(),
    [locationState.workloads],
  )

  return (
    <div className="min-h-screen bg-[#f7f9f7] text-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-9">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
            Analysis complete
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
            Your AI spend results
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            Review the current cost, optimized alternative, and projected savings for
            {workloads.length === 1 ? ' 1 workload.' : ` ${workloads.length} workloads.`}
          </p>
        </div>

        {workloads.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">No workload to analyze</h2>
            <p className="mt-2 text-slate-600">
              Go to the home page and add a workload to generate results.
            </p>
            <a
              className="mt-5 inline-flex rounded-lg bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
              href="/"
            >
              Add a workload
            </a>
          </div>
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <CostBreakdown workloads={workloads} onCalculated={setCosts} />
              <RecommendationCard workloads={workloads} />
            </div>
            <div className="mt-6">
              <SavingsChart costs={costs} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}