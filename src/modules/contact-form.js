import { $, $$ } from '../lib/gsap.js'
import FREE_DOMAINS from '../data/free-email-domains.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const isFreeEmail = (v) => {
  const at = v.lastIndexOf('@')
  return at !== -1 && FREE_DOMAINS.has(v.slice(at + 1).trim().toLowerCase().replace(/\.+$/, ''))
}
const MESSAGES = {
  name: 'Please enter your first and last name.',
  email: 'Please enter a valid email address.',
  company: 'Please enter your company name.',
  message: 'Please enter a message.',
}
const FREE_EMAIL_MSG = 'We can’t match personal emails to an account. Please use your business email.'

// Same rules as the live form: required, min/max length, email format, business email, full name.
export function validateField(input) {
  const field = input.closest('[data-validate]')
  if (!field) return null
  const v = input.value
  let reason = null
  field.classList.toggle('is--filled', v.trim() !== '')
  if (input.required && v.trim() === '') reason ??= 'required'
  const min = input.getAttribute('min')
  const max = input.getAttribute('max')
  if (min && v.length < Number(min)) reason ??= 'length'
  if (max && v.length > Number(max)) reason ??= 'length'
  if (input.type === 'email' && !EMAIL.test(v)) reason ??= 'format'
  if (input.type === 'email' && reason === null && isFreeEmail(v)) reason = 'free-email'
  if (input.hasAttribute('data-validate-fullname') && v.trim().split(/\s+/).filter(Boolean).length < 2) reason ??= 'format'
  field.classList.toggle('is--error', reason !== null)
  field.classList.toggle('is--success', reason === null)
  reason === null ? input.removeAttribute('aria-invalid') : input.setAttribute('aria-invalid', 'true')
  return reason
}

function setup(form) {
  const section = form.closest('.contact-form')
  const inputs = $$('[data-validate] input, [data-validate] textarea', form)
  const watched = new Set()
  const submit = $('.contact-form__submit', form)

  const toggles = section ? $$('.contact-form__toggle-btn', section) : []
  toggles.forEach((btn) => btn.addEventListener('click', () => toggles.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))))

  const showError = (msg) => {
    let p = $('.contact-form__error', form)
    if (!p) {
      p = document.createElement('p')
      p.className = 'contact-form__error'
      p.setAttribute('role', 'alert')
      submit?.before(p)
    }
    p.textContent = msg
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    let first = null
    inputs.forEach((input) => {
      const reason = validateField(input)
      if (reason && !first) first = { input, reason }
      if (!watched.has(input)) { watched.add(input); input.addEventListener('input', () => validateField(input)) }
    })
    if (first) {
      first.input.focus()
      return showError(first.reason === 'free-email' ? FREE_EMAIL_MSG : MESSAGES[first.input.name] ?? 'Please complete the highlighted fields.')
    }
    // Replica: there is no backend. Never post to the original site's /api/contact.
    $('.contact-form__error', form)?.remove()
    const main = $('.contact-form__main', section || form.parentElement)
    if (main) main.innerHTML = '<p class="contact-form__success" role="status">Thanks. We will be in touch soon.</p>'
  })
}

export function initContactForm() {
  $$('form[data-form-validate]').forEach(setup)
}
