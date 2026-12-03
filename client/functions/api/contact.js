// Cloudflare Pages version of the contact form (server/index.js is for local use).
// Needs GMAIL_USER and GMAIL_APP_PASSWORD set in the Cloudflare Pages project.
import { WorkerMailer } from 'worker-mailer'

const EMAIL_ERROR = 'Could not send your message. Please email me directly instead.'
const json = (body, status) => Response.json(body, { status })
const isEmail = (value) => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value)

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin')
  if (origin && origin !== new URL(request.url).origin) return json({ error: EMAIL_ERROR }, 403)

  const body = await request.json().catch(() => null)
  // Keep the name on one line so it can't add extra email headers
  const name = String(body?.name || '').replace(/[\p{Cc}<>"]/gu, ' ').trim()
  const email = String(body?.email || '').trim()
  const subject = String(body?.subject || '').replace(/\p{Cc}/gu, ' ').trim()
  const message = String(body?.message || '').trim()

  // Hidden field that only bots fill in: pretend it worked, send nothing
  if (body?.website) return json({ ok: true }, 201)

  if (!name || !email || !message) return json({ error: 'Please fill in all fields.' }, 400)
  if (!isEmail(email)) return json({ error: 'Please enter a valid email address.' }, 400)
  if (name.length > 100 || email.length > 200 || subject.length > 150 || message.length > 5000) {
    return json({ error: 'Message is too long.' }, 400)
  }

  const user = env.GMAIL_USER
  const password = (env.GMAIL_APP_PASSWORD || '').split(' ').join('')
  if (!user || !password) {
    console.error('Email not sent: set GMAIL_USER and GMAIL_APP_PASSWORD')
    return json({ error: EMAIL_ERROR }, 503)
  }

  try {
    await WorkerMailer.send(
      {
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        startTls: false,
        credentials: { username: user, password },
        authType: 'plain',
        socketTimeoutMs: 15000,
        responseTimeoutMs: 15000,
      },
      {
        from: { name: 'Portfolio contact form', email: user },
        to: env.CONTACT_TO || user,
        reply: { name, email },
        subject: subject ? `Portfolio: ${subject}` : `Portfolio message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
      },
    )
    return json({ ok: true }, 201)
  } catch (err) {
    console.error('Email not sent:', err.message)
    return json({ error: EMAIL_ERROR }, 502)
  }
}
