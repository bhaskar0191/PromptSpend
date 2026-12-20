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

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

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
  const [shareId, setShareId] = useState('')
  const [copied, setCopied] = useState(false)
  const workloads = useMemo(
    () =>
      locationState.workloads?.length
        ? locationState.workloads
        : readSavedWorkloads(),
    [locationState.workloads],
  )
  const shareUrl = shareId
    ? `${window.location.origin}/share/${shareId}`
    : ''

  async function shareReport() {
    if (!shareUrl) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My PromptSpend savings report',
          text: costs
            ? `I found ${currencyFormatter.format(costs.annual_savings)} in projected annual AI savings.`
            : 'View my AI cost savings report.',
          url: shareUrl,
        })
        return
      } catch {
        // The user dismissed the native share sheet; leave the copy link available.
      }
    }
    await copyShareLink()
  }

  async function copyShareLink() {
    if (!shareUrl) return
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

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
              <RecommendationCard
                workloads={workloads}
                onReportCreated={setShareId}
              />
            </div>
            {shareId && (
              <section className="mt-6 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-950 text-white shadow-sm">
                <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
                      Your shareable report
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">
                      Turn this insight into a conversation.
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-100">
                      This public link shows models, usage, and savings only. Email and company details stay private.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={shareReport}
                      className="rounded-lg bg-white px-4 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50"
                    >
                      Share report
                    </button>
                    <button
                      type="button"
                      onClick={copyShareLink}
                      className="rounded-lg border border-emerald-400 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
                    >
                      {copied ? 'Link copied' : 'Copy link'}
                    </button>
                  </div>
                </div>
              </section>
            )}
            <div className="mt-6">
              <SavingsChart costs={costs} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}