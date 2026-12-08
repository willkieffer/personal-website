import { useEffect, useState } from 'react'
import { aiTools } from './skills'

const ORIGINAL_PDF = 'https://personalwebsiteresume.blob.core.windows.net/resume/Resume%20-%20William%20Kieffer.pdf'

function ResumeDownload() {
  const [href, setHref] = useState(ORIGINAL_PDF)

  useEffect(() => {
    const controller = new AbortController()
    let objectUrl: string | undefined

    async function prepareDownload() {
      try {
        const response = await fetch(ORIGINAL_PDF, { signal: controller.signal })
        if (!response.ok) return
        const pdf = await response.blob()
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(pdf)
        setHref(objectUrl)
      } catch {
        // The direct PDF link remains available if the browser cannot prepare a download.
      }
    }

    void prepareDownload()
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [])

  return (
    <a href={href} download="William Kieffer Resume.pdf" target="_blank" rel="noopener noreferrer"
      className="mt-5 inline-flex rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-cyan-100 print:hidden">
      Download résumé (PDF)
    </a>
  )
}

const experience = [
  {
    company: 'Alderfall',
    role: 'Founder',
    period: 'October 2026 – present',
    points: [
      'Design and build custom systems for full business automation, covering customer service, operations, finance, and reporting.',
      'Built Alderfall’s own operations software, which went live in December 2026 and connects customer records, service agreements, projects, and billing.',
    ],
  },
  {
    company: 'Expressive Lighting',
    role: 'Chief Technology Officer',
    period: 'Joined July 2024',
    points: [
      'Managed lighting projects from quotation through delivery before taking on technology leadership and hands-on engineering.',
      'Built desktop tools for estimating and project management, including line-item editing, quote approvals, PDF and Excel exports, and shared project files.',
    ],
  },
  {
    company: 'Parkday',
    role: 'Software Engineering Intern',
    period: 'June – August 2023',
    points: [
      'Built tools for customers and staff in React. Reworked SQL queries to cut query times by at least 25% for the client dashboard and 50% for internal tools.',
    ],
  },
  {
    company: 'echo3D',
    role: 'Software Development Intern',
    period: 'January – April 2023',
    points: [
      'Built a Unity application for working with 3D functions and a Python service that converted those functions into models for cloud upload.',
    ],
  },
]

const Resume = () => (
  <article className="resume-sheet mx-auto max-w-4xl px-5 py-10 lg:px-8">
    <header className="resume-intro">
      <h1 className="text-4xl font-semibold text-white">William Kieffer</h1>
      <p className="mt-2 text-xl text-emerald-200 print:hidden">Founder, Alderfall</p>
      <p className="resume-contact mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-300">
        <span>New York, NY</span>
        <a href="mailto:william@alderfall.co">william@alderfall.co</a>
        <a href="https://www.williamkieffer.works/">williamkieffer.works</a>
        <a href="https://github.com/willkieffer">GitHub<span className="hidden print:inline">: willkieffer</span></a>
        <a href="https://www.linkedin.com/in/williamkieffer24/">LinkedIn<span className="hidden print:inline">: williamkieffer24</span></a>
      </p>
      <ResumeDownload />
    </header>
    <section className="resume-section resume-summary hidden print:block">
      <h2>Summary</h2>
      <p>I founded Alderfall, a full business automation company. I bring a background in project management and
        software engineering to designing, building, and supporting the systems a company uses every day.</p>
    </section>
    <section className="resume-section resume-experience">
      <h2>Experience</h2>
      {experience.map(({ company, role, period, points }) => (
        <section key={company} className="resume-entry">
          <div className="resume-line">
            <h3><span className="resume-print-role hidden print:inline">{role} | </span>{company}</h3>
            <span className="resume-date">{period}</span>
          </div>
          <p className="resume-role print:hidden">{role}</p>
          <ul className="list-disc space-y-1 pl-5">
            {points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </section>
      ))}
    </section>
    <section className="resume-section resume-education">
      <h2>Education</h2>
      <div className="resume-line">
        <h3>Columbia College, Columbia University</h3>
        <span className="resume-date">September 2020 – May 2024</span>
      </div>
      <p>Bachelor of Arts in Computer Science (Intelligent Systems)</p>
    </section>
    <section className="resume-section resume-projects">
      <h2>Personal projects</h2>
      <p><strong>Poke</strong> · Built a health and fitness tracker for comparing personal experiments with observations over time.</p>
      <p><strong>Verde Financial</strong> · Built a Flutter app for budgeting and debt planning with Plaid, a TypeScript GraphQL API, and SQL on Azure.</p>
      <p><strong>Pulse Health Assistant</strong> · Released a Flutter app on iOS for planning meals, creating recipes with AI, and generating grocery lists.</p>
    </section>
    <section className="resume-section resume-skills">
      <h2>Technical skills</h2>
      <p><strong>AI tools</strong> · {aiTools.join(', ')}</p>
      <p><strong>Engineering</strong> · TypeScript, React, Electron, Node.js, GraphQL, Python, SQL, Flutter, AWS, Azure, Microsoft Graph</p>
    </section>
  </article>
)

export default Resume
