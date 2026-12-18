"use client";

import { useEffect, useState } from "react";
import { Bell, Menu, Home as HomeIcon, Newspaper, CalendarDays, UserRound, Search, Filter, ChevronRight, ArrowRight, Tractor, Leaf, HandCoins, Wheat, Mail, Phone, Bookmark, Clock3, X } from "lucide-react";
import { addGazdaGrowNotificationListener, syncGazdaGrowPush, type NotificationPreferences } from "../lib/push-notifications";

type Screen = "home" | "funding" | "news" | "deadlines" | "contact" | "newsletter";
const opportunities = [
  { title: "Mezőgazdasági beruházások támogatása", desc: "Eszközbeszerzés, gépfejlesztés és telephelyfejlesztés.", tag: "Aktuális", date: "Tájékoztató jellegű" },
  { title: "Energiahatékonysági fejlesztések gazdaságoknak", desc: "Megújuló energia, korszerűsítés és energiaköltség-csökkentés.", tag: "Hamarosan", date: "Figyelje a hivatalos felhívást" },
  { title: "Fiatal gazdák induló támogatása", desc: "Információk a fiatal mezőgazdasági termelők lehetőségeiről.", tag: "Információ", date: "Részletek hamarosan" }
];
type LiveDeadline = { id: string; title: string; date: string; timestamp: number; category: string; url: string; excerpt: string };
const monthNumbers: Record<string, number> = { január:1, február:2, március:3, április:4, május:5, június:6, július:7, augusztus:8, szeptember:9, október:10, november:11, december:12 };
function extractLiveDeadlines(post: any): LiveDeadline[] {
  const raw = [post?.title?.rendered, post?.content?.rendered, post?.excerpt?.rendered].filter(Boolean).join(" ");
  const text = raw.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/\s+/g, " ");
  const matches: { year:number; month:number; day:number; index:number }[] = [];
  const patterns = [
    /(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?/g,
    /(20\d{2})\.\s*(január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)\s+(\d{1,2})\.?/gi
  ];
  for (const re of patterns) {
    for (const m of text.matchAll(re)) {
      const year = Number(m[1]);
      const month = /^\d+$/.test(m[2]) ? Number(m[2]) : monthNumbers[m[2].toLocaleLowerCase("hu-HU")];
      const day = Number(m[3]);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day) matches.push({ year, month, day, index: m.index ?? 0 });
    }
  }
  const unique = [...new Map(matches.map(m => [`${m.year}-${m.month}-${m.day}`, m])).values()].sort((a,b)=>a.index-b.index);
  const today = new Date(); today.setHours(0,0,0,0);
  const title = String(post?.title?.rendered ?? "GazdaGrow pályázati információ").replace(/<[^>]*>/g, "").trim();
  const terms = post?._embedded?.["wp:term"]?.flat?.() ?? [];
  const category = terms.find((term:any)=>term?.taxonomy==="category")?.name ?? "GazdaGrow";
  const url = post?.link ?? "https://gazdagrow.hu/hirek/";
  const excerpt = String(post?.excerpt?.rendered ?? "").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
  return unique.map(m => {
    const date = new Date(m.year, m.month - 1, m.day);
    return { id: `${post?.id ?? title}-${m.year}-${m.month}-${m.day}`, title, date: date.toLocaleDateString("hu-HU",{year:"numeric",month:"long",day:"numeric"}), timestamp: date.getTime(), category, url, excerpt };
  }).filter(item => item.timestamp >= today.getTime());
}

