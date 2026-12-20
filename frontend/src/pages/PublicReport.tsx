import { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams } from 'react-router-dom'

type PublicWorkload = {
  provider: string | null
  model: string | null
  requests_month: number | null
  input_tokens: number | null
  output_tokens: number | null
}

type PublicReport = {
  share_id: string
  total_current_cost: number | null
  total_optimized_cost: number | null
  annual_savings: number | null
  workloads: PublicWorkload[]
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export default function PublicReport() {
  const { shareId } = useParams()
  const [report, setReport] = useState<PublicReport | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!shareId) return
    const savings = report?.annual_savings ?? 0
    document.title = `${currencyFormatter.format(savings)} AI Savings | PromptSpend`

    let controller = new AbortController()
    axios
      .get<PublicReport>(`${apiBaseUrl}/api/reports/public/${shareId}`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        setReport(data)
        const savingsLabel = currencyFormatter.format(data.annual_savings ?? 0)
        document.title = `${savingsLabel} AI Savings | PromptSpend`
        setMetaTag('description', `This AI cost report projects ${savingsLabel} in annual savings across ${data.workloads.length} workload${data.workloads.length === 1 ? '' : 's'}.`)
        setMetaTag('og:title', `${savingsLabel} in annual AI savings`)
        setMetaTag('og:description', 'See the models, usage, and projected savings in this PromptSpend report.')
        setMetaTag('og:type', 'website')
        setMetaTag('og:image', `${apiBaseUrl}/api/reports/public/${shareId}/og.svg`)
        setMetaTag('twitter:card', 'summary_large_image')
        setMetaTag('twitter:title', `${savingsLabel} in annual AI savings`)
        setMetaTag('twitter:description', 'See the models, usage, and projected savings in this PromptSpend report.')
        setMetaTag('twitter:image', `${apiBaseUrl}/api/reports/public/${shareId}/og.svg`)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(axios.isAxiosError(requestError) ? 'This report could not be found.' : 'Could not load this report.')
        }
      })
    return () => controller.abort()
  }, [shareId])

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f9f7] px-5">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">PromptSpend</p>
          <h1 className="mt-3 text-2xl font-semibold text-slate-950">Report unavailable</h1>
          <p className="mt-3 text-slate-600">{error}</p>
        </div>
      </main>
    )
  }

  if (!report) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f9f7]">
        <p className="text-sm text-slate-600">Loading public report…</p>
      </main>
    )
  }

  const annualSavings = report.annual_savings ?? 0

  return (
    <main className="min-h-screen bg-[#f7f9f7] text-slate-950">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="flex items-center justify-between border-b border-slate-200 pb-6">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-600">PromptSpend</p>
          <span className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700">
            Public report
          </span>
        </header>

        <section className="mt-10 overflow-hidden rounded-3xl bg-slate-950 p-7 text-white shadow-xl sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-300">Projected annual savings</p>
          <p className="mt-4 text-5xl font-semibold tracking-tight sm:text-7xl">{currencyFormatter.format(annualSavings)}</p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-slate-700 bg-slate-700 sm:grid-cols-2">
            <div className="bg-slate-900 p-5">
              <p className="text-sm text-slate-400">Current monthly cost</p>
              <p className="mt-2 text-2xl font-semibold">{currencyFormatter.format(report.total_current_cost ?? 0)}</p>
            </div>
            <div className="bg-slate-900 p-5">
              <p className="text-sm text-slate-400">Optimized monthly cost</p>
              <p className="mt-2 text-2xl font-semibold">{currencyFormatter.format(report.total_optimized_cost ?? 0)}</p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold">Workload summary</h1>
          <p className="mt-2 text-sm text-slate-600">{report.workloads.length} workload{report.workloads.length === 1 ? '' : 's'} included</p>
          <div className="mt-6 divide-y divide-slate-100">
            {report.workloads.map((workload, index) => (
              <div className="grid gap-3 py-5 sm:grid-cols-4 sm:items-center" key={`${workload.provider}-${workload.model}-${index}`}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Provider</p>
                  <p className="mt-1 font-semibold">{workload.provider || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Model</p>
                  <p className="mt-1 font-semibold">{workload.model || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Monthly requests</p>
                  <p className="mt-1 font-semibold">{(workload.requests_month ?? 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tokens / request</p>
                  <p className="mt-1 font-semibold">{((workload.input_tokens ?? 0) + (workload.output_tokens ?? 0)).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

function setMetaTag(property: string, content: string) {
  const selector = property.startsWith('og:') || property.startsWith('twitter:')
    ? `meta[property="${property}"]`
    : `meta[name="${property}"]`
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    if (property.startsWith('og:') || property.startsWith('twitter:')) {
      element.setAttribute('property', property)
    } else {
      element.setAttribute('name', property)
    }
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}
