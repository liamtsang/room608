'use client'

import { useActionState } from 'react'
import { submitContact, type ContactFormState } from '../about/actions'

const initialState: ContactFormState = { status: 'idle' }

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContact, initialState)

  if (state.status === 'success') {
    return (
      <section className="card card--prose">
        <div className='card__header'>
          <h1 className="m-0 font-normal">-contact</h1>
        </div>
        <div className="card__body">
          <p>Thanks — your message has been sent.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="card card--kv">
      <div className='card__header'>
        <h1 className="m-0 font-normal">-contact</h1>
      </div>
      <form action={formAction}>
        <div className="card__body">
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <label htmlFor="contact-name" className="card__key">
            Name
          </label>
          <div className="card__val">
            <input id="contact-name" type="text" name="name" />
            {state.fieldErrors?.name && (
              <p className="t-caption text-red-800 bg-none">{state.fieldErrors.name}</p>
            )}
          </div>

          <label htmlFor="contact-email" className="card__key">
            Email
          </label>
          <div className="card__val">
            <input id="contact-email" type="email" name="email" />
            {state.fieldErrors?.email && (
              <p className="t-caption text-red-800 bg-none">{state.fieldErrors.email}</p>
            )}
          </div>

          <label htmlFor="contact-message" className="card__key">
            Message
          </label>
          <div className="card__val">
            <textarea id="contact-message" name="message" rows={5} />
            {state.fieldErrors?.message && (
              <p className="t-caption text-red-800 bg-none">{state.fieldErrors.message}</p>
            )}
          </div>
        </div>

        <div className="card__footer">
          {state.status === 'error' && state.message && (
            <p className="t-caption text-red-800 bg-none">{state.message}</p>
          )}
          <button type="submit" disabled={isPending} className="card--action">
            {isPending ? 'Sending…' : 'Send'}
          </button>
        </div>
      </form>
    </section>
  )
}
