'use client'
import Link from 'next/link'
import { useState, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { services } from '@/data/services'
import type { Brief } from '@/lib/schema'
import { attachment, types } from '@/lib/leads'
import Challenge from './Challenge'
import Timeline from './Timeline'
import './form.css'
const steps = ['Services', 'Budget & timing', 'Project brief', 'Your details']
const fields: (keyof Brief)[][] = [
  ['services'],
  ['budget', 'timeline'],
  ['description'],
  ['name', 'company', 'email', 'phone', 'consent', 'website'],
]
export default function Enquiry({ page = false }: { page?: boolean }) {
  const Title = page ? 'h1' : 'h2'
  const {
    register,
    control,
    setFocus,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Brief>({
    defaultValues: {
      name: '',
      company: '',
      email: '',
      phone: '',
      services: [],
      budget: '',
      description: '',
      timeline: '',
      website: '',
      consent: false,
    },
  })
  const [step, go] = useState(0),
    [error, report] = useState(''),
    [ref, confirm] = useState(''),
    [token, verify] = useState(''),
    [generation, reset] = useState(0)
  const [file, attach] = useState<File | null>(null)
  const title = useRef<HTMLHeadingElement>(null),
    lock = useRef(false),
    request = useRef({ value: '', id: '' })
  function change(n: number) {
    report('')
    verify('')
    go(n)
    requestAnimationFrame(() => title.current?.focus())
  }
  async function submit(raw: Brief) {
    if (lock.current || step === 4) return
    lock.current = true
    report('')
    let submitted = false
    try {
      const { schema } = await import('@/lib/schema')
      const parsed = schema.safeParse({
        ...raw,
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      })
      if (!parsed.success) {
        const issue =
          parsed.error.issues.find((i) => fields[step].includes(i.path[0] as keyof Brief)) ??
          (step === 3 ? parsed.error.issues[0] : undefined)
        if (issue) {
          const field = issue.path[0] as keyof Brief
          const index = fields.findIndex((row) => row.includes(field))
          if (index >= 0 && index !== step) change(index)
          report(field === 'services' ? 'Select at least one service.' : issue.message)
          requestAnimationFrame(() => setFocus(field))
          return
        }
      }
      if (step < 3) return change(step + 1)
      if (!parsed.success || !token)
        return report('Complete the security verification to continue.')
      const meta = file
        ? attachment.parse({ ext: file.name.split('.').pop()?.toLowerCase(), size: file.size })
        : undefined
      const value = JSON.stringify([parsed.data, meta, file?.lastModified, file?.name])
      if (request.current.value !== value) request.current = { value, id: crypto.randomUUID() }
      const payload = { brief: parsed.data, submission: request.current.id, file: meta }
      const post = (extra: object) =>
        fetch('/api/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, ...extra }),
          signal: AbortSignal.timeout(45000),
        })
      submitted = true
      let res = await post({ token })
      if (res.status === 202 && file && meta) {
        const { upload, ticket } = await res.json()
        const up = await fetch(upload, {
          method: 'PUT',
          body: file,
          headers: { 'Content-Type': types[meta.ext] },
          credentials: 'omit',
          signal: AbortSignal.timeout(90000),
        })
        if (!up.ok) return report('Upload failed. Please check your file and retry.')
        res = await post({ ticket })
      }
      if (res.status === 200 || res.status === 201) {
        const result = await res.json()
        if (result.reference) {
          confirm(result.reference)
          return change(4)
        }
      }
      report(
        res.status === 429
          ? 'Too many attempts. Try again in ten minutes.'
          : res.status === 422
            ? 'We couldn’t validate the file. Go back and replace or remove it.'
            : res.status === 403
              ? 'Verification expired. Please try again.'
              : 'We couldn’t confirm receipt. Please retry with the same details.',
      )
    } catch {
      report('Unable to confirm receipt. Check your connection and try again.')
    } finally {
      lock.current = false
      if (submitted) {
        verify('')
        reset((v) => v + 1)
      }
    }
  }
  return (
    <section className="blocker enquiry">
      <div>
        <p className="label">{page ? <Link href="/">Home / </Link> : <i>06</i>}Project enquiry</p>
        <Title>
          Start a project<span>.</span>
        </Title>
      </div>
      <form
        aria-busy={isSubmitting}
        aria-describedby="brief-error"
        noValidate
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <div className="formProgress">
          <h3 ref={title} tabIndex={-1}>
            {steps[step] || 'Enquiry received'}
          </h3>
          {step < 4 && <span>Step {step + 1} of 4</span>}
        </div>
        <div className="stepMeter" aria-hidden>
          {steps.map((s, i) => (
            <i key={s} className={i <= step ? 'filled' : ''} />
          ))}
        </div>
        {step === 0 && (
          <fieldset>
            <legend>Which services do you need?</legend>
            {services.map((s) => (
              <label key={s.slug}>
                <input type="checkbox" value={s.name} {...register('services')} />
                {s.name}
              </label>
            ))}
          </fieldset>
        )}
        {step === 1 && (
          <>
            <label>
              Estimated budget
              <input
                {...register('budget')}
                maxLength={120}
                placeholder="Amount and currency, or undecided"
              />
            </label>
            <Controller
              control={control}
              name="timeline"
              render={({ field }) => (
                <Timeline trigger={field.ref} value={field.value} onChange={field.onChange} />
              )}
            />
          </>
        )}
        {step === 2 && (
          <>
            <label>
              Project description
              <textarea
                {...register('description')}
                rows={5}
                maxLength={3000}
                placeholder="What should we build and who will use it?"
              />
            </label>
            <div className="fileBox">
              <label>
                Project brief (optional)<small>PDF, DOCX, PNG or JPEG · Up to 5 MB</small>
                {!file && (
                  <input
                    type="file"
                    accept=".pdf,.docx,.png,.jpeg,.jpg"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      const meta = attachment.safeParse({
                        ext: f.name.split('.').pop()?.toLowerCase(),
                        size: f.size,
                      })
                      if (!meta.success || (f.type && types[meta.data.ext] !== f.type)) {
                        e.target.value = ''
                        report('Select a PDF, DOCX, PNG or JPEG file up to 5 MB.')
                        return
                      }
                      report('')
                      attach(f)
                    }}
                  />
                )}
              </label>
              {file && (
                <p>
                  {file.name}{' '}
                  <button type="button" className="secondary" onClick={() => attach(null)}>
                    Remove
                  </button>
                </p>
              )}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <label>
              Name
              <input autoComplete="name" {...register('name')} maxLength={120} />
            </label>
            <label>
              Company name
              <input autoComplete="organization" {...register('company')} maxLength={120} />
            </label>
            <label>
              Email
              <input type="email" autoComplete="email" {...register('email')} />
            </label>
            <label>
              Phone (optional)
              <input type="tel" autoComplete="tel" {...register('phone')} />
            </label>
            <input hidden tabIndex={-1} autoComplete="off" {...register('website')} />
            <label>
              <input type="checkbox" {...register('consent')} />I agree to Cloud Core storing these
              details and any attachment to respond to my enquiry.
            </label>
            <a className="secondary" target="_blank" href="/privacy-policy">
              Privacy policy
            </a>
            <Challenge key={generation} onToken={verify} />
          </>
        )}
        {step === 4 && (
          <div className="receipt" role="status">
            <p>Thank you. Your enquiry is saved. Keep this reference for follow-up.</p>
            <strong>{ref}</strong>
          </div>
        )}
        <p role="alert" id="brief-error">
          {error}
        </p>
        {step < 4 && (
          <div className="actions">
            {step > 0 && (
              <button disabled={isSubmitting} type="button" onClick={() => change(step - 1)}>
                Back
              </button>
            )}
            <button type="submit" className="btn" disabled={isSubmitting || (step === 3 && !token)}>
              {isSubmitting
                ? step === 3
                  ? 'Submitting…'
                  : 'Checking…'
                : step === 3
                  ? 'Send enquiry'
                  : 'Continue'}
            </button>
          </div>
        )}
      </form>
    </section>
  )
}
