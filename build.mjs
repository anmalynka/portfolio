// Generates every page of the portfolio replica from shared partials.
// Run:  node build.mjs     (no dependencies). All copy below is PLACEHOLDER content.
import { writeFileSync, mkdirSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));

/* ====================================================================
   1. PLACEHOLDER CONTENT — replace freely; layout does not depend on it
   ==================================================================== */
const ME = { name: 'Anastasiya Malynka', initials: 'AM', email: 'malynkaanastasiya@gmail.com', role: 'Lead Designer', linkedin: 'https://www.linkedin.com/in/anastasiya-malynka' };

/* Real projects, crawled from the user's own portfolio site (see projects.json; images in assets/img/<key>/). */
const PROJECTS = JSON.parse(readFileSync(join(root, 'projects.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nl = (s) => esc(s).replace(/\n/g, '<br>');
const short = (s, n = 230) => { if (s.length <= n) return s; const cut = s.slice(0, n); const i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' ')); return cut.slice(0, i > 80 ? i : n).replace(/[.,;:]$/, '') + '…'; };

const ICON = {
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  linkedin: '<path fill="currentColor" stroke="none" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>',
  ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V18h6v-1.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
};
/* Decorative animated flower: soft petals that breathe one after another while the whole flower turns slowly */
const flower = (cls = '', color = '#ffbdff') => {
  const petals = [[0, 62, 24], [51, 54, 22], [103, 66, 26], [154, 50, 21], [206, 60, 25], [257, 52, 22], [309, 64, 24]];
  return `<svg class="flower ${cls}" style="--fc:${color}" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false"><g class="flower__spin">${petals.map(([a, ry, rx], i) => `<g transform="rotate(${a})"><ellipse class="flower__pet" style="--i:${i}" cx="0" cy="${-ry * 0.62}" rx="${rx}" ry="${ry}"/></g>`).join('')}</g></svg>`;
};

const svg = (n, cls = '', extra = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${ICON[n]}</svg>`;

const MAIN_ORDER = ['seismic', 'fintech', 'skills', 'workforce', 'marketing', 'telecom', 'aggregator'];
const EXTRA_ORDER = ['landings', 'freelance'];
const LOCKED = new Set(['seismic', 'fintech']);              // behind the passcode set in assets/js/site.js
const byKey = (k) => PROJECTS.find((p) => p.key === k);
const MAIN = MAIN_ORDER.map(byKey), EXTRAS = EXTRA_ORDER.map(byKey);
const toCard = (p, i) => {
  const firstP = (p.sections || []).flatMap((s) => s.items).find((x) => x.p);
  const meta = (p.meta || []).find((m) => !/^(Participated for|Client|Timeline)\b/.test(m));
  return { year: String(i + 1).padStart(2, '0'), title: p.title, text: LOCKED.has(p.key) ? 'Details are behind a passcode.' : (p.desc || (p.lead || [])[0] || meta || (firstP && firstP.p) || ''), img: p.thumb, tag: p.tag, case: p.page && !LOCKED.has(p.key) ? p.key : null, lock: p.page && LOCKED.has(p.key) ? p.key : null };
};
const WORK = [...MAIN.map(toCard), ...EXTRAS.map((p, i) => ({ ...toCard(p, i), year: 'Extra' }))];
const APPS = [
  { n: 'Warden RPG', t: 'An RPG-style browser game', h: 25, url: 'https://warden-rpg.onrender.com', img: 'assets/img/apps/warden.webp' },
  { n: 'Kanbi Kitchen', t: 'Plan your meals on a kanban board', h: 150, url: 'https://kanbi-kitchen.onrender.com/', img: 'assets/img/apps/kanbi.webp' },
  { n: 'OpenWay', t: 'Concept of an accessibility travel app', h: 215, url: 'https://wired-clever-42385107.figma.site/', img: 'assets/img/apps/openway.webp' },
];
/* Teaching, mentoring and lectures — from the user's own "About me" page. Add an `img` path to show a photo. */
const TALKS = [
  { type: 'Course', org: 'Prometheus', title: 'UX/UI design basic', date: '2022 – present', text: 'Course in partnership with Prometheus.', tags: ['Course', 'UX/UI'] },
  { type: 'Course', org: 'Apollo Design School', title: 'CJM for beginners', date: '2023', text: 'Customer journey mapping for beginners, for Apollo Design School.', img: 'assets/img/talks/cjm.webp', tags: ['Course', 'CJM'] },
  { type: 'Course', org: 'Apollo Design School', title: 'Decision making in UX design', date: '2023', text: 'Decision making in UX design, for Apollo Design School.', tags: ['Course', 'UX'] },
  { type: 'Course', org: 'Apollo Design School', title: 'Usability testing', date: '2023', text: 'Usability testing, for Apollo Design School.', tags: ['Course', 'Research'] },
  { type: 'Course', org: 'Apollo Design School', title: 'UX Diagrams', date: '2022', text: 'UX diagrams, for Apollo Design School.', img: 'assets/img/talks/diagrams.webp', tags: ['Course', 'UX'] },
  { type: 'Lecture', org: 'Pixlab Lviv', title: 'UX Portfolio', date: '2022', text: 'Lecture on building a UX portfolio, at Pixlab Lviv.', tags: ['Lecture', 'Portfolio'] },
  { type: 'Mentor & Lecturer', org: 'Apollo Design School', title: 'Apollo UI/UX Intro', date: '2021 – 2022', text: 'Mentor and lecturer on the UI/UX intro programme.', tags: ['Mentoring', 'UI/UX'] },
  { type: 'Lecture', org: 'Apollo Design School', title: 'UX Portfolio', date: '2021', text: 'Lecture on building a UX portfolio, for Apollo Design School.', img: 'assets/img/talks/portfolio.webp', tags: ['Lecture', 'Portfolio'] },
  { type: 'Course', org: 'Apollo Design School', title: 'Diagrams for UX', date: '2021', text: 'Diagrams for UX, for Apollo Design School.', tags: ['Course', 'UX'] },
  { type: 'Course', org: 'Apollo Design School', title: 'Data visualization for UX', date: '2021', text: 'Data visualization for UX, for Apollo Design School.', img: 'assets/img/talks/dataviz.webp', tags: ['Course', 'Data viz'] },
  { type: 'Lecture', org: 'UCU University Lviv', title: 'Design estimations', date: '2021', text: 'Design estimations, for UCU University Lviv.', img: 'assets/img/talks/estimations.webp', tags: ['Lecture', 'Estimation'] },
  { type: 'Mentor & Lecturer', org: 'Amplii', title: 'UI-UX Basic', date: '2021', text: 'Programme for teens aged 13–14. Mentor and lecturer.', tags: ['Mentoring', 'Teens'] },
  { type: 'Mentor & Lecturer', org: 'LITS', title: 'UX-UI Advanced', date: '2020 – 2021', text: 'Advanced UX-UI programme. Mentor and lecturer.', tags: ['Mentoring', 'UX/UI'] },
  { type: 'Mentor & Lecturer', org: 'LITS', title: 'UX-UI Basic', date: '2020 – 2021', text: 'Basic UX-UI programme. Mentor and lecturer.', tags: ['Mentoring', 'UX/UI'] },
  { type: 'Lecture', org: 'LNU & NULP universities', title: 'Design Thinking', date: '2019', text: 'Design thinking for university lecturers at LNU and NULP.', tags: ['Lecture', 'Design thinking'] },
  { type: 'Course', org: 'Apollo Design School', title: 'Design sprint (basic)', date: '2019', text: 'Basic design sprint, for Apollo Design School.', img: 'assets/img/talks/sprint.webp', tags: ['Course', 'Design sprint'] },
  { type: 'Workshop', org: 'Projector Lviv Design School', title: 'Accessible design workshop', date: '2018', text: 'Accessible design workshop, for Projector Lviv Design School.', img: 'assets/img/talks/accessible.webp', tags: ['Workshop', 'Accessibility'] },
  { type: 'Lecture', org: 'OffGrid Design School', title: "Why your portfolio doesn't work?", date: '10 Sept', text: 'Lecture on UX portfolios, at OffGrid Design School.', tags: ['Lecture', 'Portfolio'], img: 'assets/img/talks/offgrid.webp' },
  { type: 'Lecture', org: 'Apollo Design School', title: 'UX Mapping', date: '7 July', text: 'UX mapping lecture.', tags: ['Lecture', 'UX'], img: 'assets/img/talks/mapping.webp' },
  { type: 'Webinar', org: 'Prometheus', title: 'UX vs UI', date: '14 Dec', text: 'Webinar on the difference between UX and UI and how the work is specific to each.', tags: ['Webinar', 'UX/UI'], img: 'assets/img/talks/uxui.webp' },
].map((t) => ({ ...t, eyebrow: `${t.type} · ${t.org}` }));
/* Writing: books and articles from the user's own portfolio site (links go to Amazon and Medium). */
const BOOKS = [
  { title: 'UX Design Essential Handbook: Beginner to Junior Designer', url: 'https://www.amazon.com/dp/B0BSD3LRRR', img: 'assets/img/writing/book-1.webp' },
  { title: 'UX Design Essential Handbook: Junior to Middle Designer', url: 'https://www.amazon.com/dp/B0BW2ZKMQ9', img: 'assets/img/writing/book-2.webp' },
  { title: "Product Design Workshops: Beginner's Guide", url: 'https://amzn.to/3LdZwqa', img: 'assets/img/writing/book-3.webp' },
];
const ARTICLES = [
  ['Agentic workflows for Designers: How to build your own AI design team', 'AI-powered', 'https://medium.com/@uxraspberry/agentic-workflows-for-designers-how-to-build-your-own-ai-design-team-6334f0adae5a'],
  ['Prompt engineering for designers: a practical guide', 'AI-powered', 'https://medium.com/@uxraspberry/prompt-engineering-for-designers-a-practical-guide-what-i-learned-so-far-140d70879c7e'],
  ['The agentic interface: principles and patterns for autonomous user experiences', 'AI-powered', 'https://medium.com/@uxraspberry/the-agentic-interface-principles-and-patterns-for-autonomous-user-experiences-b0c1ecb8544f'],
  ['Use LLMs the right way: not all of them are created equal', 'AI-powered', 'https://medium.com/@uxraspberry/use-llms-the-right-way-because-not-all-of-them-are-created-equal-5ea0145f8e8d'],
  ['UX design 2026: from asking to choosing in the age of abundance', 'UX trends', 'https://medium.com/@uxraspberry/ux-design-2026-from-asking-to-choosing-in-the-age-of-abundance-f8333008ce9e'],
  ['How I built my first cosy RPG without coding skills, with AI', 'AI-powered', 'https://medium.com/@uxraspberry/how-i-built-my-first-cosy-rpg-without-coding-skills-with-ai-and-why-it-actually-worked-77bb5aadda1e'],
  ['The right framework for the right business problem', 'Business design', 'https://medium.com/@uxraspberry/the-right-framework-for-the-right-business-problem-business-consulting-101-for-designers-2bca71fb135c'],
  ['Accessibility travel app case study', 'AI-powered', 'https://medium.com/@uxraspberry/when-accessibility-becomes-personal-a-case-study-on-an-inclusive-travel-ai-prototyping-e9d0f95f6cc5'],
  ['Business design case study on Hydroponic farms', 'Business design', 'https://medium.com/@uxraspberry/conceptualising-sustainability-designing-a-hydroponic-farm-business-model-ed4158f42033'],
  ['Chronic disease care research case study', 'User research', 'https://medium.com/@uxraspberry/beyond-the-ui-a-research-driven-design-case-study-on-chronic-disease-care-7ae544398e45'],
  ['Business model design with AI consultancy', 'Business design', 'https://medium.com/@uxraspberry/business-model-design-bmc-ai-consultancy-business-mini-case-study-e215a78e0b73'],
  ['Gesture-controlled UI POC with Figma Make', 'AI-powered', 'https://medium.com/p/0521c26d16ae'],
  ['AI-powered ESG data reporting', 'Design system', 'https://medium.com/p/dfb002f712d9'],
];
const WRITINGS = [
  ...BOOKS.map((x) => ({ eyebrow: 'Book · Amazon', title: x.title, date: 'Anastasiya Malynka', text: 'Find it on Amazon.', url: x.url, img: x.img, kind: 'Book', cover: true })),
  ...ARTICLES.map(([t, topic, url]) => ({ eyebrow: `Article · ${topic}`, title: t, date: 'Medium', text: 'Read on Medium.', url, kind: 'Article', topic })),
];
const PLAY = [
  ['macOS App', 'NotchFlow', 'Mac notch command center', 3, 500], ['Game', 'Lenny RPG', 'A game experiment', 2, 500],
  ['macOS App', 'Lil-Lenny', 'A tiny helper for your Dock', 2, 390], ['iOS App', 'VocaBoca', 'AI vocabulary cards for what you care about', 3, 390],
  ['macOS App', 'FetchAI', 'AI hotkey for any Mac app', 3, 390], ['iOS App', 'LeftOverChef', 'Recipes from what\'s in your fridge', 2, 390],
  ['iOS App', 'BraBraTalk', 'Edit photos with your voice', 2, 390], ['iOS App', 'MoodQuotes', 'Daily mood-matched motivation', 3, 390],
  ['iOS App', 'Foodylife', 'Mindful food diary', 3, 330], ['Web Platform', 'OpenDesign', 'Open design resources', 2, 330],
  ['Web App', 'CodeCity', 'Commits as a city-building game', 2, 330], ['Web Tool', 'SlackMoji', 'Photos → custom emoji', 3, 330],
  ['Web App', 'Unicorn.AI', 'User research on autopilot', 2, 330], ['Web Tool', 'UXChickensoup', 'ChatGPT trained for UX questions', 2, 330],
];
const JOURNEY = [
  ['16 ~', 'Freelance designer', 'Independent Experience Designer', 'May 2016 - December 2018', '', ['Delivered UI/UX design for mobile and web applications, plus UX research, usability testing, UX audits, and end-to-end product design (independent product engagements).', 'Modernized legacy web pages to match updated styling and brand tone of voice, updated UI across ~100 form templates, created a style guide and foundational design system, conducted usability testing, provided consultancy, and led a team of three designers (Form Builder SaaS, business workflow automation provider).', 'Built the product experience from scratch: architected user flows around complex ML functionality, created functional specs and visual designs, and facilitated workshops, usability testing, and roadmap planning through App Store and Google Play launch (Educational Voice-Chat App, German educational technology startup).', 'Designed a web client for insurance agents and representatives in collaboration with CRIC and Euler Hermes (Insurance Management Platform, global leader in trade credit insurance).', 'Designed the mobile application end to end, defined core user flows from key use cases, and built a reusable design library (ServiceGopher.com iOS App, handyman services startup).', 'Crafted an interactive web-based data visualization consolidating college datasets to support student decision-making (StudentNumbers.com, college selection platform).', 'Designed a responsive platform from scratch: led requirements gathering and workshops, defined visual style (excluding core branding) and UI (REM-in, home repair aggregator startup).'], '0%', 0],
  ['16 - 18', 'Fintech company', 'Experience designer & Consultant', 'May 2016 - December 2018', '', ['Conducted a comprehensive UX audit and heuristic evaluation of the existing SaaS application, mapped product improvements backed by user research, and redesigned the primary landing page and core branding materials (Cloud-Based Fund Management Platform, fintech company).'], '8%', 40],
  ['18 - 21', 'EPAM Systems', 'Experience Designer', 'December 2018 - October 2021', '', ['Gathered business and user requirements and translated them into functional designs across three legacy systems (IMS, Benchsetter, GVE); transformed complex numerical datasets into visualizations and charts; developed a unified design system with custom styling and theming per platform (Marketing and Advertisement Management Platform, world\'s leading media investment company).', 'Designed end-to-end user experiences across web, desktop, Android, iOS, and hybrid platforms; maintained mobile app designs, developed new web application pages, curated the CMR (meeting room management) design stream, and created and maintained a comprehensive design system from the ground up (Enterprise Communication Tools, Elektron, German enterprise communications solutions company).'], '16%', 82],
  ['19 ~', 'Various schools and companies', 'Educator & Program Creator', '2018 - Present', '', ['Taught across courses and design schools in Ukraine, delivering comprehensive training programs and 20+ lectures and workshops (design education).', 'Launched and ran an independent educational program (independent design education program, 2022 - present).'], '32%', 164],
  ['21 - 22', 'EPAM Systems', 'Senior Experience Designer', 'October 2021 - May 2022', '', ['Drove strategic collaboration with global stakeholders to deliver scalable design solutions for enterprise-grade products and orchestrated the end-to-end design lifecycle from discovery and requirement engineering to multi-platform design-system governance (enterprise-grade products).'], '48%', 246],
  ['22 ~', 'Fintech product (consulting)', 'Experience Designer & Consultant', 'Jan 2022 - present', '', ['Evolved a targeted consultancy and product audit into a long-term partnership supporting solutions for financial managers across trade management, ManCo, and private debt.', 'Guided overall design direction while executing end-to-end design as a team of one, balancing strategic product leadership with hands-on delivery.', 'Conducted a comprehensive UX audit and heuristic evaluation, mapped product improvements backed by user research, and redesigned the primary landing page and core branding materials.'], '58%', 328],
  ['22 ~', 'EPAM Systems', 'Lead User Experience Designer', 'June 2022 - Present', '', ['Drove strategic collaboration with global stakeholders to deliver scalable design solutions for enterprise-grade products and orchestrated the end-to-end design lifecycle from discovery and requirement engineering to multi-platform design-system governance (enterprise-grade products).', 'Designed complex domain workflows converting raw seismic data through multi-provider algorithms into actionable analytical insights and visualizations (Seismic Studio, leading on-demand cloud computing provider).', 'Unified the experience across user groups authoring complex skill taxonomies; created visualizations for intricate datasets, managed a compact design system, and collaborated directly with end users (Skills Data Management System, world\'s largest custom software manufacturer, US).', 'Transformed raw numerical data into clear, actionable visualizations and charts; conducted user research and usability testing to inform iterative improvements within design-system guidelines (Resource Planning Portal, world\'s largest custom software manufacturer, US).'], '68%', 410],
];


/* ====================================================================
   2. PARTIALS
   ==================================================================== */
const NAV = [['home', 'Home', 'home.html'], ['work', 'Recent work', 'home.html#work'], ['about', 'About', 'about.html'], ['fun', 'Pet projects', 'fun.html'], ['talks', 'Talks', 'talks.html']];

const navHtml = (p, cls = '') => `<nav class="nav ${cls}" aria-label="${cls ? 'Primary, floating' : 'Primary'}"><div class="nav__in"><span class="nav__dot"></span>${NAV.map(([k, l, h]) => `<a data-key="${k}" href="${p}${h}"${k === '__cur' ? '' : ''}>${l}</a>`).join('')}</div></nav>`;

const header = (p, cur) => `
<header class="site-header">
  <div class="site-header__row">
    <a class="brand" href="${p}home.html" aria-label="${ME.name} — home"><span class="brand__avatar"><svg class="brand__rasp" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7C10.3 4.6 7.6 4.5 6.4 5.7 8 7.2 10.5 7.6 12 7zM12 7c1.7-2.4 4.4-2.5 5.6-1.3C16 7.2 13.5 7.6 12 7z" fill="#8be28f"/><path d="M12 7.2L12.8 4.2" stroke="#8be28f" stroke-width="1.2" stroke-linecap="round"/><g fill="none" stroke="#d63a5a" stroke-width=".8"><circle cx="8.4" cy="10" r="2.3"/><circle cx="12" cy="9.6" r="2.3"/><circle cx="15.6" cy="10" r="2.3"/><circle cx="6.9" cy="13.3" r="2.3"/><circle cx="10.4" cy="13" r="2.3"/><circle cx="13.6" cy="13" r="2.3"/><circle cx="17.1" cy="13.3" r="2.3"/><circle cx="8.6" cy="16.5" r="2.3"/><circle cx="12" cy="16.3" r="2.3"/><circle cx="15.4" cy="16.5" r="2.3"/><circle cx="10.6" cy="19.4" r="2.1"/><circle cx="13.4" cy="19.4" r="2.1"/></g></svg></span><span class="brand__name">${ME.name.split(" ")[0]}<br>${ME.name.split(" ").slice(1).join(" ")}</span></a>
    ${navHtml(p)}
    <div class="site-header__actions">
      <a class="btn btn--hdr" href="${ME.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${svg('linkedin', 'icon')}<span>LinkedIn</span></a>
      <a class="btn btn--hdr btn--hdr-dark" href="mailto:${ME.email}" aria-label="Contact me by email">${svg('mail', 'icon')}<span class="lbl-full">Contact me</span><span class="lbl-short">Contact</span></a>
    </div>
  </div>
</header>
${navHtml(p, 'nav--float')}
${navHtml(p, 'nav--bar')}
`;

const footer = (p) => `
<footer class="site-footer" id="contact">
  <div class="wrap"><div class="surface">
    <div><h2>Navigation</h2><div class="foot-list"><a href="${p}home.html#work">Recent work</a><a href="${p}about.html">About me</a><a href="${p}fun.html">Pet projects</a><a href="#contact">Contact</a></div></div>
    <div><h2>Links</h2><div class="foot-list"><a href="${ME.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/" target="_blank" rel="noopener">Github</a><a href="https://medium.com/@uxraspberry" target="_blank" rel="noopener">Medium</a></div></div>
  </div>
  <div class="legal"><p>Design, writing, and code © 2026 ${ME.name}. All rights reserved.</p></div></div>
</footer>`;

const page = ({ title, nav, p = '', body, bodyClass = '' }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="${p}assets/css/site.css">
</head>
<body data-nav="${nav}" class="${bodyClass}">
${body.replace('<!--HEADER-->', header(p, nav)).replace('<!--FOOTER-->', footer(p))}
<div class="modal" role="dialog" aria-modal="true" aria-label="Details"><div class="modal__box"><button class="modal__x" aria-label="Close">${svg('x')}</button><div class="modal__body"></div></div></div>
<script src="${p}assets/js/site.js"></script>
</body></html>`;

const ph = (label, h = 165, dark = false) => `<div class="ph${dark ? ' ph--dark' : ''}" style="--h:${h}" data-label="${label}"></div>`;
const chips = '<div class="chips"><span class="chip">Growth Design</span><span class="chip">UX</span></div>';

/* ====================================================================
   3. PAGES
   ==================================================================== */
const pages = {};

/* ---------- HOME ---------- */
pages['home.html'] = page({ title: `${ME.name} | ${ME.role} Portfolio`, nav: 'home', body: `
<!--HEADER-->
<main>
<section class="wrap first">
  <div class="surface hero" data-reveal="rise">
    <h1>Hi, I'm ${ME.name.split(' ')[0]}.<br><span class="grad">${ME.role}.</span></h1>
    <p class="hero__sub">Designing for impact: for humans and agents.</p>
    <div class="hero__ctas"><a class="btn btn--pill-green" href="#work">Check out recent work</a><a class="btn btn--pill-line" href="about.html">Learn more about me</a></div>
    <div class="hero__cards">
      <div class="fan fan--1" data-rot="-8"><a class="pcard pcard--1" href="fun.html"><span class="pcard__tag">Pet projects <span aria-hidden="true">→</span></span></a></div>
      <div class="fan fan--2" data-rot="-4"><a class="pcard pcard--2" href="about.html"><span class="pcard__tag">About me <span aria-hidden="true">→</span></span></a></div>
      <div class="fan fan--3" data-rot="0"><a class="pcard pcard--3" href="#work"><span class="pcard__tag">Recent work <span aria-hidden="true">→</span></span></a></div>
      <div class="fan fan--4" data-rot="4"><a class="pcard pcard--4" href="talks.html"><span class="pcard__tag">Public talks <span aria-hidden="true">→</span></span></a></div>
      <div class="fan fan--5" data-rot="8"><a class="pcard pcard--5" href="talks.html#writings"><span class="pcard__tag">Writings <span aria-hidden="true">→</span></span></a></div>
    </div>
  </div>
</section>

<section class="wrap teaser" data-reveal>
  <div class="surface">
    <p class="eyebrow">A bit about me</p>
    <h2 class="display">Design is how I think.<br>Building is how I prove it.</h2>
    <div class="teaser__row">
      <div class="teaser__photo teaser__photo--wide"><img src="assets/img/about/long.webp" alt="${ME.name} giving a talk" loading="lazy"></div>
      <div><p>Being a designer with an engineering and QA background, I've always felt like I'm in a different room. Now that's my business advantage: I spot risks early, speak the language of developers, and ship designs that hold up in production.</p><a class="btn" href="about.html">Learn More About ${ME.name.split(' ')[0]}</a></div>
    </div>
    <div class="certs">
      <h3>Certifications</h3>
      <ul class="badges" id="certlist">${[
        ['nng-ux-management','Nielsen Norman Group','UX Certificate, Specialty in UX Management · Mar 2023'],
        ['claude-developer','Claude Certified','Developer (Foundation)'],
        ['claude-associate','Claude Certified','Associate (Foundation)'],
        ['google-ai','Google','AI Professional Certificate · May 2026'],
        ['ideou-change','IDEO U','Change Leadership Certificate · 2025'],
        ['gemini-agent','Google Cloud','Gemini Enterprise Agent Development · Certified Partner Specialist'],
        ['aws-genai','AWS Training & Certification','Building a Generative AI-Ready Organization · Apr 2026'],
        ['ideou-ai-dt','IDEO U','AI x Design Thinking Workshop Series · 2025'],
        ['dmba','d.MBA','Self-Paced d.MBA for experienced designers · Jan 2025'],
        ['ibm-edt','IBM','Enterprise Design Thinking Practitioner'],
        ['ibm-pm','IBM · Coursera','IBM Product Manager Professional Certificate · Feb 2024'],
        ['cbs-strategy','Copenhagen Business School · Coursera','Strategic Management and Innovation · Feb 2024'],
        ['sydney-design-strategy','University of Sydney · Coursera','Design-Led Strategy · Feb 2024'],
        ['uxcel-accessibility','Uxcel','Design Accessibility · Apr 2024'],
        ['scrum-psm1','Scrum.org','Professional Scrum Master I (PSM I)'],
        ['openai-consultative','OpenAI Partner Network','Consultative Solutions Practitioner'],
        ['openai-chatgpt','OpenAI Partner Network','ChatGPT Solutions Practitioner'],
        ['openai-technical','OpenAI Partner Network','Technical Practitioner'],
      ].map(([k, a, t], n) => { const f = ['png','svg','webp','jpg'].map((x) => `assets/img/about/badges/${k}.${x}`).find((x) => existsSync(join(root, x))); return `<li class="badge${[0, 1, 3].includes(n) ? ' badge--m' : ''}" ${n >= 6 ? 'data-more hidden' : ''}><div class="badge__txt"><b>${esc(a)}</b><span>${esc(t)}</span></div>${f && /^(claude-|gemini-agent|ibm-edt|openai-|scrum-psm1)/.test(k) ? `<img class="badge__pic" src="${f}" alt="${esc(a + ' ' + t)} badge">` : f ? `<img src="${f}" alt="${esc(a + ' ' + t)} certificate" hidden><button type="button" class="badge__btn" data-cert aria-label="View certificate: ${esc(a + ' ' + t)}">View certificate</button>` : ''}</li>`; }).join('')}
      </ul>
      <button type="button" class="badge__all" id="certall" aria-expanded="false" aria-controls="certlist" data-n="18">Show all 18</button>
    </div>
  </div>
</section>

<section class="work wrap" id="work">
  <div class="surface" data-reveal>
    <h2 class="display h2-xl out__h">Projects</h2>
    <p class="work__note">(selected case studies)</p>
    <div class="tl">
      <div class="tl__line" aria-hidden="true"><div class="tl__fill"></div></div>
      ${WORK.map((w) => `
      <article class="tl__item${w.year === 'Extra' ? ' tl__item--extra' : ''}">
        <div class="tl__year" aria-hidden="true"><span class="tl__dot"></span><b>${w.year}</b></div>
        <div class="tl__body">
          <div class="tl__year-m">${w.year}</div>
          <h3>${(w.case || w.lock) ? `<a class="tl__link" href="case-study/${w.case || w.lock}.html">${w.title}</a>` : w.title}</h3>
          ${w.text ? `<p>${esc(w.text)}</p>` : ''}
          <div class="tl__shot tl__shot--img" data-reveal><img src="${w.img}" alt="${esc(w.title)}" loading="lazy"></div>
          <div class="tl__actions">${w.case ? `<a class="btn btn--green" href="case-study/${w.case}.html">Read case study ${svg('arrow')}</a>` : w.lock ? `<a class="btn btn--lock" href="case-study/${w.lock}.html">Password required ${svg('lock')}</a>` : ''}</div>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="others" id="others">
  <div class="wrap block-stack">
    <div class="surface" id="talks" data-reveal>
      <div class="block-head"><h3 class="block-title">I mentor and lecture from time to time.</h3><a class="btn btn--green" href="talks.html">Explore all</a></div>
      <div class="talks-grid">
        ${(() => { const pick = (n) => TALKS.find((t) => t.title === n); const [A, B2, C] = [pick('CJM for beginners'), pick('UX Diagrams'), pick('Data visualization for UX')]; const tg = (t) => (t.tags || []).map((x) => `<span class="chip">${esc(x)}</span>`).join(''); const img = (t, h, big) => t.img ? `<img src="${t.img}" alt="${esc(t.title)}" loading="lazy">` : ph('Photo', h, big);
        const card = (t, h) => `<p class="meta">${esc(t.date)}</p><p class="post__title"><span>${esc(t.title)}</span>${svg('ext', 'link-ext')}</p><p class="post__desc post__desc--md">${esc(t.text)}</p><div class="chips">${tg(t)}</div>`;
        return `<a class="post talk--big" href="talks.html"><div class="post__img">${img(A, 10)}</div>${card(A)}</a>
        <div class="talk-side">
          <a class="post" href="talks.html" style="display:contents"><article><div class="post__img">${img(B2, 300)}</div><div>${card(B2)}</div></article></a>
          <a class="post" href="talks.html" style="display:contents"><article><div class="post__img">${img(C, 150)}</div><div>${card(C)}</div></article></a>
        </div>`; })()}
      </div>
    </div>
  </div>
</section>

<section class="wrap praise-sec">
  <div class="surface praise has-flower" data-reveal>${flower('flower--tl', '#a9ff54')}
    <h2 class="display h2-xl out__h">What's it like working with me?</h2>
    <p class="sub-lg">Innovations and finding the best solutions to unknown problems.</p>
    <div class="collage">
      <button class="note" data-note style="--x:1%;--y:0px;--w:34%;--r:-1.5deg;--bd:#c9a9f5"><b>Devin · StudentsNumbers</b>Really enjoyed working with Anastasiya! She's professional, talented, and very easy to communicate with. Hope to work with her again soon.</button>
      <figure class="collage__photo"><img src="assets/img/about/workshop.webp" alt="Anastasiya presenting an AI design workshop to a team, with the exercise on a large screen" loading="lazy"><figcaption>AI design workshop, EPAM</figcaption></figure>
      <button class="note note--sticky" data-note style="--x:66%;--y:0px;--w:33%;--r:2deg"><b>ServiceGopher</b>One of my designers freelancers to work with. The final product is always perfect. Anastasiya is super patient and quickly incorporates feedback and provides valuable suggestions as well.</button>
      <button class="note note--sticky" data-note style="--x:3%;--y:190px;--w:33%;--r:1.5deg"><b>Tatsiana · mentee</b>I had the opportunity to work with Anastasiya through the Design Mentorship. She is an excellent professional in design. Anastasiya also has perfect communication skills. Working with her was a very productive experience.</button>
      <button class="note" data-note style="--x:67%;--y:490px;--w:31%;--r:2.5deg;--bd:#f4a261"><b>Mike · EMF</b>Anastasiya has been a pleasure to work with. She continues to deliver on time and is clear about expectations. Her ability to work in areas outside of her comfort zone is a great quality to have. Feedback is always acknowledged and applied when applicable. Thanks!</button>
      <button class="note" data-note style="--x:1%;--y:470px;--w:63%;--r:-.8deg;--bd:#6aa8ee"><b>Mischa · Atos</b>I have worked with Anastasiya on complicated design issues for our product called Circuit (https://www.circuit.com/). Anastasiya did a great job. She can easily translate requirements into beautiful, well thought through designs, where she covers both UI and UX. She always delivers on time with great quality. As a real team player she fitted right into our globally distributed teams. Her English is fluent and she is easy to work with. I would recommend Anastasiya for any design project big or small.</button>
      <button class="note note--sticky" data-note style="--x:65%;--y:205px;--w:33%;--r:-2deg"><b>Client</b>Excellent UI/UX Designer. Extremely creative and flexible, really understood my requirements, and delivered a phenomenal design. I will definitely hire Anastasiya again.</button>
    </div>
  </div>
</section>

<section class="wrap collab" id="collab">
  <div class="surface collab__box has-flower" data-reveal>${flower('flower--br', '#ffbdff')}
    <span class="hi" aria-hidden="true">hi</span>
    <h2 class="display h2-xl out__h">Interested in collaborating? <span class="collab__or">(Or mentoring)</span></h2>
    <p class="collab__lead">Let's connect. I'm happy to talk about projects, design leadership and mentoring.</p>
    <div class="connect__row">
      <a class="btn btn--green" href="mailto:${ME.email}">${svg('mail')}Email me</a>
      <a class="btn" href="${ME.linkedin}" target="_blank" rel="noopener">${svg('linkedin')}LinkedIn</a>
      <button class="btn" data-copy="${ME.email}">${svg('copy')}Copy my email</button><span class="copy-note">Copied!</span>
    </div>
  </div>
</section>
</main>
<!--FOOTER-->` });

/* ---------- PLAY ---------- */
pages['fun.html'] = page({ title: `Pet projects, indie apps & experiments | ${ME.name}`, nav: 'fun', body: `
<!--HEADER-->
<main><section class="wrap first">
  <div class="surface page-hero" data-reveal>
    <h1>Pet projects</h1>
    <p class="lede">Apps, tools, AI ideas, and product experiments I shipped on the side, each one built to test an idea or scratch a real itch.</p>
    <p class="idle-note"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Some projects can take up to 3 minutes to load for the first time. They run on free hosting that goes idle when nobody is using it.</span></p>
    <div class="petgrid">
      ${APPS.map((a) => `<a class="pet" href="${a.url}" target="_blank" rel="noopener" style="--h:${a.h}"><span class="pet__shot">${existsSync(join(root, a.img)) ? `<img src="${a.img}" alt="${esc(a.n)} screenshot" loading="lazy">` : ph(a.n, a.h, true)}</span><span class="pet__body"><b>${esc(a.n)}</b><span>${esc(a.t)}</span><em>Open ${esc(a.n)} ${svg('arrow')}</em></span></a>`).join('')}
    </div>
  </div>
</section></main>
<!--FOOTER-->` });

/* ---------- ABOUT ---------- */
pages['about.html'] = page({ title: `About ${ME.name} | ${ME.role}`, nav: 'about', body: `
<!--HEADER-->
<main>
<section class="wrap first">
  <div class="surface surface--glass about-hero" data-reveal>
    <h1 class="display"><span>Designing for impact,</span><span>for humans and agents.</span></h1>
    <div class="prose-serif">
      <p>I'm thrilled to have the opportunity to share my journey and experience as a UX Designer specialising in enterprise projects, SaaS, and data visualisation. Additionally, I am actively engaged in educating aspiring designers through various platforms, including my own design learning program for Ukrainians 🇺🇦.</p>
      <p>With over 10 years of experience in the field, I have developed a deep passion for creating exceptional user experiences. My approach to design is centred around the belief that a great user experience is a human-centered one, but also business focused. I firmly believe that by understanding the needs, motivations, and behaviours of users, we can create designs that truly resonate with them.</p>
      <p>Throughout my career, I have had the privilege of working on a diverse range of projects, particularly in the enterprise space. Collaborating on such projects has allowed me to tackle complex design challenges and deliver intuitive solutions tailored to the specific needs of large organizations. In my career I was able to work in start-up, product and outsource companies.</p>
      <div class="about-actions"><a class="btn" href="${ME.linkedin}" target="_blank" rel="noopener">${svg('linkedin')}LinkedIn</a></div>
    </div>
    <div class="about-aside">
      <div class="portrait-wrap"><div class="portrait"><img src="assets/img/about/01.webp" alt="${ME.name}"></div>${existsSync(join(root, 'assets/img/about/nng-badge.webp')) ? `<img class="portrait__badge" src="assets/img/about/nng-badge.webp" alt="Nielsen Norman Group UX Certified badge">` : ''}</div>
      <div class="edu"><h2>Education</h2><ul>
        <li><b>Bachelor's degree</b><span>Computer Science</span></li>
        <li><b>Master's degree</b><span>System Analysis and Decision Making Systems</span></li>
        <li><b>Professional education</b><span>Nielsen Norman Group – UX Design Management</span></li></ul></div>
    </div>
  </div>
</section>

<section class="wrap journey" style="margin-top:80px"><div class="surface" data-reveal>
  <h2 class="display h2-xl out__h">My journey</h2>
  <div class="jlist">${[
    ['EPAM Systems', 'Jan 2019 – present', [6, 4, 2]],
    ['Fintech Product (Consulting)', 'Jan 2022 – present', [5]],
    ['Freelance & Independent Experience Design', 'since May 2016', [0]],
    ['Design Educator & Mentor', '2018 – Present', [3]],
  ].map(([name, span, idx], n) => {
    const ps = idx.map((i) => JOURNEY[i]);
    const roles = ps.map((p) => p[2]).join(' · ');
    return `<details class="jcard"${n === 0 ? ' open' : ''}><summary><div class="jcard__main"><h3>${esc(name)}</h3><em>${esc(roles)}</em></div><span class="jcard__dates">${esc(span)}</span></summary><div class="jcard__body">${ps.map(([, , role, dates, , bl]) => `<div class="jpos"><h4>${esc(role)}</h4><span>${esc(dates)}</span><ul>${bl.map((x) => { const d = name === 'Freelance designer' && x.match(/^Domains?:\s*(.+)$/); return d ? `<li>Separate projects, each in a different domain:<ul class="jsub">${d[1].replace(/\.$/, '').split(/,\s*/).map((s) => `<li>${esc(s)}</li>`).join('')}</ul></li>` : `<li>${esc(x)}</li>`; }).join('')}</ul></div>`).join('')}</div></details>`;
  }).join('')}</div>
</div></section>

<section class="wrap aid" id="ai-design" style="margin-top:60px"><div class="surface has-flower" data-reveal>${flower('flower--tr', '#00dcf0')}
  <h2 class="display h2-xl out__h">AI-driven design.</h2>
  <div class="aid__split">
    <div class="aid__col">
    <p class="aid__lead">I use AI as a team of specialists that I direct, not as a shortcut. I built a design verification station, <b>Pocket UX</b>, that turns this into a repeatable workflow: agents do the heavy lifting, and I keep every decision.</p>
  <h3 class="sub">How it works.</h3>
  <ol class="aid__steps">
    <li><b>I make the request.</b> I describe the design question in plain words, for example "verify this screen against Figma" or "map the journey for this persona".</li>
    <li><b>A lead agent writes the brief.</b> It restates my request as success criteria, runs pre-flight checks (Figma access, codebase, component inventory, Jira) and picks only the skills the job needs.</li>
    <li><b>Specialist agents do the work.</b> Each role runs in its own session, so a reviewer never inherits the doer's assumptions. Research, business analysis, design, code and QA are separate roles.</li>
    <li><b>The lead reviews every step.</b> It checks each output against my criteria, then accepts it or sends it back. After two returns the decision comes to me.</li>
    <li><b>I rule and approve.</b> I give the verdict (proceed, proceed with caveats, or stop). Only I can mark work as approved. Until then, everything is a draft.</li>
  </ol>
    </div>
    <div class="aid__col aid__col--vis">
  <figure class="fig aid__fig"><img src="assets/img/about/ai-workflow.webp" alt="Pocket UX, the AI-powered design workflow: five lanes (my work, AI skills, AI agents, gates) across Discover, Define, Design, Validate, Deliver and Improve" loading="lazy"><figcaption>The full workflow. Orange is my work and my decisions. Blue is AI orchestration. Dashed boxes are agents running in parallel. Dashed orange lines are gates where I stop and decide.</figcaption></figure>
    </div>
  </div>
  <div class="aid__tour" data-reveal>
    <div class="aid__tour-head">
      <div>
        <h3 class="sub">See the factory in motion.</h3>
        <p class="aid__p">A 3D tour of Pocket Design Factory: one ticket moving through intake, specialist agents, review gates, evidence and publication.</p>
      </div>
      <a class="btn btn--green" href="assets/demos/pocket-design-factory-tour.html" target="_blank" rel="noopener">Open full screen ${svg('arrow')}</a>
    </div>
    <figure class="aid__tour-frame">
      <iframe src="assets/demos/pocket-design-factory-tour.html" title="Interactive 3D tour of Pocket Design Factory" loading="lazy" allow="fullscreen" allowfullscreen></iframe>
      <figcaption>Use ← / → to move through slides, + / − to zoom, L for free look and F for full screen. Drag to orbit the factory. Sample visualisation, no client data.</figcaption>
    </figure>
  </div>
  <div class="aid__split aid__split--2">
    <div class="aid__col">
  <h3 class="sub">The orchestration map.</h3>
    <p class="aid__p">Every request goes through the same loop. A lead agent plans and reviews, specialist agents each do one kind of work, and I stay in charge of the decisions. The map shows the order of the steps, who hands work to whom, and where I stop the run.</p>
    <h3 class="sub">Who does what.</h3>
    <ul class="aid__roles">
      <li><b>Lead.</b> Writes the brief, picks the skills, reviews every output.</li>
      <li><b>Researcher.</b> Discovery, journey maps, bug tracing, Jira stories.</li>
      <li><b>Business analyst.</b> Stories with acceptance criteria, PRDs, backlog.</li>
      <li><b>Designer.</b> Component reuse, Figma changes, design systems.</li>
      <li><b>Coder.</b> Frontend changes on a feature branch. It never merges.</li>
      <li><b>Design QA.</b> Design against code, accessibility, governance, readiness.</li>
      <li><b>Auditor.</b> Tests a live site, read-only unless I allow more.</li>
    </ul>
  <h3 class="sub">Rules I keep.</h3>
  <ul class="aid__rules">
    <li><b>I gate the risky steps.</b> Anything that writes outside the station, such as Figma, Jira or Confluence, waits for my confirmation.</li>
    <li><b>Every output states its evidence.</b> Real-user, synthetic or AI-inferred. Synthetic personas help ideation and never count as validation.</li>
    <li><b>Names are anonymised before the model.</b> Participants become "P3" before any AI sees the notes.</li>
    <li><b>Reuse before create.</b> Agents search existing components and reports before making anything new.</li>
    <li><b>We verify, we do not generate on trust.</b> Findings come with file and line evidence, expected against actual values, and a concrete fix.</li>
  </ul>
    </div>
    <div class="aid__col aid__col--vis">
  <div class="orch" role="group" aria-label="Orchestration map of the design station">
      <div class="orch__row">
        <div class="orch__node orch__node--me"><b>I ask</b><span>One plain request</span></div>
        <i class="orch__arr" aria-hidden="true"></i>
        <div class="orch__node orch__node--lead"><b>Lead</b><span>Brief, criteria, pre-flight</span></div>
      </div>
      <ol class="orch__doers">
        <li class="orch__node orch__node--doer"><b>Researcher</b><span>Discovery, journeys</span></li>
        <li class="orch__node orch__node--doer"><b>Business analyst</b><span>Stories, PRDs, backlog</span></li>
        <li class="orch__node orch__node--doer"><b>Designer</b><span>Reuse, Figma, systems</span></li>
        <li class="orch__node orch__node--doer"><b>Coder</b><span>Feature branch, no merge</span></li>
        <li class="orch__node orch__node--doer"><b>Design QA</b><span>Design vs code, a11y</span></li>
        <li class="orch__node orch__node--doer"><b>Traceability</b><span>Jira and links</span></li>
      </ol>
      <p class="orch__cap">Each doer hands its work to the lead for review before the next starts.</p>
      <div class="orch__row orch__row--end">
        <div class="orch__node orch__node--lead"><b>Final review</b><span>Lead</span></div>
        <i class="orch__arr" aria-hidden="true"></i>
        <div class="orch__node orch__node--gate"><b>My verdict</b><span>Go, caveats, stop</span></div>
        <i class="orch__arr" aria-hidden="true"></i>
        <div class="orch__node orch__node--gate"><b>Approve</b><span>Only I approve</span></div>
      </div>
    </div>
    </div>
  </div>
</div></section>

<section class="wrap out" style="margin-top:60px"><div class="surface" data-reveal>
  <h2 class="display h2-xl out__h">What I do outside of work.</h2>
  <div class="out3">
    <div><h3 class="sub">I craft.</h3>
    <p>Making things with my hands is part of my life outside of work. It gives my eyes a rest from the screen and keeps me curious.</p></div>
    <div><h3 class="sub">I am also a photographer.</h3>
    <p>I take photos outside of work too. Mostly landscapes and small details: fjords, fields, stairs and animals. I like quiet scenes, soft light and texture.</p></div>
    <div><h3 class="sub">I like to mentor.</h3>
    <p>I mentor and teach aspiring designers, including through my own design learning program for Ukrainians 🇺🇦.</p></div>
  </div>
  <div class="gallery"><figure><img src="assets/img/about/photos/deer.webp" alt="Spotted deer lying in the grass, seen from above" loading="lazy"></figure><figure><img src="assets/img/about/photos/stairs.webp" alt="White spiral staircase around a tree in a courtyard" loading="lazy"></figure><figure><img src="assets/img/about/photos/fjord-reflection.webp" alt="Misty fjord with mountains reflected in still water" loading="lazy"></figure><figure><img src="assets/img/about/photos/fjord-portrait.webp" alt="Green hillside meeting a calm, misty fjord" loading="lazy"></figure><figure><img src="assets/img/about/photos/wheat.webp" alt="Close-up of wheat ears, shot from above" loading="lazy"></figure><figure><img src="assets/img/about/photos/field.webp" alt="Wildflowers in a golden field under a cloudy blue sky" loading="lazy"></figure></div>
</div></section>

</main>
<!--FOOTER-->` });

/* ---------- TALKS ---------- */
const tList = (arr, id, hidden) => `<div class="tlist" id="${id}" role="tabpanel" ${hidden ? 'hidden' : ''}>${arr.map((t) => `
  <a class="titem" href="${t.url || '#'}"${t.url ? ' target="_blank" rel="noopener"' : ''} data-reveal>
    <div class="titem__eyebrow">${t.eyebrow}</div>
    <div class="titem__line"><h2>${t.title}</h2><i></i><time>${t.date}</time></div>
    <p>${t.text}</p>
    ${t.img ? `<img class="titem__poster${t.cover ? ' titem__poster--cover' : ''}" src="${t.img}" alt="${esc(t.title)} poster" loading="lazy">` : ''}
    ${t.video ? `<span class="titem__thumb"><span class="ph ph--dark" style="--h:200" data-label="Video thumbnail 16:9"></span><span class="play"><span>${'<svg viewBox="0 0 12 12"><path d="M2 1l9 5-9 5z"/></svg>'}</span></span></span>` : ''}
  </a>`).join('')}</div>`;
pages['talks.html'] = page({ title: `Talks & writing on AI and growth design | ${ME.name}`, nav: 'talks', body: `
<!--HEADER-->
<main><section class="wrap first"><div class="surface page-hero" data-reveal>
  <div class="talks-head">
    <div><h1>Talks &amp; Writings</h1><p class="lede">Books, articles and public speaking lectures / events about UX, AI-powered design, and building.</p></div>
    <div class="seg" role="tablist" aria-label="Content type"><button role="tab" id="tab-talks" data-tab="talks" aria-controls="talks-panel" aria-selected="true">Talks</button><button role="tab" id="tab-writings" data-tab="writings" aria-controls="writings-panel" aria-selected="false">Writings</button></div>
  </div>
  ${tList(TALKS, 'talks-panel', false).replace('id="talks-panel"', 'id="talks-panel"')}
  <div class="tlist tlist--w" id="writings-panel" role="tabpanel" hidden>
    <div class="wbooks">${BOOKS.map((x) => `
      <article class="wbook" data-reveal>
        <div class="wbook__cover">${x.img ? `<img src="${x.img}" alt="${esc(x.title)} cover" loading="lazy">` : ''}</div>
        <p class="titem__eyebrow">Book · Amazon</p>
        <h2>${x.title}</h2>
        <p class="wbook__by">Anastasiya Malynka</p>
        <a class="wbtn" href="${x.url}" target="_blank" rel="noopener">Find on Amazon ${svg('arrow')}</a>
      </article>`).join('')}</div>
    <h3 class="wsub">Articles</h3>
    <div class="warts">${ARTICLES.map(([t, topic, url], n) => `
      <a class="wart" href="${url}" target="_blank" rel="noopener" data-reveal>${(() => { const id = (url.match(/([0-9a-f]{12})$/) || [])[1]; const f = id && ['png', 'jpg', 'jpeg', 'webp'].map((x) => `assets/img/articles/${id}.${x}`).find((x) => existsSync(join(root, x))); return f ? `<span class="wart__cover"><img src="${f}" alt="" loading="lazy"></span>` : `<span class="wart__cover wart__cover--p${n % 5}" aria-hidden="true"><span class="wart__kicker">${esc(topic)}</span></span>`; })()}
        <span class="wart__txt"><span class="titem__eyebrow">Article · ${esc(topic)}</span><h2>${esc(t)}</h2></span>
        <span class="wtag">Read on Medium ${svg('arrow')}</span>
      </a>`).join('')}</div>
  </div>
</div></section></main>
<!--FOOTER-->` });

/* ---------- CASE STUDIES (real content from projects.json) ---------- */
const slugId = (s, i) => 's' + i + '-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
const label = (t) => { const m = t.match(/^([^:]{3,60}):\s+(.+)$/s); return m ? `<strong>${esc(m[1])}:</strong> ${esc(m[2])}` : esc(t); };
const renderItems = (items, title) => items.map((x) =>
  x.ol ? `<ol class="steps">${x.ol.map((l) => `<li>${label(l)}</li>`).join('')}</ol>` : x.meta ? `<p class="jmeta">${esc(x.meta)}</p>` : x.chips ? `<div class="chipset"><span class="chipset__l">${esc(x.label)}</span>${x.chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>` :
  x.row ? `<figure class="fig fig--row" data-reveal>${x.row.map((r) => `<img src="../${r}" alt="${esc(title)}" loading="lazy">`).join('')}</figure>` :
  x.split ? `<figure class="fig fig--split" data-reveal><img src="../${x.split.a}" alt="${esc(title)}" loading="lazy"><div class="fig--split__b"><img src="../${x.split.b}" alt="${esc(x.split.tag)}" loading="lazy"><span class="fig__pill">${esc(x.split.tag)}</span></div></figure>` :
  x.p ? `<p>${nl(x.p)}</p>` : x.ul ? `<ul>${x.ul.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : x.img ? (existsSync(join(root, x.img)) ? `<figure class="fig" data-reveal><img src="../${x.img}" alt="${esc(title)}" loading="lazy">${x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ''}</figure>` : `<figure class="fig" data-reveal><div class="ph" data-label="Image to add: ${esc(x.img.split('/').pop())}"></div></figure>`) : '').join('');
const caseBody = (c) => {
  const secs = c.sections.map((s, i) => ({ ...s, id: slugId(s.h, i) }));
  const top = secs.some((s) => s.level === 2) ? secs.filter((s) => s.level === 2) : secs;
  const topIds = new Set(top.map((s) => s.id));
  const toc = `<aside class="toc" aria-label="On this page"><b class="l">On this page</b><a href="#overview">Overview</a>${top.map((s) => `<a href="#${s.id}">${esc(s.h.replace(/[:：]$/, ''))}</a>`).join('')}</aside>`;
  const facts = []; const extra = [];
  for (const m of c.meta) { const r = m.match(/^(Participated for|Timeline)\s*:?\s*(.+)$/) || null; const cl = m.match(/^Client\s*:\s*(.+)$/); if (r) facts.push([r[1] === 'Timeline' ? 'Timeline' : 'Duration', r[2]]); else if (cl) facts.push(['Client', cl[1]]); else extra.push(m); }
  const overview = [...c.lead, ...extra].map((t) => `<p>${nl(t)}</p>`).join('');
  const demoBtn = c.demo ? `<p class="case-demo"><a class="btn btn--green" href="${c.demo.href}" target="_blank" rel="noopener">${esc(c.demo.label)} ${svg("arrow")}</a></p>` : '';
  const content = `
  <div data-case ${LOCKED.has(c.key) ? 'hidden' : ''}>
  <section class="wrap wrap--narrow case" id="overview">
    ${c.tag ? `<p class="case-tag">${esc(c.tag)}</p>` : ''}
    <h1 class="display">${esc(c.title)}</h1>
    ${c.pills ? `<ul class="case-pills" aria-label="At a glance">${c.pills.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <div class="case-meta case-meta--n${facts.length + (overview ? 1 : 0)}">
      ${overview ? `<div><h2 class="case-meta__h">Overview</h2>${overview}</div>` : ''}${facts.map(([k, v]) => `<div><h2 class="case-meta__h">${k}</h2><p>${esc(v)}</p></div>`).join('')}
    </div>
    ${c.hero ? `<div class="case-hero case-hero--img" data-reveal><img src="../${c.hero}" alt="${esc(c.title)}"></div>` : ''}
    ${demoBtn}
  </section>
  ${toc}
  <section class="wrap case-layout"><article class="article">
    ${secs.map((s) => `<h${topIds.has(s.id) ? 2 : 3} id="${s.id}">${esc(s.h)}</h${topIds.has(s.id) ? 2 : 3}>${renderItems(s.items, c.title)}`).join('\n    ')}
    <div class="case-next"><a class="btn btn--green" href="../home.html#work">${svg('back')} Back to all projects</a></div>
  </article></section></div>`;
  const gate = LOCKED.has(c.key) ? `
  <form class="gate" data-gate="${c.key}" novalidate>
    <div class="gate__card">
      <a class="gate__back" href="../home.html#work">${svg('back')} Back</a>
      <div class="gate__box">
        <svg class="lock" viewBox="0 0 240 200" aria-hidden="true"><path class="shackle" d="M82 80V56c0-26 76-26 76 0v26" fill="none" stroke="#02594e" stroke-width="16" stroke-linecap="round"/><g class="body"><rect x="42" y="72" width="156" height="118" rx="26" fill="#fff" stroke="#02594e" stroke-width="10"/><circle cx="120" cy="124" r="14" fill="#02594e"/><rect x="114" y="130" width="12" height="28" rx="6" fill="#02594e"/></g></svg>
        <h1>This one's locked.</h1>
        <p class="d">This one isn't public. <b>${esc(c.title)}</b> requires a passcode.</p>
        <hr>
        <label class="sr-only" for="pc-${c.key}">Passcode</label>
        <input id="pc-${c.key}" type="password" placeholder="Enter passcode" autocomplete="off">
        <div class="err" role="alert"></div>
        <button class="go" type="submit" disabled>Unlock</button>
        <p class="help">No passcode? <a href="${ME.linkedin}" target="_blank" rel="noopener">Reach out</a></p>
      </div>
    </div>
  </form>` : '';
  return `${gate}\n<!--HEADER-->\n<main>${content}</main>\n<!--FOOTER-->`;
};
for (const c of PROJECTS.filter((p) => p.page)) {
  pages[`case-study/${c.key}.html`] = page({ title: `${c.title} | ${ME.name}`, nav: 'work', p: '../', bodyClass: LOCKED.has(c.key) ? 'is-gated' : '', body: caseBody(c) });
}

/* ====================================================================
   4. WRITE
   ==================================================================== */
const imgHints = (html) => html
  .replace(/<img\b(?![^>]*\bloading=)/g, '<img loading="lazy"')
  .replace(/<img\b(?![^>]*\bdecoding=)/g, '<img decoding="async"');
for (const [file, html] of Object.entries(pages)) {
  const out = join(root, file); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, imgHints(html));
}
console.log('built', Object.keys(pages).length, 'pages');
