import { useMemo, useState, type FormEvent } from "react";
import { motion, MotionConfig } from "motion/react";
import {
  Award, BookOpen, BriefcaseBusiness, CalendarDays, ChevronRight, Code2,
  Compass, ExternalLink, Filter, FlaskConical, Globe2, GraduationCap,
  HeartHandshake, Lightbulb, Menu, Presentation, Search, ShieldCheck,
  Sparkles, Trophy, Users, X, Bookmark, BookmarkCheck, UploadCloud,
} from "lucide-react";

type Category =
  | "Scholarships" | "Hackathons" | "Coding competitions" | "Project presentations"
  | "Internships" | "Fellowships" | "Grants & funding" | "Research"
  | "Student exchange" | "Conferences & summits" | "Workshops & training"
  | "Startup programmes" | "Innovation challenges" | "Science competitions"
  | "Online courses";

type Opportunity = {
  id: string; title: string; provider: string; category: Category; country: string;
  format: "Online" | "In person" | "Hybrid"; summary: string; audience: string;
  image: string; imageNote: string; officialUrl: string; tags: string[];
  verified: boolean; deadline?: string;
};

const categories: { name: Category; icon: typeof GraduationCap; description: string }[] = [
  { name: "Scholarships", icon: GraduationCap, description: "Tuition support, stipends and funded study" },
  { name: "Hackathons", icon: Code2, description: "Build, collaborate and compete" },
  { name: "Coding competitions", icon: Trophy, description: "Programming contests and challenges" },
  { name: "Project presentations", icon: Presentation, description: "Showcase projects at demos and expos" },
  { name: "Internships", icon: BriefcaseBusiness, description: "Work experience and placements" },
  { name: "Fellowships", icon: Award, description: "Leadership and professional programmes" },
  { name: "Grants & funding", icon: HeartHandshake, description: "Support for ideas and initiatives" },
  { name: "Research", icon: FlaskConical, description: "Research placements and programmes" },
  { name: "Student exchange", icon: Globe2, description: "Study and cultural exchange" },
  { name: "Conferences & summits", icon: Users, description: "Meet experts and student communities" },
  { name: "Workshops & training", icon: BookOpen, description: "Learn practical new skills" },
  { name: "Startup programmes", icon: Lightbulb, description: "Incubators and founder support" },
  { name: "Innovation challenges", icon: Sparkles, description: "Solve real-world problems" },
  { name: "Science competitions", icon: FlaskConical, description: "Science fairs and STEM contests" },
  { name: "Online courses", icon: BookOpen, description: "Courses and certifications" },
];

const photos = {
  scholarship: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900&auto=format&fit=crop&q=85",
  hackathon: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&auto=format&fit=crop&q=85",
  coding: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&auto=format&fit=crop&q=85",
  project: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&auto=format&fit=crop&q=85",
  internship: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop&q=85",
  research: "https://images.unsplash.com/photo-1581093458791-9d42e3c4e9c4?w=900&auto=format&fit=crop&q=85",
  conference: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&auto=format&fit=crop&q=85",
  learning: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&auto=format&fit=crop&q=85",
};