const contacts = [
  { name: "Keresztesi Gábor", role: "Vezető pályázatíró", phone: "+36204864421", email: "palyazat@gazdagrow.hu" },
  { name: "Bakos Gyula Máté", role: "Vezető mezőgazdasági szaktanácsadó", phone: "+36207700257", email: "szaktan@gazdagrow.hu" },
  { name: "Balogh Evelin", role: "Növényvédelmi szakirányító, növényorvos", phone: "+36203192904", email: "novenyvedelem@gazdagrow.hu" },
  { name: "Lehoczki Áron", role: "Szaktanácsadó, növényorvos, pályázatíró", phone: "+36204048703", email: "tamogatas@gazdagrow.hu" }
];
const articles = [
  { category: "Mezőgazdasági szaktanácsadás", title: "Új szabályok a Natura 2000 gyepek kaszálására – 2027-től változik a bejelentés és a kaszálatlan terület szabálya", date: "2026. október 6.", url: "https://gazdagrow.hu/" },
  { category: "Mezőgazdasági szaktanácsadás", title: "Hármas mentesség: Hogyan és miért fontos igazolni?", date: "2026. október 6.", url: "https://gazdagrow.hu/" },
  { category: "Mezőgazdasági pályázatok", title: "Megnyertük a pályázatot – de a munka csak most kezdődik", date: "2026. október 6.", url: "https://gazdagrow.hu/2026/10/06/megnyertuk-a-palyazatot-de-a-munka-csak-most-kezdodik/" },
  { category: "Mezőgazdasági pályázatok", title: "Bezárult a nagy pályázati hullám – milyen agrártámogatási lehetőségek maradtak 2026 őszére?", date: "2026. szeptember 11.", url: "https://gazdagrow.hu/2026/09/11/bezarult-a-nagy-palyazati-hullam-milyen-agrartamogatasi-lehetosegek-maradtak-2026-oszere/" },
  { category: "Növényvédelem", title: "Őszi növényvédelmi körkép 2026: mire figyeljünk a száraz, meleg időjárásban?", date: "2026. október 6.", url: "https://gazdagrow.hu/hirek/" }
];

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Mindegyik");
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [newsArticles, setNewsArticles] = useState(articles);
  const [newsStatus, setNewsStatus] = useState<"loading" | "live" | "fallback">("loading");
  const [liveDeadlines, setLiveDeadlines] = useState<LiveDeadline[]>([]);
  const [deadlineStatus, setDeadlineStatus] = useState<"loading" | "live" | "empty" | "fallback">("loading");
  const [pushStatus, setPushStatus] = useState("");
  const [pushBusy, setPushBusy] = useState(false);
  const [notificationSettingsOpen, setNotificationSettingsOpen] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>({ enabled: false, news: true, funding: true, deadlines: true });
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterNotice, setNewsletterNotice] = useState("");
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("gazdagrow-notification-preferences");
      if (stored) setNotificationPrefs(current => ({ ...current, ...JSON.parse(stored) }));
    } catch {}
  }, []);

  const saveNotificationPrefs = (next: NotificationPreferences) => {
    setNotificationPrefs(next);
    try { localStorage.setItem("gazdagrow-notification-preferences", JSON.stringify(next)); } catch {}
  };

  useEffect(() => {
    void addGazdaGrowNotificationListener(setPushStatus);
  }, []);

  const applyNotificationPrefs = async (next: NotificationPreferences) => {
    saveNotificationPrefs(next);
    if (!pushBusy) {
      setPushBusy(true);
      try { await syncGazdaGrowPush(next, setPushStatus); }
      catch { saveNotificationPrefs({ ...next, enabled: false }); setPushStatus("Nem sikerült engedélyezni az értesítéseket. Ellenőrizze a telefon engedélyeit és a Firebase-beállításokat."); }
      finally { setPushBusy(false); }
    }
  };

  const turnOnNotifications = async () => {
    if (pushBusy) return;
    await applyNotificationPrefs({ ...notificationPrefs, enabled: true });
  };

  const toggleNotificationCategory = async (key: "news" | "funding" | "deadlines") => {
    await applyNotificationPrefs({ ...notificationPrefs, [key]: !notificationPrefs[key] });
  };

  const turnOffNotifications = async () => {
    if (pushBusy) return;
    await applyNotificationPrefs({ ...notificationPrefs, enabled: false });
  };

  useEffect(() => {
    let active = true;
    const loadNews = async () => {
      try {
        const response = await fetch("https://gazdagrow.hu/wp-json/wp/v2/posts?per_page=20&_embed");
        if (!response.ok) throw new Error("News feed unavailable");
        const posts = await response.json();
        if (!Array.isArray(posts)) throw new Error("Invalid news feed");
        const clean = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#8217;/g, "’").replace(/&#8211;/g, "–").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
        const liveArticles = posts.map((post: any) => {
          const terms = post?._embedded?.["wp:term"]?.flat?.() ?? [];
          return {
            category: terms.find((term: any) => term?.taxonomy === "category")?.name ?? "GazdaGrow-hír",
            title: clean(post?.title?.rendered ?? "Cím nélküli hír"),
            date: post?.date ? new Date(post.date).toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric" }) : "",
            url: post?.link ?? "https://gazdagrow.hu/hirek/",
            image: post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? "",
            excerpt: clean(post?.excerpt?.rendered ?? "")
          };
        }).filter((post: any) => post.title && post.url);
        const extractedDeadlines = posts.flatMap((post: any) => {
          const content = String(post?.content?.rendered ?? "");
          const title = String(post?.title?.rendered ?? "");
          if (!/pályázat|támogatás|határidő|benyújt|beadási|kérelem|szakasz/i.test(content + " " + title)) return [];
          return extractLiveDeadlines(post);
        }).sort((a: LiveDeadline,b: LiveDeadline)=>a.timestamp-b.timestamp);
        if (active) {
          setLiveDeadlines(extractedDeadlines);
          setDeadlineStatus(extractedDeadlines.length ? "live" : "empty");
        }
        if (active && liveArticles.length) { setNewsArticles(liveArticles); setNewsStatus("live"); }
        else if (active) setNewsStatus("fallback");
      } catch { if (active) { setNewsStatus("fallback"); setDeadlineStatus("fallback"); } }
    };
    loadNews();
    return () => { active = false; };
  }, [screen]);

  const go = (next: Screen) => { setScreen(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const filtered = opportunities.filter(item => (category === "Mindegyik" || item.tag === category) && (item.title + item.desc).toLowerCase().includes(query.toLowerCase()));

  return <main className="mobile-app">
    <header className="app-header">
      <button className="plain-icon" aria-label="Menü" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      <button className="app-brand" onClick={() => go("home")}><span className="brand-emblem"><img src="/icon.svg" alt="" /></span><span><b>Gazda<span>Grow</span></b><small>Gondolkodunk a jövőben.</small></span></button>
      <button className="plain-icon notification" aria-label="Értesítési beállítások" onClick={() => setNotificationSettingsOpen(value => !value)}><Bell/><i style={{ background: notificationPrefs.enabled ? "#6d8b3c" : "#c68c18" }}/></button>
    </header>

    {notificationSettingsOpen && <section className="notification-panel" aria-label="Értesítési beállítások">
      <div className="notification-panel-heading"><div><strong>Értesítési beállítások</strong><small>Döntse el, miről szeretne értesítést kapni.</small></div><button className="notification-close" onClick={() => setNotificationSettingsOpen(false)} aria-label="Bezárás"><X size={19}/></button></div>
      <label className="notification-option master"><span><b>Telefonos értesítések</b><small>{notificationPrefs.enabled ? "Bekapcsolva" : "Kikapcsolva"}</small></span><input type="checkbox" checked={notificationPrefs.enabled} disabled={pushBusy} onChange={event => event.target.checked ? turnOnNotifications() : turnOffNotifications()}/></label>
      <div className="notification-subtitle">Milyen témákról értesüljön?</div>
      <label className="notification-option"><span>Új agrárhírek</span><input type="checkbox" checked={notificationPrefs.news} disabled={pushBusy} onChange={() => toggleNotificationCategory("news")}/></label>
      <label className="notification-option"><span>Új pályázatok</span><input type="checkbox" checked={notificationPrefs.funding} disabled={pushBusy} onChange={() => toggleNotificationCategory("funding")}/></label>
      <label className="notification-option"><span>Fontos határidők</span><input type="checkbox" checked={notificationPrefs.deadlines} disabled={pushBusy} onChange={() => toggleNotificationCategory("deadlines")}/></label>
      <p className="notification-note">A választott témák alapján a készülék feliratkozik a megfelelő Firebase értesítési csatornákra.</p>
    </section>}

    {pushStatus && <div role="status" style={{ margin: "8px 16px", padding: "10px 12px", borderRadius: 10, background: "#f4edda", color: "#46512d", fontSize: 12 }}>{pushStatus}</div>}

    {menuOpen && <div className="drawer">{([["home","Kezdőlap"],["funding","Pályázatok"],["news","Agrárhírek"],["deadlines","Határidők"],["newsletter","Hírlevél"],["contact","Kapcsolat"]] as [Screen,string][]).map(([id,label])=><button key={id} onClick={()=>go(id)}>{label}<ChevronRight size={17}/></button>)}</div>}

    {screen === "home" && <section className="screen home-screen">
      <div className="hero-copy"><span className="eyebrow">GAZDÁLKODÓKNAK, A JÖVŐÉRT</span><h1>A fejlődés lehetősége <em>itt kezdődik.</em></h1><p>Naprakész pályázati információk, mezőgazdasági hírek és fontos határidők.</p></div>
      <div className="landscape"><div className="sun"/><div className="hill hill-one"/><div className="hill hill-two"/><div className="hill hill-three"/></div>
      <button className="gold-cta" onClick={()=>go("funding")}>Aktuális pályázatok <ArrowRight size={20}/></button>
      <div className="quick-grid">
        <button onClick={()=>go("funding")}><HandCoins/><b>Pályázatok</b><small>Támogatások, lehetőségek</small></button>
        <button onClick={()=>go("news")}><Newspaper/><b>Agrárhírek</b><small>Szakmai hírek, változások</small></button>
        <button onClick={()=>go("deadlines")}><CalendarDays/><b>Határidők</b><small>Fontos dátumok</small></button>
        <button onClick={()=>go("contact")}><UserRound/><b>Szakmai segítség</b><small>Munkatársaink, elérhetőségek</small></button>
      </div>
      <div className="welcome-note"><Leaf size={18}/><span>Hiteles szakmai tájékoztatás<br/><b>mezőgazdasági szereplőknek</b></span></div>
      <button className="newsletter-teaser" onClick={()=>go("newsletter")}><span className="newsletter-teaser-icon"><Mail size={21}/></span><span><b>Iratkozzon fel hírlevelünkre!</b><small>Értesüljön elsőként az új pályázatokról és agrárhírekről.</small></span><ArrowRight size={19}/></button>
    </section>}

    {screen === "funding" && <section className="screen">
      <span className="eyebrow">TÁMOGATÁSOK EGY HELYEN</span><h1 className="page-title">Pályázati <em>lehetőségek</em></h1><p className="intro">Aktuális, nyitott és hamarosan induló támogatások egy helyen.</p>
      <div className="search-field"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Keresés a pályázatokban..."/><button aria-label="Szűrők"><Filter size={18}/></button></div>
      <div className="chips">{["Mindegyik","Aktuális","Hamarosan","Információ"].map(x=><button className={category===x?"chip active":"chip"} key={x} onClick={()=>setCategory(x)}>{x}</button>)}</div>
      <div className="opportunity-list">{filtered.map((item,i)=><article className="opportunity" key={item.title}><div className="opportunity-art"><Tractor size={37}/></div><div className="opportunity-content"><span className={item.tag==="Aktuális"?"tag green":"tag"}>{item.tag}</span><h3>{item.title}</h3><p>{item.desc}</p><small><CalendarDays size={14}/>{item.date}</small><button className="detail-link" onClick={()=>go("contact")}>Érdekel <ChevronRight size={16}/></button></div><button className="save" aria-label="Mentés" onClick={()=>setSaved(s=>s.includes(item.title)?s.filter(x=>x!==item.title):[...s,item.title])}><Bookmark size={18} fill={saved.includes(item.title)?"currentColor":"none"}/></button></article>)}{filtered.length===0&&<p className="empty">Nincs találat a keresésre.</p>}</div>
      <p className="disclaimer">A felsorolt elemek bemutató tartalmak, nem minősülnek aktuális pályázati felhívásnak. Mindig ellenőrizze a hivatalos kiírást.</p>
    </section>}

    {screen === "news" && <section className="screen">
      <span className="eyebrow">NAPRAKÉSZ INFORMÁCIÓK</span><h1 className="page-title">Agrárhírek</h1><p className="intro">Friss mezőgazdasági hírek, jogszabályváltozások és szakmai információk.</p>
      <p className="intro">{newsStatus === "live" ? "A honlap legfrissebb hírei – automatikusan frissülő tartalom." : newsStatus === "loading" ? "Hírek betöltése a GazdaGrow honlapjáról…" : "A honlapi hírcsatorna jelenleg nem érhető el; a korábban beépített hírek láthatók."}</p><div className="article-list">{newsArticles.map((article: any)=><article className="feature-news" key={article.url + article.title}>{article.image && <img src={article.image} alt="" style={{ width: "100%", borderRadius: 12, marginBottom: 12, objectFit: "cover", maxHeight: 190 }} />}<span className="tag green">{article.category}</span><h3>{article.title}</h3><p><Clock3 size={14}/> {article.date}</p>{article.excerpt && <p>{article.excerpt}</p>}<a className="detail-link" href={article.url} target="_blank" rel="noreferrer">Eredeti cikk megnyitása <ArrowRight size={16}/></a></article>)}</div><a className="detail-link" href="https://gazdagrow.hu/hirek/" target="_blank" rel="noreferrer">Összes GazdaGrow-hír <ChevronRight size={16}/></a>
      <div className="deadline-heading"><CalendarDays size={25}/><h2>Közelgő határidők</h2></div>
      <div className="deadline-list">
        {deadlineStatus === "loading" && <div className="deadline-empty">Határidők betöltése a GazdaGrow honlapjáról…</div>}
        {deadlineStatus === "fallback" && <div className="deadline-empty">A honlapi határidő-adatok jelenleg nem érhetők el. Kérjük, próbálja újra később.</div>}
        {deadlineStatus === "empty" && <div className="deadline-empty">A legfrissebb cikkekben most nem találtunk egyértelmű, jövőbeli határidőt. A fontos részletekért nyissa meg az eredeti pályázati cikkeket.</div>}
        {deadlineStatus === "live" && liveDeadlines.slice(0, 3).map(item => <div className="deadline" key={item.id}><b className="date-box">{item.date}</b><span><strong>{item.title}</strong><small>{item.category}</small></span><a href={item.url} target="_blank" rel="noreferrer" aria-label="Forráscikk megnyitása"><ArrowRight size={19}/></a></div>)}
      </div>
    </section>}

    {screen === "deadlines" && <section className="screen">
      <span className="eyebrow">NAPRAKÉSZ PÁLYÁZATI INFORMÁCIÓK</span><h1 className="page-title">Pályázati <em>határidők</em></h1>
      <p className="intro">A GazdaGrow honlapján közzétett pályázati cikkekből automatikusan kigyűjtött, még el nem múlt dátumok.</p>
      <div className="deadline-summary">
        <div><strong>{liveDeadlines.length}</strong><span>közelgő dátum</span></div>
        <div><strong>{deadlineStatus === "live" ? "ÉLŐ" : deadlineStatus === "loading" ? "…" : "—"}</strong><span>honlapi adatkapcsolat</span></div>
      </div>
      <div className="deadline-heading"><CalendarDays size={25}/><h2>Közelgő határidők</h2></div>
      {deadlineStatus === "loading" && <div className="deadline-empty">Határidők betöltése a GazdaGrow honlapjáról…</div>}
      {deadlineStatus === "fallback" && <div className="deadline-empty">A GazdaGrow honlapja jelenleg nem érhető el. Kérjük, próbálja újra később.</div>}
      {deadlineStatus === "empty" && <div className="deadline-empty">A legfrissebb honlapi cikkekben nem találtunk jövőbeli, egyértelműen megadott dátumot. A cikkek ettől még tartalmazhatnak fontos határidő-információkat.</div>}
      {deadlineStatus === "live" && <div className="deadline-live-list">{liveDeadlines.map(item=><article className="deadline-live-card" key={item.id}>
        <div className="deadline-date"><CalendarDays size={17}/><strong>{item.date}</strong></div>
        <span className="tag green">{item.category}</span>
        <h3>{item.title}</h3>
        {item.excerpt && <p>{item.excerpt}</p>}
        <a className="detail-link" href={item.url} target="_blank" rel="noreferrer">Forráscikk megnyitása <ArrowRight size={16}/></a>
      </article>)}</div>}
      <p className="disclaimer">Az adatok a GazdaGrow WordPress-cikkeiből töltődnek be a fül megnyitásakor. A rendszer a cikkekben szereplő dátumokat gyűjti ki; a pályázati feltételek és az esetleges módosítások ellenőrzéséhez mindig nyissa meg az eredeti forráscikket és a hivatalos felhívást.</p>
      <a className="detail-link" href="https://gazdagrow.hu/mezogazdasagi-palyazatok-es-palyazatiras/" target="_blank" rel="noreferrer">Összes pályázati információ a GazdaGrow oldalán <ArrowRight size={16}/></a>
    </section>}

    {screen === "newsletter" && <section className="screen newsletter-screen">
      <span className="eyebrow">MARADJON NAPRAKÉSZ</span>
      <h1 className="page-title">GazdaGrow <em>hírlevél</em></h1>
      <p className="intro">A legfontosabb agrárhírek, pályázati lehetőségek és határidők közvetlenül az e-mail-fiókjába.</p>
      <div className="newsletter-art"><img src="/newsletter-emblem.webp" alt="GazdaGrow – zöld levelek, aranyló nap és szántóföld motívum"/></div>
      <div className="newsletter-card">
        <h2>Ne maradjon le a lehetőségekről!</h2>
        <p>Adja meg e-mail-címét, és a hozzájárulás után közvetlenül az alkalmazásból indíthatja el a feliratkozást. A megadott címet a hírlevélrendszer csak a megerősítés után aktiválja.</p>
        <form className="newsletter-form" onSubmit={async (event)=>{event.preventDefault(); if(!newsletterConsent || newsletterSubmitting) return; setNewsletterSubmitting(true); setNewsletterNotice(""); try { const endpoint = process.env.NEXT_PUBLIC_NEWSLETTER_API_URL; if(!endpoint) throw new Error("A hírlevélküldő rendszer még nincs összekapcsolva. Kérjük, próbálja meg később."); const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: newsletterEmail.trim(), consent: true, source: "gazdagrow-android-app" }) }); const result = await response.json().catch(()=>({})); if(!response.ok || result?.ok === false) throw new Error(result?.message || "A feliratkozást most nem sikerült elindítani. Kérjük, próbálja újra később."); setNewsletterNotice("Elküldtük a megerősítő e-mailt. Kérjük, nyissa meg a levelünket, és erősítse meg a feliratkozást."); setNewsletterEmail(""); setNewsletterConsent(false); } catch(error) { setNewsletterNotice(error instanceof Error ? error.message : "Váratlan hiba történt. Kérjük, próbálja újra később."); } finally { setNewsletterSubmitting(false); }}}>
          <label htmlFor="newsletter-email">E-mail-cím</label>
          <input id="newsletter-email" type="email" autoComplete="email" placeholder="pelda@email.hu" value={newsletterEmail} onChange={event=>setNewsletterEmail(event.target.value)} required disabled={newsletterSubmitting}/>
          <label className="newsletter-consent"><input type="checkbox" checked={newsletterConsent} onChange={event=>setNewsletterConsent(event.target.checked)} required disabled={newsletterSubmitting}/><span>Elolvastam és elfogadom az <a href="https://gazdagrow.hu/adatkezelesi-szabalyzat/" target="_blank" rel="noreferrer">adatkezelési tájékoztatót</a>, és kifejezetten hozzájárulok ahhoz, hogy a GazdaGrow hírlevelet küldjön a megadott e-mail-címemre.</span></label>
          <button className="gold-cta newsletter-submit" type="submit" disabled={!newsletterEmail || !newsletterConsent || newsletterSubmitting}>{newsletterSubmitting ? "Feliratkozás küldése…" : "Feliratkozom"} <ArrowRight size={19}/></button>
        </form>
        {newsletterNotice && <p className="newsletter-notice" role="status">{newsletterNotice}</p>}
        <div className="newsletter-steps" aria-label="A feliratkozás lépései"><span><b>1</b>E-mail megadása</span><span><b>2</b>Hozzájárulás</span><span><b>3</b>Megerősítő e-mail</span></div><p className="newsletter-privacy">A feliratkozás önkéntes. A cím csak a megerősítő e-mailben található hivatkozás megnyitása után válik aktívvá. A hírlevélről bármikor leiratkozhat.</p>
      </div>
    </section>}

    {screen === "contact" && <section className="screen">
      <span className="eyebrow">KAPCSOLAT</span><h1 className="page-title">Munkatársaink</h1>
      <p className="intro">Keresse közvetlenül a GazdaGrow megfelelő szakemberét.</p>
      <div className="contact-list">{contacts.map(person=><article className="opportunity" key={person.email}><div className="opportunity-art"><UserRound size={32}/></div><div className="opportunity-content"><h3>{person.name}</h3><p>{person.role}</p><a className="detail-link" href={`tel:${person.phone}`}><Phone size={15}/> {person.phone}</a><a className="detail-link" href={`mailto:${person.email}`}><Mail size={15}/> {person.email}</a></div></article>)}</div>
      <article className="feature-news"><h3>GazdaGrow központ</h3><p>3074 Sámsonháza, Rákóczi út 4.</p><a className="detail-link" href="tel:+36203436851"><Phone size={15}/> +36 20 343 6851</a><a className="detail-link" href="mailto:szaktan@gazdagrow.hu"><Mail size={15}/> szaktan@gazdagrow.hu</a><a className="detail-link" href="https://gazdagrow.hu/kapcsolat/" target="_blank" rel="noreferrer">Kapcsolati oldal megnyitása <ArrowRight size={16}/></a></article>
    </section>}



    <nav className="bottom-nav">
      <button className={screen==="home"?"nav-item active":"nav-item"} onClick={()=>go("home")}><HomeIcon/><span>Kezdőlap</span></button>
      <button className={screen==="funding"?"nav-item active":"nav-item"} onClick={()=>go("funding")}><HandCoins/><span>Pályázatok</span></button>
      <button className={screen==="news"?"nav-item active":"nav-item"} onClick={()=>go("news")}><Newspaper/><span>Hírek</span></button>
      <button className={screen==="deadlines"?"nav-item active":"nav-item"} onClick={()=>go("deadlines")}><CalendarDays/><span>Határidők</span></button>
      <button className={screen==="newsletter"?"nav-item active":"nav-item"} onClick={()=>go("newsletter")}><Mail/><span>Hírlevél</span></button>
    </nav>
  </main>;
}
