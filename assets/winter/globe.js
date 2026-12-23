export default `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<base href="assets/winter/"><title>Welcome back · AP Government</title>
<link rel="stylesheet" href="../../styles-design-system.css"><style>
*{box-sizing:border-box}body{margin:0;color:#163631;background:#faf7ee;font:16px system-ui}button{font:inherit;cursor:pointer;color:inherit;border:none;background:none}button:focus-visible,canvas:focus-visible{outline:3px solid #d09534;outline-offset:3px}header,main{width:90%;max-width:1300px;margin:auto}header,header section,article,aside,.controls,#saved{display:flex;align-items:center}header{padding:19px 0;justify-content:space-between;border-bottom:1px solid #b6b5a9}header svg{width:47px;margin-right:10px}header strong{font: bold 21px Georgia;display:block}small,.tag{font:600 11px system-ui;letter-spacing:.15em;text-transform:uppercase}header span{font-size:14px}nav{word-spacing:23px}main{padding-top:9vh}h2{font:clamp(55px,7vw,105px)/.98 Georgia;margin:18px 0 55px;letter-spacing:-.06em}h2 em{color:#267668}aside{justify-content:space-between;border-block:1px solid #b6b5a9;padding:24px 0}aside button,.primary{background:#104a46;color:white;padding:15px 23px;border-radius:10px;font-weight:650}
dialog{padding:0;overflow:hidden;width:min(95vw,1000px);height:min(87dvh,610px);max-width:none;max-height:none;background:#faf6e9;color:#103631;border:1px solid #dfc38d;border-radius:22px;box-shadow:0 24px 100px #00142177}
dialog::backdrop{background:#061b27b8;backdrop-filter:blur(4px)}
article{height:100%}#field{width:55%;height:100%;position:relative;background:radial-gradient(ellipse at 50% 48%,#386581,#113755 58%,#061e35);overflow:hidden;isolation:isolate}
#field:before{content:"";position:absolute;inset:13px;border:1px solid #efcf8c57;border-radius:13px;pointer-events:none}
#field:after{content:"";position:absolute;bottom:8%;height:9%;left:9%;width:82%;background:radial-gradient(ellipse,#0008,transparent 67%);z-index:-1}
#stage{position:absolute;inset:5% 1% 8%}canvas{position:absolute;inset:0;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}
#wait{width:100%;height:100%;object-fit:contain;mix-blend-mode:lighten}
#controls{position:absolute;bottom:4.5%;width:100%;text-align:center;color:#dcebf4;font-size:12px;letter-spacing:.02em}
#stars{position:absolute;inset:0;z-index:-1}i{position:absolute;color:#fff4d5;font-style:normal;font-size:17px}
#copy{width:45%;padding:0 5%;text-align:center}
#close{position:absolute;top:14px;right:15px;border-radius:50%;font:26px/1 system-ui;width:38px;height:38px;background:#123d3610;z-index:5}
#close:hover{background:#123d3620}.crest{color:#a57530;display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:17px}.crest:before,.crest:after{content:"";height:1px;width:57px;background:#c9ab6f}.crest svg{width:44px;height:44px}.tag{color:#936022;letter-spacing:.19em}
h1{font:normal clamp(41px,4.45vw,60px)/1.01 Georgia;letter-spacing:-.047em;margin:19px 0}h1 em{color:#23645c}
p{font:normal 16px/1.56 system-ui;color:#425751;margin:0 auto;max-width:304px}
#saved{justify-content:center;color:#21675d;gap:7px;font-weight:600;font-size:13px;margin:20px 0 30px}#saved svg{width:18px}
.primary{display:flex;gap:11px;align-items:center;justify-content:center;width:100%;font-size:17px;box-shadow:0 3px 0 #062e2a}.primary svg{width:24px;height:24px}.primary:hover,aside button:hover{background:#1c625b}.primary:active{transform:translateY(2px);box-shadow:none}
.controls{justify-content:center;gap:10px;margin-top:17px;font-size:13px;color:#47605b}.controls button{padding:7px}.controls button:hover{text-decoration:underline}#done{margin-top:17px;font-weight:600;font-size:15px;padding:8px 14px}#done:hover{text-decoration:underline}
@media(min-width:741px) and (max-height:660px){dialog{height:95dvh;overflow:auto}article{min-height:448px}.crest{margin-bottom:4px}.crest svg{width:30px}h1{font-size:41px;margin:10px 0}#saved{margin:12px 0 14px}#done,.controls{margin-top:8px}}
@media(max-width:740px){nav{display:none}dialog{width:min(94vw,485px);height:95dvh;overflow:auto}article{display:block}#field{height:49%;min-height:265px;width:100%}#controls{bottom:5%;font-size:11px}#stage{inset:3% 0 9%}#copy{width:100%;padding:17px 6%}h1{font-size:clamp(27px,8vw,39px);margin:9px 0}h1 br{display:none}.crest{display:none}p{font-size:14px;line-height:1.35}.tag{font-size:10px}#saved{margin:10px 0 14px}#done,.controls{margin-top:7px}#close{color:white;background:#07253ec9}aside{gap:10px;flex-wrap:wrap}.primary{padding:12px}}
@media(prefers-reduced-motion:no-preference){dialog[open]{animation:open .42s ease-out}@keyframes open{from{opacity:0;transform:translateY(12px) scale(.97)}}}
html body{background:transparent}#gift{overflow:auto}
#gift .controls{flex-wrap:wrap;gap:3px}#gift button{min-height:44px}#gift #close{width:44px}
#gift #music{font-weight:700;color:#103631}
#gift #copy{padding-block:12px}
#gift h1,#gift h1 em{font-family:Georgia,serif!important}
#gift #done{margin-top:6px}
@media(max-height:590px) and (min-width:741px){#gift article{min-height:520px}}
#gift:has(#shake:disabled) :is(#shake,#reset,#pause){display:none}
#gift:has(#shake:disabled) .controls{font-size:0}
#gift #music{font-size:13px}
@media(max-width:740px){
  #gift #field{height:calc(100% - 360px);min-height:210px;max-height:52%}
  #gift .controls{gap:0;font-size:0}
  #gift .controls button{font-size:13px;padding-inline:6px}
}
@media(max-width:370px),(max-height:650px) and (max-width:740px){
  #gift #saved{display:none}
  #gift #message{margin:4px 0 10px}
  #gift #copy{padding:10px 3%}
  #gift .controls button{padding-inline:4px;font-size:12px}
  #gift #field{height:calc(100% - 300px)}
  #gift #done{margin:0}
}
</style>
<dialog id=gift aria-labelledby=title aria-describedby=message><article>
<button id=close aria-label="Close snow globe">×</button>
<section id=field><div id=stars></div><div id=stage><img id=wait alt="A snowy National Mall in a glass globe" src="poster.jpg"></div><div id=controls>Drag to turn &nbsp; · &nbsp; Scroll or pinch to zoom</div></section>
<section id=copy><div class=crest><svg aria-hidden=true viewBox="-24 -24 48 48" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round"><path id=arm d="M0 0V-22M-6 -16L0 -10L6 -16M-3 -20L0 -17L3 -20"/><use href="#arm" transform="rotate(60)"/><use href="#arm" transform="rotate(120)"/><use href="#arm" transform="rotate(180)"/><use href="#arm" transform="rotate(240)"/><use href="#arm" transform="rotate(300)"/></svg></div>
<div class=tag>Welcome back</div>
<h1 id=title>Winter <br><em>on the Mall</em></h1>
<p id=message>Here’s a little piece of Washington, D.C., to celebrate the new year.</p>
<div id=saved><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="8.5"/><path d="M5.5 10l3 3 6-6"/></svg>Winter edition · Civic Collection</div>
<button class=primary id=shake autofocus><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="14" cy="12" r="8"/><path d="M8 18l-2 5h16l-2-5M4 6q-4 6 0 12M24 6q4 6 0 12M14 8v8m-3-6 6 4m0-4-6 4"/></svg>Shake the globe</button>
<div class=controls><button id=music aria-pressed="false">♫ Play music</button>·<button id=pause>Pause snow</button>·<button id=reset>Reset view</button></div>
<button id=done>Continue to reflection &nbsp; →</button></section></article></dialog>
<script src="music.js"></script>
<script src="viewer.js"></script></html>
`;
