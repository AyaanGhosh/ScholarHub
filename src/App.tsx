import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Award,
  Bell,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  GraduationCap,
  Globe,
  ListChecks,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  UserRound,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

/* ==================================================================
   Types & sample data
   NOTE: All listings below are illustrative sample data for this
   front-end preview. Deadlines are generated relative to today's date
   so the tracker always looks current. Verify details on each
   programme's official site before applying.
================================================================== */

type OppType = "scholarship" | "hackathon" | "internship";
type TypeFilter = OppType | "all";

interface RawOpportunity {
  id: string;
  type: OppType;
  title: string;
  org: string;
  location: string;
  reward: string;
  blurb: string;
  tags: string[];
  closesInDays: number;
}

interface Opportunity extends Omit<RawOpportunity, "closesInDays"> {
  daysLeft: number;
  deadline: Date;
}

const TYPE_META: Record<
  OppType,
  { label: string; plural: string; Icon: LucideIcon; accent: string }
> = {
  scholarship: { label: "Scholarship", plural: "Scholarships", Icon: GraduationCap, accent: "#5b9bff" },
  hackathon: { label: "Hackathon", plural: "Hackathons", Icon: Terminal, accent: "#a78bfa" },
  internship: { label: "Internship", plural: "Internships", Icon: Briefcase, accent: "#22d3ee" },
};

const TODAY = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
})();

const addDays = (n: number): Date => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + n);
  return d;
};

const RAW_OPPORTUNITIES: RawOpportunity[] = [
  {
    id: "chevening",
    type: "scholarship",
    title: "Chevening Scholarships",
    org: "UK Foreign, Commonwealth & Development Office",
    location: "United Kingdom",
    reward: "Fully funded one-year master's",
    blurb: "For emerging leaders from over 160 countries and territories to study a master's degree at any UK university.",
    tags: ["Master's", "Fully funded", "Leadership"],
    closesInDays: 21,
  },
  {
    id: "solution-challenge",
    type: "hackathon",
    title: "Google Solution Challenge",
    org: "Google Developer Student Clubs",
    location: "Global, online",
    reward: "Mentorship and prizes",
    blurb: "Build a solution to a real community problem using Google technologies, aligned with the UN Sustainable Development Goals.",
    tags: ["AI", "Sustainability", "Teams"],
    closesInDays: 6,
  },
  {
    id: "gsoc",
    type: "internship",
    title: "Google Summer of Code",
    org: "Google",
    location: "Remote",
    reward: "Paid stipend",
    blurb: "Spend a summer contributing to an open source project with guidance from an experienced mentor.",
    tags: ["Open source", "Remote", "Coding"],
    closesInDays: 38,
  },
  {
    id: "daad",
    type: "scholarship",
    title: "DAAD Study Scholarships",
    org: "German Academic Exchange Service",
    location: "Germany",
    reward: "Monthly stipend and travel support",
    blurb: "Graduate funding for international students to study or research at German universities.",
    tags: ["Graduate", "Stipend", "Engineering"],
    closesInDays: 34,
  },
  {
    id: "sih",
    type: "hackathon",
    title: "Smart India Hackathon",
    org: "Ministry of Education's Innovation Cell",
    location: "India, hybrid",
    reward: "Cash prizes and incubation access",
    blurb: "A nationwide product-building contest where student teams solve problem statements set by ministries and industry.",
    tags: ["Teams", "Hardware", "Software"],
    closesInDays: 14,
  },
  {
    id: "cern",
    type: "internship",
    title: "CERN Summer Student Programme",
    org: "CERN",
    location: "Geneva, Switzerland",
    reward: "Paid programme",
    blurb: "Join researchers on physics, computing and engineering projects, plus lectures from leading scientists.",
    tags: ["Physics", "Computing", "Research"],
    closesInDays: 55,
  },
  {
    id: "gates-cambridge",
    type: "scholarship",
    title: "Gates Cambridge Scholarship",
    org: "University of Cambridge",
    location: "United Kingdom",
    reward: "Fully funded postgraduate study",
    blurb: "Full-cost awards for outstanding applicants from outside the UK pursuing a postgraduate degree at Cambridge.",
    tags: ["PhD", "Master's", "Fully funded"],
    closesInDays: 47,
  },
  {
    id: "ethglobal",
    type: "hackathon",
    title: "ETHGlobal Hackathon",
    org: "ETHGlobal",
    location: "Online and in person",
    reward: "Prize pools from sponsors",
    blurb: "Build open-source Ethereum projects over a weekend with sponsor workshops and mentors on hand.",
    tags: ["Web3", "Solidity", "Weekend"],
    closesInDays: 27,
  },
  {
    id: "mitacs",
    type: "internship",
    title: "Mitacs Globalink Research Internship",
    org: "Mitacs",
    location: "Canada",
    reward: "Funded research placement",
    blurb: "A research internship at a Canadian university for international undergraduates, with academic supervision.",
    tags: ["Research", "International", "Undergraduate"],
    closesInDays: 19,
  },
  {
    id: "mext",
    type: "scholarship",
    title: "MEXT Scholarship",
    org: "Government of Japan",
    location: "Japan",
    reward: "Tuition and monthly allowance",
    blurb: "Government-funded places for international students at Japanese universities, from undergraduate to doctoral level.",
    tags: ["Undergraduate", "Research", "Japan"],
    closesInDays: 62,
  },
  {
    id: "mlh",
    type: "hackathon",
    title: "Global Hack Week",
    org: "Major League Hacking",
    location: "Online",
    reward: "Workshops and swag",
    blurb: "A beginner-friendly week of daily workshops and challenges for students learning to build and ship projects.",
    tags: ["Beginner", "Workshops", "Remote"],
    closesInDays: 9,
  },
  {
    id: "erasmus",
    type: "scholarship",
    title: "Erasmus Mundus Joint Masters",
    org: "European Commission",
    location: "Europe, multiple countries",
    reward: "Funded multi-country master's",
    blurb: "Study at two or more European universities in an integrated programme, with scholarships for selected students.",
    tags: ["Master's", "Europe", "Mobility"],
    closesInDays: 41,
  },
];

