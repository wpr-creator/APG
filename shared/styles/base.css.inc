:root {
  --ink: #17202b;
  --black: #182838;
  --charcoal: #263b52;
  --slate: #9f5555;
  --paper: #f1eee7;
  --white: #fffdf8;
  --stone: #dce5eb;
  --stone-dark: #9aaab6;
  --muted: #5c646b;
  --line: #c5c4bf;
  --locked: #e3e5e4;
  --focus: #155eef;
  --shadow: 0 18px 45px rgba(0, 0, 0, .13);
  --radius: 10px;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; color: var(--ink); background: var(--paper); font-family: var(--type-reading); line-height: 1.58; }
button, a { font: inherit; }
p, small, summary, details { font-family: var(--type-reading); }
h1, h2, h3, h4, h5, h6, .brand strong, .unit-state, .primary-action { text-transform: uppercase; }
a { color: inherit; }
button { color: inherit; }
[hidden] { display: none !important; }
:focus-visible { outline: 4px solid var(--focus); outline-offset: 4px; border-radius: 4px; }
.skip-link { position: fixed; z-index: 1000; top: 8px; left: 8px; padding: .7rem 1rem; background: var(--white); transform: translateY(-160%); }
.skip-link:focus { transform: none; }

.site-header { min-height: 74px; max-width: 1240px; margin: 0 auto; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 2rem; border-bottom: 1px solid #c5c4bf; }
.brand { display: inline-flex; align-items: center; gap: .75rem; text-decoration: none; line-height: 1.05; }
.brand img { border-radius: 9px; }
.brand span { display: grid; }
.brand strong { font-size: 1rem; letter-spacing: .01em; }
.brand small { margin-top: 5px; color: var(--muted); font-family: Arial, sans-serif; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
nav { display: flex; gap: .25rem; }
nav a { min-height: 44px; padding: .7rem .75rem; display: inline-flex; align-items: center; color: #46525b; text-decoration: none; font-weight: 750; border-bottom: 2px solid transparent; text-transform: uppercase; white-space: nowrap; }
nav a:hover, nav a[aria-current="page"] { color: #182838; background: transparent; border-bottom-color: #9b343c; }
.menu-button { display: none; min-height: 44px; border: 1px solid #aeb4b5; background: transparent; border-radius: 2px; padding: .5rem .85rem; font-weight: 800; }

main { max-width: 1240px; margin: 0 auto; padding: 10px 24px 80px; }
.view { animation: reveal .25s ease-out; }
#home, .agenda-view { position: relative; isolation: isolate; }
.home-dynamic-background {
  position: fixed;
  z-index: -1;
  inset: 74px 0 0;
  pointer-events: none;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 22% 24%, rgba(166, 130, 83, .08), transparent 54%),
    radial-gradient(ellipse at 78% 72%, rgba(255, 255, 255, .32), transparent 58%),
    linear-gradient(125deg, rgba(116, 86, 51, .025), transparent 62%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.11'/%3E%3C/svg%3E");
  background-size: 165% 165%, 175% 175%, 180% 180%, 220px 220px;
  background-position: 0% 0%, 100% 100%, 0% 50%, center;
  background-repeat: no-repeat, no-repeat, no-repeat, repeat;
  animation: civic-background-drift 48s ease-in-out infinite alternate;
}