const opportunities: Opportunity[] = [
  { id:"chevening", title:"Chevening Scholarships", provider:"UK Foreign, Commonwealth & Development Office", category:"Scholarships", country:"United Kingdom", format:"In person", summary:"UK government scholarships for eligible applicants pursuing a one-year master's degree. Check the current cycle and country-specific rules.", audience:"Postgraduate applicants; eligibility varies by country", image:photos.scholarship, imageNote:"Illustrative university campus photo — not an official scholarship poster.", officialUrl:"https://www.chevening.org/", tags:["Master's","UK","Funding"], verified:true },
  { id:"daad", title:"DAAD Scholarship Database", provider:"German Academic Exchange Service", category:"Scholarships", country:"Germany / Global", format:"In person", summary:"Search official DAAD funding opportunities for international students, graduates and researchers.", audience:"Requirements vary by programme", image:photos.scholarship, imageNote:"Illustrative campus photo — check the official programme page.", officialUrl:"https://www.daad.de/en/studying-in-germany/scholarships/", tags:["Germany","Study","Research"], verified:true },
  { id:"mext", title:"MEXT Scholarships", provider:"Government of Japan", category:"Scholarships", country:"Japan / Global", format:"In person", summary:"Japanese government scholarship routes for international students. Application routes and deadlines vary by embassy and category.", audience:"Undergraduate and postgraduate routes; check age and study requirements", image:photos.scholarship, imageNote:"Illustrative university image — not an official MEXT poster.", officialUrl:"https://www.studyinjapan.go.jp/en/", tags:["Japan","Government","Study"], verified:true },
  { id:"sih", title:"Smart India Hackathon", provider:"Ministry of Education's Innovation Cell", category:"Hackathons", country:"India", format:"Hybrid", summary:"National innovation programme where eligible student teams work on problem statements. Check the current edition and institute rules.", audience:"Eligibility and team rules depend on the edition", image:photos.hackathon, imageNote:"Illustrative hackathon photo — not the official event poster.", officialUrl:"https://www.sih.gov.in/", tags:["India","Innovation","Teams"], verified:true },
  { id:"ethglobal", title:"ETHGlobal Events", provider:"ETHGlobal", category:"Hackathons", country:"Global", format:"Online", summary:"Explore web3 hackathons, builder events and project opportunities. Individual event eligibility differs.", audience:"Developers and builders; event-specific rules apply", image:photos.hackathon, imageNote:"Illustrative event photo — not an official ETHGlobal poster.", officialUrl:"https://ethglobal.com/events", tags:["Web3","Global","Builders"], verified:true },
  { id:"devpost", title:"Devpost Hackathons", provider:"Devpost", category:"Hackathons", country:"Global", format:"Online", summary:"Discover online and in-person hackathons and submit projects through individual event pages.", audience:"Check each event's age, team and country requirements", image:photos.coding, imageNote:"Illustrative team-coding photo.", officialUrl:"https://devpost.com/hackathons", tags:["Projects","Online","Global"], verified:true },
  { id:"codeforces", title:"Codeforces Contests", provider:"Codeforces", category:"Coding competitions", country:"Global", format:"Online", summary:"Competitive programming contests and practice rounds for different skill levels.", audience:"Read contest rules and platform terms", image:photos.coding, imageNote:"Illustrative coding photo.", officialUrl:"https://codeforces.com/contests", tags:["Programming","Algorithms","Online"], verified:true },
  { id:"kaggle", title:"Kaggle Competitions", provider:"Kaggle", category:"Coding competitions", country:"Global", format:"Online", summary:"Data science and machine-learning competitions with datasets, leaderboards and community discussion.", audience:"Competition-specific rules apply", image:photos.coding, imageNote:"Illustrative technology photo.", officialUrl:"https://www.kaggle.com/competitions", tags:["AI","Data science","ML"], verified:true },
  { id:"mlh", title:"Major League Hacking Events", provider:"Major League Hacking", category:"Project presentations", country:"Global", format:"Online", summary:"Explore hackathons and opportunities to demo student-built software projects to peers and mentors.", audience:"Check each event's eligibility and submission rules", image:photos.project, imageNote:"Illustrative project showcase photo.", officialUrl:"https://mlh.io/", tags:["Demo","Student projects","Community"], verified:true },
  { id:"gsoc", title:"Google Summer of Code", provider:"Google", category:"Internships", country:"Global", format:"Online", summary:"A global programme where new contributors work with open-source organisations. It is a mentored contribution programme, not a conventional internship.", audience:"Age and participation rules apply; check current programme FAQ", image:photos.internship, imageNote:"Illustrative collaborative-work photo — not a Google office image.", officialUrl:"https://summerofcode.withgoogle.com/", tags:["Open source","Mentorship","Remote"], verified:true },
  { id:"cern", title:"CERN Student Opportunities", provider:"CERN", category:"Research", country:"Switzerland", format:"In person", summary:"Explore CERN student and early-career programmes in science, engineering and computing.", audience:"Programme-specific education, age and nationality requirements", image:photos.research, imageNote:"Illustrative laboratory image — not a CERN facility photo.", officialUrl:"https://careers.cern/", tags:["Physics","Engineering","Research"], verified:true },
  { id:"erasmus", title:"Erasmus+ Opportunities", provider:"European Commission", category:"Student exchange", country:"Europe / Global", format:"In person", summary:"Explore learning mobility and exchange opportunities. Participation depends on programme, institution and country.", audience:"Eligibility depends on the specific action and institution", image:photos.scholarship, imageNote:"Illustrative campus image.", officialUrl:"https://erasmus-plus.ec.europa.eu/", tags:["Europe","Exchange","Mobility"], verified:true },
  { id:"fulbright", title:"Fulbright Programmes", provider:"Fulbright", category:"Fellowships", country:"United States / Global", format:"In person", summary:"Explore educational and cultural exchange programmes administered through country-specific commissions and offices.", audience:"Country-specific eligibility and programme rules", image:photos.conference, imageNote:"Illustrative academic event photo.", officialUrl:"https://fulbrightprogram.org/", tags:["Exchange","Leadership","Study"], verified:true },
  { id:"unicef", title:"UNICEF Innovation", provider:"UNICEF", category:"Grants & funding", country:"Global", format:"Online", summary:"Explore UNICEF innovation initiatives and opportunities. Availability and application routes vary; this page is a discovery starting point.", audience:"Check programme-specific applicant requirements", image:photos.project, imageNote:"Illustrative innovation photo.", officialUrl:"https://www.unicef.org/innovation", tags:["Social impact","Innovation","Global"], verified:true },
  { id:"researchgate", title:"Research Opportunities Discovery", provider:"ResearchGate", category:"Research", country:"Global", format:"Online", summary:"Discover research communities and projects; verify vacancies and application details with the institution itself.", audience:"Varies by research group and institution", image:photos.research, imageNote:"Illustrative research image.", officialUrl:"https://www.researchgate.net/", tags:["Research","Academic","Global"], verified:true },
  { id:"ted", title:"TEDx Events", provider:"TED", category:"Conferences & summits", country:"Global", format:"In person", summary:"Find independently organised TEDx events and check local organiser pages for speaker, volunteer and attendee opportunities.", audience:"Event-specific rules apply", image:photos.conference, imageNote:"Illustrative conference photo — not an official event poster.", officialUrl:"https://www.ted.com/tedx", tags:["Ideas","Speaking","Events"], verified:true },
  { id:"freecodecamp", title:"freeCodeCamp Certifications", provider:"freeCodeCamp", category:"Online courses", country:"Global", format:"Online", summary:"Free self-paced coding curricula and certifications in web development, data and related topics.", audience:"Self-paced learning; check current curriculum", image:photos.learning, imageNote:"Illustrative study image.", officialUrl:"https://www.freecodecamp.org/learn/", tags:["Free","Coding","Self-paced"], verified:true },
  { id:"startupindia", title:"Startup India Learning & Support", provider:"Startup India", category:"Startup programmes", country:"India", format:"Online", summary:"Explore learning resources, ecosystem programmes and startup support information from the Government of India.", audience:"Programme-specific criteria apply", image:photos.project, imageNote:"Illustrative startup team photo.", officialUrl:"https://www.startupindia.gov.in/", tags:["India","Entrepreneurship","Startups"], verified:true },
  { id:"unep", title:"Young Champions of the Earth", provider:"UN Environment Programme", category:"Innovation challenges", country:"Global", format:"Online", summary:"Explore UNEP youth environmental innovation initiatives; check the official site for current programme status and calls.", audience:"Call-specific age and regional requirements", image:photos.project, imageNote:"Illustrative sustainability project image.", officialUrl:"https://www.unep.org/youngchampions/", tags:["Environment","Youth","Innovation"], verified:true },
  { id:"isef", title:"Regeneron ISEF", provider:"Society for Science", category:"Science competitions", country:"International", format:"In person", summary:"International science and engineering fair pathway through affiliated regional and national fairs.", audience:"Eligibility and qualification depend on affiliated fair rules", image:photos.research, imageNote:"Illustrative science-lab image — not an official ISEF poster.", officialUrl:"https://www.societyforscience.org/isef/", tags:["STEM","Science fair","Research"], verified:true },
  { id:"mitacs", title:"Mitacs Globalink Research Internship", provider:"Mitacs", category:"Internships", country:"Canada", format:"In person", summary:"Research internship programme for eligible international undergraduate students; check current participating countries and criteria.", audience:"Specific university-year and country requirements", image:photos.internship, imageNote:"Illustrative research-team photo.", officialUrl:"https://www.mitacs.ca/our-programs/globalink-research-internship-students/", tags:["Canada","Research","Undergraduate"], verified:true },
  { id:"coursera", title:"Coursera Courses", provider:"Coursera", category:"Workshops & training", country:"Global", format:"Online", summary:"Browse online courses and professional learning programmes. Fees and financial aid vary by course.", audience:"Course-specific prerequisites apply", image:photos.learning, imageNote:"Illustrative learning image.", officialUrl:"https://www.coursera.org/", tags:["Learning","Online","Skills"], verified:true },
];

