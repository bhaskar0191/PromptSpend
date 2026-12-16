import { useState, type FormEvent } from 'react'
import axios from 'axios'

export type ParsedWorkload = {
  provider: string
  model: string
  requests_month?: number | null
  input_tokens?: number | null
  output_tokens?: number | null
  task_type?: string | null
  inferred: boolean
}

type WorkloadParseResponse = {
  workloads: ParsedWorkload[]
}

type PlainEnglishInputProps = {
  onParsed?: (workloads: ParsedWorkload[]) => void
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'
const numberFormatter = new Intl.NumberFormat('en-US')

function displayNumber(value: number | null | undefined) {
  return value == null ? 'Not provided' : numberFormatter.format(value)
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Could not parse the workload. Check the API connection and try again.'
}

export default function PlainEnglishInput({ onParsed }: PlainEnglishInputProps) {
  const [description, setDescription] = useState('')
  const [workloads, setWorkloads] = useState<ParsedWorkload[] | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setWorkloads(null)
    onParsed?.([])
    setIsSubmitting(true)

    try {
      const { data } = await axios.post<WorkloadParseResponse>(
        `${apiBaseUrl}/api/parse-workload`,
        { description: description.trim() },
      )
      setWorkloads(data.workloads)
      onParsed?.(data.workloads)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          AI workload parser
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          Describe your workload
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Describe your model usage in plain English. We’ll extract the workload details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700" htmlFor="workload-description">
          Workload description
          <textarea
            id="workload-description"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="For example: Our OpenAI GPT-4o support bot handles 40,000 requests a month, with 1,000 input and 300 output tokens per request."
            rows={4}
            required
            disabled={isSubmitting}
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={isSubmitting || !description.trim()}
        >
          {isSubmitting ? 'Parsing workload…' : 'Parse workload'}
        </button>
      </form>

      {isSubmitting && (
        <p role="status" className="mt-4 text-sm text-slate-600">
          Extracting workload details…
        </p>
      )}

      {workloads !== null && (
        <div className="mt-6 space-y-3">
          {workloads.length === 0 ? (
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
              No workloads were found in that description. Try adding a provider, model, and usage details.
            </p>
          ) : (
            <>
              <h3 className="text-sm font-semibold text-slate-900">Parsed workloads</h3>
              {workloads.map((workload, index) => (
                <article
                  key={`${workload.provider}-${workload.model}-${index}`}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{workload.model}</p>
                      <p className="text-sm text-slate-600">
                        {workload.provider}
                        {workload.task_type ? ` · ${workload.task_type}` : ''}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        workload.inferred
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {workload.inferred ? 'Includes estimates' : 'User-provided'}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-slate-500">Requests / month</dt>
                      <dd className="mt-1 font-medium text-slate-900">
                        {displayNumber(workload.requests_month)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Input tokens / request</dt>
                      <dd className="mt-1 font-medium text-slate-900">
                        {displayNumber(workload.input_tokens)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Output tokens / request</dt>
                      <dd className="mt-1 font-medium text-slate-900">
                        {displayNumber(workload.output_tokens)}
                      </dd>
                    </div>
                  </dl>
                  {workload.inferred && (
                    <p className="mt-3 text-xs text-amber-800">
                      Estimated values are suggestions; verify them before relying on cost results.
                    </p>
                  )}
                </article>
              ))}
            </>
          )}
        </div>
      )}
    </section>
  )
}