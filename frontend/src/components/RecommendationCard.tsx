import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

type RecommendationWorkload = {
  provider: string
  model: string
  requests_month: number
  input_tokens: number
  output_tokens: number
}

type ModelRecommendation = {
  provider: string
  current_model: string
  recommended_model: string
}

type RecommendationResponse = {
  recommendations: ModelRecommendation[]
}

type CostBreakdownResult = {
  current_monthly_cost: number
  optimized_cost: number
  annual_savings: number
}

type RecommendationCardProps = {
  workloads: RecommendationWorkload[]
  onReportCreated?: (shareId: string) => void
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

function readLeadDetails() {
  const stored = sessionStorage.getItem('meterline-lead')
  if (!stored) return { company_name: null, role: null, spend_band: null }

  try {
    const lead = JSON.parse(stored) as {
      company_name?: string
      role?: string
      spend_band?: string
    }
    return {
      company_name: lead.company_name?.trim() || null,
      role: lead.role?.trim() || null,
      spend_band: lead.spend_band?.trim() || null,
    }
  } catch {
    sessionStorage.removeItem('meterline-lead')
    return { company_name: null, role: null, spend_band: null }
  }
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Could not load model recommendations. Check the API connection and try again.'
}

export default function RecommendationCard({ workloads, onReportCreated }: RecommendationCardProps) {
  const { user } = useAuth()
  const trackingWorkloadKeys = useRef(new Set<string>())
  const [recommendations, setRecommendations] = useState<ModelRecommendation[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [trackingError, setTrackingError] = useState('')
  const workloadKey = JSON.stringify(workloads)
  const trackingStorageKey = `meterline-tracked-report:${workloadKey}`

  useEffect(() => {
    if (workloads.length === 0) {
      setRecommendations([])
      setError('')
      setTrackingError('')
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    setRecommendations([])
    setError('')
    setTrackingError('')
    setIsLoading(true)

    try {
      const savedTracking = sessionStorage.getItem(trackingStorageKey)
      if (savedTracking) {
        const parsed = JSON.parse(savedTracking) as { shareId?: string }
        if (parsed.shareId) onReportCreated?.(parsed.shareId)
      }
    } catch {
      sessionStorage.removeItem(trackingStorageKey)
    }

    axios
      .post<RecommendationResponse>(
        `${apiBaseUrl}/api/recommendations`,
        { workloads },
        { signal: controller.signal },
      )
      .then(async ({ data }) => {
        setRecommendations(data.recommendations)

        try {
          const savedTracking = sessionStorage.getItem(trackingStorageKey)
          if (savedTracking || trackingWorkloadKeys.current.has(workloadKey)) return

          const { data: costs } = await axios.post<CostBreakdownResult>(
            `${apiBaseUrl}/api/calculate`,
            { workloads },
            { signal: controller.signal },
          )
          trackingWorkloadKeys.current.add(workloadKey)
          const report = await axios.post(
            `${apiBaseUrl}/api/reports`,
            {
              total_current_cost: costs.current_monthly_cost,
              total_optimized_cost: costs.optimized_cost,
              annual_savings: costs.annual_savings,
            },
            { signal: controller.signal },
          )

          await Promise.all(
            workloads.map((workload) =>
              axios.post(
                `${apiBaseUrl}/api/workloads`,
                { ...workload, report_id: report.data.id },
                { signal: controller.signal },
              ),
            ),
          )

          await axios.post(
            `${apiBaseUrl}/api/leads`,
            {
              report_id: report.data.id,
              email: user?.email ?? null,
              ...readLeadDetails(),
            },
            { signal: controller.signal },
          )
          if (typeof report.data.share_id === 'string' && report.data.share_id) {
            sessionStorage.setItem(
              trackingStorageKey,
              JSON.stringify({ reportId: report.data.id, shareId: report.data.share_id }),
            )
            onReportCreated?.(report.data.share_id)
          }
          toast.success('Report, workloads, and lead created')
        } catch (trackingRequestError: unknown) {
          if (!controller.signal.aborted) {
            const message = getErrorMessage(trackingRequestError).replace(
              'Could not load model recommendations.',
              'Could not save the report or lead.',
            )
            setTrackingError(message)
            toast.error(message)
          }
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
      aria-labelledby="recommendations-title"
      className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          Model optimization
        </p>
        <h2 id="recommendations-title" className="mt-1 text-2xl font-bold text-slate-900">
          Recommendations
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Suggested models from the backend optimizer for each workload.
        </p>
      </div>

      {workloads.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Save a complete workload to see model recommendations.
        </p>
      ) : isLoading ? (
        <p role="status" className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Finding model recommendations…
        </p>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : (
        <>
          {trackingError && (
            <p role="alert" className="mb-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {trackingError}
            </p>
          )}
          <ul className="space-y-3">
            {recommendations.map((recommendation, index) => {
            const isAlreadyOptimized =
              recommendation.current_model.toLowerCase() ===
              recommendation.recommended_model.toLowerCase()

            return (
              <li
                key={`${recommendation.provider}-${recommendation.current_model}-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <p className="text-sm font-medium text-slate-600">
                  {recommendation.provider}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Current model
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {recommendation.current_model}
                    </p>
                  </div>
                  <span aria-hidden="true" className="hidden text-slate-400 sm:block">
                    →
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Recommended model
                    </p>
                    <p className="mt-1 font-semibold text-indigo-700">
                      {recommendation.recommended_model}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-emerald-700">
                  {isAlreadyOptimized
                    ? 'This workload is already using the recommended model.'
                    : 'Switch to this model to optimize this workload.'}
                </p>
              </li>
            )
            })}
          </ul>
        </>
      )}
    </section>
  )
}