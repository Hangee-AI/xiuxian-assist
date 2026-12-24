(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))i(o);new MutationObserver(o=>{for(const n of o)if(n.type==="childList")for(const a of n.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function s(o){const n={};return o.integrity&&(n.integrity=o.integrity),o.referrerPolicy&&(n.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?n.credentials="include":o.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(o){if(o.ep)return;o.ep=!0;const n=s(o);fetch(o.href,n)}})();const B="lingxu-serif-font";function P(){if(typeof document>"u"||document.getElementById(B))return;const e=new URL("./assets/fonts/NotoSerifSC-subset.woff2",document.baseURI).href,t=document.createElement("style");t.id=B,t.textContent=`@font-face{font-family:"Lingxu Serif";src:url("${e}") format("woff2");font-weight:200 900;font-style:normal;font-display:swap}`,document.head.appendChild(t)}const L="lingxu.save.v1",k="lingxu.settings.v1",G=2;function M(e){return!e||typeof e!="object"?null:(e.saveVersion||(e.saveVersion=G),e)}function T(){try{const e=H();e&&localStorage.setItem(L,JSON.stringify(e))}catch{}}function H(){try{return M(JSON.parse(localStorage.getItem(L)||"null"))}catch{return null}}const F="lingxu:audio-settings",y=Object.freeze({sound:!0,bgm:!0,volume:70,musicVolume:100,sfxVolume:100});function $(e,t){const s=Number(e);return Number.isFinite(s)?Math.max(0,Math.min(100,s)):t}function Y(){let e={};try{const t=JSON.parse(localStorage.getItem(k)||"{}");t&&typeof t=="object"&&(e=t)}catch{}return{...e,sound:e.sound!==!1,bgm:e.bgm!==!1,volume:$(e.volume??y.volume,y.volume),musicVolume:$(e.musicVolume??y.musicVolume,y.musicVolume),sfxVolume:$(e.sfxVolume??y.sfxVolume,y.sfxVolume)}}function K(){if(typeof window>"u"||!window.dispatchEvent)return;const e=typeof CustomEvent=="function"?new CustomEvent(F):new Event(F);window.dispatchEvent(e)}function z(e){const t={...Y(),...e};try{localStorage.setItem(k,JSON.stringify(t))}catch{}return K(),t}P();const J={...y,textScale:"normal",quality:"auto"},Q={small:"小",normal:"常",large:"大"},A={auto:"自动",high:"高",medium:"中",low:"低"},R=["练气","筑基","金丹","元婴","化神"],m=document.getElementById("panel-root"),u=document.getElementById("intro");let h=null;function E({title:e,body:t,mount:s,wide:i,cls:o}){W(),m.innerHTML=`
    <div class="backdrop"></div>
    <section class="panel${i?" wide":""}${o?` ${o}`:""}">
      <button class="panel-close" aria-label="关闭">×</button>
      <h2 class="panel-title">${e}</h2>
      <div class="panel-body">${t}</div>
    </section>`,requestAnimationFrame(()=>m.classList.add("open")),m.querySelector(".panel-close").addEventListener("click",O),m.querySelector(".backdrop").addEventListener("click",O);const n=s==null?void 0:s(m.querySelector(".panel-body"));h=typeof n=="function"?n:null}function W(){h&&(h(),h=null),m.classList.remove("open"),m.innerHTML=""}let U=null;function O(){!m.classList.contains("open")&&!m.innerHTML||(m.classList.remove("open"),h&&(h(),h=null),clearTimeout(U),U=setTimeout(()=>{m.classList.contains("open")||(m.innerHTML="")},320))}document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const t=document.getElementById("title-confirm");if(t&&!t.hidden){t.hidden=!0,e.preventDefault();return}O()});function g(e){const t=document.createElement("div");t.className="toast",t.textContent=e,document.getElementById("app").appendChild(t),requestAnimationFrame(()=>t.classList.add("show")),setTimeout(()=>{t.classList.remove("show"),setTimeout(()=>t.remove(),400)},1800)}function S(){try{const e=JSON.parse(localStorage.getItem(k)||"{}");return{...J,...e&&typeof e=="object"?e:{}}}catch{return{...J}}}function x(e){z(e)}function _(e){const t=e==="small"?.92:e==="large"?1.08:1;document.documentElement.style.setProperty("--panel-fs",String(t))}function D(e){const t=document.documentElement,s=document.body;A[e]?t.dataset.quality=e:delete t.dataset.quality,s.classList.toggle("q-low",e==="low"),s.classList.toggle("q-mid",e==="medium")}function N(){try{const e=JSON.parse(localStorage.getItem(L)||"null");return M(e)}catch{return null}}function X(e){if(!e)return null;const t=e.life&&typeof e.life=="object"?e.life:null,s=e.spirit&&typeof e.spirit=="object"&&e.spirit.purity!=null?e.spirit:null;return t||s?{raw:e,life:t,spirit:s}:null}function j(e){const t=X(e);if(!t)return null;const{life:s,spirit:i}=t,o=[];if(s&&(o.push(`第 ${Math.max(0,Number(s.year)||0)} 年`),s.gender&&s.gender!=="未定"&&o.push(String(s.gender))),i!=null&&i.rootName&&o.push(`灵根 ${i.rootName}`),s){const n=Math.max(0,Number(s.span)||0);n&&o.push(`寿元 ${n}`);const a=Array.isArray(s.chronicle)?s.chronicle.length:0;a&&o.push(`账上 ${a} 行`)}return{raw:t.raw,life:s,spirit:i,bits:o}}function w(e){return String(e).replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t])}function q(e){const t=e!=="import",s=t?N():null,i=s?JSON.stringify(s):"";if(t&&!i){g("此簿尚白，没有可带走的东西");return}const o=s&&s.life?Math.max(0,Number(s.life.year)||0):0;E({title:t?"带走命簿":"接回命簿",cls:"ledger-panel",body:`
      <p class="panel-text">${t?"这一段 JSON 就是你的命簿。存成文件，或粘到另一台机器上「接回命簿」。":"把之前带走的 JSON 粘进来，或从文件读入，这一世就接上了。"}</p>
      <textarea class="transfer-box" id="transfer-box" ${t?"readonly":""} placeholder="粘贴命簿 JSON…">${t?w(i):""}</textarea>
      <div class="panel-acts">
        ${t?'<button class="btn gold" id="transfer-copy" type="button">复制 JSON</button><button class="btn ghost" id="transfer-download" type="button">下载 .json</button>':'<button class="btn gold" id="transfer-load" type="button">接回这一世</button><label class="btn ghost" style="cursor:pointer">从文件读入<input type="file" id="transfer-file" accept=".json,application/json" style="display:none"></label>'}
      </div>`,mount(n){var c,p,f,v;const a=n.querySelector("#transfer-box"),l=r=>{try{const d=JSON.parse(String(r||"").replace(/^\uFEFF/,""));if(!d||typeof d!="object"||!d.life&&!d.spirit)throw new Error("empty");localStorage.setItem(L,JSON.stringify(M(d)||d)),g("命簿接上了"),setTimeout(()=>location.reload(),420)}catch{g("这段读不出来，确认是完整的命簿 JSON")}};t?((c=n.querySelector("#transfer-copy"))==null||c.addEventListener("click",async()=>{a.select();try{await navigator.clipboard.writeText(i),g("命簿已复制")}catch{try{document.execCommand("copy"),g("已选中，按 Ctrl+C 复制")}catch{g("请手动复制")}}}),(p=n.querySelector("#transfer-download"))==null||p.addEventListener("click",()=>{const r=document.createElement("a");r.href=URL.createObjectURL(new Blob([i],{type:"application/json"})),r.download=`灵墟-命簿-${o}岁.json`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),2e3),g("已导出这一世。")})):((f=n.querySelector("#transfer-load"))==null||f.addEventListener("click",()=>l(a.value)),(v=n.querySelector("#transfer-file"))==null||v.addEventListener("change",r=>{const d=r.target.files&&r.target.files[0];if(!d)return;const b=new FileReader;b.onload=()=>l(b.result),b.readAsText(d)}))}})}function Z(){const e=j(N());if(!e){E({title:"命簿",cls:"ledger-panel",body:`
        <div class="ledger-empty">
          <div class="le-seal">白</div>
          <p class="le-title">此簿尚白</p>
          <p class="le-words">命簿不替你写。新开一世，从测灵根那一笔起，才算有了字。</p>
        </div>
        <div class="panel-acts"><button class="btn ghost" id="ledger-import" type="button">接回命簿</button></div>`,mount(a){var l;(l=a.querySelector("#ledger-import"))==null||l.addEventListener("click",()=>q("import"))}});return}const{life:t,spirit:s}=e,i=[];if(t){i.push(["年岁",`第 ${Math.max(0,Number(t.year)||0)} 年 · 寿元 ${Math.max(0,Number(t.span)||0)}`]);const a=Math.max(0,Math.min(R.length-1,Number(t.realm)||0));i.push(["境界",R[a]])}if(i.push(["灵根",s!=null&&s.rootName?`${w(s.rootName)}${s.gradeName?` · ${w(s.gradeName)}`:""}`:"未测"]),t){const a=Array.isArray(t.chronicle)?t.chronicle.length:0;i.push(["命簿",a?`账上 ${a} 行`:"还没落笔"]);const l=t.dungeon&&Number(t.dungeon.runs)>0?t.dungeon:null;l&&i.push(["剑狱",`${Number(l.runs)||0} 趟${l.deepest?` · 最深第 ${Number(l.deepest)||0} 层`:""}${l.cleared?" · 走到底了":""}`])}const o=t&&Array.isArray(t.chronicle)?t.chronicle.slice(-3):[],n=o.length?o.map(a=>`<span class="lq-line"><b>第 ${Math.max(0,Number(a.year)||0)} 年</b>${w(a.text)}</span>`).join(""):'<span class="lq-line empty">此世刚起笔，墨迹还没干。</span>';E({title:"命簿",cls:"ledger-panel",body:`
      <div class="ledger">
        <div class="ledger-side">命 簿</div>
        <div class="ledger-head">
          <span class="lg-seal">灵墟</span>
          <div class="lg-meta">
            <b>此世记事</b>
            <span>${new Date().toLocaleDateString("zh-CN")} 翻</span>
          </div>
        </div>
        <dl class="ledger-rows">
          ${i.map(([a,l])=>`<div><dt>${a}</dt><dd>${l}</dd></div>`).join("")}
        </dl>
        <p class="ledger-quote">${n}</p>
      </div>
      <div class="panel-acts">
        <button class="btn ghost" id="ledger-export" type="button">带走命簿</button>
        <button class="btn ghost" id="ledger-import" type="button">接回命簿</button>
      </div>`,mount(a){var l,c;(l=a.querySelector("#ledger-export"))==null||l.addEventListener("click",()=>q("export")),(c=a.querySelector("#ledger-import"))==null||c.addEventListener("click",()=>q("import"))}})}function ee(){const e=S(),t=(s,i)=>`<button class="btn ${i?"gold":"ghost"} set-toggle" data-toggle="${s}" type="button">${i?"开":"关"}</button>`;E({title:"设置",body:`
      <div class="set-rows">
        <div class="set-row">
          <div><span class="sr-name">音效</span><span class="sr-note">面板、结算与剑狱的合成音</span></div>
          ${t("sound",e.sound)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">背景音乐</span><span class="sr-note">舆图与秘境里的古风配乐</span></div>
          ${t("bgm",e.bgm)}
        </div>
        <div class="set-row">
          <div><span class="sr-name">总音量 · ${e.volume}%</span><span class="sr-note">音乐和音效一起调；拖动即时生效</span></div>
          <input class="set-range" type="range" min="0" max="100" step="5" value="${Number(e.volume)||0}" id="set-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">音乐音量 · ${e.musicVolume}%</span><span class="sr-note">日常曲、战斗曲与结束语</span></div>
          <input class="set-range" type="range" min="0" max="100" step="5" value="${Number(e.musicVolume)||0}" id="set-music-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">音效音量 · ${e.sfxVolume}%</span><span class="sr-note">合成音、旁白与环境声</span></div>
          <input class="set-range" type="range" min="0" max="100" step="5" value="${Number(e.sfxVolume)||0}" id="set-sfx-volume" />
        </div>
        <div class="set-row">
          <div><span class="sr-name">字号</span><span class="sr-note">命簿正文、选项与结算的大小</span></div>
          <div class="seg" id="set-scale">
            ${["small","normal","large"].map(s=>`<button type="button" data-scale="${s}" class="${e.textScale===s?"on":""}">${Q[s]}</button>`).join("")}
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">画质</span><span class="sr-note">自动跟随帧率；低档关掉大部分界面动效</span></div>
          <div class="seg" id="set-quality">
            ${Object.keys(A).map(s=>`<button type="button" data-quality="${s}" class="${(e.quality||"auto")===s?"on":""}">${A[s]}</button>`).join("")}
          </div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">按键</span><span class="sr-note">Esc 关闭/跳过 · 1–9 选项 · Enter/空格 确认 · N 跳过旁白 · 斗法：1–技能 / 空格 剑击 / Esc 退走</span></div>
        </div>
        <div class="set-row">
          <div><span class="sr-name">全屏</span><span class="sr-note">沉浸模式，按 F11 亦可</span></div>
          <button class="btn ghost" id="set-full" type="button">${document.fullscreenElement?"退出全屏":"进入全屏"}</button>
        </div>
      </div>
      <p class="set-note">设置与主体共用一份，存在本机浏览器。</p>`,mount(s){var o;s.querySelectorAll("[data-toggle]").forEach(n=>{n.addEventListener("click",()=>{const a=S(),l=n.dataset.toggle;a[l]=!a[l],x(a),n.classList.toggle("gold",a[l]),n.classList.toggle("ghost",!a[l]),n.textContent=a[l]?"开":"关"})}),[["#set-volume","volume","总音量"],["#set-music-volume","musicVolume","音乐音量"],["#set-sfx-volume","sfxVolume","音效音量"]].forEach(([n,a,l])=>{const c=s.querySelector(n);c==null||c.addEventListener("input",()=>{var v;const p=S();p[a]=Math.max(0,Math.min(100,Number(c.value)||0)),x(p);const f=(v=c.closest(".set-row"))==null?void 0:v.querySelector(".sr-name");f&&(f.textContent=`${l} · ${p[a]}%`)})}),s.querySelectorAll("[data-scale]").forEach(n=>{n.addEventListener("click",()=>{const a=S();a.textScale=n.dataset.scale,x(a),_(a.textScale),s.querySelectorAll("[data-scale]").forEach(l=>l.classList.toggle("on",l===n))})}),s.querySelectorAll("[data-quality]").forEach(n=>{n.addEventListener("click",()=>{const a=S();a.quality=n.dataset.quality,x(a),D(a.quality),s.querySelectorAll("[data-quality]").forEach(l=>l.classList.toggle("on",l===n))})}),(o=s.querySelector("#set-full"))==null||o.addEventListener("click",async n=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{g("浏览器没允许全屏，可用 F11")}n.currentTarget.textContent=document.fullscreenElement?"退出全屏":"进入全屏"})}})}function te(){E({title:"说明",body:`
      <div class="set-rows">
        <div class="set-row"><div><span class="sr-name">版本</span><span class="sr-note">网页版 v1.0</span></div></div>
        <div class="set-row"><div><span class="sr-name">存档</span><span class="sr-note">只写在本机浏览器，不上传。换设备或清缓存前，去「命簿 → 带走命簿」存一份 JSON，到新设备「接回命簿」。</span></div></div>
        <div class="set-row"><div><span class="sr-name">隐私</span><span class="sr-note">没有账号，不采集个人信息，不投放广告。本机只留一份「命簿」和一条「设置」。</span></div></div>
        <div class="set-row"><div><span class="sr-name">适龄</span><span class="sr-note">含打斗、生死与旧伤情节，建议十二岁以上。</span></div></div>
        <div class="set-row"><div><span class="sr-name">入口</span><span class="sr-note">标题页「后山秘境」与游戏内「更多 → 后山秘境」：后山五处实景（山坳 · 心渊 · 雾林 · 烬灯 · 深处石阵）由代码现场搭出，和命簿共用同一份存档；每一处看过的景都记进同一本账。</span></div></div>
      </div>
      <p class="set-note">页面打不开、图不出来，先按 Ctrl+F5 强刷一次；多数是浏览器留了旧缓存。</p>`})}function se(){E({title:"制作名单",cls:"credits-panel",body:`
      <div class="credits">
        <div class="cr-mark">灵墟</div>
        <p class="cr-sub">一世一簿 · 因果自记</p>
        <div class="cr-rows">
          <div><span>制作</span><b>灵墟项目组</b></div>
          <div><span>引擎</span><b>原生 JS · three.js（后山秘境、剑狱）</b></div>
          <div><span>场景</span><b>山门 · 舆图 · 后山秘境 · 心渊 · 剑狱 · 烬灯</b></div>
          <div><span>鸣谢</span><b>每一个入墟的人</b></div>
        </div>
        <p class="cr-note">存档只写在本机浏览器，不上传服务器。<br />把这一世讲给朋友听，就是最好的谢礼。</p>
      </div>`})}function I(){document.body.classList.remove("title-mode"),u==null||u.classList.add("gate-open"),window.setTimeout(()=>u==null?void 0:u.classList.add("gone"),240),T(),window.setTimeout(()=>{location.href="./panorama.html"},620)}function ne(){var l,c,p,f,v,r,d,b;const e=S();_(e.textScale),D(e.quality);const t=j(N()),s=document.getElementById("menu-continue"),i=document.getElementById("menu-new"),o=document.getElementById("title-save-text"),n=document.getElementById("title-confirm");t?(s.disabled=!1,s.classList.add("primary"),i.classList.remove("primary"),o&&(o.textContent=t.bits.join(" · "))):(s.disabled=!0,i.classList.add("primary")),s==null||s.addEventListener("click",I),i==null||i.addEventListener("click",()=>{const V=j(N());if(!V){I();return}const C=document.getElementById("confirm-text");C&&(C.textContent=`旧命簿（${V.bits.join(" · ")}）会就此合上，这一世从头开始。若只是看看，选「留下这一世」。`),n&&(n.hidden=!1)}),(l=document.getElementById("confirm-cancel"))==null||l.addEventListener("click",()=>{n&&(n.hidden=!0)}),(c=document.getElementById("confirm-new"))==null||c.addEventListener("click",()=>{try{localStorage.removeItem(L)}catch{}try{sessionStorage.setItem("lingxu.autostart","1")}catch{}location.reload()}),(p=document.getElementById("menu-dungeon"))==null||p.addEventListener("click",()=>{u==null||u.classList.add("gone"),T(),window.setTimeout(()=>{location.href="./dungeon.html?from=index"},380)}),(f=document.getElementById("menu-shijing"))==null||f.addEventListener("click",()=>{u==null||u.classList.add("gone"),T(),window.setTimeout(()=>{location.href="./shijing.html?from=index"},380)}),(v=document.getElementById("menu-ledger"))==null||v.addEventListener("click",Z),(r=document.getElementById("menu-settings"))==null||r.addEventListener("click",ee),(d=document.getElementById("menu-about"))==null||d.addEventListener("click",te),(b=document.getElementById("menu-credits"))==null||b.addEventListener("click",se);let a=!1;try{a=sessionStorage.getItem("lingxu.autostart")==="1",a&&sessionStorage.removeItem("lingxu.autostart")}catch{}(a||location.hash.includes("auto"))&&setTimeout(I,60)}ne();
