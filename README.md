# imjunxian.github.io

A buildless portfolio made with HTML, CSS and JavaScript. The design pairs warm paper and dark ink with a green orbital illustration, large editorial typography and a continuous parallax scroll experience.

## Local preview

Run `python3 -m http.server 4173` from the repository, then open http://localhost:4173. No installation or build is required. VS Code Live Server also works.

## Design and behavior

- The green banner loops through 29 skill icons at 70 pixels per second. Drag it with a mouse or swipe sideways to browse, with a short inertial coast on release; vertical touch scrolling remains available. Arrow keys also browse the banner. Hover reveals names and pauses motion; the pause/play button works with keyboard and touch. Reduced motion shows a static, wrapping list. Icon assets and licenses are stored in `assets/img/skills/`.

- The sticky hero pairs the typing Python headline with a JaX logo lanyard using `assets/img/jax-logo.svg`. On entry the badge drops from above and bounces as the strap catches it. A constrained rope simulation links the strap to the card; dragging and releasing transfers momentum into a damped swing. Hover adds a small 3D tilt and highlight. Arrow keys nudge the badge, Space/Enter give it a swing, and Home resets it. Animation pauses offscreen and in hidden tabs. Reduced motion shows the settled card, permits direct dragging, and omits the drop and automatic swing. The old orbit scripts remain as unused source files.
- About and Contact use oversized background lettering with independent parallax depth. Resume has its own full-width chronological layout: dates occupy a narrow timeline column, experience details occupy the wider column, and three education cards sit across the bottom. A compact Experience / Education navigator pins below the site header while the timeline scrolls. Its active section updates as you scroll; the Forward watermark retains independent parallax movement. Mobile stacks the dates, details and education cards; reduced motion removes sticky navigation. All entries remain visible, achievement bullets use semantic lists, and the current role is highlighted. Work pins its heading while collapsible project cards scroll vertically alongside it. On phones a compact chapter heading stays above the content; short viewports and reduced-motion preferences use ordinary scrolling. Navigation stays available as you scroll, and the top progress line tracks the whole document.
- Work uses rounded, independently collapsible project cards. All projects start collapsed with equal-height summaries; selecting a title expands its description and gallery. Native disclosures support mouse, touch, Enter and Space. Project galleries retain the circular image controls. Each project description and technology stack appears above its image gallery. Cards use a compact desktop width; web-app screenshots fill their preview area with a top-aligned crop, and clicking an image opens the complete original. Image arrows control project galleries independently. Confidential company projects use generic illustrations.
- Mobile uses a naturally flowing hero with a dedicated 600px lanyard stage and a readable 210–230px badge below the headline, compact navigation and Experience above Education and vertically stacked project cards. Native scrolling works with touch, wheel and keyboard.
- Reduced-motion preferences disable parallax and rotation and remove the extended hero scroll. The preference updates immediately when changed.
- Light/dark switching preserves the saved preference. The logo badge keeps its paper color against either page theme.

## Files

- `assets/js/skill-banner.js`: seamless autoplay, pointer dragging, release inertia, keyboard browsing and accessible pause/play controls for the skill-icon banner.

- `index.html`: hero, logo lanyard, navigation, metadata and existing Google Analytics configuration.
- `assets/css/glass.css`: active responsive design, themes, galleries and reduced-motion styles.
- `assets/js/portfolio.js`: portfolio content, scroll-driven transforms, section navigation and keyboard-accessible image galleries. Edit experience, projects and gallery captions here.
- `assets/js/resume.js`: full-width dated experience timeline, education card row, sticky active section navigation, semantic achievement bullets and subtle entry motion. The old horizontal renderer is no longer loaded.
- `assets/js/lanyard.js`: drop-in entrance, pointer drag and release, hover tilt, keyboard controls, responsive sizing and motion preferences.
- `assets/js/lanyard-physics.mjs`: rope constraints, gravity, release momentum and damped card rotation.
- `assets/js/vendor/three.module.min.js`: pinned Three.js 0.169.0, with its MIT license in `three.LICENSE`.
- `assets/js/theme.js`: saved light/dark preference and browser theme color.
- `assets/js/hero-typing.js`: types the two-line Python identity, with syntax colors for both themes and a completed headline for reduced-motion preferences.
- `assets/img/jax-logo.svg`: JaX vector mark. The favicon remains `assets/img/icon.ico`.

The earlier glass renderer remains in the repository as an inactive design experiment; the page no longer loads it. JetBrains Mono and Source Sans Pro load from Google Fonts, with system font fallbacks.

Deploy the repository as a static site using GitHub Pages as before. No deployment settings need changing.

[Live portfolio](https://imjunxian.github.io/) · [GitHub](https://github.com/imjunxian)
