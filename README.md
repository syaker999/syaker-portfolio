# SYAKER — Professional Portfolio

<p align="center">
  <img src="./public/images/og-image.jpg" alt="SYAKER — Cybersecurity Engineer, Developer and Builder" width="100%" />
</p>

<p align="center">
  <strong>ENGINEER / DEVELOPER / BUILDER</strong>
  <br />
  Build. Secure. Automate.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Astro-05080F?style=for-the-badge&logo=astro&logoColor=00E5FF" alt="Astro" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-05080F?style=for-the-badge&logo=tailwindcss&logoColor=00E5FF" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/TypeScript-05080F?style=for-the-badge&logo=typescript&logoColor=00E5FF" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Cloudflare_Pages-05080F?style=for-the-badge&logo=cloudflare&logoColor=00E5FF" alt="Cloudflare Pages" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Live-00E5FF?style=flat-square" alt="Project status" />
  <img src="https://img.shields.io/badge/Architecture-Static-00E5FF?style=flat-square" alt="Static architecture" />
  <img src="https://img.shields.io/badge/Security-CSP_Enabled-00E5FF?style=flat-square" alt="Content Security Policy" />
</p>

---

## Overview

SYAKER is my personal professional portfolio, designed to showcase my experience, technical capabilities, selected projects and professional credentials across cybersecurity, infrastructure, automation and software development.

The website combines a TRON-inspired visual identity with a lightweight static architecture, responsive interfaces and security-conscious engineering practices.

Rather than relying on a pre-built portfolio template, the interface is implemented using modular Astro components and a custom design system.

