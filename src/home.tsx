import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import alderfallLogo from './assets/alderfall-logo.png'
import headshot from './assets/william-kieffer.webp'
import pokeMark from './assets/poke-mark.svg'
import pulseLogo from './assets/pulseLogo.png'
import shoreweekBeach from './assets/shoreweek.jpg'
import verdeLogo from './assets/verdeLogo.png'
import { aiTools } from './skills'
import ReactMarkdown from 'react-markdown'
import Masonry from '@mui/lab/Masonry'
import { Archive, ArrowSquareOut, GitBranch, Lock, X } from '@phosphor-icons/react'

type Project = {
  id: number
  name: string
  description: string | null
  url: string
  private: boolean
  archived: boolean
  fork: boolean
  updated_at: string
  html_url: string
  owner: {
    login: string
  }
}

const GITHUB_REPOS_URL = 'https://api.github.com/users/willkieffer/repos?per_page=100&sort=updated'
const personalProjects = [
  {
    name: 'Poke',
    category: 'Personal health experiments',
    logo: pokeMark,
    color: 'border-blue-300/20 bg-blue-400/[0.06]',
    description:
      'I built Poke to compare a plan with what actually happened. It lined up workouts, meals, supplements, and daily observations on one timeline. Its charts showed how much data supported a pattern and how uncertain the estimate was.',
  },
  {
    name: 'Verde Financial',
    category: 'Personal finance',
    logo: verdeLogo,
    color: 'border-emerald-300/20 bg-emerald-300/[0.06]',
    description:
      'Verde brought linked accounts, budgets, and recurring charges into one view. I built a debt planner that used balances, payment dates, and the money left after expenses to show how a repayment plan could play out over time.',
  },
  {
    name: 'Pulse Health Assistant',
    category: 'Meal planning and activity',
    logo: pulseLogo,
    color: 'border-amber-200/20 bg-amber-100/[0.06]',
    description:
      'I built Pulse in Flutter and released it on iOS. Someone planning a week of meals could create a recipe with AI, add it to their plan, and turn the ingredients into a grocery list. The app also let people log activity and share recipes with friends.',
  },
]

const capabilitiesAndStack = [
  'Technology leadership',
  'Workflow analysis',
  'Product strategy',
  'TypeScript',
  'React',
  'Electron',
  'GraphQL',
  'SQL',
  'Apollo',
  'AWS',
  'Serverless',
  'DynamoDB',
  'S3',
  'Cognito',
  'Lambda',
  'PDF/Excel generation',
  'Native Windows APIs',
  'Microsoft Graph',
  'Sentry',
]

const alderfallDemos = [
  {
    name: 'Juniper Table',
    description:
      'A produce invoice comes in $82 higher than expected. See how the restaurant catches the error, gets a corrected invoice, and matches the payment to its bank record.',
    href: 'https://alderfall.co/assets/demos/juniper-table.html',
    action: 'View restaurant demo',
  },
  {
    name: 'Willow Dental',
    description:
      'An email about an after-work cleaning becomes an appointment. See how the practice keeps the patient’s request, the booking, and the confirmation together.',
    href: 'https://alderfall.co/assets/demos/willow-dental.html',
    action: 'View dental practice demo',
  },
]

const isAbortError = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

const sortByUpdated = (a: Project, b: Project) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()