const OPPORTUNITIES: Opportunity[] = RAW_OPPORTUNITIES.map(({ closesInDays, ...rest }) => ({
  ...rest,
  daysLeft: closesInDays,
  deadline: addDays(closesInDays),
}));

const BY_DEADLINE = [...OPPORTUNITIES].sort((a, b) => a.daysLeft - b.daysLeft);

const QUICK_SEARCHES = ["Fully funded", "Remote", "AI", "Master's", "Research"];

/* ==================================================================
   Helpers
================================================================== */

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToId(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

const accentStyle = (accent: string): CSSProperties => ({ ["--accent" as string]: accent });

function urgency(daysLeft: number): { label: string; color: string } {
  if (daysLeft <= 10) return { label: "Closing soon", color: "#fb7185" };
  if (daysLeft <= 21) return { label: "Closing this month", color: "#fbbf24" };
  return { label: "Open", color: "#34d399" };
}

const monthOf = (d: Date) => d.toLocaleDateString("en-US", { month: "short" });
const dayOf = (d: Date) => d.getDate();
const longDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/* ==================================================================
   Shared UI building blocks
================================================================== */

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-haze sm:text-lg">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Logo() {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="ScholarHub home">
      <span className="relative grid size-9 place-items-center rounded-xl btn-primary">
        <Compass className="size-5" aria-hidden="true" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-white">ScholarHub</span>
    </a>
  );
}

