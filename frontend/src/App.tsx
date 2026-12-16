
import { useState } from 'react'
import CostBreakdown, {
  type CostBreakdownResult,
  type CostBreakdownWorkload,
} from './components/CostBreakdown'
import PlainEnglishInput, { type ParsedWorkload } from './components/PlainEnglishInput'
import RecommendationCard from './components/RecommendationCard'
import SavingsChart from './components/SavingsChart'
import WorkloadForm from './components/WorkloadForm'

type CreatedWorkload = {
  provider?: string
  model?: string
  requests_month?: number
  input_tokens?: number
  output_tokens?: number
}

const App = () => {
  const [workloads, setWorkloads] = useState<CostBreakdownWorkload[]>([])
  const [costs, setCosts] = useState<CostBreakdownResult | null>(null)

  function handleWorkloadsParsed(parsedWorkloads: ParsedWorkload[]) {
    const completeWorkloads = parsedWorkloads.map((workload) => {
      if (
        !workload.provider.trim() ||
        !workload.model.trim() ||
        typeof workload.requests_month !== 'number' ||
        typeof workload.input_tokens !== 'number' ||
        typeof workload.output_tokens !== 'number'
      ) {
        return null
      }

      return {
        provider: workload.provider,
        model: workload.model,
        requests_month: workload.requests_month,
        input_tokens: workload.input_tokens,
        output_tokens: workload.output_tokens,
      }
    })

    if (completeWorkloads.some((workload) => workload === null)) {
      setWorkloads([])
      return
    }

    setWorkloads(
      completeWorkloads.filter(
        (workload): workload is CostBreakdownWorkload => workload !== null,
      ),
    )
  }

  function handleWorkloadCreated(workload: CreatedWorkload) {
    if (
      !workload.provider?.trim() ||
      !workload.model?.trim() ||
      workload.requests_month === undefined ||
      workload.input_tokens === undefined ||
      workload.output_tokens === undefined
    ) {
      setWorkloads([])
      return
    }

    setWorkloads((current) => [
      ...current,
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
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 p-4 py-10">
      <PlainEnglishInput onParsed={handleWorkloadsParsed} />
      <WorkloadForm onCreated={handleWorkloadCreated} />
      <div className="w-full max-w-3xl">
        <CostBreakdown workloads={workloads} onCalculated={setCosts} />
      </div>
      <div className="w-full max-w-3xl">
        <SavingsChart costs={costs} />
      </div>
      <div className="w-full max-w-3xl">
        <RecommendationCard workloads={workloads} />
      </div>
    </main>
  )
}

export default App
