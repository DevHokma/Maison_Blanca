import { BLANCA_PATH, BLANCA_WIDTH, MAISON_PATH, MAISON_WIDTH } from "@/components/brand-paths";

/**
 * Page écrite dans l'onglet ouvert au moment où la cliente valide son panier.
 *
 * Pourquoi un onglet vierge (about:blank) et pas une page du site : quand le panier redirige
 * ensuite cet onglet vers wa.me, Chrome Android n'ouvre l'appli WhatsApp que si l'onglet est
 * resté vierge. Depuis une vraie page du site, il affiche WhatsApp Web à la place.
 *
 * Chrome ignore la balise viewport dans un onglet écrit ainsi (page rendue sur 980 px puis
 * réduite) : toutes les tailles sont donc en vw, proportionnelles à la largeur de l'écran.
 *
 * Scène : le sac Maison Blanca glisse sur le comptoir, se soulève comme si on le tendait,
 * puis flotte ; les étapes défilent. Tout est en CSS.
 */
export function waitingPage(origin: string) {
  const W = "#6b0f2e";
  const G = "#c9a45c";
  const mark = (fill: string, ring: string) =>
    `<rect x="6" y="6" width="26" height="108" rx="3" fill="${fill}"/><rect x="28" y="28" width="24" height="64" fill="${fill}"/><circle cx="52" cy="34" r="28" fill="${fill}"/><circle cx="56" cy="83" r="31" fill="${fill}"/><circle cx="52" cy="34" r="16" fill="none" stroke="${ring}" stroke-width="5"/><circle cx="52" cy="34" r="6" fill="${G}"/><circle cx="56" cy="83" r="18" fill="none" stroke="${ring}" stroke-width="5"/><circle cx="56" cy="83" r="7" fill="${G}"/>`;

  // Logo horizontal clair (bas de page) et logo empilé foncé (imprimé sur le sac).
  const logoLight = `<svg class="logo" viewBox="0 0 ${124 + BLANCA_WIDTH} 120">${mark("#fff", W)}<path d="${MAISON_PATH}" fill="rgba(255,255,255,.72)" transform="translate(126 32) scale(.34)"/><path d="${BLANCA_PATH}" fill="#fff" transform="translate(124 114)"/></svg>`;
  const logoBag = `<svg class="print" viewBox="0 0 ${BLANCA_WIDTH} 300"><g transform="translate(${(BLANCA_WIDTH - 130) / 2} 0) scale(1.3)">${mark(W, "#fff")}</g><path d="${MAISON_PATH}" fill="#6f6862" transform="translate(${(BLANCA_WIDTH - MAISON_WIDTH * 0.36) / 2} 200) scale(.36)"/><path d="${BLANCA_PATH}" fill="#1b1612" transform="translate(0 296)"/></svg>`;

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Maison Blanca</title>
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{background:#1b1612;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
.scene{position:fixed;inset:0;background:radial-gradient(120% 70% at 50% 30%,#3a2a22 0%,#1b1612 55%,#0b0806 100%)}
.counter{position:absolute;left:-10%;right:-10%;top:62%;bottom:0;background:linear-gradient(#5a3d2a,#2a1c14 18%,#120d0a);border-top:.6vw solid #7a5640;transform-origin:50% 0;animation:room 1.2s cubic-bezier(.2,0,0,1) both}
@keyframes room{from{transform:scaleY(.6);opacity:0}}
.track{position:absolute;left:50%;top:62%;width:72vw;transform:translate(-50%,-90%)}
.slide{position:relative;transform-origin:50% 100%;animation:slide 1.25s cubic-bezier(.2,0,0,1) .25s both}
@keyframes slide{from{transform:translateY(-34%) scale(.4);opacity:0}20%{opacity:1}}
.shadow{position:absolute;left:18%;right:18%;bottom:6%;height:8%;border-radius:50%;background:rgba(0,0,0,.6);filter:blur(2vw);animation:shadow .7s ease-out 1.55s both}
@keyframes shadow{to{transform:scale(.7);opacity:.35}}
.lift{transform-origin:50% 100%;animation:lift .7s cubic-bezier(.3,0,.1,1.2) 1.55s both}
@keyframes lift{to{transform:translateY(-20%) rotate(-3deg)}}
.float{position:relative;aspect-ratio:1;animation:float 2.4s ease-in-out 2.25s infinite}
@keyframes float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5%) rotate(2deg)}}
.bag{position:absolute;inset:0;width:100%;height:100%;-webkit-mask-image:linear-gradient(#000 80%,transparent 82.5%);mask-image:linear-gradient(#000 80%,transparent 82.5%)}
.print{position:absolute;left:50%;top:61%;width:34%;transform:translateX(-50%);opacity:.92;mix-blend-mode:multiply}
.text{position:absolute;left:0;right:0;bottom:0;padding:0 7vw 11vw}
.logo{height:8.5vw;width:auto;display:block}
.steps{position:relative;height:9vw;margin-top:5vw;font-size:6.8vw;font-weight:800;font-stretch:118%;line-height:1}
.steps span{position:absolute;inset:0;opacity:0;animation:step 3.6s ease-in-out infinite}
.steps span:nth-child(2){animation-delay:1.2s}.steps span:nth-child(3){animation-delay:2.4s}
@keyframes step{0%{opacity:0;transform:translateY(3vw)}6%,30%{opacity:1;transform:none}33%,100%{opacity:0;transform:translateY(-3vw)}}
p{margin:3vw 0 0;font-size:3.9vw;line-height:1.45;color:rgba(255,255,255,.7)}
.bar{margin-top:5vw;height:1vw;border-radius:1vw;background:rgba(255,255,255,.15);overflow:hidden}
.bar i{display:block;height:100%;background:#fff;border-radius:1vw;transform-origin:0 50%;animation:bar 5s cubic-bezier(.1,.6,.2,1) both}
@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(.92)}}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important;animation-delay:0s!important}}
</style></head><body>
<div class="scene" role="status" aria-live="polite">
<div class="counter"></div>
<div class="track" aria-hidden="true"><div class="slide"><div class="shadow"></div><div class="lift"><div class="float"><img class="bag" src="${origin}/brand/sac.webp" alt="">${logoBag}</div></div></div></div>
<div class="text">${logoLight}
<div class="steps"><span>On prépare ton sac</span><span>On l'emballe</span><span>Direction WhatsApp</span></div>
<p>WhatsApp s'ouvre dans un instant avec ta commande.</p>
<div class="bar"><i></i></div></div>
</div></body></html>`;
}
