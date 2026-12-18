import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import type { CostBreakdownWorkload } from '../components/CostBreakdown'
import PlainEnglishInput, { type ParsedWorkload } from '../components/PlainEnglishInput'
import WorkloadForm from '../components/WorkloadForm'

type CreatedWorkload = {
  provider?: string
  model?: string
  requests_month?: number
  input_tokens?: number
  output_tokens?: number
}

const steps = [
  {
    number: '01',
    title: 'Describe your usage',
    description: 'Paste a prompt or enter your monthly request volume in plain English.',
  },
  {
    number: '02',
    title: 'See the real cost',
    description: 'Compare token usage and provider pricing with a clear cost breakdown.',
  },
  {
    number: '03',
    title: 'Switch with confidence',
    description: 'Get a model recommendation built around quality, speed, and spend.',
  },
]

export default function Home() {
  const navigate = useNavigate()

  function openResults(workloads: CostBreakdownWorkload[]) {
    if (workloads.length === 0) return
    sessionStorage.setItem('meterline-workloads', JSON.stringify(workloads))
    navigate('/results', { state: { workloads } })
  }

  function handleAnalyze() {
    const saved = sessionStorage.getItem('meterline-workloads')
    if (saved) {
      try {
        const workloads = JSON.parse(saved) as CostBreakdownWorkload[]
        if (workloads.length > 0) {
          navigate('/results', { state: { workloads } })
          return
        }
      } catch {
        sessionStorage.removeItem('meterline-workloads')
      }
    }

    document.getElementById('analyzer')?.scrollIntoView({ behavior: 'smooth' })
  }

  function handleWorkloadsParsed(parsedWorkloads: ParsedWorkload[]) {
    const completeWorkloads = parsedWorkloads
      .filter(
        (workload) =>
          workload.provider.trim() &&
          workload.model.trim() &&
          typeof workload.requests_month === 'number' &&
          typeof workload.input_tokens === 'number' &&
          typeof workload.output_tokens === 'number',
      )
      .map((workload) => ({
        provider: workload.provider,
        model: workload.model,
        requests_month: workload.requests_month as number,
        input_tokens: workload.input_tokens as number,
        output_tokens: workload.output_tokens as number,
      }))

    openResults(completeWorkloads)
  }

  function handleWorkloadCreated(
    workload: CreatedWorkload,
    lead?: { company: string; role: string; spend_band: string },
  ) {
    if (
      !workload.provider?.trim() ||
      !workload.model?.trim() ||
      workload.requests_month === undefined ||
      workload.input_tokens === undefined ||
      workload.output_tokens === undefined
    ) {
      return
    }

    if (lead) {
      sessionStorage.setItem(
        'Token Analyzer-lead',
        JSON.stringify({
          company_name: lead.company,
          role: lead.role,
          spend_band: lead.spend_band,
        }),
      )
    }

    openResults([
      {
        provider: workload.provider,
        model: workload.model,
        requests_month: workload.requests_month,
        input_tokens: workload.input_tokens,
        output_tokens: workload.output_tokens,
      },
    ])
  }

  return (
    <div className="min-h-screen bg-[#f7f9f7] text-slate-950">
      <Navbar />

      <main>
        <section className="relative overflow-hidden border-b border-slate-200/70">
          <div className="pointer-events-none absolute left-[58%] top-10 h-72 w-72 rounded-full bg-emerald-100/50 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
            <div className="relative">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                AI cost intelligence
              </div>
              <h1 className="max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] text-slate-950 sm:text-6xl lg:text-7xl">
                Your AI spend,
                <span className="block text-emerald-600">finally visible.</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                Understand what you are spending on AI models, find cheaper alternatives,
                and make every token count.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-lg bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:-translate-y-0.5 hover:bg-slate-800"
                  onClick={handleAnalyze}
                >
                  Analyze your spend
                  <svg aria-hidden="true" className="ml-2" fill="none" height="18" viewBox="0 0 24 24" width="18">
                    <path d="M5 12h14m-5-5 5 5-5 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </svg>
                </button>
                <a
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
                  href="#how-it-works"
                >
                  See how it works
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -left-5 -top-5 h-24 w-24 rounded-full border border-emerald-200" />
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.35)] sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Monthly spend</p>
                    <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">$12,480</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    -28% possible
                  </span>
                </div>
                <div className="flex h-44 items-end gap-2 border-b border-slate-200 px-1">
                  {[42, 58, 49, 68, 61, 82, 74, 91, 78, 96, 88, 72].map((height, index) => (
                    <div
                      className="relative flex-1 rounded-t-sm bg-slate-200"
                      key={index}
                      style={{ height: `${height}%` }}
                    >
                      {index === 11 && (
                        <div className="absolute inset-x-0 bottom-0 h-[72%] rounded-t-sm bg-emerald-500" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    ['GPT-4o', '$6.2k'],
                    ['Claude', '$4.1k'],
                    ['Other', '$2.1k'],
                  ].map(([name, value]) => (
                    <div className="rounded-lg bg-slate-50 p-3" key={name}>
                      <p className="text-xs text-slate-500">{name}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white" id="how-it-works">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                From usage to savings in minutes.
              </h2>
            </div>
            <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-3">
              {steps.map((step) => (
                <article className="bg-white p-6 sm:p-8" key={step.number}>
                  <span className="text-sm font-semibold text-emerald-600">{step.number}</span>
                  <h3 className="mt-8 text-xl font-semibold text-slate-950">{step.title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20" id="analyzer">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">Spend analyzer</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Build your cost picture.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-600">
              Describe your workload or add exact usage details. Your results update automatically.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <PlainEnglishInput onParsed={handleWorkloadsParsed} />
            <WorkloadForm onCreated={handleWorkloadCreated} />
          </div>
        </section>
      </main>
    </div>
  )
}