function TypeFilterBar({
  value,
  onChange,
  idPrefix,
}: {
  value: TypeFilter;
  onChange: (next: TypeFilter) => void;
  idPrefix: string;
}) {
  const options: { id: TypeFilter; label: string; Icon: LucideIcon }[] = [
    { id: "all", label: "All", Icon: Sparkles },
    { id: "scholarship", label: "Scholarships", Icon: GraduationCap },
    { id: "hackathon", label: "Hackathons", Icon: Terminal },
    { id: "internship", label: "Internships", Icon: Briefcase },
  ];

  return (
    <div role="group" aria-label="Filter by opportunity type" className="flex flex-wrap gap-1.5">
      {options.map(({ id, label, Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              active ? "text-white" : "text-haze hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${idPrefix}`}
                className="seg-active absolute inset-0 rounded-full"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ==================================================================
   Background
================================================================== */

function AuroraBackground() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="aurora-blob blue" />
      <div className="aurora-blob violet" />
      <div className="aurora-blob cyan" />
      <div className="aurora-grid" />
    </div>
  );
}

/* ==================================================================
   Navigation
================================================================== */

function Navbar({ onNavigateType }: { onNavigateType: (t: TypeFilter) => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links: { label: string; onClick: () => void }[] = [
    { label: "Explore", onClick: () => scrollToId("categories") },
    { label: "Scholarships", onClick: () => onNavigateType("scholarship") },
    { label: "Hackathons", onClick: () => onNavigateType("hackathon") },
    { label: "Internships", onClick: () => onNavigateType("internship") },
  ];

  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "glass-bar" : "border-b border-transparent"
      }`}
    >
      <Container className="flex h-16 items-center justify-between sm:h-[4.5rem]">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button
              key={l.label}
              type="button"
              onClick={l.onClick}
              className="rounded-full px-4 py-2 text-sm font-medium text-haze transition-colors hover:bg-white/5 hover:text-white"
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-primary hidden rounded-full px-5 py-2.5 text-sm font-semibold sm:inline-flex"
          >
            Login
          </button>
          <button
            type="button"
            className="btn-ghost grid size-10 place-items-center rounded-full md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-5 pb-5 pt-1">
              {links.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  onClick={run(l.onClick)}
                  className="rounded-xl px-4 py-3 text-left text-base font-medium text-mist hover:bg-white/5"
                >
                  {l.label}
                </button>
              ))}
              <button type="button" className="btn-primary mt-2 rounded-xl px-4 py-3 text-base font-semibold">
                Login
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ==================================================================
   Hero
================================================================== */

function SearchPanel({
  query,
  onQuery,
  type,
  onType,
}: {
  query: string;
  onQuery: (q: string) => void;
  type: TypeFilter;
  onType: (t: TypeFilter) => void;
}) {
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    scrollToId("featured");
  };

  return (
    <form onSubmit={onSubmit} role="search" className="glass mt-9 rounded-3xl p-3 sm:p-4">
      <div className="px-1 pb-3">
        <TypeFilterBar value={type} onChange={onType} idPrefix="hero" />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="opportunity-search" className="sr-only">
            Search scholarships, hackathons and internships
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-haze"
            aria-hidden="true"
          />
          <input
            id="opportunity-search"
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Name, country or topic"
            autoComplete="off"
            className="h-14 w-full min-w-0 rounded-2xl border border-white/10 bg-night/60 pl-12 pr-4 text-base text-white placeholder:text-haze/70 focus:border-electric/70 focus:outline-none focus:ring-2 focus:ring-electric/40"
          />
        </div>
        <button
          type="submit"
          className="btn-primary inline-flex h-14 items-center justify-center gap-2 rounded-2xl px-8 text-base font-semibold"
        >
          Search
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-1 pb-1">
        <span className="text-sm text-haze">Try:</span>
        {QUICK_SEARCHES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              onQuery(q);
              scrollToId("featured");
            }}
            className="btn-ghost rounded-full px-3 py-1 text-sm text-mist"
          >
            {q}
          </button>
        ))}
      </div>
    </form>
  );
}

/** Circular countdown to the nearest deadline: the one memorable visual in the hero. */
function DeadlineRing() {
  const next = BY_DEADLINE[0];
  const others = BY_DEADLINE.slice(1, 4);
  const progress = 1 - Math.min(next.daysLeft, 60) / 60;
  const meta = TYPE_META[next.type];

  return (
    <motion.aside
      aria-label="Closing soon"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
      className="glass float-slow w-full max-w-md rounded-[2rem] p-6 sm:p-7"
    >
      <div className="flex items-center gap-2 text-sm font-medium text-haze">
        <CalendarClock className="size-4 text-cyan-glow" aria-hidden="true" />
        Next deadline
      </div>

      <div className="mt-5 flex items-center gap-6">
        <div className="relative shrink-0">
          <svg viewBox="0 0 160 160" className="size-36 -rotate-90 sm:size-40" aria-hidden="true">
            <defs>
              <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#3b7bff" />
                <stop offset="0.55" stopColor="#22d3ee" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(148,170,255,0.14)" strokeWidth="10" />
            <motion.circle
              cx="80"
              cy="80"
              r="68"
              fill="none"
              stroke="url(#ring-grad)"
              strokeWidth="10"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: progress }}
              transition={{ duration: 1.4, delay: 0.6, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="font-display text-5xl font-bold leading-none text-white">{next.daysLeft}</div>
              <div className="mt-1 text-sm text-haze">days left</div>
            </div>
          </div>
        </div>

        <div className="min-w-0" style={accentStyle(meta.accent)}>
          <span className="chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium">
            <meta.Icon className="size-3.5" aria-hidden="true" />
            {meta.label}
          </span>
          <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white">{next.title}</h3>
          <p className="mt-1 text-sm text-haze">Closes {longDate(next.deadline)}</p>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-white/10 border-t border-white/10">
        {others.map((o) => {
          const m = TYPE_META[o.type];
          return (
            <li key={o.id} className="flex items-center gap-3 py-3" style={accentStyle(m.accent)}>
              <span className="icon-tile grid size-9 shrink-0 place-items-center rounded-lg">
                <m.Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-mist">{o.title}</span>
              <span className="shrink-0 text-sm tabular-nums text-haze">{o.daysLeft} days</span>
            </li>
          );
        })}
      </ul>
    </motion.aside>
  );
}

function Hero(props: {
  query: string;
  onQuery: (q: string) => void;
  type: TypeFilter;
  onType: (t: TypeFilter) => void;
}) {
  const rise = {
    hidden: { opacity: 0, y: 22 },
    show: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, delay: 0.1 + i * 0.12, ease: "easeOut" as const },
    }),
  };

  return (
    <section className="relative pb-20 pt-32 sm:pt-40 lg:pb-28">
      <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
        <div className="min-w-0">
          <motion.h1
            initial="hidden"
            animate="show"
            className="font-display text-5xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            <motion.span custom={0} variants={rise} className="block">
              One Platform.
            </motion.span>
            <motion.span custom={1} variants={rise} className="text-gradient block pb-2">
              Every Opportunity.
            </motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.38, ease: "easeOut" }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-haze sm:text-xl"
          >
            Find scholarships, hackathons and internships from around the world, then keep every
            deadline in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.5, ease: "easeOut" }}
          >
            <SearchPanel {...props} />
          </motion.div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <DeadlineRing />
        </div>
      </Container>
    </section>
  );
}

/* ==================================================================
   Categories
================================================================== */

interface Category {
  title: string;
  description: string;
  Icon: LucideIcon;
  accent: string;
  filter?: OppType;
}

const CATEGORIES: Category[] = [
  { title: "Scholarships", description: "Funded degrees and study grants worldwide.", Icon: GraduationCap, accent: "#5b9bff", filter: "scholarship" },
  { title: "Hackathons", description: "Build with a team and compete for prizes.", Icon: Terminal, accent: "#a78bfa", filter: "hackathon" },
  { title: "Internships", description: "Paid placements in industry and research.", Icon: Briefcase, accent: "#22d3ee", filter: "internship" },
  { title: "Fellowships", description: "Long-term programs for emerging leaders.", Icon: Award, accent: "#60a5fa" },
  { title: "Research programs", description: "Lab placements and summer research schools.", Icon: FlaskConical, accent: "#2dd4bf" },
  { title: "Competitions", description: "Case, design and coding contests.", Icon: Trophy, accent: "#c084fc" },
];

function CategoryCard({ cat, onSelect }: { cat: Category; onSelect: (t: OppType) => void }) {
  const interactive = Boolean(cat.filter);
  const body = (
    <>
      <span className="icon-tile grid size-14 place-items-center rounded-2xl">
        <cat.Icon className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold text-white">{cat.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-haze">{cat.description}</p>
      {!interactive && <p className="mt-4 text-sm font-medium text-haze/80">Coming soon</p>}
    </>
  );

  const cls =
    "glass opp-card block h-full w-full rounded-3xl p-6 text-left";

  if (!interactive) {
    return (
      <div className={`${cls} opacity-80`} style={accentStyle(cat.accent)}>
        {body}
      </div>
    );
  }

  return (
    <motion.button
      type="button"
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => cat.filter && onSelect(cat.filter)}
      className={cls}
      style={accentStyle(cat.accent)}
      aria-label={`Browse ${cat.title}`}
    >
      {body}
    </motion.button>
  );
}

function Categories({ onSelect }: { onSelect: (t: OppType) => void }) {
  return (
    <section id="categories" className="py-20">
      <Container>
        <SectionHeading
          title="Browse by opportunity type"
          description="Start with the kind of program you want, then narrow by country, field or deadline."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.title} cat={c} onSelect={onSelect} />
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ==================================================================
   Featured opportunities
================================================================== */

function OpportunityCard({
  item,
  saved,
  onToggleSave,
}: {
  item: Opportunity;
  saved: boolean;
  onToggleSave: (id: string) => void;
}) {
  const meta = TYPE_META[item.type];
  const u = urgency(item.daysLeft);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="glass opp-card flex h-full flex-col rounded-3xl p-6"
      style={accentStyle(meta.accent)}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <meta.Icon className="size-3.5" aria-hidden="true" />
          {meta.label}
        </span>
        <button
          type="button"
          onClick={() => onToggleSave(item.id)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          className={`grid size-9 place-items-center rounded-full transition-colors ${
            saved ? "bg-electric/20 text-electric" : "text-haze hover:bg-white/10 hover:text-white"
          }`}
        >
          {saved ? (
            <BookmarkCheck className="size-5" aria-hidden="true" />
          ) : (
            <Bookmark className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-white">{item.title}</h3>
      <p className="mt-1 text-sm text-haze">{item.org}</p>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-mist/85">{item.blurb}</p>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">
        {item.tags.map((t) => (
          <li key={t} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-haze">
            {t}
          </li>
        ))}
      </ul>

      <dl className="mt-5 grid gap-2.5 border-t border-white/10 pt-4 text-sm">
        <div className="flex items-center gap-2 text-haze">
          <dt className="sr-only">Location</dt>
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          <dd>{item.location}</dd>
        </div>
        <div className="flex items-center gap-2 text-haze">
          <dt className="sr-only">Funding</dt>
          <Wallet className="size-4 shrink-0" aria-hidden="true" />
          <dd>{item.reward}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-haze">
            <dt className="sr-only">Deadline</dt>
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            <dd>{longDate(item.deadline)}</dd>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
            style={{
              color: u.color,
              background: `color-mix(in oklab, ${u.color} 15%, transparent)`,
            }}
          >
            {item.daysLeft} days left
          </span>
        </div>
      </dl>
    </motion.article>
  );
}

function Featured({
  items,
  total,
  type,
  onType,
  query,
  onClear,
  saved,
  onToggleSave,
}: {
  items: Opportunity[];
  total: number;
  type: TypeFilter;
  onType: (t: TypeFilter) => void;
  query: string;
  onClear: () => void;
  saved: ReadonlySet<string>;
  onToggleSave: (id: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? items : items.slice(0, 6);
  const hasFilters = query.trim() !== "" || type !== "all";

  return (
    <section id="featured" className="py-20">
      <Container>
        <SectionHeading
          title="Featured opportunities"
          description="Sample listings open to international students. Save the ones you want to track."
          action={<TypeFilterBar value={type} onChange={onType} idPrefix="featured" />}
        />

        <p className="mb-6 text-sm text-haze" aria-live="polite">
          Showing {items.length} of {total} opportunities
          {query.trim() ? ` for “${query.trim()}”` : ""}
        </p>

        {items.length === 0 ? (
          <div className="glass rounded-3xl px-6 py-16 text-center">
            <Search className="mx-auto size-8 text-haze" aria-hidden="true" />
            <h3 className="mt-4 font-display text-xl font-semibold text-white">No matches found</h3>
            <p className="mx-auto mt-2 max-w-md text-haze">
              Try a different keyword, such as a country or field, or clear your filters to see everything.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={onClear}
                className="btn-primary mt-6 rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((o) => (
                <OpportunityCard key={o.id} item={o} saved={saved.has(o.id)} onToggleSave={onToggleSave} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {items.length > 6 && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="btn-ghost rounded-full px-6 py-2.5 text-sm font-semibold text-white"
            >
              {showAll ? "Show fewer" : `Show all ${items.length}`}
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}

/* ==================================================================
   AI Opportunity Matcher (promotional concept, no live functionality)
================================================================== */

function AIMatcher() {
  const benefits: { Icon: LucideIcon; title: string; text: string }[] = [
    { Icon: UserRound, title: "Tell us about you", text: "Your field, level, country and goals." },
    { Icon: Target, title: "See what fits", text: "Programs ranked by how well they suit your profile." },
    { Icon: ListChecks, title: "Know what to prepare", text: "Eligibility and document checklists for each match." },
  ];

  return (
    <section id="matcher" className="py-20">
      <Container>
        <div className="glass gradient-border relative overflow-hidden rounded-[2rem] p-7 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(139,92,246,0.35), transparent 65%)" }}
          />
          <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-2">
            <div>
              <span
                className="chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
                style={accentStyle("#a78bfa")}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                In development
              </span>
              <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                AI Opportunity Matcher
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-haze sm:text-lg">
                Soon you will be able to share your profile and get a short list of scholarships,
                hackathons and internships that fit you, so you spend less time searching and more time applying.
              </p>

              <ul className="mt-8 space-y-5">
                {benefits.map(({ Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <span
                      className="icon-tile grid size-11 shrink-0 place-items-center rounded-xl"
                      style={accentStyle("#8ab4ff")}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold text-white">{title}</p>
                      <p className="text-sm text-haze">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => scrollToId("featured")}
                className="btn-primary mt-9 rounded-full px-7 py-3 text-base font-semibold"
              >
                Browse opportunities now
              </button>
            </div>

            {/* Static concept illustration. Not interactive, not real output. */}
            <div className="relative" role="img" aria-label="Concept illustration of a profile and matched programs">
              <div className="rounded-3xl border border-white/10 bg-night/60 p-5 sm:p-6">
                <p className="text-sm font-medium text-haze">Example profile</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Computer Science", "Final-year undergraduate", "India", "Interested in AI"].map((t) => (
                    <span key={t} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-mist">
                      {t}
                    </span>
                  ))}
                </div>

                <p className="mb-3 mt-6 text-sm font-medium text-haze">Programs that could fit</p>
                <ul className="space-y-3">
                  {[OPPORTUNITIES[1], OPPORTUNITIES[3], OPPORTUNITIES[2]].map((o) => {
                    const m = TYPE_META[o.type];
                    return (
                      <li
                        key={o.id}
                        className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                        style={accentStyle(m.accent)}
                      >
                        <span className="icon-tile grid size-10 shrink-0 place-items-center rounded-xl">
                          <m.Icon className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white">{o.title}</p>
                          <p className="truncate text-xs text-haze">{o.org}</p>
                        </div>
                        <CheckCircle2 className="size-5 shrink-0 text-cyan-glow" aria-hidden="true" />
                      </li>
                    );
                  })}
                </ul>
              </div>
              <p className="mt-3 text-center text-xs text-haze">Concept preview with sample data</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ==================================================================
   Deadline tracker
================================================================== */

function DeadlineTracker({ saved }: { saved: ReadonlySet<string> }) {
  const rows = BY_DEADLINE.slice(0, 6);

  return (
    <section id="deadlines" className="py-20">
      <Container>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="lg:sticky lg:top-28">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Never miss a deadline
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-haze sm:text-lg">
              Every program you save lands on one timeline, ordered by what closes first.
            </p>

            <div className="glass mt-8 flex items-center gap-4 rounded-2xl p-4">
              <span className="icon-tile grid size-11 place-items-center rounded-xl" style={accentStyle("#5b9bff")}>
                <Bell className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-white">
                  {saved.size === 0 ? "Nothing saved yet" : `${saved.size} saved`}
                </p>
                <p className="text-sm text-haze">
                  {saved.size === 0
                    ? "Use the bookmark on any card to track it."
                    : "Saved programs are marked on the timeline."}
                </p>
              </div>
            </div>
          </div>

          <ol className="glass divide-y divide-white/10 overflow-hidden rounded-3xl" aria-label="Upcoming deadlines">
            {rows.map((o, i) => {
              const m = TYPE_META[o.type];
              const u = urgency(o.daysLeft);
              const fill = Math.max(8, 100 - (Math.min(o.daysLeft, 60) / 60) * 100);
              const isSaved = saved.has(o.id);
              return (
                <li key={o.id} className="flex items-center gap-4 p-4 sm:gap-5 sm:p-5" style={accentStyle(m.accent)}>
                  <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-night/60 text-center leading-none sm:size-16">
                    <div>
                      <div className="text-xs font-medium text-haze">{monthOf(o.deadline)}</div>
                      <div className="mt-1 font-display text-2xl font-bold text-white">{dayOf(o.deadline)}</div>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="line-clamp-2 font-display text-base font-semibold text-white sm:text-lg">
                        {o.title}
                      </h3>
                      {isSaved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-electric/20 px-2 py-0.5 text-xs font-medium text-electric">
                          <BookmarkCheck className="size-3" aria-hidden="true" />
                          Saved
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-sm text-haze">
                      <m.Icon className="size-4" style={{ color: m.accent }} aria-hidden="true" />
                      {m.label}
                    </div>
                    <div
                      className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
                      role="presentation"
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, #3b7bff, ${u.color})` }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${fill}%` }}
                        viewport={{ once: true, margin: "-40px" }}
                        transition={{ duration: 0.9, delay: i * 0.07, ease: "easeOut" }}
                      />
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="font-display text-2xl font-bold tabular-nums text-white">{o.daysLeft}</div>
                    <div className="text-xs font-medium" style={{ color: u.color }}>
                      days left
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}

/* ==================================================================
   Footer
================================================================== */

function Footer({ onNavigateType }: { onNavigateType: (t: TypeFilter) => void }) {
  const noJump = (e: { preventDefault: () => void }) => e.preventDefault();

  const columns: { title: string; links: { label: string; onClick?: () => void }[] }[] = [
    {
      title: "Explore",
      links: [
        { label: "Scholarships", onClick: () => onNavigateType("scholarship") },
        { label: "Hackathons", onClick: () => onNavigateType("hackathon") },
        { label: "Internships", onClick: () => onNavigateType("internship") },
        { label: "Deadline tracker", onClick: () => scrollToId("deadlines") },
      ],
    },
    {
      title: "Resources",
      links: [{ label: "Application guides" }, { label: "Eligibility checklist" }, { label: "Visa basics" }, { label: "FAQ" }],
    },
    {
      title: "Company",
      links: [{ label: "About ScholarHub" }, { label: "Contact" }, { label: "Privacy" }, { label: "Terms" }],
    },
  ];

  return (
    <footer className="mt-10 border-t border-white/10 bg-night/70">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-haze">
              One place to find, compare and track scholarships, hackathons and internships for students everywhere.
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { Icon: Mail, label: "Email ScholarHub" },
                { Icon: Globe, label: "ScholarHub website" },
                { Icon: MessageCircle, label: "ScholarHub community" },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#top"
                  aria-label={label}
                  className="btn-ghost grid size-10 place-items-center rounded-full text-haze hover:text-white"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="font-display text-base font-semibold text-white">{col.title}</h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href="#top"
                      onClick={(e) => {
                        if (l.onClick) {
                          e.preventDefault();
                          l.onClick();
                        } else {
                          noJump(e);
                        }
                      }}
                      className="text-sm text-haze transition-colors hover:text-white"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-haze sm:flex-row sm:items-center sm:justify-between">
          <p>© {TODAY.getFullYear()} ScholarHub. All rights reserved.</p>
          <p>Listings shown are sample data for this preview.</p>
        </div>
      </Container>
    </footer>
  );
}

/* ==================================================================
   App
================================================================== */

export default function App() {
  const [type, setType] = useState<TypeFilter>("all");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<ReadonlySet<string>>(() => new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPPORTUNITIES.filter((o) => {
      if (type !== "all" && o.type !== type) return false;
      if (!q) return true;
      const haystack = [o.title, o.org, o.location, o.reward, o.blurb, TYPE_META[o.type].label, ...o.tags]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [type, query]);

  const toggleSave = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const goToType = (t: TypeFilter) => {
    setType(t);
    scrollToId("featured");
  };

  const clearFilters = () => {
    setType("all");
    setQuery("");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen overflow-x-clip">
        <a
          href="#featured"
          className="sr-only z-[60] rounded-full bg-white px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to opportunities
        </a>

        <AuroraBackground />
        <Navbar onNavigateType={goToType} />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Hero query={query} onQuery={setQuery} type={type} onType={setType} />
          <Categories onSelect={goToType} />
          <Featured
            items={filtered}
            total={OPPORTUNITIES.length}
            type={type}
            onType={setType}
            query={query}
            onClear={clearFilters}
            saved={saved}
            onToggleSave={toggleSave}
          />
          <AIMatcher />
          <DeadlineTracker saved={saved} />
        </motion.main>

        <Footer onNavigateType={goToType} />
      </div>
    </MotionConfig>
  );
}