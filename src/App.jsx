import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Heart, MapPin, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { wedding as w } from './data/weddingData.js';

function Reveal({ children, className = '' }) { return <div className={`reveal ${className}`}>{children}</div>; }

function FallingLeaves() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const shapes = ['🍃', '🍂', '🍁', '🌿'].map((text) => confetti.shapeFromText({ text, scalar: 0.8 }));
    let timeout;
    let cancelled = false;
    const dropLeaf = () => {
      if (cancelled) return;
      if (!document.hidden) confetti({
        particleCount: 1,
        shapes: [shapes[Math.floor(Math.random() * shapes.length)]],
        origin: { x: Math.random(), y: -0.02 },
        startVelocity: Math.random() * 1.2,
        gravity: 0.22 + Math.random() * 0.2,
        drift: (Math.random() - 0.5) * 0.6,
        ticks: 520 + Math.random() * 260,
        decay: 0.993,
        scalar: 0.8 + Math.random() * 0.45,
        zIndex: 6,
        disableForReducedMotion: true,
      });
      timeout = window.setTimeout(dropLeaf, 350 + Math.random() * 950);
    };
    timeout = window.setTimeout(dropLeaf, 500);
    return () => { cancelled = true; window.clearTimeout(timeout); };
  }, []);
  return null;
}

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  const difference = new Date(w.weddingDate).getTime() - now;
  if (difference <= 0) return <p className="countdown-live">The celebration has begun <Heart size={16} fill="currentColor" /></p>;
  const values = [
    ['Days', Math.floor(difference / 86400000)],
    ['Hours', Math.floor(difference / 3600000) % 24],
    ['Minutes', Math.floor(difference / 60000) % 60],
    ['Seconds', Math.floor(difference / 1000) % 60],
  ];
  return <div className="countdown">{values.map(([label, value]) => <div className="count-unit" key={label}><b key={value}>{String(value).padStart(2, '0')}</b><span>{label}</span></div>)}</div>;
}

function EventCard({ title, date, time, venue, place, map, kind }) {
  return <article className="event-card"><span className="event-tag">{kind}</span><h3>{title}</h3><p className="event-when">{date}<span> · </span>{time}</p><div className="event-place"><MapPin size={17}/><div><b>{venue}</b><span>{place}</span></div></div><a href={map} className="map-link" target="_blank" rel="noreferrer">Open pinned location <ArrowUpRight size={16}/></a></article>;
}

