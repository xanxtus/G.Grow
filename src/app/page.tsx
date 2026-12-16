"use client";

import { useEffect, useState } from "react";
import { Sprout, Bell, Menu, Home as HomeIcon, Newspaper, CalendarDays, UserRound, Search, Filter, ChevronRight, ArrowRight, Tractor, Leaf, HandCoins, Wheat, Check, Mail, Phone, User, Bookmark, Clock3, X } from "lucide-react";
import { addGazdaGrowNotificationListener, syncGazdaGrowPush, type NotificationPreferences } from "../lib/push-notifications";

type Screen = "home" | "funding" | "news" | "deadlines" | "register" | "contact";
const opportunities = [
  { title: "Mezőgazdasági beruházások támogatása", desc: "Eszközbeszerzés, gépfejlesztés és telephelyfejlesztés.", tag: "Aktuális", date: "Tájékoztató jellegű" },
  { title: "Energiahatékonysági fejlesztések gazdaságoknak", desc: "Megújuló energia, korszerűsítés és energiaköltség-csökkentés.", tag: "Hamarosan", date: "Figyelje a hivatalos felhívást" },
  { title: "Fiatal gazdák induló támogatása", desc: "Információk a fiatal mezőgazdasági termelők lehetőségeiről.", tag: "Információ", date: "Részletek hamarosan" }
];
const topics = ["Növénytermesztés", "Állattenyésztés", "Kertészet", "Szőlészet", "Ökológiai gazdálkodás", "Beruházások"];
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
  const [selectedTopics, setSelectedTopics] = useState<string[]>(["Növénytermesztés"]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [newsArticles, setNewsArticles] = useState(articles);
  const [newsStatus, setNewsStatus] = useState<"loading" | "live" | "fallback">("loading");
  const [pushStatus, setPushStatus] = useState("");
  const [pushBusy, setPushBusy] = useState(false);
  const [notificationSettingsOpen, setNotificationSettingsOpen] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>({ enabled: false, news: true, funding: true, deadlines: true });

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
        if (active && liveArticles.length) { setNewsArticles(liveArticles); setNewsStatus("live"); }
        else if (active) setNewsStatus("fallback");
      } catch { if (active) setNewsStatus("fallback"); }
    };
    loadNews();
    return () => { active = false; };
  }, [screen]);

  const go = (next: Screen) => { setScreen(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const toggleTopic = (topic: string) => setSelectedTopics(current => current.includes(topic) ? current.filter(x => x !== topic) : [...current, topic]);
  const filtered = opportunities.filter(item => (category === "Mindegyik" || item.tag === category) && (item.title + item.desc).toLowerCase().includes(query.toLowerCase()));

  return <main className="mobile-app">
    <header className="app-header">
      <button className="plain-icon" aria-label="Menü" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      <button className="app-brand" onClick={() => go("home")}><span className="brand-emblem"><Wheat size={25}/></span><span><b>Gazda<span>Grow</span></b><small>Gondolkodunk a jövőben.</small></span></button>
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

    {menuOpen && <div className="drawer">{([["home","Kezdőlap"],["funding","Pályázatok"],["news","Agrárhírek"],["deadlines","Határidők"],["contact","Kapcsolat"],["register","Regisztráció"]] as [Screen,string][]).map(([id,label])=><button key={id} onClick={()=>go(id)}>{label}<ChevronRight size={17}/></button>)}</div>}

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
    </section>}

    {screen === "funding" && <section className="screen">
      <span className="eyebrow">TÁMOGATÁSOK EGY HELYEN</span><h1 className="page-title">Pályázati <em>lehetőségek</em></h1><p className="intro">Aktuális, nyitott és hamarosan induló támogatások egy helyen.</p>
      <div className="search-field"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Keresés a pályázatokban..."/><button aria-label="Szűrők"><Filter size={18}/></button></div>
      <div className="chips">{["Mindegyik","Aktuális","Hamarosan","Információ"].map(x=><button className={category===x?"chip active":"chip"} key={x} onClick={()=>setCategory(x)}>{x}</button>)}</div>
      <div className="opportunity-list">{filtered.map((item,i)=><article className="opportunity" key={item.title}><div className="opportunity-art"><Tractor size={37}/></div><div className="opportunity-content"><span className={item.tag==="Aktuális"?"tag green":"tag"}>{item.tag}</span><h3>{item.title}</h3><p>{item.desc}</p><small><CalendarDays size={14}/>{item.date}</small><button className="detail-link" onClick={()=>go("register")}>Érdekel <ChevronRight size={16}/></button></div><button className="save" aria-label="Mentés" onClick={()=>setSaved(s=>s.includes(item.title)?s.filter(x=>x!==item.title):[...s,item.title])}><Bookmark size={18} fill={saved.includes(item.title)?"currentColor":"none"}/></button></article>)}{filtered.length===0&&<p className="empty">Nincs találat a keresésre.</p>}</div>
      <p className="disclaimer">A felsorolt elemek bemutató tartalmak, nem minősülnek aktuális pályázati felhívásnak. Mindig ellenőrizze a hivatalos kiírást.</p>
    </section>}

    {screen === "news" && <section className="screen">
      <span className="eyebrow">NAPRAKÉSZ INFORMÁCIÓK</span><h1 className="page-title">Agrárhírek</h1><p className="intro">Friss mezőgazdasági hírek, jogszabályváltozások és szakmai információk.</p>
      <p className="intro">{newsStatus === "live" ? "A honlap legfrissebb hírei – automatikusan frissülő tartalom." : newsStatus === "loading" ? "Hírek betöltése a GazdaGrow honlapjáról…" : "A honlapi hírcsatorna jelenleg nem érhető el; a korábban beépített hírek láthatók."}</p><div className="article-list">{newsArticles.map((article: any)=><article className="feature-news" key={article.url + article.title}>{article.image && <img src={article.image} alt="" style={{ width: "100%", borderRadius: 12, marginBottom: 12, objectFit: "cover", maxHeight: 190 }} />}<span className="tag green">{article.category}</span><h3>{article.title}</h3><p><Clock3 size={14}/> {article.date}</p>{article.excerpt && <p>{article.excerpt}</p>}<a className="detail-link" href={article.url} target="_blank" rel="noreferrer">Eredeti cikk megnyitása <ArrowRight size={16}/></a></article>)}</div><a className="detail-link" href="https://gazdagrow.hu/hirek/" target="_blank" rel="noreferrer">Összes GazdaGrow-hír <ChevronRight size={16}/></a>
      <div className="deadline-heading"><CalendarDays size={25}/><h2>Közelgő határidők</h2></div>
      <div className="deadline-list"><div className="deadline"><b className="date-box">FIGYELJE<br/>A DÁTUMOT</b><span><strong>Mezőgazdasági beruházások</strong><small>Határidő: a hivatalos pályázati felhívás szerint</small></span><Bell size={19}/></div><div className="deadline"><b className="date-box">AKTUÁLIS<br/>INFORMÁCIÓ</b><span><strong>Egységes kérelem</strong><small>Tájékozódjon a beadási időszakról</small></span><Bell size={19}/></div><div className="deadline"><b className="date-box">KÖVESSE<br/>A HÍREKET</b><span><strong>AKG és ÖKO támogatások</strong><small>Figyelje a hivatalos módosításokat</small></span><Bell size={19}/></div></div>
      <p className="disclaimer">A határidők itt egyelőre mintatartalmak. Éles használat előtt hivatalos dátumokkal kell feltölteni őket.</p>
    </section>}

    {screen === "deadlines" && <section className="screen">
      <span className="eyebrow">FONTOS DÁTUMOK</span><h1 className="page-title">Pályázati <em>határidők</em></h1>
      <p className="intro">A mezőgazdasági támogatásokhoz kapcsolódó fontos beadási időszakok és változások.</p>
      <div className="deadline-heading"><CalendarDays size={25}/><h2>Kiemelt figyelmet igénylő területek</h2></div>
      <div className="deadline-list">
        <div className="deadline"><b className="date-box">FIGYELJE<br/>A DÁTUMOT</b><span><strong>Mezőgazdasági beruházások</strong><small>A beadási határidő az aktuális hivatalos pályázati felhívás szerint érvényes.</small></span><Bell size={19}/></div>
        <div className="deadline"><b className="date-box">AKTUÁLIS<br/>INFORMÁCIÓ</b><span><strong>Egységes kérelem</strong><small>A beadási időszakról és módosításokról tájékozódjon a hivatalos közleményekből.</small></span><Bell size={19}/></div>
        <div className="deadline"><b className="date-box">KÖVESSE<br/>A HÍREKET</b><span><strong>AKG és ÖKO támogatások</strong><small>Figyelje a hivatalos felhívásokat és az esetleges határidő-módosításokat.</small></span><Bell size={19}/></div>
      </div>
      <p className="disclaimer">Fontos: ezek jelenleg tájékoztató kategóriák, nem konkrét, ellenőrzött beadási dátumok. A pontos határidőket mindig az illetékes hivatal aktuális felhívása határozza meg.</p>
      <a className="detail-link" href="https://gazdagrow.hu/hirek/" target="_blank" rel="noreferrer">GazdaGrow hírek és frissítések <ArrowRight size={16}/></a>
    </section>}

    {screen === "contact" && <section className="screen">
      <span className="eyebrow">KAPCSOLAT</span><h1 className="page-title">Munkatársaink</h1>
      <p className="intro">Keresse közvetlenül a GazdaGrow megfelelő szakemberét.</p>
      <div className="contact-list">{contacts.map(person=><article className="opportunity" key={person.email}><div className="opportunity-art"><UserRound size={32}/></div><div className="opportunity-content"><h3>{person.name}</h3><p>{person.role}</p><a className="detail-link" href={`tel:${person.phone}`}><Phone size={15}/> {person.phone}</a><a className="detail-link" href={`mailto:${person.email}`}><Mail size={15}/> {person.email}</a></div></article>)}</div>
      <article className="feature-news"><h3>GazdaGrow központ</h3><p>3074 Sámsonháza, Rákóczi út 4.</p><a className="detail-link" href="tel:+36203436851"><Phone size={15}/> +36 20 343 6851</a><a className="detail-link" href="mailto:szaktan@gazdagrow.hu"><Mail size={15}/> szaktan@gazdagrow.hu</a><a className="detail-link" href="https://gazdagrow.hu/kapcsolat/" target="_blank" rel="noreferrer">Kapcsolati oldal megnyitása <ArrowRight size={16}/></a></article>
    </section>}

    {screen === "register" && <section className="screen register-screen">
      <span className="eyebrow">KAPCSOLATFELVÉTEL</span><h1 className="page-title">Kérjen <em>tájékoztatást!</em></h1><p className="intro">Küldje el érdeklődését, és a GazdaGrow munkatársai felveszik Önnel a kapcsolatot.</p>
      <form className="registration" onSubmit={e=>{e.preventDefault(); const form=e.currentTarget; const data=new FormData(form); const name=String(data.get("name")||"").trim(); const email=String(data.get("email")||"").trim(); const phone=String(data.get("phone")||"").trim(); const interests=selectedTopics.join(", ") || "Nincs megadva"; const subject=encodeURIComponent("Új érdeklődés – GazdaGrow alkalmazás"); const body=encodeURIComponent("ÚJ ÉRDEKLŐDÉS A GAZDAGROW ALKALMAZÁSBÓL\\n\\nNév: "+name+"\\nE-mail: "+email+"\\nTelefonszám: "+(phone||"Nincs megadva")+"\\nÉrdeklődési területek: "+interests+"\\n\\nAz érdeklődő az alkalmazásban elfogadta az adatkezelési tájékoztatót."); window.location.href="mailto:palyazat@gazdagrow.hu?subject="+subject+"&body="+body;}}>
        <label><span><User size={17}/> Teljes név</span><input name="name" required placeholder="Adja meg a nevét"/></label>
        <label><span><Mail size={17}/> E-mail cím</span><input name="email" required type="email" placeholder="nev@email.hu"/></label>
        <label><span><Phone size={17}/> Telefonszám</span><input name="phone" type="tel" placeholder="+36 ..."/></label>
        <strong className="topic-label">Milyen területek érdeklik? <small>(Több is választható)</small></strong>
        <div className="topic-grid">{topics.map(topic=><button type="button" key={topic} className={selectedTopics.includes(topic)?"topic selected":"topic"} onClick={()=>toggleTopic(topic)}>{selectedTopics.includes(topic)?<Check size={15}/>:<span className="empty-check"/>}{topic}</button>)}</div>
        <label className="consent"><input required type="checkbox"/><span>Elfogadom az <a href="https://gazdagrow.hu/" target="_blank" rel="noreferrer">adatkezelési tájékoztatót</a> és hozzájárulok, hogy a GazdaGrow az érdeklődésemmel kapcsolatban felvegye velem a kapcsolatot.</span></label>
        <button className="gold-cta submit" type="submit">Érdeklődés elküldése <ArrowRight size={19}/></button>
      </form>
      <p className="login-prompt">Az űrlap elküldése után megnyílik a telefon levelezőalkalmazása az előkészített üzenettel. A küldéshez ott még rá kell nyomnia a Küldés gombra.</p>
    </section>}

    <nav className="bottom-nav">
      <button className={screen==="home"?"nav-item active":"nav-item"} onClick={()=>go("home")}><HomeIcon/><span>Kezdőlap</span></button>
      <button className={screen==="funding"?"nav-item active":"nav-item"} onClick={()=>go("funding")}><Newspaper/><span>Pályázatok</span></button>
      <button className={screen==="news"?"nav-item active":"nav-item"} onClick={()=>go("news")}><Mail/><span>Hírek</span></button>
      <button className={screen==="deadlines"?"nav-item active":"nav-item"} onClick={()=>go("deadlines")}><CalendarDays/><span>Határidők</span></button>
      <button className={screen==="register"?"nav-item active":"nav-item"} onClick={()=>go("register")}><UserRound/><span>Profil</span></button>
    </nav>
  </main>;
}
