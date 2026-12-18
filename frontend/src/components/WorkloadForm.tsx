import { useState, type FormEvent } from 'react'
import axios from 'axios'

type WorkloadPayload = {
  report_id?: string
  provider?: string
  model?: string
  requests_month?: number
  input_tokens?: number
  output_tokens?: number
  task_type?: string
}

type WorkloadResponse = WorkloadPayload & {
  id: string
}

type WorkloadFormProps = {
  onCreated?: (
    workload: WorkloadResponse,
    lead: {
      company: string
      role: string
      spend_band: string
    },
  ) => void
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

function optionalInteger(value: string, field: string) {
  if (!value) return undefined

  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`${field} must be a non-negative whole number.`)
  }
  return parsed
}

export default function WorkloadForm({ onCreated }: WorkloadFormProps) {
  const [values, setValues] = useState({
    report_id: '',
    provider: '',
    model: '',
    requests_month: '',
    input_tokens: '',
    output_tokens: '',
    task_type: '',
    company: '',
    role: '',
    spend_band: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [createdWorkload, setCreatedWorkload] = useState<WorkloadResponse | null>(null)

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setCreatedWorkload(null)

    let payload: WorkloadPayload
    try {
      payload = {
        ...(values.report_id.trim() && { report_id: values.report_id.trim() }),
        ...(values.provider.trim() && { provider: values.provider.trim() }),
        ...(values.model.trim() && { model: values.model.trim() }),
        ...(optionalInteger(values.requests_month, 'Monthly requests') !== undefined && {
          requests_month: Number(values.requests_month),
        }),
        ...(optionalInteger(values.input_tokens, 'Input tokens') !== undefined && {
          input_tokens: Number(values.input_tokens),
        }),
        ...(optionalInteger(values.output_tokens, 'Output tokens') !== undefined && {
          output_tokens: Number(values.output_tokens),
        }),
        ...(values.task_type.trim() && { task_type: values.task_type.trim() }),
      }
    } catch (validationError) {
      setError(validationError instanceof Error ? validationError.message : 'Check the numeric values.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await axios.post<WorkloadResponse>(
        `${apiBaseUrl}/api/workloads`,
        payload,
      )
      setCreatedWorkload(data)
      onCreated?.(data, {
        company: values.company.trim(),
        role: values.role.trim(),
        spend_band: values.spend_band,
      })
      setValues({
        report_id: '',
        provider: '',
        model: '',
        requests_month: '',
        input_tokens: '',
        output_tokens: '',
        task_type: '',
        company: '',
        role: '',
        spend_band: '',
      })
    } catch (requestError) {
      const detail = axios.isAxiosError(requestError)
        ? requestError.response?.data?.detail
        : undefined
      setError(typeof detail === 'string' ? detail : 'Could not save workload. Check the API connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClassName =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
  const labelClassName = 'block text-sm font-medium text-slate-700'

  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Workload</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Add a workload</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter monthly usage details. Leave fields blank if they don’t apply.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClassName}>
            Provider
            <input
              className={inputClassName}
              value={values.provider}
              onChange={(event) => updateField('provider', event.target.value)}
              placeholder="OpenAI"
            />
          </label>
          <label className={labelClassName}>
            Model
            <input
              className={inputClassName}
              value={values.model}
              onChange={(event) => updateField('model', event.target.value)}
              placeholder="GPT-4o"
            />
          </label>
          <label className={labelClassName}>
            Requests per month
            <input
              className={inputClassName}
              type="number"
              min="0"
              step="1"
              value={values.requests_month}
              onChange={(event) => updateField('requests_month', event.target.value)}
            />
          </label>
          <label className={labelClassName}>
            Average input tokens per request
            <input
              className={inputClassName}
              type="number"
              min="0"
              step="1"
              value={values.input_tokens}
              onChange={(event) => updateField('input_tokens', event.target.value)}
            />
          </label>
          <label className={labelClassName}>
            Average output tokens per request
            <input
              className={inputClassName}
              type="number"
              min="0"
              step="1"
              value={values.output_tokens}
              onChange={(event) => updateField('output_tokens', event.target.value)}
            />
          </label>
          <label className={labelClassName}>
            Task type
            <input
              className={inputClassName}
              value={values.task_type}
              onChange={(event) => updateField('task_type', event.target.value)}
              placeholder="chat"
            />
          </label>
          <label className={labelClassName}>
            Company
            <input
              className={inputClassName}
              value={values.company}
              onChange={(event) => updateField('company', event.target.value)}
              placeholder="Acme Inc."
            />
          </label>
          <label className={labelClassName}>
            Role
            <input
              className={inputClassName}
              value={values.role}
              onChange={(event) => updateField('role', event.target.value)}
              placeholder="Engineering manager"
            />
          </label>
          <label className={labelClassName}>
            Monthly AI spend
            <select
              className={inputClassName}
              value={values.spend_band}
              onChange={(event) => updateField('spend_band', event.target.value)}
            >
              <option value="">Select a spend band</option>
              <option value="under-$1k">Under $1k</option>
              <option value="$1k-$10k">$1k-$10k</option>
              <option value="$10k-$50k">$10k-$50k</option>
              <option value="$50k+">$50k+</option>
            </select>
          </label>
        </div>

        <label className={labelClassName}>
          Report ID <span className="font-normal text-slate-500">(optional)</span>
          <input
            className={inputClassName}
            maxLength={36}
            value={values.report_id}
            onChange={(event) => updateField('report_id', event.target.value)}
            placeholder="Link this workload to a report"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {createdWorkload && (
          <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            Workload saved. ID: {createdWorkload.id}
          </p>
        )}

        <button
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving…' : 'Save workload'}
        </button>
      </form>
    </section>
  )
}