from html import escape as E
from pathlib import Path

G="https://github.com/RV-crtl/"
L="https://www.linkedin.com/in/ryan-verghese/"
D="https://devpost.com/RV-crtl"
PAPER="https://doi.org/10.1109/ICTON71309.2026.11704868"
PREPRINT="https://doi.org/10.21203/rs.3.rs-10061181/v1"
PDF="assets/Ryan_Verghese_Resume_redacted.pdf"
PCB={
    "PocketProbe Pro X":"https://www.pcbway.com/project/shareproject/PocketProbe_Pro_X_Portable_Embedded_Diagnostics_and_Multi_Instrument_Workstati_9f48a872.html",
    "SmartBench Pro":"https://www.pcbway.com/project/shareproject/SmartBench_Pro_Self_Verifying_PCB_Bring_Up_and_Precision_Diagnostics_Workstati_2d9f8781.html",
    "Digital Hearing Aid G1":"https://www.pcbway.com/project/shareproject/Quiet_Riot_Adaptive_Multi_Source_Hearing_Assistance_with_Embedded_Acoustic_Lea_145e6be1.html",
}
# Public-facing summaries. Only intentionally public project names and direct records are included.
projects=[
    ("Digital Hearing Aid G1","Embedded systems","Academic prototype","Adaptive hearing assistance with Bluetooth, telecoil and embedded fault recovery.",[("Source",G+"Digital-Hearing-Aid-G1"),("PCB design",PCB["Digital Hearing Aid G1"])],"assets/quiet-riot-front.png","Quiet Riot PCB design edition of Digital Hearing Aid G1"),
    ("PocketProbe Pro X","Hardware","Design candidate","Portable electronics diagnostics workstation.",[("Source",G+"pocketprobe-pro-x"),("PCBWay",PCB["PocketProbe Pro X"])],"assets/pocketprobe-front.png","PocketProbe Pro X PCB CAD render"),
    ("SmartBench Pro","Hardware","Design candidate","PCB bring-up and precision diagnostics instrument.",[("Source",G+"smartbench-pro"),("PCBWay",PCB["SmartBench Pro"])],"assets/smartbench-front.png","SmartBench Pro PCB CAD render"),
    ("SentinelRT","Embedded systems","Hackathon project","Reliability engineering and trace auditing.",[("Source",G+"sentinelrt"),("Devpost","https://devpost.com/software/sentinelrt-reliability-engineering-studio-for-qnx")],None,None),
    ("FutureKey","Robotics & autonomy","Hackathon project","Verification of collective autonomy and embedded execution.",[("Source",G+"futurekey"),("Devpost","https://devpost.com/software/futurekey-verified-collective-autonomy")],None,None),
    ("EdgeLoom","Hardware","RTL design","Contract-guarded programmable protocol engine.",[("Source",G+"ttihp-edgeloom")],None,None),
    ("OpenRAM D4","Hardware","Design candidate","DDR4 memory module design.",[("Source",G+"OpenRAM")],None,None),
    ("Sphero + Vicon swarm control","Robotics & autonomy","Project archive","Motion-capture navigation and swarm control.",[("Source",G+"sphero-vicon-swarm")],None,None),
    ("Measurement & verification","Research","Research archive","Independent investigation of measurement and engineering verification methods.",[("Public archive",G+"Research")],None,None),
    ("Continual AI lab","Software","Project archive","Exploratory software research.",[("Source",G+"continual-ai-lab")],None,None),
    ("Scrap Club — Circuit Works","Creative coding","Hackathon submission","Circuit-inspired repair puzzle.",[("Devpost","https://devpost.com/software/scrap-club-circuit-works")],None,None),
    ("The Long Way Home — Home for Christmas","Creative coding","Hackathon submission","Physics-based flight game.",[("Devpost","https://devpost.com/software/the-long-way-home-home-for-christmas")],None,None),
]
credentials=[
    ("Education","Bachelor of Engineering (Honours)","Electrical Engineering · 2026","Awarded","Engineers Australia-accredited degree."),
    ("Recognition","Best Poster — Energy Panel","2026 SET Final Year Project Showcase","Awarded",""),
    ("Recognition","Academic support recognition","Semester 1, 2026","Recognised",""),
    ("Recognition","Community service recognition","2022–2024","Recognised",""),
    ("Education","High School Diploma","2022","Awarded",""),
    ("Education","Cambridge International qualifications","IGCSE and AS Level","Recorded",""),
    ("Learning","An Introduction to Electronics","OpenLearn","Completed",""),
    ("Learning","An Introduction to Public Leadership","OpenLearn","Completed",""),
    ("Learning","Leadership development","Historical course","Completed",""),
    ("Learning","Cybersecurity practice","TryHackMe","Platform learning",""),
    ("Additional","Music performance qualifications","Trinity College London","Graded awards",""),
]
experience=[
    ("Mar 2024 – Dec 2025","Electrical engineering team lead","Coordinated accumulator and electrical-safety interfaces; contributed to the team’s first running, rules-compliant electric race car."),
    ("Mar 2024 – Dec 2025","Electrical engineer · Integration","Advised on electrical integration and fault diagnosis."),
    ("Mar 2023 – Mar 2024","Electrical engineer","Hardware integration, fault diagnosis and recovery."),
    ("Mar 2023 – Mar 2024","Electrical engineer · Platform integration","Integrated electronics and supported system configuration."),
    ("Nov 2024 – Feb 2025","Policy officer","Research, evidence synthesis and policy documentation."),
    ("Jul 2024 – Jun 2026","Academic support","Recognised in Semester 1, 2026."),
    ("Aug 2022 – Dec 2024","Community service","Volunteer service and leadership development."),
    ("Aug 2022 – Jan 2023","Head chef and manager","Staff coordination, service delivery and food safety."),
]
capabilities=["Electrical & electronic systems","Embedded systems & software","RF, communications & control","Design & verification","Systems & project delivery"]
papers=[
    ("Conference paper","IEEE ICTON · 2026","Quantum Radio-Frequency Rydberg Sensors and mid-infrared photodetectors","Invited · Co-author",PAPER),
    ("Preprint","Research Square · 2026","Failure of classical radio-frequency (RF) receivers under jamming and complementary Rydberg sensing","Co-author · Not peer-reviewed",PREPRINT),
]

