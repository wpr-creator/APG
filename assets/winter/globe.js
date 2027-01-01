export default `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${new URL("./",import.meta.url)}"><title>Winter on the Mall · AP Government</title>
<link rel="stylesheet" href="../../styles-design-system.css?v=rd509ce58b6de"><style>
*{box-sizing:border-box}body{margin:0;color:#163631;background:#faf7ee;font:16px system-ui}button{font:inherit;cursor:pointer;color:inherit;border:none;background:none}button:focus-visible,canvas:focus-visible{outline:3px solid #d09534;outline-offset:3px}header,main{width:90%;max-width:1300px;margin:auto}header,header section,article,aside,.controls,#saved{display:flex;align-items:center}header{padding:19px 0;justify-content:space-between;border-bottom:1px solid #b6b5a9}header svg{width:47px;margin-right:10px}header strong{font: bold 21px Georgia;display:block}small,.tag{font:600 11px system-ui;letter-spacing:.15em;text-transform:uppercase}header span{font-size:14px}nav{word-spacing:23px}main{padding-top:9vh}h2{font:clamp(55px,7vw,105px)/.98 Georgia;margin:18px 0 55px;letter-spacing:-.06em}h2 em{color:#267668}aside{justify-content:space-between;border-block:1px solid #b6b5a9;padding:24px 0}aside button,.primary{background:#104a46;color:white;padding:15px 23px;border-radius:10px;font-weight:650}
dialog{padding:0;overflow:hidden;width:min(95vw,1000px);height:min(87dvh,610px);max-width:none;max-height:none;background:#faf6e9;color:#103631;border:1px solid #dfc38d;border-radius:22px;box-shadow:0 24px 100px #00142177}
dialog::backdrop{background:#061b27b8;backdrop-filter:blur(4px)}
article{height:100%}#field{width:55%;height:100%;position:relative;background:radial-gradient(ellipse at 50% 48%,#386581,#113755 58%,#061e35);overflow:hidden;isolation:isolate}
#field:before{content:"";position:absolute;inset:13px;border:1px solid #efcf8c57;border-radius:13px;pointer-events:none}
#field:after{content:"";position:absolute;bottom:8%;height:9%;left:9%;width:82%;background:radial-gradient(ellipse,#0008,transparent 67%);z-index:-1}
#stage{position:absolute;inset:2% 1%}canvas{position:absolute;inset:0;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}
#wait{width:100%;height:100%;object-fit:contain;mix-blend-mode:lighten}
#stars{position:absolute;inset:0;z-index:-1}i{position:absolute;color:#fff4d5;font-style:normal;font-size:17px}
#copy{width:45%;padding:0 5%;text-align:center}
.crest{color:#a57530;display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:17px}.crest:before,.crest:after{content:"";height:1px;width:57px;background:#c9ab6f}.crest svg{width:44px;height:44px}.tag{color:#936022;letter-spacing:.19em}
h1{font:normal clamp(41px,4.45vw,60px)/1.01 Georgia;letter-spacing:-.047em;margin:19px 0}h1 em{color:#23645c}
p{font:normal 16px/1.56 system-ui;color:#425751;margin:0 auto;max-width:304px}
#message{font-size:18px}
#done{display:block;margin:24px auto 0;min-height:46px;font-weight:650;border:1px solid #104a46;border-radius:10px;padding:10px 20px}
#done:hover{background:#e6eee8}
#gift{overflow:auto}
html body{background:transparent}
@media(max-width:740px){
 #gift{width:min(94vw,485px);height:min(95dvh, calc(100vw + 210px), 740px)}
 article{display:flex;flex-direction:column}
 #field{width:100%;flex:1;min-height:215px}
 #copy{width:100%;padding:16px 4%}
 .crest{display:none}
 h1{font-size:clamp(30px,8vw,40px);margin:0 0 9px}
 h1 br{display:none}
 #done{margin-top:14px}
}
@media(max-height:480px) and (min-width:741px){.crest{display:none}h1{font-size:36px;margin:10px 0}#done{margin-top:12px}}
</style>
<dialog id=gift aria-labelledby=title aria-describedby=message><article>
<section id=field><div id=stars aria-hidden=true></div><div id=stage><img id=wait alt="A snowy National Mall in a glass globe" src="poster.jpg"></div></section>
<section id=copy><div class=crest><svg aria-hidden=true viewBox="-24 -24 48 48" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round"><path id=arm d="M0 0V-22M-6 -16L0 -10L6 -16M-3 -20L0 -17L3 -20"/><use href="#arm" transform="rotate(60)"/><use href="#arm" transform="rotate(120)"/><use href="#arm" transform="rotate(180)"/><use href="#arm" transform="rotate(240)"/><use href="#arm" transform="rotate(300)"/></svg></div>
<h1 id=title>Winter <br><em>on the Mall</em></h1>
<p id=message>Try shaking the globe.</p>
<button id=done>Close Collectible</button></section></article></dialog>
<script>
const gift=document.getElementById('gift');
document.getElementById('done').onclick=()=>gift.close();
gift.onclose=()=>parent.postMessage({type:'apg-collectible-close',item:'winter-on-the-mall'},window.origin);
gift.showModal();
parent.postMessage({type:'winter-open'},window.origin);
</script>
<script src="viewer.js?v=shake1-r1ecb1b7c512b"></script></html>
`;
