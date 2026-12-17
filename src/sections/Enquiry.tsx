'use client'
import Link from 'next/link'
import { useState, useRef } from 'react'
import Timeline from './Timeline'
import { Controller, useForm } from 'react-hook-form'
import { services } from '@/data/services'
import type { Brief } from '@/lib/schema'
import './form.css'
const steps = [
  ['services', 'budget', 'timeline'],
  ['name', 'company', 'email', 'phone'],
  ['description', 'consent', 'website'],
] as const
export default function Enquiry({ page = false }: { page?: boolean }) {
  const Title = page ? 'h1' : 'h2'
  const {
    register,
    control,
    handleSubmit,
    setFocus,
    formState: { isSubmitting },
  } = useForm<Brief>({ defaultValues: { services: [], timeline: '', website: '', consent: false } })
  const [step, go] = useState(0),
    [error, report] = useState(''),
    title = useRef<HTMLHeadingElement>(null)
  function change(n: number) {
    report('')
    go(n)
    requestAnimationFrame(() => title.current?.focus())
  }
  async function submit(data: Brief) {
    report('')
    const validation = await import('@/lib/schema').catch(() => null)
    if (!validation) {
      report('Unable to check your details. Please reconnect and try again.')
      return
    }
    const result = validation.schema.safeParse(data)
    if (!result.success) {
      const issue = result.error.issues.find((i) => steps[step].some((k) => k === i.path[0]))
      if (issue) {
        report(issue.path[0] === 'services' ? 'Select at least one service.' : issue.message)
        setFocus(issue.path[0] as keyof Brief)
        return
      }
    }
    if (step < 2) return change(step + 1)
    if (!result.success) return change(0)
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, zone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
        signal: AbortSignal.timeout(15000),
      })
      if (res.ok) return change(3)
      report(
        res.status === 503
          ? 'Email delivery is not configured. Your enquiry has not been sent.'
          : res.status === 429
            ? 'Too many attempts. Please try again in 10 minutes.'
            : 'Unable to send. Please check your details and try again.',
      )
    } catch {
      report('Delivery could not be confirmed. Check your connection and try again.')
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
        aria-describedby="brief-error"
        noValidate
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <div className="formProgress">
          <h3 tabIndex={-1} ref={title}>
            {['Project scope', 'Contact details', 'Project brief', 'Enquiry sent'][step]}
          </h3>
          {step < 3 && <span>Step {step + 1} of 3</span>}
        </div>
        <div className="stepMeter" aria-hidden="true">
          {steps.map((fields, i) => (
            <i key={fields[0]} className={step >= i ? 'filled' : ''} />
          ))}
        </div>
        {step === 0 && (
          <>
            <fieldset>
              <legend>Which services do you need?</legend>
              {services.map((s) => (
                <label key={s.slug}>
                  <input type="checkbox" {...register('services')} value={s.name} />
                  {s.name}
                </label>
              ))}
            </fieldset>
            <label>
              Estimated budget
              <input
                {...register('budget')}
                placeholder="Amount and currency, or undecided"
                maxLength={120}
              />
            </label>
            <Controller
              name="timeline"
              control={control}
              render={({ field }) => (
                <Timeline trigger={field.ref} value={field.value} onChange={field.onChange} />
              )}
            />
          </>
        )}
        {step === 1 && (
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
              <input autoComplete="email" type="email" {...register('email')} maxLength={254} />
            </label>
            <label>
              Phone (optional)
              <input type="tel" autoComplete="tel" {...register('phone')} maxLength={32} />
            </label>
          </>
        )}
        {step === 2 && (
          <>
            <label>
              Project description
              <textarea rows={6} {...register('description')} maxLength={3000} />
            </label>
            <input hidden tabIndex={-1} autoComplete="off" {...register('website')} />
            <label>
              <input type="checkbox" {...register('consent')} />I agree to Cloud Core using these
              details to respond to my enquiry.
            </label>
            <a className="secondary" href="/privacy-policy" target="_blank">
              Privacy policy
            </a>
          </>
        )}
        <p role="alert" id="brief-error">
          {error}
        </p>
        {step < 3 && (
          <div className="actions">
            {step > 0 && (
              <button type="button" disabled={isSubmitting} onClick={() => change(step - 1)}>
                Back
              </button>
            )}
            <button type="submit" className="btn" disabled={isSubmitting}>
              {step < 2 ? 'Continue' : isSubmitting ? 'Sending…' : 'Send enquiry'}
            </button>
          </div>
        )}
      </form>
    </section>
  )
}