def esc(s): return E(str(s),quote=True)
def link(label,url,cls="source-link"):
    return f'<a class="{cls}" href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(label)} <span aria-hidden="true">↗</span></a>'
def filters(kind,categories,placeholder):
    return f'<div class="filters" data-filter="{kind}"><div class="filter-line"><label class="search-wrap"><span aria-hidden="true">⌕</span><span class="sr-only">Search {kind}</span><input type="search" placeholder="{esc(placeholder)}" autocomplete="off"></label><span class="filter-count" aria-live="polite"></span></div><div class="chips" role="group" aria-label="Filter {kind}">{"".join(f"""<button type="button" data-value="{esc(c)}" aria-pressed="{"true" if c=="All" else "false"}">{esc(c)}</button>""" for c in ["All"]+categories)}</div></div>'
def project(p):
    title,category,status,description,links,img,alt=p
    search=esc(" ".join((title,category,status,description)))
    visual=f'<div class="project-visual"><img src="{esc(img)}" alt="{esc(alt)}" width="546" height="390" loading="lazy" decoding="async"><span>CAD render</span></div>' if img else ""
    return f'<article class="project record{" has-image" if img else ""}" data-category="{esc(category)}" data-search="{search}">{visual}<div class="project-body"><div class="project-top"><span class="category">{esc(category)}</span><span class="status">{esc(status)}</span></div><h3>{esc(title)}</h3><p>{esc(description)}</p><div class="sources">{"".join(link(l,u) for l,u in links)}</div></div></article>'
def credential(c):
    cat,title,detail,status,desc=c
    return f'<article class="credential record" data-category="{esc(cat)}" data-search="{esc(" ".join(c))}"><div class="cred-type">{esc(cat)}</div><div class="cred-body"><h3>{esc(title)}</h3><p>{esc(detail)}</p>{f"<p>{esc(desc)}</p>" if desc else ""}</div><span class="status">{esc(status)}</span></article>'
def publication(p):
    status,venue,title,note,url=p
    return f'<article class="paper"><div class="paper-top"><span class="status">{esc(status)}</span><span>{esc(venue)}</span></div><h3>{esc(title)}</h3><div class="paper-bottom"><span>{esc(note)}</span>{link("Read publication",url)}</div></article>'