const Home = () => {
  const [markdownFile, setMarkdownFile] = useState<string | null>(null)
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState<string | null>(null)
  const [readmeLoading, setReadmeLoading] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchProjects = async () => {
      setProjectsLoading(true)
      setProjectsError(null)

      try {
        const response = await fetch(GITHUB_REPOS_URL, { signal: controller.signal })
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`)

        const result = await response.json()
        if (!Array.isArray(result)) throw new Error('GitHub response was not a project list')

        setProjects(result as Project[])
      } catch (error) {
        if (!isAbortError(error)) {
          setProjectsError('There was a problem fetching public projects from GitHub.')
        }
      } finally {
        if (!controller.signal.aborted) setProjectsLoading(false)
      }
    }

    fetchProjects()

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!activeProject) {
      setMarkdownFile(null)
      setReadmeLoading(false)
      return
    }

    const controller = new AbortController()

    const fetchReadMe = async () => {
      setMarkdownFile(null)
      setReadmeLoading(true)

      try {
        const response = await fetch(`${activeProject.url}/readme`, { signal: controller.signal })
        if (!response.ok) throw new Error('No README')

        const readme = (await response.json()) as { download_url?: string }
        if (!readme.download_url) throw new Error('README download URL missing')

        const download = await fetch(readme.download_url, { signal: controller.signal })
        if (!download.ok) throw new Error('README download failed')

        setMarkdownFile(await download.text())
      } catch (error) {
        if (!isAbortError(error)) {
          setMarkdownFile(null)
        }
      } finally {
        if (!controller.signal.aborted) setReadmeLoading(false)
      }
    }

    fetchReadMe()

    return () => controller.abort()
  }, [activeProject])

  const ownedProjects = projects.filter((project) => project.owner.login === 'willkieffer').sort(sortByUpdated)
  const contributedProjects = projects.filter((project) => project.owner.login !== 'willkieffer').sort(sortByUpdated)

  const renderProjectCard = (project: Project) => {
    const flags = [
      project.archived ? { label: 'Archived', icon: Archive } : null,
      project.private ? { label: 'Private', icon: Lock } : null,
      project.fork ? { label: 'Fork', icon: GitBranch } : null,
    ].filter(Boolean) as { label: string; icon: typeof Archive }[]

    return (
      <article
        key={project.id}
        className="group flex flex-col rounded-md border border-white/10 bg-zinc-950/50 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.22)] transition-colors hover:border-cyan-300/35 hover:bg-zinc-900/80"
      >
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            disabled={project.private}
            className="min-w-0 flex-1 select-none text-left disabled:cursor-not-allowed disabled:opacity-70"
            onClick={() => setActiveProject(project.private ? null : project)}
          >
            <div className="break-words text-base font-semibold text-white transition-colors group-hover:text-cyan-100">
              {project.name}
            </div>
            {!project.archived ? (
              <div className="mt-1 text-xs uppercase tracking-[0.18em] text-zinc-500">
                Updated {new Date(project.updated_at).toLocaleDateString()}
              </div>
            ) : null}
          </button>
          {!project.private ? (
            <a
              href={project.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-white/10 text-zinc-400 transition-colors hover:border-cyan-300/50 hover:text-cyan-100"
              aria-label={`Open ${project.name} on GitHub`}
              title="Open on GitHub"
            >
              <ArrowSquareOut size={18} aria-hidden />
            </a>
          ) : null}
        </div>
        <p className="mt-3 text-sm leading-6 text-zinc-300">{project.description ?? 'No description provided'}</p>
        {flags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Project flags">
            {flags.map(({ label, icon: Icon }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-xs text-amber-100"
              >
                <Icon size={14} weight="duotone" aria-hidden />
                {label}
              </span>
            ))}
          </div>
        ) : null}
      </article>
    )
  }

  return (
    <>
      {activeProject ? (
        <>
          <div
            onClick={() => setActiveProject(null)}
            className="fixed left-0 top-0 z-40 h-screen w-screen bg-black/70 backdrop-blur-sm"
            aria-hidden
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            className="fixed left-1/2 top-1/2 z-50 max-h-[82vh] w-[92vw] max-w-3xl overflow-y-auto rounded-md border border-white/10 bg-zinc-950 p-5 shadow-2xl"
            style={{ transform: 'translate(-50%, -50%)' }}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-md border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:text-white"
              aria-label="Close project details"
            >
              <X size={18} aria-hidden />
            </button>
            <div className="flex flex-col gap-4 pr-10">
              <div id="project-dialog-title" className="text-2xl font-semibold text-white">
                {activeProject.name}
              </div>
              {activeProject.archived ? (
                <div className="w-fit rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-sm text-amber-100">
                  Archived
                </div>
              ) : (
                <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">
                  Last active {new Date(activeProject.updated_at).toLocaleDateString()}
                </div>
              )}
              <p className="text-zinc-300">{activeProject.description ?? 'No description provided'}</p>
              <a
                href={activeProject.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center justify-center gap-2 rounded-md border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 transition-colors hover:bg-cyan-300/15"
              >
                View project on GitHub
                <ArrowSquareOut size={18} aria-hidden />
              </a>
              {readmeLoading ? (
                <div className="text-zinc-400">Loading README...</div>
              ) : markdownFile ? (
                <div className="markdown-body">
                  <div className="mb-3 text-sm uppercase tracking-[0.18em] text-zinc-500">README.md</div>
                  <ReactMarkdown>{markdownFile}</ReactMarkdown>
                </div>
              ) : (
                <div className="text-zinc-400">Could not locate README</div>
              )}
            </div>
          </section>
        </>
      ) : null}

      <section className="mx-auto grid w-full max-w-7xl gap-10 overflow-hidden px-5 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:py-16">
        <div className="hero-copy w-full min-w-0">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-200">Founder of Alderfall</p>
          <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
            Full business automation
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300 sm:text-lg sm:leading-8">
            I founded Alderfall to build custom systems that automate a company’s day-to-day operations. That work
            spans the whole business, from how it serves customers to how it schedules work and manages its finances.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#alderfall-work"
              className="inline-flex items-center justify-center rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-100"
            >
              See my work
            </a>
            <Link
              to="/resume"
              className="inline-flex items-center justify-center rounded-md border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-cyan-300/50 hover:text-cyan-100"
            >
              View résumé
            </Link>
            <a
              href="mailto:william@alderfall.co"
              className="inline-flex items-center justify-center px-2 py-2.5 text-sm font-medium text-emerald-100 underline underline-offset-4"
            >
              Get in touch
            </a>
          </div>
        </div>
        <div className="hero-portrait mx-auto flex min-w-0 flex-col items-center gap-4 lg:items-end">
          <div className="relative flex justify-center">
            <div className="absolute inset-x-6 bottom-0 top-10 rounded-md border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]" />
            <img
              src={headshot}
              title="Headshot"
              id="headshot"
              alt="William Kieffer headshot"
              className="relative aspect-square w-64 rounded-md border border-white/15 object-cover shadow-[0_28px_80px_rgba(0,0,0,0.45)] sm:w-80"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.025]">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <section id="alderfall-work" aria-labelledby="alderfall-title" className="scroll-mt-52 sm:scroll-mt-36">
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
              <div className="flex items-center gap-3 self-start">
                <img src={alderfallLogo} alt="" className="h-12 w-12 shrink-0 sm:h-16 sm:w-16" />
                <div>
                  <h2 id="alderfall-title" className="text-2xl font-semibold text-white sm:text-3xl xl:text-4xl">
                    My work at Alderfall
                  </h2>
                  <a
                    href="https://alderfall.co/"
                    className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-emerald-100 underline underline-offset-4"
                  >
                    alderfall.co <ArrowSquareOut size={16} aria-hidden />
                  </a>
                </div>
              </div>
              <div className="max-w-2xl space-y-4 leading-7 text-zinc-300">
                <p>
                  I map out how the business operates, design the system as a whole, and build it in stages. That
                  way, a change in one place can set the next part of the business in motion automatically.
                </p>
                <p>
                  In December 2026, Alderfall’s own operations software went live. I built it to connect our
                  customer records, service agreements, projects, and billing in one system.
                </p>
              </div>
            </div>

            <article
              id="shoreweek"
              className="mt-10 grid scroll-mt-52 items-center gap-5 sm:scroll-mt-36 md:grid-cols-[0.8fr_1.2fr] lg:gap-12"
            >
              <img
                src={shoreweekBeach}
                alt=""
                width={1922}
                height={818}
                loading="lazy"
                className="w-full rounded-md object-cover md:h-full"
              />
              <div className="max-w-2xl">
                <h3 className="text-xl font-semibold text-white">Shoreweek</h3>
                <p className="mt-2 leading-7 text-zinc-300">
                  I’m building Shoreweek to help people share a beach house on Fire Island. The preview shows how
                  the cost per person changes as friends join a trip and how owners can offer a few nights between
                  summer shares.
                </p>
                <a
                  href="https://shoreweek.williamkieffer.works/"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-100 underline underline-offset-4"
                >
                  Explore the Shoreweek preview <ArrowSquareOut size={16} aria-hidden />
                </a>
              </div>
            </article>

            <div className="mt-10">
              <h3 className="text-xl font-semibold text-white">Automation demos</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Explore a day-to-day task at a fictional restaurant or dental practice.
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {alderfallDemos.map((demo) => (
                  <article key={demo.name} className="flex flex-col rounded-md border border-emerald-300/20 bg-emerald-300/[0.04] p-5">
                    <h4 className="text-lg font-semibold text-white">{demo.name}</h4>
                    <p className="mb-4 mt-2 flex-1 leading-7 text-zinc-300">{demo.description}</p>
                    <a href={demo.href} className="inline-flex w-fit items-center gap-2 text-sm font-medium text-emerald-100 underline underline-offset-4">
                      {demo.action} <ArrowSquareOut size={16} aria-hidden />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section aria-labelledby="personal-projects-title" className="mt-12 border-t border-white/10 pt-10">
            <h2 id="personal-projects-title" className="text-2xl font-semibold text-white">Personal projects</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {personalProjects.map(({ name, category, logo, color, description }) => (
                <article key={name} className={`rounded-md border p-5 ${color}`}>
                  <div className="flex items-center gap-4">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-md bg-white p-2">
                      <img src={logo} alt="" className="max-h-10 object-contain" />
                    </span>
                    <div>
                      <p className="text-sm text-zinc-400">{category}</p>
                      <h3 className="mt-1 text-xl font-semibold text-white">{name}</h3>
                    </div>
                  </div>
                  <p className="mt-4 leading-7 text-zinc-300">{description}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-cyan-200">Toolkit</div>
            <h2 className="mt-2 text-3xl font-semibold text-white">Tools I work with</h2>
            <p className="mt-4 leading-7 text-zinc-400">
              I use AI tools to explore an implementation, review changes, and write tests. Most of the software
              I build is in TypeScript and React, with SQL for business records.
            </p>
          </div>
          <div className="space-y-5">
            {[{ name: 'AI tools', tools: aiTools }, { name: 'Engineering', tools: capabilitiesAndStack }].map((group) => (
              <div key={group.name}>
                <h3 className="mb-2 text-sm font-medium text-zinc-300">{group.name}</h3>
                <ul className="flex flex-wrap gap-2.5">
                  {group.tools.map((tool) => (
                    <li key={tool} className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-zinc-200">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-cyan-200">GitHub</div>
            <h2 className="mt-2 text-3xl font-semibold text-white">Public projects</h2>
          </div>
          <div className="text-sm text-zinc-500">
            {projectsLoading
              ? 'Syncing from GitHub'
              : projectsError
                ? 'GitHub unavailable'
                : `${ownedProjects.length} owned public repos`}
          </div>
        </div>
        {projectsLoading ? (
          <div className="rounded-md border border-white/10 bg-white/[0.035] p-5 text-zinc-300">
            Loading projects from GitHub...
          </div>
        ) : projectsError ? (
          <div className="rounded-md border border-red-300/20 bg-red-500/10 p-5 text-red-100">{projectsError}</div>
        ) : projects.length > 0 ? (
          <>
            <Masonry columns={{ xs: 1, sm: 2, md: 3 }} spacing={2} sx={{ m: 0, width: '100%' }}>
              {ownedProjects.map(renderProjectCard)}
            </Masonry>
            {contributedProjects.length > 0 ? (
              <div className="mt-10">
                <h3 className="mb-4 text-xl font-semibold text-white">Other projects I have contributed to</h3>
                <Masonry columns={{ xs: 1, sm: 2, md: 3 }} spacing={2} sx={{ m: 0, width: '100%' }}>
                  {contributedProjects.map(renderProjectCard)}
                </Masonry>
              </div>
            ) : null}
          </>
        ) : (
          <div className="rounded-md border border-white/10 bg-white/[0.035] p-5 text-zinc-300">
            No public projects found.
          </div>
        )}
      </section>
    </>
  )
}

export default Home