function MapCard({ title, subtitle, address, map, query }) {
  return <article className="map-card"><div className="map-preview"><iframe title={`${title} map location`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}/><a href={map} target="_blank" rel="noreferrer" className="pin-label"><MapPin size={16}/><span>View exact pin</span><ArrowUpRight size={14}/></a></div><div className="map-info"><div><span className="map-kicker">{subtitle}</span><h3>{title}</h3><p>{address}</p></div><a href={map} target="_blank" rel="noreferrer" aria-label={`Open map for ${title}`}><ArrowUpRight size={19}/></a></div></article>;
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [opening, setOpening] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(-1);
  const touchShapes = useMemo(() => ({
    heart: confetti.shapeFromText({ text: '♥', scalar: 1.15, color: '#b65c72' }),
    sparkle: confetti.shapeFromText({ text: '✦', scalar: 0.8, color: '#d0a35d' }),
  }), []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('visible'); }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') setPhotoIndex(-1);
      if (photoIndex >= 0 && event.key === 'ArrowRight') setPhotoIndex((photoIndex + 1) % w.photos.length);
      if (photoIndex >= 0 && event.key === 'ArrowLeft') setPhotoIndex((photoIndex + w.photos.length - 1) % w.photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photoIndex]);

  const openInvitation = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => setEntered(true), 1320);
  };

  const celebrateTouch = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    confetti({
      particleCount: 5,
      shapes: [touchShapes.heart, touchShapes.sparkle],
      origin: { x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight },
      spread: 68,
      startVelocity: 13,
      gravity: 0.75,
      ticks: 75,
      scalar: 0.8,
      colors: ['#bd6d7b', '#e6bd79', '#80906a', '#f6e6ce'],
      zIndex: 120,
      disableForReducedMotion: true,
    });
  };

  const addCalendar = () => {
    const start = new Date(w.betrothalDate);
    const finish = new Date(start.getTime() + 90 * 60000);
    const stamp = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const event = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nDTSTART:${stamp(start)}\r\nDTEND:${stamp(finish)}\r\nSUMMARY:Betrothal of ${w.bride} and ${w.groom}\r\nLOCATION:${w.betrothal.venue}, ${w.betrothal.address}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([event], { type: 'text/calendar' }));
    link.download = 'marymol-and-lins-betrothal.ics';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return <>
    {!entered && <div className={`intro ${opening ? 'intro-open' : ''}`}><div className="intro-glow"/><div className="intro-inner"><span className="eyebrow">A joyful family invitation</span><button className="envelope" onClick={openInvitation} onPointerDown={celebrateTouch} aria-label="Touch the wax seal to open the invitation"><span className="envelope-paper"><small>TOGETHER WITH THEIR FAMILIES</small><b>{w.groom}<i>&</i>{w.bride}</b><small>INVITE YOU TO THEIR WEDDING</small><small>29 DECEMBER 2026 · 3:00 PM</small></span><span className="envelope-flap"/><span className="envelope-front"/><span className="envelope-seal">L <i>&</i> M</span></button><button className="open-button" onClick={openInvitation}>Open invitation <ArrowDown size={16}/></button><p className="intro-note">With love, in the grace of God</p><button className="skip-button" onClick={() => setEntered(true)}>Skip</button></div></div>}
    <FallingLeaves />
    <main onPointerDown={celebrateTouch}>
      <section className="hero" id="home"><picture className="hero-picture"><source media="(max-width: 800px)" srcSet={w.photos[1]}/><img className="hero-image" src={w.photos[0]} alt={`${w.bride} and ${w.groom} together`} fetchPriority="high"/></picture><div className="hero-overlay"/><div className="hero-frame"/><div className="hero-content"><p className="eyebrow hero-eyebrow">With joyful hearts and grateful families</p><p className="hero-pretitle">The wedding celebration of</p><h1>{w.groom}<span>&amp;</span>{w.bride}</h1><p className="hero-date">29 <i>·</i> 12 <i>·</i> 2026</p><p className="hero-church">Holy Trinity Church <span>Bharatha · 3:00 PM</span></p><a className="hero-scroll" href="#invitation">Discover our invitation <ArrowDown size={16}/></a></div><div className="hero-corner">A new chapter begins</div></section>

      <section className="invitation section-pad" id="invitation"><Reveal><span className="eyebrow">A promise blessed by God</span><p className="verse">“{w.verse}”</p><p className="verse-ref">{w.verseRef}</p><div className="ornament"><span/><Heart size={16} fill="currentColor"/><span/></div><h2>Together with their families</h2><p className="invitation-copy">{w.groomParents},<br/><span>{w.groomAddress}</span></p><p className="invitation-and">and</p><p className="invitation-copy">{w.brideParents},<br/><span>{w.brideAddress}</span></p><p className="cordially">cordially invite you to the wedding of</p><p className="names-line">{w.groomFull} <i>&</i> {w.brideFull}</p><p className="family-note">son of {w.groomParents}<br/>and daughter of {w.brideParents}</p><p className="secondary-invite">You are also warmly invited to the betrothal of {w.groom} &amp; {w.bride} on 26 December.</p></Reveal></section>

      <section className="wedding-section section-pad"><Reveal className="section-heading"><span className="eyebrow">Our wedding day · 29 December 2026</span><h2>A day for <em>forever</em></h2><p>Join us as {w.groomFull} and {w.brideFull} begin their life together in the grace of God.</p></Reveal><div className="wedding-grid"><Reveal><EventCard title="The Wedding" date={w.wedding.date} time={w.wedding.time} venue={w.wedding.venue} place={w.wedding.place} map={w.wedding.map} kind="Holy Matrimony"/></Reveal><Reveal><EventCard title="Reception to Follow" date={w.wedding.date} time="After the ceremony" venue={w.reception.venue} place={w.reception.place} map={w.reception.map} kind="Celebration"/></Reveal></div></section>

      <section className="count-section"><img className="count-background" src={w.photos[0]} alt="" aria-hidden="true" loading="lazy"/><div className="count-content"><span className="eyebrow">The days are drawing near</span><h2>Until we celebrate <em>together</em></h2><Countdown/><p className="count-caption">29 December 2026 <span>·</span> 3:00 in the afternoon</p></div></section>

      <section className="betrothal section-pad"><div className="event-photo reveal"><img src={w.photos[4]} alt={`${w.bride} and ${w.groom} sharing a moment`} loading="lazy"/><span className="photo-caption">A DAY OF JOY & PROMISE</span></div><Reveal className="event-copy"><span className="eyebrow">A family celebration before the wedding</span><h2>The betrothal<br/><em>of {w.groom} &amp; {w.bride}</em></h2><p className="event-intro">Please join both our families for this joyful promise and the beginning of our celebrations.</p><EventCard title="Betrothal Ceremony" date={w.betrothal.date} time={w.betrothal.time} venue={w.betrothal.venue} place={w.betrothal.address} map={w.betrothal.map} kind="Ceremony"/><a className="calendar-button" href="#" onClick={(event) => { event.preventDefault(); addCalendar(); }}><CalendarDays size={17}/> Add betrothal to calendar</a></Reveal></section>

      <section className="maps-section section-pad" id="locations"><Reveal className="section-heading"><span className="eyebrow">Find your way</span><h2>Meet us <em>here.</em></h2><p>Tap a map to open the exact location and plan your journey.</p></Reveal><div className="maps-grid"><MapCard title={w.wedding.venue} subtitle="29 December · 3:00 PM" address={w.wedding.address} map={w.wedding.map} query={w.wedding.mapQuery}/><MapCard title={w.reception.venue} subtitle="Reception to follow" address={w.reception.address} map={w.reception.map} query={w.reception.mapQuery}/><MapCard title={w.betrothal.venue} subtitle="26 December · 11:30 AM" address={w.betrothal.address} map={w.betrothal.map} query={w.betrothal.mapQuery}/></div></section>

      <section className="gallery-section section-pad"><Reveal className="section-heading"><span className="eyebrow">A few moments of us</span><h2>Our story, in <em>little frames.</em></h2></Reveal><div className="photo-grid">{w.photos.map((photo, index) => <button className={`photo-tile photo-${index + 1}`} key={photo} onClick={() => setPhotoIndex(index)} aria-label={`Open photo ${index + 1}`}><img src={photo} alt={`Marymol and Lins, photo ${index + 1}`} loading="lazy"/><span>0{index + 1} <ArrowUpRight size={15}/></span></button>)}</div></section>

      <footer className="closing"><img src={w.photos[1]} alt="Lins and Marymol smiling together" loading="lazy"/><div className="closing-shade"/><div className="closing-content"><span className="eyebrow">With love from our families</span><p className="closing-line">We look forward to celebrating with you</p><h2>{w.groom}<i>&</i>{w.bride}</h2><p className="closing-dates">WEDDING · 29 DECEMBER 2026<br/>BETROTHAL · 26 DECEMBER 2026</p><span className="closing-flower">✳</span><a href="#locations" className="location-button">See all locations <MapPin size={16}/></a><p className="closing-verse">“{w.verse}” <span>{w.verseRef}</span></p></div><a className="back-top" href="#home" aria-label="Back to top"><ArrowUpRight size={19}/></a></footer>
    </main>

    <a className="mobile-location" href="#locations"><MapPin size={16}/> Locations <ArrowUpRight size={15}/></a>
    {photoIndex >= 0 && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo gallery"><button className="lightbox-close" onClick={() => setPhotoIndex(-1)} aria-label="Close"><X/></button><button className="lightbox-arrow lightbox-left" onClick={() => setPhotoIndex((photoIndex + w.photos.length - 1) % w.photos.length)} aria-label="Previous photo"><ArrowLeft/></button><img src={w.photos[photoIndex]} alt={`Marymol and Lins, photo ${photoIndex + 1}`}/><button className="lightbox-arrow lightbox-right" onClick={() => setPhotoIndex((photoIndex + 1) % w.photos.length)} aria-label="Next photo"><ArrowRight/></button><span className="lightbox-count">{String(photoIndex + 1).padStart(2, '0')} / {String(w.photos.length).padStart(2, '0')}</span></div>}
  </>;
}
