import { useEffect, useRef, useState } from 'react'
import Background from './Background.jsx'
import {
  profile, interests, experience, upworkProjects, research, skills, education, languages,
} from './data.js'

const YEAR = new Date().getFullYear()
const NAV = ['about', 'education', 'experience', 'skills', 'projects']

// Adds "in" to every .reveal element the first time it scrolls into view.
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.1 })
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function Progress() {
  const ref = useRef(null)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      ref.current.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <div ref={ref} className="progress" />
}

const Icon = ({ name }) => <i className={name} aria-hidden="true" />

function Socials() {
  return (
    <div className="socials">
      <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon name="fa-brands fa-linkedin" /></a>
      <a href={profile.upwork} target="_blank" rel="noreferrer" aria-label="Upwork"><Icon name="fa-brands fa-upwork" /></a>
      <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon name="fa-brands fa-github" /></a>
    </div>
  )
}

function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <Socials />
        <a href="#home" className="brand">{profile.name}</a>
        <a href="#contact" className="touch"><Icon name="fa-regular fa-envelope" /><span>Get in touch</span></a>
      </div>
    </header>
  )
}

// Tilts toward the pointer, with a soft highlight that follows it.
function Avatar() {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    const s = ref.current.style
    s.setProperty('--rx', `${(0.5 - y) * 28}deg`)
    s.setProperty('--ry', `${(x - 0.5) * 28}deg`)
    s.setProperty('--mx', `${x * 100}%`)
    s.setProperty('--my', `${y * 100}%`)
  }
  const leave = () => {
    ref.current.style.setProperty('--rx', '0deg')
    ref.current.style.setProperty('--ry', '0deg')
  }
  return (
    <div className="avatar" ref={ref} onMouseMove={move} onMouseLeave={leave}>
      <div className="avatar-glow" />
      <div className="avatar-card">
        <div className="avatar-photo"><img src="/fariha-cutout.png" alt={profile.name} width="500" height="500" /></div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="rings" aria-hidden="true"><div /><div /><div /></div>
      <div className="hero-inner">
        <Avatar />
        <h1>{profile.name}</h1>
        <p className="role">{profile.roles.slice(0, 3).join(' | ')}</p>
        <nav aria-label="Sections">
          {NAV.map((id) => <a key={id} href={`#${id}`}>{id}</a>)}
        </nav>
        <a href="#projects" className="pill-btn"><Icon name="fa-solid fa-flask" />View my work</a>
        <a href="#about" className="down" aria-label="Scroll to About"><Icon name="fa-solid fa-chevron-down" /></a>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="alt">
      <div className="wrap about-grid">
        <div className="frame-wrap reveal from-left">
          <div className="frame card"><div><img src="/fariha.jpg" alt={`${profile.name} outdoors in the mountains`} width="960" height="1152" /></div></div>
        </div>
        <div className="reveal from-right">
          <h2>About</h2>
          <p className="headline">From web development to agentic AI</p>
          <div className="prose">
            <p>
              With 3+ years of experience in software development, the journey began with full stack web
              applications in React, Node.js and Express: building responsive interfaces, designing APIs
              and connecting databases. That foundation has since grown into AI engineering, machine
              learning, climate-focused deep learning and cybersecurity research.
            </p>
            <p>
              As an AI Engineer, the goal is simple: understand a real problem, work closely with the
              people facing it, and turn it into software that works. That means handling the whole path,
              from idea and architecture to integration, deployment and improvement.
            </p>
            <p>
              The focus today is agentic AI and automation: autonomous agents that build, monitor and
              improve data and ML pipelines, so teams spend less time on repetitive work and more on
              decisions that matter.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Section({ id, title, subtitle, alt, children }) {
  return (
    <section id={id} className={alt ? 'alt' : ''}>
      <div className="wrap">
        <div className="section-head reveal">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {children}
      </div>
    </section>
  )
}

const delay = (i) => ({ '--delay': `${i * 0.1}s` })

function Education() {
  const items = education.map((e) => (
    { icon: 'fa-solid fa-graduation-cap', title: e.degree, place: e.school, label: e.place, date: e.period }
  ))
  return (
    <Section id="education" title="Education" subtitle="Degrees and languages">
      <div className="edu-list">
        {items.map((e, i) => (
          <div key={e.title} className="reveal" style={delay(i)}>
            <article className="card edu">
              <span className="edu-icon"><Icon name={e.icon} /></span>
              <div>
                <div className="meta"><b>{e.label}</b><span>{e.date}</span></div>
                <h3>{e.title}</h3>
                <p className="org"><Icon name="fa-regular fa-building" />{e.place}</p>
              </div>
            </article>
          </div>
        ))}
        <div className="reveal" style={delay(items.length)}>
          <article className="card edu">
            <span className="edu-icon"><Icon name="fa-solid fa-language" /></span>
            <div>
              <h3>Languages</h3>
              <div className="tags">
                {languages.map((l) => <span key={l.name}>{l.name}: {l.level === 100 ? 'Native' : 'Fluent'}</span>)}
              </div>
            </div>
          </article>
        </div>
      </div>
    </Section>
  )
}

function Experience() {
  return (
    <Section id="experience" title="Experience" subtitle="Where I've worked" alt>
      <div className="two-col">
        {experience.map((job, i) => (
          <div key={job.company} className="reveal" style={delay(i % 2)}>
            <article className="card job">
              <div className="meta ruled"><b>{job.place}</b><span>{job.period}</span></div>
              <h3>{job.role}</h3>
              <p className="org"><Icon name="fa-regular fa-building" />{job.company}</p>
              <ul className="bullets">{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          </div>
        ))}
      </div>
    </Section>
  )
}

// Icon and colour for each skill; anything not listed gets a neutral dot.
const SKILL_ICONS = {
  'React.js': 'devicon-react-original colored',
  'Node.js': 'devicon-nodejs-plain colored',
  Express: 'devicon-express-original',
  'RESTful APIs': 'fa-solid fa-network-wired blue',
  MongoDB: 'devicon-mongodb-plain colored',
  'Tailwind CSS': 'devicon-tailwindcss-original colored',
  'Git & GitHub': 'devicon-git-plain colored',
  GitLab: 'devicon-gitlab-plain colored',
  Docker: 'devicon-docker-plain colored',
  'Testing & QA': 'fa-solid fa-list-check green',
  Python: 'devicon-python-plain colored',
  'Machine Learning': 'fa-solid fa-chart-line blue',
  'Deep Learning': 'fa-solid fa-brain violet',
  'n8n Workflows': 'fa-solid fa-diagram-project rose',
  'Automated Data Pipelines': 'fa-solid fa-database blue',
  'Prompt Engineering': 'fa-solid fa-terminal green',
  'Data Analysis': 'fa-solid fa-chart-pie rose',
  'Feature Engineering': 'fa-solid fa-sliders amber',
  'Next.js': 'devicon-nextjs-plain',
  JavaScript: 'devicon-javascript-plain colored',
  HTML5: 'devicon-html5-plain colored',
  CSS3: 'devicon-css3-plain colored',
  'Authentication & RBAC': 'fa-solid fa-user-lock violet',
  PostgreSQL: 'devicon-postgresql-plain colored',
  'Responsive Design': 'fa-solid fa-mobile-screen rose',
  'API Integration': 'fa-solid fa-plug amber',
  'Agentic AI': 'fa-solid fa-robot green',
  'Multi-Agent Systems': 'fa-solid fa-circle-nodes blue',
  'AI Workflow Automation': 'fa-solid fa-gears amber',
  'Vibe Coding': 'fa-solid fa-wand-magic-sparkles violet',
  XGBoost: 'fa-solid fa-tree green',
  'CNN & LSTM': 'fa-solid fa-layer-group rose',
  'Data Preprocessing': 'fa-solid fa-filter blue',
  'Project Management': 'fa-solid fa-clipboard-list violet',
  Trello: 'devicon-trello-plain colored',
  'Remote Teamwork': 'fa-solid fa-people-group blue',
  'Time Management': 'fa-regular fa-clock amber',
  'Problem Solving': 'fa-solid fa-puzzle-piece green',
  'Fast Learner': 'fa-solid fa-bolt amber',
}
const GROUP_ICONS = ['fa-solid fa-code', 'fa-solid fa-brain', 'fa-solid fa-people-group']
const INTEREST_ICONS = ['fa-solid fa-database blue', 'fa-solid fa-robot green', 'fa-solid fa-gears amber', 'fa-solid fa-arrows-rotate violet']

function Skills() {
  return (
    <Section id="skills" title="Skills" subtitle="What I build with and what I study" alt>
      <div className="groups">
        {skills.map((group, g) => (
          <div key={group.title} className="reveal">
            <h3 className="group-title"><Icon name={GROUP_ICONS[g]} />{group.title}</h3>
            <ul className="tiles">
              {group.items.map((item) => (
                <li key={item} className="card tile"><Icon name={SKILL_ICONS[item] ?? 'fa-solid fa-circle'} /><span>{item}</span></li>
              ))}
            </ul>
          </div>
        ))}
        <div className="reveal">
          <h3 className="group-title"><Icon name="fa-solid fa-microscope" />Research interests</h3>
          <ul className="tiles wide">
            {interests.map((it, i) => (
              <li key={it.title} className="card tile"><Icon name={INTEREST_ICONS[i]} /><span>{it.title}</span><small>{it.text}</small></li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

const Metrics = ({ items }) => <ul className="metrics">{items.map((m) => <li key={m}>{m}</li>)}</ul>
const Tags = ({ items }) => <div className="tags">{items.map((t) => <span key={t}>{t}</span>)}</div>

function Projects() {
  const [first, ...rest] = research
  return (
    <Section id="projects" title="Projects" subtitle="Upwork projects, and research in climate AI and cybersecurity">
      <h3 className="projects-title reveal">Upwork projects</h3>
      <div className="two-col group">
        {upworkProjects.map((p, i) => (
          <div key={p.title} className="reveal" style={delay(i)}>
            <article className="card project">
              <p className="meta"><b>{p.status}</b><span>{p.period}</span></p>
              <h3>{p.title}</h3>
              {p.text && <p>{p.text}</p>}
              <a className="project-link" href={profile.upwork} target="_blank" rel="noreferrer"><Icon name="fa-brands fa-upwork" />View Upwork profile</a>
            </article>
          </div>
        ))}
      </div>
      <h3 className="projects-title reveal">Research</h3>
      <div className="reveal">
        <article className="card flagship">
          <div className="ruled"><span className="badge">{first.tag}</span></div>
          <h3>{first.title}</h3>
          <p>{first.text}</p>
          <Metrics items={first.metrics} />
          <Tags items={first.stack} />
        </article>
      </div>
      <div className="two-col">
        {rest.map((r, i) => (
          <div key={r.title} className="reveal" style={delay(i)}>
            <article className="card project">
              <p className="meta"><b>{r.tag}</b></p>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <ul className="checks">{r.metrics.map((m) => <li key={m}><Icon name="fa-solid fa-check" />{m}</li>)}</ul>
              <Tags items={r.stack} />
            </article>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Contact() {
  const empty = { name: '', email: '', subject: '', message: '', website: '' }
  const [form, setForm] = useState(empty)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [sending, setSending] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    setStatus({ type: '', text: '' })
    try {
      // The server stores name, email and message, so the subject goes on top of the message.
      const { subject, message, ...rest } = form
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rest, message: `Subject: ${subject}\n\n${message}` }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not send your message. Please email me directly instead.')
      setStatus({ type: 'ok', text: "Message sent! I'll get back to you soon." })
      setForm(empty)
    } catch (err) {
      setStatus({
        type: 'err',
        text: err.message === 'Failed to fetch' ? 'Could not reach the server. Is it running?' : err.message,
      })
    } finally {
      setSending(false)
    }
  }

  const field = (name, max, type = 'text') => (
    <input name={name} type={type} aria-label={name} placeholder={name[0].toUpperCase() + name.slice(1)}
      value={form[name]} onChange={update} required maxLength={max} />
  )

  return (
    <section id="contact">
      <div className="wrap">
        <div className="section-head reveal">
          <h2>Contact</h2>
          <p className="headline">Open to AI roles, research and freelance work</p>
          <div className="details">
            <a href={`mailto:${profile.email}`}><Icon name="fa-solid fa-envelope" />{profile.email}</a>
            <span><Icon name="fa-solid fa-location-dot" />{profile.location}</span>
            <a href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="fa-brands fa-linkedin" />LinkedIn</a>
            <a href={profile.upwork} target="_blank" rel="noreferrer"><Icon name="fa-brands fa-upwork" />Upwork</a>
            <a href={profile.github} target="_blank" rel="noreferrer"><Icon name="fa-brands fa-github" />GitHub</a>
          </div>
        </div>
        <form className="form reveal" onSubmit={submit}>
          {/* Spam trap: hidden from people, filled in by bots */}
          <input name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
          {field('name', 100)}
          {field('email', 200, 'email')}
          {field('subject', 150)}
          <textarea name="message" aria-label="message" placeholder="Message" rows={5} value={form.message} onChange={update} required maxLength={4800} />
          <p className={`status ${status.type}`} role="status">{status.text}</p>
          <button disabled={sending}>{sending ? 'Sending…' : 'Submit'}</button>
        </form>
      </div>
    </section>
  )
}

export default function App() {
  useReveal()
  return (
    <>
      <Background />
      <Progress />
      <Header />
      <main>
        <Hero />
        <About />
        <Education />
        <Experience />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <footer>
        <div className="wrap">
          <p className="copyright"><Icon name="fa-regular fa-copyright" /><span>Copyright {YEAR} {profile.name}. All rights reserved.</span></p>
          <Socials />
        </div>
      </footer>
    </>
  )
}
