"use client";

import { useMemo, useState } from "react";
import {
  Bell, CalendarDays, ChevronRight, CircleHelp, FileText, Filter,
  Leaf, Menu, Search, Sprout, Tractor, UserRound, X, Newspaper,
  ArrowUpRight, Bookmark, Clock3
} from "lucide-react";

type Category = "Mindegyik" | "Pályázatok" | "Agrárhírek" | "Határidők";
type Story = {
  id: number;
  category: Exclude<Category, "Mindegyik">;
  title: string;
  summary: string;
  date: string;
  tag: string;
  featured?: boolean;
};

const stories: Story[] = [
  {
    id: 1,
    category: "Pályázatok",
    title: "Figyelje az új mezőgazdasági támogatási lehetőségeket",
    summary: "Egy helyen követheti a gazdálkodóknak szóló aktuális és hamarosan megnyíló pályázati felhívásokat.",
    date: "Friss információk",
    tag: "Pályázati lehetőség",
    featured: true
  },
  {
    id: 2,
    category: "Agrárhírek",
    title: "Fontos tudnivalók a mezőgazdasági támogatásokról",
    summary: "Közérthető összefoglalók a gazdálkodókat érintő változásokról és szakmai hírekről.",
    date: "Szakmai tájékoztató",
    tag: "Agrárhír"
  },
  {
    id: 3,
    category: "Határidők",
    title: "Tartsa szem előtt a közelgő ügyintézési határidőket",
    summary: "A fontos dátumokat és teendőket érdemes időben áttekinteni. A konkrét határidőket mindig a hivatalos felhívás alapján ellenőrizze.",
    date: "Hasznos emlékeztető",
    tag: "Határidő"
  }
];

const categories: Category[] = ["Mindegyik", "Pályázatok", "Agrárhírek", "Határidők"];

