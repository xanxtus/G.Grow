"use client";

import { useState } from "react";
import { Sprout, Bell, Menu, Home as HomeIcon, Newspaper, CalendarDays, UserRound, Search, Filter, ChevronRight, ArrowRight, Tractor, Leaf, HandCoins, Wheat, Check, Mail, Phone, User, Bookmark, Clock3, X } from "lucide-react";

type Screen = "home" | "funding" | "news" | "register";
const opportunities = [
  { title: "Mezőgazdasági beruházások támogatása", desc: "Eszközbeszerzés, gépfejlesztés és telephelyfejlesztés.", tag: "Aktuális", date: "Tájékoztató jellegű" },
  { title: "Energiahatékonysági fejlesztések gazdaságoknak", desc: "Megújuló energia, korszerűsítés és energiaköltség-csökkentés.", tag: "Hamarosan", date: "Figyelje a hivatalos felhívást" },
  { title: "Fiatal gazdák induló támogatása", desc: "Információk a fiatal mezőgazdasági termelők lehetőségeiről.", tag: "Információ", date: "Részletek hamarosan" }
];
const topics = ["Növénytermesztés", "Állattenyésztés", "Kertészet", "Szőlészet", "Ökológiai gazdálkodás", "Beruházások"];

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Mindegyik");
  const [selectedTopics, setSelectedTopics] = useState<string[]>(["Növénytermesztés"]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  const go = (next: Screen) => { setScreen(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const toggleTopic = (topic: string) => setSelectedTopics(current => current.includes(topic) ? current.filter(x => x !== topic) : [...current, topic]);
  const filtered = opportunities.filter(item => (category === "Mindegyik" || item.tag === category) && (item.title + item.desc).toLowerCase().includes(query.toLowerCase()));

  return <main className="mobile-app">
    <header className="app-header">
      <button className="plain-icon" aria-label="Menü" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      <button className="app-brand" onClick={() => go("home")}><span className="brand-emblem"><Wheat size={25}/></span><span><b>Gazda<span>Grow</span></b><small>Gondolkodunk a jövőben.</small></span></button>
      <button className="plain-icon notification" aria-label="Értesítések"><Bell/><i/></button>
    </header>

    {menuOpen && <div className="drawer">{([["home","Kezdőlap"],["funding","Pályázatok"],["news","Agrárhírek és határidők"],["register","Regisztráció"]] as [Screen,string][]).map(([id,label])=><button key={id} onClick={()=>go(id)}>{label}<ChevronRight size={17}/></button>)}</div>}

    {screen === "home" && <section className="screen home-screen">
      <div className="hero-copy"><span className="eyebrow">GAZDÁLKODÓKNAK, A JÖVŐÉRT</span><h1>A fejlődés lehetősége <em>itt kezdődik.</em></h1><p>Naprakész pályázati információk, mezőgazdasági hírek és fontos határidők.</p></div>
      <div className="landscape"><div className="sun"/><div className="hill hill-one"/><div className="hill hill-two"/><div className="hill hill-three"/></div>
      <button className="gold-cta" onClick={()=>go("funding")}>Aktuális pályázatok <ArrowRight size={20}/></button>
      <div className="quick-grid">
        <button onClick={()=>go("funding")}><HandCoins/><b>Pályázatok</b><small>Támogatások, lehetőségek</small></button>
        <button onClick={()=>go("news")}><Newspaper/><b>Agrárhírek</b><small>Szakmai hírek, változások</small></button>
        <button onClick={()=>go("news")}><CalendarDays/><b>Határidők</b><small>Fontos dátumok</small></button>
        <button onClick={()=>go("register")}><UserRound/><b>Szakmai segítség</b><small>Kapcsolatfelvétel</small></button>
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
      <article className="feature-news"><div className="seedling-photo"><Sprout size={60}/></div><span className="tag green">Szakmai tájékoztató</span><h3>Változások és újdonságok a mezőgazdaságban</h3><p>Közérthető összefoglalók a gazdálkodókat érintő információkról. Kövesse a hivatalos tájékoztatókat.</p><button className="detail-link" onClick={()=>go("register")}>További információ <ChevronRight size={16}/></button></article>
      <div className="deadline-heading"><CalendarDays size={25}/><h2>Közelgő határidők</h2></div>
      <div className="deadline-list"><div className="deadline"><b className="date-box">FIGYELJE<br/>A DÁTUMOT</b><span><strong>Mezőgazdasági beruházások</strong><small>Határidő: a hivatalos pályázati felhívás szerint</small></span><Bell size={19}/></div><div className="deadline"><b className="date-box">AKTUÁLIS<br/>INFORMÁCIÓ</b><span><strong>Egységes kérelem</strong><small>Tájékozódjon a beadási időszakról</small></span><Bell size={19}/></div><div className="deadline"><b className="date-box">KÖVESSE<br/>A HÍREKET</b><span><strong>AKG és ÖKO támogatások</strong><small>Figyelje a hivatalos módosításokat</small></span><Bell size={19}/></div></div>
      <p className="disclaimer">A határidők itt egyelőre mintatartalmak. Éles használat előtt hivatalos dátumokkal kell feltölteni őket.</p>
    </section>}

    {screen === "register" && <section className="screen register-screen">
      <span className="eyebrow">CSATLAKOZZON HOZZÁNK</span><h1 className="page-title">Legyen naprakész a <em>GazdaGrow-ral!</em></h1><p className="intro">Regisztráljon, és értesüljön a fontos pályázatokról és agrárhírekről.</p>
      <form className="registration" onSubmit={e=>{e.preventDefault();alert("A regisztrációs felület látványterve elkészült. A fiók létrehozásához még szerveroldali regisztrációs szolgáltatást kell bekötni.");}}>
        <label><span><User size={17}/> Teljes név</span><input required placeholder="Adja meg a nevét"/></label>
        <label><span><Mail size={17}/> E-mail cím</span><input required type="email" placeholder="nev@email.hu"/></label>
        <label><span><Phone size={17}/> Telefonszám</span><input type="tel" placeholder="+36 ..."/></label>
        <strong className="topic-label">Milyen területek érdeklik? <small>(Több is választható)</small></strong>
        <div className="topic-grid">{topics.map(topic=><button type="button" key={topic} className={selectedTopics.includes(topic)?"topic selected":"topic"} onClick={()=>toggleTopic(topic)}>{selectedTopics.includes(topic)?<Check size={15}/>:<span className="empty-check"/>}{topic}</button>)}</div>
        <label className="consent"><input required type="checkbox"/><span>Elfogadom az <a href="https://gazdagrow.hu/" target="_blank" rel="noreferrer">adatkezelési tájékoztatót</a> és a felhasználási feltételeket.</span></label>
        <button className="gold-cta submit" type="submit">Regisztráció <ArrowRight size={19}/></button>
      </form>
      <p className="login-prompt">Már van fiókja? <button onClick={()=>alert("A bejelentkezés a háttérrendszer bekötése után lesz elérhető.")}>Bejelentkezés</button></p>
    </section>}

    <nav className="bottom-nav">
      <button className={screen==="home"?"nav-item active":"nav-item"} onClick={()=>go("home")}><HomeIcon/><span>Kezdőlap</span></button>
      <button className={screen==="funding"?"nav-item active":"nav-item"} onClick={()=>go("funding")}><Newspaper/><span>Pályázatok</span></button>
      <button className={screen==="news"?"nav-item active":"nav-item"} onClick={()=>go("news")}><Mail/><span>Hírek</span></button>
      <button className={screen==="news"?"nav-item":"nav-item"} onClick={()=>go("news")}><CalendarDays/><span>Határidők</span></button>
      <button className={screen==="register"?"nav-item active":"nav-item"} onClick={()=>go("register")}><UserRound/><span>Profil</span></button>
    </nav>
  </main>;
}