const countries = ["Any country","India","United States","United Kingdom","Canada","Germany","Japan","Switzerland","Australia","Singapore","Global / Remote"];
const localKey = "scholarhub-v1";
type Profile = { age: string; country: string; education: string; interests: string; project: string; skills: string; mode: string };
const emptyProfile: Profile = { age:"", country:"India", education:"", interests:"", project:"", skills:"", mode:"Any" };

function App() {
  const [active, setActive] = useState<Category | "All">("All");
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("Any country");
  const [saved, setSaved] = useState<string[]>(() => JSON.parse(localStorage.getItem(localKey+":saved") || "[]"));
  const [profile, setProfile] = useState<Profile>(() => JSON.parse(localStorage.getItem(localKey+":profile") || "null") || emptyProfile);
  const [profileOpen, setProfileOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [projects, setProjects] = useState<{name:string;type:string;description:string;url:string}[]>(() => JSON.parse(localStorage.getItem(localKey+":projects") || "[]"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  const filtered = useMemo(() => opportunities.filter(o => {
    const text = [o.title,o.provider,o.country,o.summary,o.category,...o.tags].join(" ").toLowerCase();
    return (active==="All" || o.category===active) &&
      (country==="Any country" || o.country.toLowerCase().includes(country.toLowerCase()) || o.country==="Global" || o.country==="Global / Remote" || o.country.includes("Global")) &&
      (!search || text.includes(search.toLowerCase())) &&
      (!showSaved || saved.includes(o.id));
  }), [active,country,search,showSaved,saved]);

  const toggleSave = (id:string) => {
    const next = saved.includes(id) ? saved.filter(x=>x!==id) : [...saved,id];
    setSaved(next); localStorage.setItem(localKey+":saved",JSON.stringify(next));
  };
  const updateProfile = (e:FormEvent) => { e.preventDefault(); localStorage.setItem(localKey+":profile",JSON.stringify(profile)); setProfileOpen(false); };
  const addProject = (e:FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget);
    const next = [...projects,{name:String(fd.get("name")),type:String(fd.get("type")),description:String(fd.get("description")),url:String(fd.get("url"))}];
    setProjects(next); localStorage.setItem(localKey+":projects",JSON.stringify(next)); setProjectOpen(false); e.currentTarget.reset();
  };

  return <MotionConfig reducedMotion="user">
    <div className="min-h-screen overflow-x-hidden bg-[#060a18] text-slate-100">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute right-[-12rem] top-[30rem] h-[32rem] w-[32rem] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.08]" style={{backgroundImage:"linear-gradient(rgba(130,160,255,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(130,160,255,.35) 1px,transparent 1px)",backgroundSize:"52px 52px"}} />
      </div>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080e20]/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="#home" className="flex items-center gap-2 text-xl font-black tracking-tight"><span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-500"><Compass size={20}/></span>Scholar<span className="text-cyan-300">Hub</span></a>
          <nav className="hidden items-center gap-5 text-sm text-slate-300 lg:flex">
            <a href="#explore" className="hover:text-white">Explore</a><a href="#categories" className="hover:text-white">Categories</a><a href="#showcase" className="hover:text-white">Project showcase</a><a href="#matcher" className="hover:text-white">Opportunity matcher</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={()=>setShowSaved(v=>!v)} className="hidden rounded-xl border border-white/10 px-3 py-2 text-sm sm:inline-flex"><Bookmark size={16} className="mr-2"/>{showSaved?"All listings":"Saved"}</button>
            <button onClick={()=>setProfileOpen(true)} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold">My profile</button>
            <button onClick={()=>setMobileOpen(v=>!v)} className="rounded-lg border border-white/10 p-2 lg:hidden" aria-label="Toggle menu">{mobileOpen?<X/>:<Menu/>}</button>
          </div>
        </div>
        {mobileOpen && <nav className="grid gap-3 border-t border-white/10 px-5 py-4 text-sm lg:hidden"><a href="#explore" onClick={()=>setMobileOpen(false)}>Explore</a><a href="#categories" onClick={()=>setMobileOpen(false)}>Categories</a><a href="#showcase" onClick={()=>setMobileOpen(false)}>Project showcase</a><a href="#matcher" onClick={()=>setMobileOpen(false)}>Opportunity matcher</a></nav>}
      </header>

      <main className="relative z-10">
        <section id="home" className="mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-20 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:pt-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/5 px-4 py-2 text-xs font-semibold tracking-wide text-cyan-200"><Sparkles size={14}/> YOUR NEXT BIG OPPORTUNITY STARTS HERE</div>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">One platform.<br/><span className="bg-gradient-to-r from-blue-300 via-cyan-300 to-violet-300 bg-clip-text text-transparent">Every opportunity.</span></h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Discover scholarships, hackathons, internships, research programmes and places to showcase what you build — across the world.</p>
            <div className="mt-9 flex flex-wrap gap-3"><a href="#explore" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 font-semibold shadow-lg shadow-blue-900/40">Explore opportunities <ChevronRight size={18}/></a><button onClick={()=>setProjectOpen(true)} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold hover:bg-white/10"><UploadCloud size={18}/> Showcase project</button></div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-400"><span><strong className="text-white">15</strong> categories</span><span><strong className="text-white">{opportunities.length}</strong> starter listings</span><span><strong className="text-white">Global</strong> discovery</span></div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-blue-500/20 to-violet-500/20 blur-2xl"/>
            <img src={photos.project} alt="Students collaborating on a project" className="relative h-[390px] w-full rounded-[2rem] border border-white/15 object-cover shadow-2xl"/>
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-slate-950/75 p-4 backdrop-blur-xl"><div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={17} className="text-emerald-300"/> Discover from original providers</div><p className="mt-1 text-xs text-slate-300">Always check eligibility, deadlines and current availability on the official website.</p></div>
          </div>
        </section>

        <section id="categories" className="mx-auto max-w-7xl px-5 py-12">
          <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[.2em] text-cyan-300">Explore your path</p><h2 className="mt-2 text-3xl font-bold sm:text-4xl">Every kind of opportunity</h2><p className="mt-3 text-slate-400">Choose a category to find programmes, events and ways to grow.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            {categories.map((c,i)=>{const Icon=c.icon;return <motion.button whileHover={{y:-4}} key={c.name} onClick={()=>{setActive(c.name);document.getElementById("explore")?.scrollIntoView({behavior:"smooth"});}} className="rounded-2xl border border-white/10 bg-white/[.045] p-5 text-left transition hover:border-cyan-300/40 hover:bg-white/[.08]"><span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-cyan-200"><Icon size={21}/></span><span className="mt-4 block font-semibold">{c.name}</span><span className="mt-1 block text-xs leading-5 text-slate-400">{c.description}</span></motion.button>})}
          </div>
        </section>

        <section id="explore" className="mx-auto max-w-7xl px-5 py-16">
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-sm font-semibold uppercase tracking-[.2em] text-cyan-300">Discover worldwide</p><h2 className="mt-2 text-3xl font-bold sm:text-4xl">Opportunity explorer</h2><p className="mt-3 text-slate-400">Starter directory linking to official provider websites. Listings are not live-verified in real time.</p></div><span className="text-sm text-slate-400">{filtered.length} results</span></div>
          <div className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/[.04] p-4 md:grid-cols-[1fr_220px]">
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4"><Search size={18} className="text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title, provider, country or skill..." className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-500"/></label>
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3"><Globe2 size={17} className="text-cyan-300"/><select value={country} onChange={e=>setCountry(e.target.value)} className="w-full bg-transparent py-3 text-sm outline-none">{countries.map(c=><option key={c} className="bg-slate-900">{c}</option>)}</select></label>
          </div>
          <div className="mb-6 flex flex-wrap gap-2"><button onClick={()=>setActive("All")} className={`rounded-full px-4 py-2 text-sm ${active==="All"?"bg-blue-600 text-white":"border border-white/10 text-slate-300"}`}>All</button>{categories.map(c=><button key={c.name} onClick={()=>setActive(c.name)} className={`rounded-full px-4 py-2 text-sm ${active===c.name?"bg-blue-600 text-white":"border border-white/10 text-slate-300 hover:bg-white/10"}`}>{c.name}</button>)}</div>
          {filtered.length===0?<div className="rounded-2xl border border-white/10 p-10 text-center text-slate-400">No matching listings. Try another category or country.</div>:<div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((o,i)=><motion.article key={o.id} initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.025}} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0d152a]/90 transition hover:-translate-y-1 hover:border-cyan-300/35 hover:shadow-xl hover:shadow-blue-950/30">
              <div className="relative h-48 overflow-hidden"><img src={o.image} alt={o.imageNote} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><div className="absolute inset-0 bg-gradient-to-t from-[#0d152a] via-transparent to-black/10"/><span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs backdrop-blur">{o.category}</span><button onClick={()=>toggleSave(o.id)} aria-label={saved.includes(o.id)?"Remove saved listing":"Save listing"} className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/50 p-2 backdrop-blur">{saved.includes(o.id)?<BookmarkCheck size={18} className="text-cyan-300"/>:<Bookmark size={18}/>}</button></div>
              <div className="p-5"><div className="flex items-center justify-between gap-2 text-xs text-slate-400"><span>{o.provider}</span><span className="inline-flex items-center gap-1 text-emerald-300"><ShieldCheck size={13}/> Official source link</span></div><h3 className="mt-3 text-xl font-bold">{o.title}</h3><p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-300">{o.summary}</p><div className="mt-4 flex flex-wrap gap-2">{o.tags.map(t=><span key={t} className="rounded-full bg-white/[.06] px-2.5 py-1 text-xs text-slate-300">{t}</span>)}</div><div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400"><span className="inline-flex items-center gap-1"><Globe2 size={14}/>{o.country}</span><span>{o.format}</span></div><p className="mt-3 text-xs text-amber-200/80">{o.imageNote}</p><a href={o.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold">Visit official provider <ExternalLink size={15}/></a></div>
            </motion.article>)}
          </div>}
        </section>

        <section id="matcher" className="mx-auto max-w-7xl px-5 py-16"><div className="grid gap-8 rounded-[2rem] border border-blue-300/20 bg-gradient-to-br from-blue-950/70 via-[#101a35] to-violet-950/50 p-8 md:grid-cols-[1fr_auto] md:items-center md:p-12"><div><div className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-200"><Sparkles size={17}/> PERSONALIZED DISCOVERY</div><h2 className="mt-3 text-3xl font-bold sm:text-4xl">Find opportunities that fit your journey.</h2><p className="mt-4 max-w-2xl leading-7 text-slate-300">Add your age range, country, education level, interests, skills and project type. ScholarHub can then filter listings and explain which requirements you still need to check.</p><p className="mt-3 text-xs text-slate-400">Initial matching is rule-based and runs in your browser. It is not an AI service or an eligibility guarantee.</p></div><button onClick={()=>setProfileOpen(true)} className="rounded-xl bg-white px-6 py-4 font-bold text-slate-950 hover:bg-cyan-100">Build my profile <ChevronRight className="ml-2 inline" size={18}/></button></div></section>

        <section id="showcase" className="mx-auto max-w-7xl px-5 py-16"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[.2em] text-cyan-300">Build something great</p><h2 className="mt-2 text-3xl font-bold sm:text-4xl">Showcase your project</h2><p className="mt-3 text-slate-400">Create a simple local portfolio of your website, app, software, AI or research project.</p></div><button onClick={()=>setProjectOpen(true)} className="rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-5 py-3 text-sm font-semibold text-cyan-100"><UploadCloud className="mr-2 inline" size={17}/> Add project</button></div>
          {projects.length===0?<div className="rounded-2xl border border-dashed border-white/20 bg-white/[.03] p-10 text-center"><Presentation className="mx-auto text-cyan-300" size={32}/><h3 className="mt-4 text-lg font-semibold">Your project gallery starts here</h3><p className="mt-2 text-sm text-slate-400">Add a project to keep its description and demo link in this browser.</p></div>:<div className="grid gap-4 md:grid-cols-2">{projects.map((p,i)=><article key={i} className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><span className="text-xs text-cyan-300">{p.type}</span><h3 className="mt-2 text-xl font-bold">{p.name}</h3><p className="mt-2 text-sm text-slate-300">{p.description}</p>{p.url&&<a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-cyan-200">Open project <ExternalLink size={14}/></a>}</article>)}</div>}
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16"><div className="rounded-2xl border border-white/10 bg-white/[.04] p-7 md:p-10"><h2 className="text-2xl font-bold">Trust, transparency and real applications</h2><div className="mt-6 grid gap-6 md:grid-cols-3"><div><ShieldCheck className="text-emerald-300"/><h3 className="mt-3 font-semibold">Original provider links</h3><p className="mt-2 text-sm leading-6 text-slate-400">Use the provider's own website to confirm details and submit applications.</p></div><div><CalendarDays className="text-cyan-300"/><h3 className="mt-3 font-semibold">Check current deadlines</h3><p className="mt-2 text-sm leading-6 text-slate-400">This starter directory does not claim live deadline verification. Always check the current call.</p></div><div><Globe2 className="text-violet-300"/><h3 className="mt-3 font-semibold">Country-aware discovery</h3><p className="mt-2 text-sm leading-6 text-slate-400">A host country does not automatically mean all nationalities are eligible.</p></div></div></div></section>
      </main>
      <footer className="relative z-10 border-t border-white/10 px-5 py-10 text-center text-sm text-slate-500">© {new Date().getFullYear()} ScholarHub · Discover. Build. Achieve. <span className="block mt-2">Opportunity details can change. Confirm eligibility and application status with each official provider.</span></footer>

      {profileOpen&&<div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"><form onSubmit={updateProfile} className="my-8 w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0d1730] p-6 shadow-2xl sm:p-8"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-cyan-300">Personalized profile</p><h2 className="mt-1 text-2xl font-bold">Tell us about your goals</h2></div><button type="button" onClick={()=>setProfileOpen(false)} className="rounded-lg p-2 hover:bg-white/10" aria-label="Close"><X/></button></div><div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[{k:"age",label:"Age range",placeholder:"e.g. 16–17"},{k:"country",label:"Country of residence",placeholder:"India"},{k:"education",label:"Education level",placeholder:"Class 11, undergraduate..."},{k:"interests",label:"Interests",placeholder:"AI, science, business..."},{k:"project",label:"Project type",placeholder:"Website, app, software, AI..."},{k:"skills",label:"Skills / technologies",placeholder:"Python, React, design..."}].map(f=><label key={f.k} className="text-sm text-slate-300">{f.label}<input value={profile[f.k as keyof Profile]} onChange={e=>setProfile({...profile,[f.k]:e.target.value})} placeholder={f.placeholder} className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-3 text-white outline-none focus:border-cyan-300/50"/></label>)}
        <label className="text-sm text-slate-300 sm:col-span-2">Preferred participation<select value={profile.mode} onChange={e=>setProfile({...profile,mode:e.target.value})} className="mt-2 w-full rounded-xl border border-white/10 bg-[#101a35] px-3 py-3"><option>Any</option><option>Online</option><option>In person</option><option>Hybrid</option></select></label></div><p className="mt-4 text-xs text-slate-500">Use an age range only. Profile information is stored in this browser and is not sent to a server.</p><button className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 font-semibold">Save profile</button></form></div>}

      {projectOpen&&<div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"><form onSubmit={addProject} className="my-8 w-full max-w-xl rounded-3xl border border-white/15 bg-[#0d1730] p-6 shadow-2xl"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-cyan-300">Project gallery</p><h2 className="mt-1 text-2xl font-bold">Add your project</h2></div><button type="button" onClick={()=>setProjectOpen(false)} className="rounded-lg p-2 hover:bg-white/10" aria-label="Close"><X/></button></div><div className="mt-6 grid gap-4"><label className="text-sm text-slate-300">Project name<input name="name" required maxLength={80} className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-3"/></label><label className="text-sm text-slate-300">Project type<select name="type" className="mt-2 w-full rounded-xl border border-white/10 bg-[#101a35] px-3 py-3">{["Website","Android / iOS app","Desktop software","AI / machine learning","Hardware / IoT","Research","Game","Web3","Social impact","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label className="text-sm text-slate-300">Description<textarea name="description" required maxLength={500} rows={3} className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-3"/></label><label className="text-sm text-slate-300">Live demo or GitHub URL<input name="url" type="url" placeholder="https://" className="mt-2 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-3"/></label></div><p className="mt-4 text-xs text-slate-500">Projects are stored locally in this browser in this prototype; they are not publicly uploaded.</p><button className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 font-semibold">Save project locally</button></form></div>}
    </div>
  </MotionConfig>;
}

export default App;
