import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bell, CalendarDays, Heart, MapPin, Volume2, X } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { wedding as w } from './data/weddingData.js';

gsap.registerPlugin(ScrollTrigger);

function Reveal({ children, className = '' }) { return <div className={`reveal ${className}`}>{children}</div>; }

function HymnToggle() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const basePath = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
    const audio = new Audio(`${basePath}music/${encodeURIComponent('where our love rests.mp3')}`);
    audio.preload = 'none';
    const onEnded = () => setPlaying(false);
    audio.addEventListener('ended', onEnded);
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
      setPlaying(false);
      return;
    }
    audio.currentTime = 0;
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return <button className={`hymn-toggle ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-label={playing ? 'Pause wedding hymn' : 'Play wedding hymn'} aria-pressed={playing}>
    {playing ? <Volume2 size={16}/> : <Bell className="hymn-bell" size={16}/>}<span>{playing ? 'Pause Hymn' : 'Play Hymn'}</span>
  </button>;
}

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

function EventCard({ title, date, time, venue, place, map, kind, timelineLink = false }) {
  return <article className={`event-card ${timelineLink ? 'event-card-ticket' : ''}`}>
    <div className="event-card-primary"><div className="event-card-heading"><span className="event-tag">{kind}</span><h3>{title}</h3></div><p className="event-when"><CalendarDays size={14}/><span>{date} · {time}</span></p></div>
    <div className="event-place"><MapPin size={16}/><div><b>{venue}</b><span>{place}</span></div></div>
    {!timelineLink && <a href={map} className="map-link" target="_blank" rel="noreferrer">Open in Maps <ArrowUpRight size={15}/></a>}
  </article>;
}

function JourneyRoute() {
  const trackRef = useRef(null);
  const roadRef = useRef(null);
  const trailRef = useRef(null);
  const carRef = useRef(null);
  const pinRefs = useRef([]);

  const stops = [
    { eyebrow: 'Stop 01 · Betrothal', title: 'Betrothal Ceremony', venue: w.betrothal.venue, day: '26', date: w.betrothal.date, time: w.betrothal.time, place: w.betrothal.address, map: w.betrothal.map, qrCode: w.betrothal.qrCode },
    { eyebrow: 'Stop 02 · Wedding', title: 'The Wedding', venue: w.wedding.venue, day: '29', date: w.wedding.date, time: w.wedding.time, place: w.wedding.address, map: w.wedding.map, qrCode: w.wedding.qrCode },
    { eyebrow: 'Stop 03 · Reception', title: 'Reception', venue: w.reception.venue, day: '29', date: w.wedding.date, time: 'After the ceremony', place: w.reception.address, map: w.reception.map, qrCode: w.reception.qrCode },
  ];

  useEffect(() => {
    const track = trackRef.current;
    const road = roadRef.current;
    const trail = trailRef.current;
    const car = carRef.current;
    if (!track || !road || !trail || !car) return undefined;

    let samples = [];
    let total = 0;
    let pinYs = [];
    let facing = 1;
    let frame = 0;

    const buildRoad = () => {
      const bounds = track.getBoundingClientRect();
      const width = Math.round(track.clientWidth);
      const height = Math.round(track.scrollHeight);
      if (!width || !height) return;

      road.setAttribute('viewBox', `0 0 ${width} ${height}`);
      road.setAttribute('width', width);
      road.setAttribute('height', height);
      const points = pinRefs.current.filter(Boolean).map((pin) => {
        const rect = pin.getBoundingClientRect();
        return { x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top };
      });
      if (points.length < 2) return;

      pinYs = points.map((point) => point.y);
      const swing = width < 600 ? 17 : 34;
      let pathData = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i += 1) {
        const a = points[i];
        const b = points[i + 1];
        const direction = i % 2 === 0 ? 1 : -1;
        const middleX = (a.x + b.x) / 2 + direction * swing;
        const middleY = (a.y + b.y) / 2;
        const rise = b.y - a.y;
        pathData += ` C ${a.x + direction * swing} ${a.y + rise * .3}, ${middleX} ${a.y + rise * .3}, ${middleX} ${middleY}`;
        pathData += ` C ${middleX} ${middleY + rise * .3}, ${b.x - direction * swing} ${b.y - rise * .3}, ${b.x} ${b.y}`;
      }

      road.querySelectorAll('path').forEach((path) => path.setAttribute('d', pathData));
      total = trail.getTotalLength();
      samples = [];
      for (let length = 0; length < total; length += 3) {
        const point = trail.getPointAtLength(length);
        samples.push({ length, x: point.x, y: point.y });
      }
      const end = trail.getPointAtLength(total);
      samples.push({ length: total, x: end.x, y: end.y });
      trail.style.strokeDasharray = `${total} ${total}`;
      updateCar(true);
    };

    const updateCar = (force = false) => {
      if (!samples.length) return;
      const rect = track.getBoundingClientRect();
      const targetY = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? samples[0].y : window.innerHeight * .53 - rect.top;
      let low = 0;
      let high = samples.length - 1;
      while (low < high) {
        const middle = (low + high) >> 1;
        if (samples[middle].y < targetY) low = middle + 1;
        else high = middle;
      }
      const index = low;
      const point = samples[index];
      const before = samples[Math.max(0, index - 2)];
      const after = samples[Math.min(samples.length - 1, index + 2)];
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      if (Math.abs(dx) > .8) facing = dx > 0 ? 1 : -1;
      const tilt = index === 0 || index === samples.length - 1 ? 0 : Math.min(20, Math.atan2(dy, Math.max(4, Math.abs(dx))) * 180 / Math.PI);
      car.style.transform = `translate(${point.x}px,${point.y}px) translate(-50%,-72%) rotate(${facing * tilt}deg) scaleX(${facing})`;
      trail.style.strokeDashoffset = String(total - point.length);
      pinRefs.current.forEach((pin, pinIndex) => pin?.parentElement?.classList.toggle('arrived', point.y >= pinYs[pinIndex] - 7));
      if (!force) car.classList.add('moving');
    };

    const queueScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; updateCar(); });
    };
    const queueLayout = () => window.requestAnimationFrame(buildRoad);

    buildRoad();
    window.addEventListener('scroll', queueScroll, { passive: true });
    window.addEventListener('resize', queueLayout);
    window.addEventListener('load', queueLayout);
    const observer = window.ResizeObserver ? new ResizeObserver(queueLayout) : null;
    observer?.observe(track);
    document.fonts?.ready?.then(queueLayout);
    return () => {
      window.removeEventListener('scroll', queueScroll);
      window.removeEventListener('resize', queueLayout);
      window.removeEventListener('load', queueLayout);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <section className="journey-section section-pad" id="locations" aria-label="The celebration journey">
    <Reveal className="section-heading"><span className="eyebrow">Three days · three happy stops</span><h2>Our celebration <em>journey</em></h2><p>Scroll along the golden road from our betrothal to the wedding and reception.</p></Reveal>
    <div className="journey-track" ref={trackRef}>
      <svg className="journey-road" ref={roadRef} aria-hidden="true"><path className="road-edge"/><path className="road-base"/><path className="road-dash"/><path className="road-trail" ref={trailRef}/></svg>
      <div className="journey-car" ref={carRef} aria-hidden="true"><svg viewBox="-12 0 160 82"><g className="exhaust"><path d="M4 53c-6-4-5-8-2-8 1 0 2 1 2 2 0-1 1-2 2-2 3 0 4 4-2 8z" fill="#C58B88"/><circle cx="-3" cy="42" r="2" fill="#D8B77B"/></g><path d="M8 49q2-9 13-11l25-3 9-12q5-7 15-7h26q13 1 20 19l12 4q10 2 11 12v8q0 5-6 5H14q-6 0-6-5z" fill="#EBCFC8" stroke="#9B6F55" strokeWidth="2"/><path d="M56 33l7-12q3-3 8-3h12v15zm32-15h12q9 2 14 15H88z" fill="#DCE8E5" stroke="#B98B6A" strokeWidth="1.5"/><path d="M84 18v16M14 48h119" stroke="#B98B6A" strokeWidth="1.8"/><path d="M45 16q29-11 56 1" fill="none" stroke="#B58A4C" strokeWidth="3.4" strokeDasharray=".1 5" strokeLinecap="round"/><g fill="#F7E9C8" stroke="#B58A4C" strokeWidth="1"><circle cx="53" cy="15" r="3"/><circle cx="62" cy="12" r="3"/><circle cx="72" cy="11" r="3.5"/><circle cx="83" cy="11" r="3"/><circle cx="94" cy="13" r="3"/><circle cx="103" cy="16" r="3"/></g><g fill="#C58B88"><circle cx="72" cy="11" r="1.3"/><circle cx="94" cy="13" r="1.2"/></g><path d="M77 54c-7-5-6-10-3-10 2 0 3 2 3 3 0-1 1-3 3-3 4 0 4 5-3 10" fill="#9B6F55"/><path d="M120 39q9-3 13 2" fill="none" stroke="#B58A4C" strokeWidth="2.4" strokeLinecap="round"/><circle cx="135" cy="44" r="2.8" fill="#F6E6B8" stroke="#B58A4C" strokeWidth="1"/><rect x="5" y="52" width="9" height="5" rx="2" fill="#B58A4C"/><rect x="132" y="52" width="9" height="5" rx="2" fill="#B58A4C"/><g className="car-wheel"><circle cx="36" cy="61" r="11" fill="#382F2A"/><circle cx="36" cy="61" r="6" fill="#F0E5D2"/><path d="M36 56v10m-5-5h10m-9-4 8 8m0-8-8 8" stroke="#A47E3B" strokeWidth="1.3"/></g><g className="car-wheel"><circle cx="112" cy="61" r="11" fill="#382F2A"/><circle cx="112" cy="61" r="6" fill="#F0E5D2"/><path d="M112 56v10m-5-5h10m-9-4 8 8m0-8-8 8" stroke="#A47E3B" strokeWidth="1.3"/></g></svg></div>
      {stops.map((stop, index) => <div className={`journey-leg journey-leg-${index + 1}`} key={stop.eyebrow}>
        <div className={`journey-pin ${index === 2 ? 'journey-pin-final' : ''}`} ref={(node) => { pinRefs.current[index] = node; }} aria-hidden="true">{index === 2 ? '♥' : `0${index + 1}`}</div>
        <article className="journey-ticket"><div className="journey-ticket-main-panel"><div className="journey-ticket-top"><span className="journey-eyebrow">{stop.eyebrow}</span><span className="ticket-year">2026 · KERALA</span></div><div className="journey-ticket-main"><div className="journey-date-stamp"><b>{stop.day}</b><span>DEC<br/>2026</span></div><div className="journey-event"><h3>{stop.title}</h3><p className="journey-date-full">{stop.date} <i>·</i> {stop.time}</p></div></div><div className="journey-address"><MapPin size={15}/><span><b>{stop.venue}</b>{stop.place}</span></div></div><div className="journey-qr-stub"><a className="journey-qr" href={stop.map} target="_blank" rel="noreferrer" aria-label={`Scan or open ${stop.title} location in Maps`}><img src={stop.qrCode} alt={`QR code for ${stop.title} on Google Maps`} width="116" height="116" loading="lazy"/><span className="journey-qr-heart" aria-hidden="true">♥</span><span className="journey-tap" aria-hidden="true">TAP</span></a><p>Scan or tap for directions</p></div></article>
      </div>)}
    </div>
  </section>;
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
    if (!entered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      const heroTitle = document.querySelector('.hero h1');
      if (heroTitle) gsap.fromTo(heroTitle, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, delay: .08, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });

      const headings = document.querySelectorAll('.section-heading h2, .invitation h2, .invitation .verse, .names-line, .count-content h2, .event-copy h2, .closing h2, .journey-event h3');
      headings.forEach((heading) => gsap.fromTo(heading,
        { autoAlpha: 0, y: 16, filter: 'blur(1.5px)' },
        { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .82, ease: 'power2.out', clearProps: 'transform,opacity,visibility,filter', scrollTrigger: { trigger: heading, start: 'top 88%', once: true } },
      ));
    });
    ScrollTrigger.refresh();
    return () => context.revert();
  }, [entered]);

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
    <nav className="site-nav" aria-label="Main navigation"><div className="site-nav-inner"><a href="#home" className="site-brand" aria-label="Lins and Marymol, home"><span>✝</span><b>L <i>&amp;</i> M</b></a><div className="site-nav-links"><a href="#invitation">Invitation</a><a href="#locations">Celebrations</a><a href="#gallery">Gallery</a></div><HymnToggle/></div></nav>
    <main onPointerDown={celebrateTouch}>
      <section className="hero" id="home"><picture className="hero-picture"><source media="(max-width: 800px)" srcSet={w.photos[9]}/><img className="hero-image" src={w.photos[0]} alt={`${w.bride} and ${w.groom} together`} fetchPriority="high"/></picture><div className="hero-overlay"/><div className="hero-frame"/><div className="hero-content"><p className="eyebrow hero-eyebrow">With joyful hearts and grateful families</p><p className="hero-pretitle">The wedding celebration of</p><h1>{w.groom}<span>&amp;</span>{w.bride}</h1><p className="hero-date">29 <i>·</i> 12 <i>·</i> 2026</p><p className="hero-church">Holy Trinity Church <span>Bharatha · 3:00 PM</span></p><a className="hero-scroll" href="#invitation">Discover our invitation <ArrowDown size={16}/></a></div><div className="hero-corner">A new chapter begins</div></section>

      <section className="invitation section-pad" id="invitation"><img className="invitation-backdrop" src={w.photos[2]} alt="" aria-hidden="true" loading="lazy"/><Reveal><span className="eyebrow">A promise blessed by God</span><p className="verse">“{w.verse}”</p><p className="verse-ref">{w.verseRef}</p><div className="ornament"><span/><Heart size={16} fill="currentColor"/><span/></div><h2>Together with their families</h2><div className="family-cards"><article className="family-card family-groom"><span className="family-label">The groom’s family</span><span className="family-monogram">L</span><p className="family-parents">{w.groomParents}</p><div className="family-address"><MapPin size={14}/><span>{w.groomAddress}</span></div></article><div className="family-union" aria-hidden="true"><Heart size={17} fill="currentColor"/></div><article className="family-card family-bride"><span className="family-label">The bride’s family</span><span className="family-monogram">M</span><p className="family-parents">{w.brideParents}</p><div className="family-address"><MapPin size={14}/><span>{w.brideAddress}</span></div></article></div><p className="cordially">cordially invite you to the wedding of</p><p className="names-line">{w.groomFull} <i>&</i> {w.brideFull}</p><p className="family-note">son of {w.groomParents}<br/>and daughter of {w.brideParents}</p><p className="secondary-invite">You are also warmly invited to the betrothal of {w.groom} &amp; {w.bride} on 26 December.</p></Reveal></section>

      <section className="wedding-section section-pad"><Reveal className="section-heading"><span className="eyebrow">Our wedding day · 29 December 2026</span><h2>A day for <em>forever</em></h2><p>Join us as {w.groomFull} and {w.brideFull} begin their life together in the grace of God.</p></Reveal><div className="wedding-grid"><Reveal><EventCard title="The Wedding" date={w.wedding.date} time={w.wedding.time} venue={w.wedding.venue} place={w.wedding.place} map={w.wedding.map} kind="Holy Matrimony" timelineLink/></Reveal></div></section>

      <JourneyRoute />

      <section className="count-section"><img className="count-background" src={w.photos[0]} alt="" aria-hidden="true" loading="lazy"/><div className="count-content"><span className="eyebrow">The days are drawing near</span><h2>Until we celebrate <em>together</em></h2><Countdown/><p className="count-caption">29 December 2026 <span>·</span> 3:00 in the afternoon</p></div></section>

      <section className="betrothal section-pad"><div className="event-photo reveal"><img src={w.photos[4]} alt={`${w.bride} and ${w.groom} sharing a moment`} loading="lazy"/><span className="photo-caption">A DAY OF JOY & PROMISE</span></div><Reveal className="event-copy"><span className="eyebrow">A family celebration before the wedding</span><h2>The betrothal<br/><em>of {w.groom} &amp; {w.bride}</em></h2><p className="event-intro">Please join both our families for this joyful promise and the beginning of our celebrations.</p><EventCard title="Betrothal Ceremony" date={w.betrothal.date} time={w.betrothal.time} venue={w.betrothal.venue} place={w.betrothal.address} map={w.betrothal.map} kind="Ceremony" timelineLink/><a className="calendar-button" href="#" onClick={(event) => { event.preventDefault(); addCalendar(); }}><CalendarDays size={17}/> Add betrothal to calendar</a></Reveal></section>

      <section className="gallery-section section-pad" id="gallery"><Reveal className="section-heading"><span className="eyebrow">A few moments of us</span><h2>Our story, in <em>little frames.</em></h2></Reveal><div className="photo-grid">{w.photos.map((photo, index) => <button className={`photo-tile photo-${index + 1}`} key={photo} onClick={() => setPhotoIndex(index)} aria-label={`Open photo ${index + 1}`}><img src={photo} alt={`Marymol and Lins, photo ${index + 1}`} loading="lazy"/><span className="photo-tile-label"><Heart className="photo-heart" size={13} fill="currentColor" aria-hidden="true"/><ArrowUpRight size={14} aria-hidden="true"/></span></button>)}</div></section>

      <footer className="closing"><img src={w.photos[1]} alt="Lins and Marymol smiling together" loading="lazy"/><div className="closing-shade"/><div className="closing-content"><span className="eyebrow">With love from our families</span><p className="closing-line">We look forward to celebrating with you</p><h2>{w.groom}<i>&</i>{w.bride}</h2><p className="closing-dates">WEDDING · 29 DECEMBER 2026<br/>BETROTHAL · 26 DECEMBER 2026</p><span className="closing-flower">✳</span><a href="#locations" className="location-button">See all locations <MapPin size={16}/></a><p className="closing-verse">“{w.verse}” <span>{w.verseRef}</span></p></div><a className="back-top" href="#home" aria-label="Back to top"><ArrowUpRight size={19}/></a></footer>
    </main>

    {photoIndex >= 0 && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo gallery"><button className="lightbox-close" onClick={() => setPhotoIndex(-1)} aria-label="Close"><X/></button><button className="lightbox-arrow lightbox-left" onClick={() => setPhotoIndex((photoIndex + w.photos.length - 1) % w.photos.length)} aria-label="Previous photo"><ArrowLeft/></button><img src={w.photos[photoIndex]} alt={`Marymol and Lins, photo ${photoIndex + 1}`}/><button className="lightbox-arrow lightbox-right" onClick={() => setPhotoIndex((photoIndex + 1) % w.photos.length)} aria-label="Next photo"><ArrowRight/></button><span className="lightbox-count">{String(photoIndex + 1).padStart(2, '0')} / {String(w.photos.length).padStart(2, '0')}</span></div>}
  </>;
}
