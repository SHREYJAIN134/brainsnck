const mod = await import('./film.js');
await document.fonts.load('60px AD');
const F = await mod.build();
const ctx = document.getElementById('c').getContext('2d');
window.DUR = F.dur; window.EV = F.ev; window.TEXTS = F.texts;
window.render = t => F.render(ctx, t);
window.render(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;