def page():
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#11182b"><meta name="description" content="Ryan Neil Verghese — electrical engineering, research, projects and professional achievements."><meta property="og:title" content="Ryan Neil Verghese | Engineering Portfolio"><meta property="og:description" content="Electrical engineering · Research · Professional achievements"><meta property="og:type" content="website"><meta property="og:url" content="https://rv-crtl.github.io/"><title>Ryan Neil Verghese | Engineering Portfolio</title><link rel="stylesheet" href="style.css?v=20261228c"><script defer src="app.js?v=20261228c"></script></head>
<body><a href="#main" class="skip">Skip to content</a>
<header class="topbar"><div class="wrap nav"><a class="brand" href="#top" aria-label="Ryan Neil Verghese home"><span class="monogram">RV<span>.</span></span><span class="brand-name">Ryan Verghese</span></a><button class="menu-button" type="button" aria-expanded="false" aria-controls="navigation">Menu <span aria-hidden="true">☰</span></button><nav id="navigation" class="navlinks" aria-label="Main navigation"><a href="#research">Research</a><a href="#work">Projects</a><a href="#experience">Experience</a><a href="#credentials">Credentials</a><a href="#resume">Résumé</a><a class="nav-contact" href="#contact">Contact ↗</a></nav></div><div class="reading-progress" aria-hidden="true"><i></i></div></header>
<main id="main">
<section id="top" class="hero"><div class="wrap"><div class="hero-grid"><div class="hero-content"><p class="hero-label"><span></span> Electrical engineering · Australia</p><h1>Ryan Neil<br>Verghese<span>.</span></h1><p class="hero-subtitle">Engineering. Research. Leadership.</p><p class="hero-copy">Electrical engineering honours graduate with experience in RF sensing, embedded systems and multidisciplinary engineering.</p><p class="hero-degree">BE (Honours) · Electrical Engineering · 2026</p><div class="hero-actions"><a class="button primary" href="#research">Explore portfolio <span aria-hidden="true">↓</span></a><a class="button ghost" href="#resume">View résumé <span aria-hidden="true">↗</span></a></div><div class="hero-links">{link("LinkedIn",L)}{link("GitHub",G.rstrip("/"))}{link("Devpost",D)}</div></div><aside class="hero-evidence" aria-label="Selected achievements"><article class="award-card"><div class="award-orbit" aria-hidden="true"></div><div class="award-top"><span>Research recognition</span><span>2026</span></div><h2>Best Poster<span>.</span></h2><p class="award-panel">Energy Panel</p><p class="award-event">SET Final Year Project Showcase</p></article><div class="hero-pair"><a href="{PAPER}" target="_blank" rel="noopener noreferrer" class="evidence-card"><span class="evidence-label">Published research <span aria-hidden="true">↗</span></span><strong>IEEE ICTON</strong><span>Invited paper · Co-author</span></a><a href="#experience" class="evidence-card"><span class="evidence-label">Engineering leadership <span aria-hidden="true">↘</span></span><strong>Electric vehicle</strong><span>Team’s first running rules-compliant car</span></a></div></aside></div></div></section>
<section id="research" class="section research"><div class="wrap"><div class="section-intro"><div><p class="kicker">Research</p><h2>Publications</h2></div><p>RF sensing and photonics.</p></div><div class="paper-grid">{"".join(publication(p) for p in papers)}</div></div></section>
<section id="work" class="section work"><div class="wrap"><div class="section-intro"><div><p class="kicker">Engineering portfolio</p><h2>Selected projects</h2></div><p>Designs, prototypes and public source records.</p></div>{filters("projects",["Hardware","Embedded systems","Robotics & autonomy","Research","Software","Creative coding"],"Search projects…")}<div class="project-grid" id="projects-list">{"".join(project(p) for p in projects)}</div><div class="more-row"><button hidden type="button" class="more-button" data-more="projects" aria-expanded="false" aria-controls="projects-list">Show all projects</button></div><p class="empty" data-empty="projects" hidden>No matching projects.</p><p class="section-note">CAD designs and submissions are not manufactured products, certifications or competition awards.</p></div></section>
<section id="experience" class="section experience"><div class="wrap"><div class="section-intro"><div><p class="kicker">Experience</p><h2>Engineering &amp; leadership</h2></div><p>Selected roles and contributions.</p></div><div class="timeline">{"".join(f'<article class="timeline-item"><time>{esc(date)}</time><div class="timeline-content"><h3>{esc(title)}</h3><p>{esc(desc)}</p></div></article>' for date,title,desc in experience)}</div><div class="capability"><h3>Technical disciplines</h3><div class="capability-list">{"".join(f"<span>{esc(s)}</span>" for s in capabilities)}</div></div></div></section>
<section id="credentials" class="section credentials"><div class="wrap"><div class="section-intro"><div><p class="kicker">Qualifications</p><h2>Credentials &amp; recognition</h2></div><p>Selected qualifications and learning records.</p></div>{filters("credentials",["Education","Recognition","Learning","Additional"],"Search credentials…")}<div class="credential-list" id="credentials-list">{"".join(credential(c) for c in credentials)}</div><div class="more-row"><button hidden type="button" class="more-button" data-more="credentials" aria-expanded="false" aria-controls="credentials-list">Show all credentials</button></div><p class="empty" data-empty="credentials" hidden>No matching credentials.</p><p class="section-note">Supporting records available privately where appropriate.</p></div></section>
<section id="resume" class="section resume-section"><div class="wrap"><div class="resume-layout"><div class="resume-copy"><p class="kicker">Résumé</p><h2>The fine print.<br>Some of it<span>.</span></h2><p class="resume-lead">Public redacted edition · 2 pages</p><div class="resume-actions"><button class="button resume-open" data-resume-open type="button">Open preview <span aria-hidden="true">↗</span></button><a class="button resume-download" href="{PDF}" download>Download PDF <span aria-hidden="true">↓</span></a></div><a class="text-view-pdf" href="{PDF}" target="_blank" rel="noopener">View PDF in a new tab ↗</a></div><div class="resume-dossier"><div class="dossier-header"><div><span class="dossier-title">Ryan Neil Verghese</span><span class="dossier-subtitle">Public résumé</span></div><span class="dossier-stamp">REDACTED</span></div><div class="document-stage"><div class="paper-stack"><div class="paper-back" aria-hidden="true"></div><button class="paper-page" type="button" data-resume-open aria-label="Enlarge the redacted résumé preview"><img data-resume-image src="assets/resume-page-1.webp" width="1488" height="2105" alt="Redacted résumé, page 1 of 2" loading="lazy" decoding="async"></button><span class="paperclip" aria-hidden="true"></span></div></div><div class="document-toolbar"><button type="button" data-resume-prev aria-label="Previous résumé page" disabled>←</button><span data-resume-count aria-live="polite">Page 1 / 2</span><button type="button" data-resume-next aria-label="Next résumé page">→</button><button type="button" class="dossier-enlarge" data-resume-open>Enlarge ↗</button></div></div></div></div></section>
<section id="contact" class="contact-section"><div class="wrap"><div class="contact-card"><div class="contact-copy"><p class="kicker">Contact</p><h2>Let’s connect<span>.</span></h2><p>Engineering, research or collaboration.</p><div class="contact-actions"><a class="button primary" href="{L}" target="_blank" rel="noopener noreferrer">Message on LinkedIn ↗</a><button type="button" class="button ghost" id="copy-link">Copy portfolio link <span aria-hidden="true">⧉</span></button></div><p id="copy-status" class="copy-status" role="status"></p></div><div class="network-links"><a href="{L}" target="_blank" rel="noopener noreferrer"><span class="network-icon linkedin-icon" aria-hidden="true">in</span><strong>LinkedIn</strong><span class="network-arrow" aria-hidden="true">↗</span></a><a href="{G.rstrip("/")}" target="_blank" rel="noopener noreferrer"><span class="network-icon" aria-hidden="true">&lt;/&gt;</span><strong>GitHub</strong><span class="network-arrow" aria-hidden="true">↗</span></a><a href="{D}" target="_blank" rel="noopener noreferrer"><span class="network-icon" aria-hidden="true">D</span><strong>Devpost</strong><span class="network-arrow" aria-hidden="true">↗</span></a></div></div></div></section></main>
<dialog id="resume-dialog" aria-label="Redacted résumé preview"><div class="dialog-header"><div><strong>Redacted résumé</strong><span data-resume-count aria-live="polite">Page 1 / 2</span></div><div class="dialog-actions"><button data-resume-prev type="button" aria-label="Previous résumé page" disabled>←</button><button data-resume-next type="button" aria-label="Next résumé page">→</button><button type="button" id="resume-zoom" aria-pressed="false">Zoom in</button><a href="{PDF}" download>PDF ↓</a><button type="button" id="resume-close" aria-label="Close résumé preview">×</button></div></div><div class="dialog-scroll"><img data-resume-image src="assets/resume-page-1.webp" width="1488" height="2105" alt="Redacted résumé, page 1 of 2" loading="lazy"></div></dialog>
<button type="button" id="back-top" aria-label="Back to top" hidden>↑</button>
<footer class="footer"><div class="wrap footer-inner"><div><strong>Ryan Neil Verghese<span>.</span></strong><p>Public portfolio · Australia</p></div><div class="footer-actions"><a href="#top">Back to top ↑</a><button type="button" id="print">Print / Save as PDF</button></div></div></footer>
</body></html>'''
if __name__=="__main__":
    Path(__file__).with_name("index.html").write_text(page(),encoding="utf-8")