**Live website:** [https://syaker.com/](https://syaker.com/)

**Production hosting:** Cloudflare Pages

## Design Philosophy

- **Build** — Create practical and reliable technology solutions.
- **Secure** — Incorporate security considerations throughout development.
- **Automate** — Reduce repetitive processes through engineering and automation.

The visual identity combines dark surfaces, cyan accents, orbital animations, terminal-inspired typography and responsive layouts.

## Features

### Dual Experience System

- Professional PRO experience for recruiters and professional visitors
- Immersive GRID experience with a TRON-inspired interface
- Persistent experience mode preference
- Responsive experience switching

### Professional Portfolio

- Professional biography and experience timeline
- Interactive identity terminal with masked identity reveal
- TRON-inspired identity decryption animation and toggle
- Reduced-motion accessibility support for identity animation
- Interactive technical skills filtering
- Selected technical projects showcase
- Professional certifications and education
- Contact interface and social links

### GRID Experience

- Cinematic GRID initialization sequence
- Interactive terminal with custom portfolio command engine
- Dynamic heads-up display (HUD)
- Procedural ambient audio and soundtrack
- Audio controls and persistent preferences
- Angular light trails and ambient visual effects
- Animated identity core and reactor effects
- Animation lifecycle and visibility optimizations
- Reduced-motion accessibility support

### Engineering and Security

- Custom TRON-inspired design system
- Responsive desktop and mobile interfaces
- Optimized WebP brand assets
- Self-hosted variable fonts
- Search engine optimization
- Open Graph and social sharing metadata
- JSON-LD structured data
- Automatically generated XML sitemap
- Custom branded HTTP 404 page
- Automated production security header generation
- Local security-enabled production preview
- Automated GitHub-to-Cloudflare Pages deployment
- Cloudflare Web Analytics
- Google Search Console integration

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Astro | Static website generation |
| Tailwind CSS | Styling and responsive design |
| TypeScript | Structured configuration and application data |
| JavaScript | Lightweight client-side interactions |
| Lucide | Interface icons |
| Fontsource | Self-hosted variable fonts |
| Node.js | Build environment and automation |
| Python | Local secure production preview |
| ImageMagick | Brand asset and social image generation |
| Git | Version control |
| GitHub | Source code repository |
| Cloudflare Pages | Production hosting |

## Architecture

The project uses Astro static site generation to minimize runtime complexity and avoid unnecessary server-side dependencies. The production site combines statically generated content with client-side systems that power the interactive PRO and GRID experiences.

```mermaid
flowchart TD
    A[Astro Components] --> D[Astro Static Build]
    B[TypeScript Data] --> D
    C[Brand Assets and Styles] --> D
    D --> E[Static HTML CSS and Assets]
    E --> F[Security Header Generator]
    F --> G[Production Distribution]
    G --> H[Local Secure Preview]
    G --> I[Cloudflare Pages]
    I --> J[syaker.com]
    J --> K[PRO Experience]
    J --> M[GRID Experience]
    K --> L[Client-side Experience Systems]
    M[GRID Experience] --> L
    L --> N[Experience Mode Switching]
    L --> O[Interactive Terminal]
    L --> P[Audio and Ambient Effects]
    L --> Q[HUD and Animation Lifecycle]
```

Client-side TypeScript manages experience switching, terminal interactions, audio playback, visual effects, and animation lifecycle. The static build remains the foundation for content delivery and production deployment.

## Project Structure
The repository is organized into Astro components, structured TypeScript data, client-side experience systems, and supporting production scripts.

```text
syaker-portfolio/
├── assets/
│   └── brand/
│       └── logo-master.png
├── public/
│   ├── images/
│   │   ├── logo-brand.webp
│   │   ├── logo-hero.webp
│   │   └── og-image.jpg
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon.png
│   └── robots.txt
├── scripts/
│   ├── generate-og-image.sh
│   ├── generate-security-headers.mjs
│   └── preview-secure.py
├── src/
│   ├── components/
│   │   ├── About.astro
│   │   ├── Background.astro
│   │   ├── BrandIcon.astro
│   │   ├── Contact.astro
│   │   ├── Credentials.astro
│   │   ├── Experience.astro
│   │   ├── ExperienceToggle.astro
│   │   ├── Footer.astro
│   │   ├── GridAudio.astro
│   │   ├── GridHUD.astro
│   │   ├── GridInitialization.astro
│   │   ├── GridLightTrails.astro
│   │   ├── GridTerminal.astro
│   │   ├── Hero.astro
│   │   ├── IdentityCore.astro
│   │   ├── LivingGrid.astro
│   │   ├── Navbar.astro
│   │   ├── Projects.astro
│   │   ├── SEO.astro
│   │   └── Skills.astro
│   ├── data/
│   │   ├── credentials.ts
│   │   ├── experience.ts
│   │   ├── projects.ts
│   │   ├── site.ts
│   │   ├── skills.ts
│   │   └── terminal.ts
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── pages/
│   │   ├── 404.astro
│   │   └── index.astro
│   ├── scripts/
│   │   ├── animation-lifecycle.ts
│   │   ├── experience.ts
│   │   ├── grid-ambient.ts
│   │   ├── grid-audio-controller.ts
│   │   ├── grid-audio-preferences.ts
│   │   ├── grid-audio.ts
│   │   ├── grid-hud.ts
│   │   ├── grid-initialization.ts
│   │   └── grid-terminal.ts
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── package.json
├── package-lock.json
├── tsconfig.json
├── AGENTS.md
├── LICENSE
└── README.md
```

### Directory responsibilities

- `src/components/`: Astro components for the professional portfolio and immersive GRID interface.
- `src/data/`: Typed content and configuration, including credentials, experience, projects, skills, and terminal commands.
- `src/scripts/`: Client-side TypeScript for experience switching, terminal behavior, audio, HUD, ambient effects, initialization, and animation lifecycle.
- `src/layouts/`: Shared page layout and document structure.
- `src/pages/`: Static page routes, including the homepage and custom 404 page.
- `src/styles/`: Global styles and design system.
- `public/`: Static assets served directly by the site.
- `scripts/`: Build-supporting utilities for social images, security headers, and secure local preview.
- `assets/`: Source brand assets.

## Security Engineering

Security controls are incorporated into the production build process.

### Content Security Policy

The build pipeline automatically inspects generated HTML and calculates SHA-256 hashes for executable inline scripts.

This allows authorized inline scripts to execute without enabling `unsafe-inline` for scripts.

### Security Controls

| Control | Implementation |
| --- | --- |
| Content Security Policy | Restricts permitted resource origins |
| Inline script authorization | Build-generated SHA-256 hashes |
| Inline event handlers | Blocked |
| Clickjacking protection | Frame restrictions and X-Frame-Options |
| MIME sniffing protection | X-Content-Type-Options |
| Referrer policy | strict-origin-when-cross-origin |
| Permissions policy | Restricts unnecessary browser capabilities |
| Object embedding | Disabled |
| Dependency auditing | npm audit |
| Secret management | Hardened Git ignore rules |

Inline styles remain permitted for existing component styling requirements.

Production security headers are generated automatically into `dist/_headers`, which is consumed by Cloudflare Pages.

Production header enforcement has been verified on the custom domain. Cloudflare Web Analytics is authorized through `https://static.cloudflareinsights.com` in `script-src` and `https://cloudflareinsights.com` in `connect-src`, while retaining build-generated script hashes and blocking inline event handlers.

Cloudflare provides HTTPS, HTTP-to-HTTPS redirects, canonical domain redirects and HSTS (initial 30-day duration). TLS 1.2 is the configured minimum.

### Recorded Security Assessments

| Assessment | Result |
| --- | --- |
| HTTP Observatory | A+ (105/100) |
| SSL Labs | A |
| Security Headers | A+ |

These results were recorded before the final analytics CSP changes. They are point-in-time configuration assessments, not a comprehensive security audit.

## Performance

### Production PageSpeed Insights Baseline

Recorded on 5 December 2026 at https://syaker.com/ with Cloudflare Web Analytics enabled.

| Category | Desktop | Mobile |
| --- | ---: | ---: |
| Performance | 100 | 98 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 2/2 | 2/2 |

| Metric | Desktop | Mobile |
| --- | ---: | ---: |
| First Contentful Paint | 0.3 s | 0.9 s |
| Largest Contentful Paint | 0.5 s | 0.9 s |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0.007 | 0.007 |
| Speed Index | 0.4 s | 3.8 s |

These are laboratory measurements; sufficient real-user field data was not available at the time of testing.

### Historical Local Lighthouse Baseline

| Category | Desktop | Mobile |
| --- | ---: | ---: |
| Performance | 100 | 93 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

### Historical Local Build Metrics

| Metric | Result |
| --- | --- |
| Production directory disk usage | 536 KiB |
| Production build time | 1.16 seconds |
| Generated HTML pages | 2 |
| Known npm audit vulnerabilities | 0 |

Performance optimizations include:

- Static HTML generation
- Optimized WebP images
- Self-hosted Latin-subset variable fonts
- Minimal client-side JavaScript
- Reduced-motion support
- Modular component architecture

Measurements were recorded locally on 4 December 2026. Lighthouse results, build times and dependency audit findings may vary across environments and future versions.

## Getting Started

### Prerequisites

- Node.js 24 recommended
- npm
- Git
- Python 3 for secure production preview
- ImageMagick for optional social image regeneration

### Installation

```bash
git clone https://github.com/syaker999/syaker-portfolio.git
cd syaker-portfolio
npm ci
```

### Development

```bash
npm run dev
```

Open:

```text
http://localhost:4321
```

### Production Build

```bash
npm run build
```

The build process:

1. Generates static website pages.
2. Optimizes and bundles production assets.
3. Generates the XML sitemap.
4. Calculates inline script hashes.
5. Generates production security headers.

Production output is stored in `dist/`.

### Standard Preview

```bash
npm run preview
```

### Secure Production Preview

```bash
npm run build
python3 scripts/preview-secure.py
```

Open:

```text
http://127.0.0.1:8080
```

The secure preview server supports:

- Production security headers
- Custom HTTP 404 responses
- Disabled directory listings
- Protection of the generated header configuration file
- Local CSP enforcement testing

This server is intended for local testing, not production hosting.

### Dependency Audit

```bash
npm audit
```

### Regenerate Social Sharing Image

```bash
bash scripts/generate-og-image.sh
```

ImageMagick and the fonts referenced by the script are required.

## Deployment

The production website is hosted on Cloudflare Pages and deployed automatically from the GitHub `main` branch.

| Configuration | Value |
| --- | --- |
| Framework | Astro |
| Production branch | main |
| Build command | npm run build |
| Output directory | dist |
| Node.js version | 24 |
| Custom domain | syaker.com |

The production deployment workflow is:

```mermaid
flowchart LR
    A[Local Development] --> B[Git Commit]
    B --> C[GitHub Push]
    C --> D[Cloudflare Build]
    D --> E[Static Deployment]
    E --> F[syaker.com]
```

Production deployment, custom domain HTTPS, canonical redirects and automatic redeployment have been verified.

## Analytics and Search Visibility

- Cloudflare Web Analytics is operational; initial visit reporting has been observed.
- Google Search Console domain ownership is verified through DNS.
- The XML sitemap index has been submitted successfully.
- Google live URL inspection confirmed that the homepage can be indexed and detected one valid ProfilePage structured data item.
- Homepage indexing has been requested; actual indexing and sitemap page discovery remain pending.
- LinkedIn Post Inspector successfully retrieved the branded social preview and canonical URL.

## Maintenance

Review dependency audit findings, production headers, deployment status, analytics and search indexing periodically. Re-run performance and security assessments after significant changes. Keep generated assets and sitemap output synchronized through the production build.

## Roadmap

- [x] Custom visual identity and design system
- [x] Responsive portfolio implementation
- [x] Dual PRO and GRID experience system
- [x] Interactive GRID terminal, HUD, audio, and ambient effects
- [x] GRID animation lifecycle and accessibility optimizations
- [x] Professional experience and skills showcase
- [x] Interactive identity decryption Easter egg
- [x] Selected projects and credentials
- [x] Asset and font optimization
- [x] SEO and structured data
- [x] Automated security header generation
- [x] Custom branded 404 page
- [x] Local production testing
- [x] GitHub repository publication
- [x] Cloudflare Pages deployment
- [x] Custom domain and HTTPS verification
- [x] Live performance and security validation
- [x] Cloudflare Web Analytics integration
- [x] LinkedIn social preview validation
- [x] Google Search Console integration
- [x] Google Search Console indexing verification
- [ ] Detailed technical project case studies

## Author

**Abdul Syakir Imran**

Cybersecurity Engineer | Engineer / Developer / Builder

- Portfolio: https://syaker.com/
- GitHub: https://github.com/syaker999
- LinkedIn: https://www.linkedin.com/in/syaker/
- Email: hello@syaker.com
- Location: Malaysia

## Licensing

Copyright © 2026 Abdul Syakir Imran (SYAKER).

**All rights reserved.**

This repository is publicly available for professional showcasing, technical evaluation, and educational reference.

The original source code, personal content, visual design, and branding assets are not distributed under an open-source license.

Third-party dependencies, fonts, icons, and libraries remain subject to their respective licenses.

See the [LICENSE](./LICENSE) file for further details.

For permission requests, contact [hello@syaker.com](mailto:hello@syaker.com).

---

<p align="center">
  <img src="./public/images/logo-brand.webp" alt="SYAKER logo" width="64" />
</p>

<p align="center">
  <strong>SYAKER.</strong>
  <br />
  Build. Secure. Automate.
  <br /><br />
  SYSTEM STATUS // OPERATIONAL
</p>