export default function Home() {
  const [active, setActive] = useState<Category>("Mindegyik");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const filtered = useMemo(() => stories.filter((story) => {
    const matchesCategory = active === "Mindegyik" || story.category === active;
    const matchesQuery = (story.title + " " + story.summary).toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [active, query]);

  const toggleSaved = (id: number) => {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="GazdaGrow kezdőlap">
          <span className="brand-mark"><Sprout size={25} strokeWidth={1.8} /></span>
          <span className="brand-copy"><strong>Gazda<span>Grow</span></strong><small>Gondolkodunk a jövőben.</small></span>
        </a>
        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          <a className="nav-active" href="#kezdolap">Kezdőlap</a>
          <a href="#hirek">Hírek és pályázatok</a>
          <a href="#rolunk">Rólunk</a>
          <a href="#kapcsolat">Kapcsolat</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button notification-button" aria-label="Értesítések"><Bell size={19} /><i /></button>
          <button className="login-button" onClick={() => document.getElementById("register")?.scrollIntoView({ behavior: "smooth" })}>Belépés / Regisztráció</button>
          <button className="icon-button mobile-menu" aria-label="Menü" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </header>

      <section className="hero" id="kezdolap">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> GAZDÁLKODÓKNAK, A JÖVŐÉRT</div>
          <h1>A fejlődés<br /><em>lehetősége</em> itt kezdődik.</h1>
          <p>Naprakész pályázati információk, mezőgazdasági hírek és fontos határidők – hogy mindig egy lépéssel előrébb járhasson.</p>
          <div className="hero-actions">
            <a className="button-primary" href="#hirek">Aktuális információk <ArrowUpRight size={17} /></a>
            <a className="button-text" href="#rolunk">Ismerje meg a GazdaGrow-t <ChevronRight size={17} /></a>
          </div>
          <div className="hero-proof"><span className="proof-icon"><Leaf size={17} /></span><span>Hiteles szakmai tájékoztatás<br /><b>mezőgazdasági szereplőknek</b></span></div>
        </div>
        <div className="hero-art" aria-label="Mezőgazdasági tájkép">
          <div className="sun-disc" />
          <div className="field field-back" />
          <div className="field field-mid" />
          <div className="field field-front" />
          <div className="hero-stamp"><Sprout size={23} /><span>TERVEZZEN<br />TUDATOSAN</span></div>
          <div className="hero-note"><span className="note-line" /><span>Lehetőség a<br /><b>növekedésre.</b></span></div>
        </div>
      </section>

      <section className="quick-strip" aria-label="Fő témakörök">
        <a href="#hirek"><span className="quick-icon"><FileText size={20} /></span><span><b>Pályázatok</b><small>Új lehetőségek</small></span><ChevronRight size={17} /></a>
        <a href="#hirek"><span className="quick-icon"><Newspaper size={20} /></span><span><b>Agrárhírek</b><small>Fontos változások</small></span><ChevronRight size={17} /></a>
        <a href="#hirek"><span className="quick-icon"><CalendarDays size={20} /></span><span><b>Határidők</b><small>Ne maradjon le</small></span><ChevronRight size={17} /></a>
        <a href="#kapcsolat"><span className="quick-icon"><CircleHelp size={20} /></span><span><b>Szakmai segítség</b><small>Kapcsolatfelvétel</small></span><ChevronRight size={17} /></a>
      </section>

      <section className="news-section" id="hirek">
        <div className="section-heading">
          <div><div className="eyebrow">NAPRAKÉSZEN A MEZŐGAZDASÁGBAN</div><h2>Információ, ami <em>előrevisz.</em></h2><p>A legfontosabb tudnivalók egy helyen, közérthetően.</p></div>
          <div className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Keresés a hírek között..." aria-label="Keresés a hírek között" />{query && <button onClick={() => setQuery("")} aria-label="Keresés törlése"><X size={16} /></button>}</div>
        </div>
        <div className="filter-row"><div className="filter-label"><Filter size={16} /> Témakörök</div>{categories.map((category) => <button key={category} className={active === category ? "filter-chip selected" : "filter-chip"} onClick={() => setActive(category)}>{category}</button>)}</div>
        <div className="story-grid">
          {filtered.map((story) => (
            <article className={story.featured ? "story-card featured-card" : "story-card"} key={story.id}>
              <div className={story.featured ? "story-visual visual-featured" : "story-visual"}>
                <span className="story-visual-icon">{story.category === "Pályázatok" ? <Sprout size={36} /> : story.category === "Határidők" ? <CalendarDays size={36} /> : <Tractor size={36} />}</span>
                <span className="story-tag">{story.tag}</span>
              </div>
              <div className="story-body"><div className="story-meta"><span><Clock3 size={13} /> {story.date}</span><button className={saved.includes(story.id) ? "save-button is-saved" : "save-button"} onClick={() => toggleSaved(story.id)} aria-label="Cikk mentése"><Bookmark size={17} fill={saved.includes(story.id) ? "currentColor" : "none"} /></button></div><h3>{story.title}</h3><p>{story.summary}</p><a className="read-link" href="#kapcsolat">Részletek <ChevronRight size={16} /></a></div>
            </article>
          ))}
          {filtered.length === 0 && <div className="empty-state">Nincs találat. Próbáljon más keresőkifejezést vagy témakört.</div>}
        </div>
        <p className="demo-note">A hírek jelenleg bemutató tartalmak. Élesítés előtt a GazdaGrow által jóváhagyott, aktuális információkkal töltjük fel.</p>
      </section>

      <section className="register-band" id="register">
        <div className="register-icon"><Bell size={23} /></div>
        <div><div className="eyebrow">MARADJON KÉPBEN</div><h2>Ne maradjon le a fontos <em>lehetőségekről.</em></h2><p>Hamarosan személyre szabott értesítésekkel követheti az Önt érdeklő témákat.</p></div>
        <button className="button-primary" onClick={() => alert("A regisztráció a következő fejlesztési lépésben kapcsolódik be.")}>Értesítést kérek <ChevronRight size={17} /></button>
      </section>

      <section className="about-section" id="rolunk"><div className="about-mark"><Sprout size={30} /></div><div><div className="eyebrow">GAZDAGROW</div><h2>Szakértelem a gazdálkodás <em>szolgálatában.</em></h2><p>A GazdaGrow célja, hogy a mezőgazdasági szereplők számára érthető, hasznos és naprakész információkat tegyen elérhetővé.</p></div><a className="button-outline" href="https://gazdagrow.hu/" target="_blank" rel="noreferrer">Hivatalos weboldal <ArrowUpRight size={16} /></a></section>

      <footer id="kapcsolat"><a className="footer-brand" href="#"><Sprout size={20} /> GazdaGrow</a><span>© {new Date().getFullYear()} GazdaGrow. Minden jog fenntartva.</span><a href="https://gazdagrow.hu/" target="_blank" rel="noreferrer">gazdagrow.hu <ArrowUpRight size={13} /></a></footer>
    </main>
  );
}