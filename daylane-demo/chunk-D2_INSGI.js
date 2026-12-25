import{t as C$1}from"./chunk-rYB1k5wd.js";import{$n as tt,B as Ia,C as CE,Cr as m$1,Dt as _i,E as D$1,Fn as p0,Ft as cD,J as Kh,K as Ju,Kt as f0,L as Hh,On as ne$1,P as Fr,Pn as ow,Q as Lh,Qt as ge,Rn as qw,S as Br,Sn as ll,Sr as l$1,Wt as dw,X as Ku,Xn as tD,Xt as fw,Yn as sy,er as tw,fn as ig,fr as wr,gt as Vh,jt as b0,nt as Oh,ot as Pr,pn as iw,pt as T0,r,vn as ke,xt as XD,yn as kh}from"./main-TMLT7J7G.js";import{n as go}from"./chunk-7DDqu3dC.js";import{n as i$1,t as c$2}from"./chunk-BFkTKXXC.js";import{a as O$1}from"./chunk-fL9Rxutx.js";var __defProp=Object.defineProperty;var __exportAll=(all,flags)=>{let target=Object.setPrototypeOf({},null);for(var name in all){__defProp(target,name,{get:all[name],enumerable:true})}if(!(flags&1)){__defProp(target,Symbol.toStringTag,{value:`Module`})}return flags&2?target:Object.preventExtensions(target)};var Q=(i,e)=>e.option;function Z$1(i,e){if(i&1&&(_i(0,`div`,4),Hh(`mousedown`,function(n){return n.preventDefault()}),qw(1),ll()),i&2){let t=fw().$implicit;CE(),ig(t.group)}}function ee(i,e){i&1&&Lh(0,`dl-icon`,3),i&2&&kh(`size`,16)}function te(i,e){if(i&1){let t=dw();XD(0,Z$1,2,1,`div`,0),_i(1,`div`,1),Hh(`mousedown`,function(o){return o.preventDefault()})(`pointermove`,function(o){let s=Ku(t).$index,a=fw();return Ju(a.point(s,o))})(`click`,function(){let o=Ku(t).$index,s=fw();return Ju(s.choose(o))}),_i(2,`span`,2),qw(3),ll(),XD(4,ee,1,1,`dl-icon`,3),ll()}if(i&2){let t=e.$implicit,n=e.$index,o=fw();tw(t.opensGroup?0:-1),CE(),Kh(`active`,n===o.active()),kh(`id`,o.optionId(n)),Oh(`lang`,t.option.lang||null)(`aria-label`,t.group===null?null:t.label+`, `+t.group)(`aria-selected`,t.option===o.selected())(`aria-disabled`,t.disabled||null),CE(2),ig(t.label),CE(),tw(t.option===o.selected()?4:-1)}}var b$1=8;var c$1=4;var z$1=384;var U=10;var Y=700;var ne=/* @__PURE__ */ new Set([` `,`Enter`,`ArrowDown`,`ArrowUp`,`F4`]);var oe=/* @__PURE__ */ new Set([`Shift`,`Control`,`Alt`,`AltGraph`,`Meta`]);var ie=0;var T$1=class i{element=D$1(Fr).nativeElement;select=p0.required();chosen=f0();id=`select-menu-${ie++}`;state=ke({rows:[],selected:null});rows=tt(()=>this.state().rows);selected=tt(()=>this.state().selected);active=ke(-1);label=tt(()=>this.select().getAttribute(`aria-label`)??this.select().labels[0]?.textContent.trim()??null);typed=``;typedAt=0;read(){let e=this.select(),t=this.rows()[this.active()]?.option,n=e.selectedOptions[0]??null,o=se(e);this.state.set({rows:o,selected:n});let s=r=>o.findIndex(l=>l.option===r&&!l.disabled),a=s(t);this.activate(a>=0?a:Math.max(s(n),o.length>0&&!n?0:-1))}activate(e){this.active.set(e),e<0?this.select().removeAttribute(`aria-activedescendant`):this.select().setAttribute(`aria-activedescendant`,this.optionId(e))}optionId(e){return`${this.id}-${e}`}point(e,t){(t.movementX||t.movementY)&&!this.rows()[e].disabled&&this.activate(e)}choose(e){let t=this.rows()[e];t&&!t.disabled&&this.chosen.emit(t.option)}chooseActive(){this.choose(this.active())}handleKey(e){let t=this.rows().length-1;switch(e.key){case`ArrowDown`:return this.step(this.active()+1,1);case`ArrowUp`:return this.step(this.active()-1,-1);case`PageDown`:return this.step(Math.min(this.active()+U,t),-1);case`PageUp`:return this.step(Math.max(this.active()-U,0),1);case`Home`:return this.step(0,1);case`End`:return this.step(t,-1)}e.key.length===1&&this.jumpTo(e.key,e.timeStamp)}isTyping(e){return this.typed!==``&&e.timeStamp-this.typedAt<Y}step(e,t){let n=this.rows();for(;n[e]?.disabled;)e+=t;n[e]&&this.activate(e)}jumpTo(e,t){this.typed=t-this.typedAt<Y?this.typed+e:e,this.typedAt=t;let n=[...this.typed.toLowerCase()],o=n.every(r=>r===n[0])?n[0]:n.join(``),s=this.rows(),a=this.active()+(o.length===1?1:0);for(let r=0;r<s.length;r++){let l=(a+r+s.length)%s.length;if(!s[l].disabled&&s[l].label.trim().toLowerCase().startsWith(o)){this.activate(l);return}}}place(){let{style:e}=this.element,t=this.select().getBoundingClientRect();e.minWidth=`${t.width}px`,e.maxHeight=`${z$1}px`;let{width:n,height:o}=this.element.getBoundingClientRect(),s=window.innerHeight-t.bottom-c$1-b$1,a=t.top-c$1-b$1,r=o<=s||s>=a;e.maxHeight=`${Math.min(z$1,r?s:a)}px`,e.top=r?`${t.bottom+c$1}px`:`auto`,e.bottom=r?`auto`:`${window.innerHeight-t.top+c$1}px`,e.left=`${Math.max(b$1,Math.min(t.left,window.innerWidth-n-b$1))}px`}revealActive(){let e=this.element.querySelector(`.active`);if(!e)return;let t=this.element.getBoundingClientRect(),n=e.getBoundingClientRect();n.top<t.top+c$1?this.element.scrollTop-=t.top+c$1-n.top:n.bottom>t.bottom-c$1&&(this.element.scrollTop+=n.bottom-t.bottom+c$1)}static ɵfac=function(t){return new(t||i)};static ɵcmp=tD({type:i,selectors:[[`app-select-menu`]],hostAttrs:[`popover`,`manual`,`role`,`listbox`],hostVars:2,hostBindings:function(t,n){t&2&&(Vh(`id`,n.id),Oh(`aria-label`,n.label()))},inputs:{select:[1,`select`]},outputs:{chosen:`chosen`},decls:2,vars:0,consts:[[`aria-hidden`,`true`,1,`group`],[`role`,`option`,1,`option`,3,`mousedown`,`pointermove`,`click`,`id`],[1,`label`],[`name`,`check`,3,`size`],[`aria-hidden`,`true`,1,`group`,3,`mousedown`]],template:function(t,n){t&1&&ow(0,te,5,10,null,null,Q),t&2&&iw(n.rows())},dependencies:[C$1],styles:[`[_nghost-%COMP%]{position:fixed;inset:auto;display:block;width:max-content;max-width:min(28rem,calc(100vw - 1rem));margin:0;padding:.35rem;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--%NS%line);border-radius:12px;background:var(--%NS%bg);color:var(--%NS%text);box-shadow:0 10px 30px var(--%NS%menu-shadow);font-weight:400;font-size:1rem;line-height:1.4;text-align:start;cursor:default;-webkit-user-select:none;user-select:none}.option[_ngcontent-%COMP%]{display:flex;align-items:center;gap:.75rem;min-height:2.1rem;padding:.35rem .7rem;border-radius:8px;cursor:pointer}[data-layout="lane"][_nghost-%COMP%]   .option[_ngcontent-%COMP%], [data-layout="lane"]   [_nghost-%COMP%]   .option[_ngcontent-%COMP%]{min-height:2.5rem}.option.active[_ngcontent-%COMP%]{background:var(--%NS%selected-bg);color:var(--%NS%selected-fg)}.option[aria-selected=true][_ngcontent-%COMP%]{font-weight:600}.option[aria-disabled=true][_ngcontent-%COMP%]{color:var(--%NS%muted);cursor:default}.label[_ngcontent-%COMP%]{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:pre}.group[_ngcontent-%COMP%]{padding:.5rem .7rem .25rem;overflow:hidden;color:var(--%NS%muted);font-size:.92em;font-weight:600;text-overflow:ellipsis;white-space:nowrap}`]})};function se(i){let e=null;return[...i.options].filter(t=>!t.hidden).map(t=>{let n=t.closest(`optgroup`),o=n!==null&&n!==e;return e=n,{option:t,label:t.label,disabled:t.disabled||!!n?.disabled,group:n?.label??null,opensGroup:o}})}var W=class i{document=D$1(wr);app=D$1(Br);injector=D$1(ge);menu=null;release=null;constructor(){let e=new AbortController,t={capture:!0,signal:e.signal};this.document.addEventListener(`mousedown`,n=>this.onMouseDown(n),t),this.document.addEventListener(`keydown`,n=>this.onKeyDown(n),t),D$1(ne$1).onDestroy(()=>{e.abort(),this.close()})}open(e){this.close();let t=b0(T$1,{environmentInjector:this.injector});this.menu=t,this.app.attachView(t.hostView),t.setInput(`select`,e),t.instance.chosen.subscribe(n=>this.choose(n)),t.instance.read(),(e.closest(`dialog`)??this.document.body).append(t.location.nativeElement),e.focus({preventScroll:!0}),e.setAttribute(`aria-expanded`,`true`),e.setAttribute(`aria-controls`,t.instance.id),this.show(),this.watch(e)}close(){let e=this.menu;if(!e)return;this.menu=null,this.release?.abort(),this.release=null;let t=e.instance.select();for(let n of[`aria-expanded`,`aria-controls`,`aria-activedescendant`])t.removeAttribute(n);e.destroy(),e.instance.element.remove()}show(){let e=this.menu;if(!e)return;e.changeDetectorRef.detectChanges();let{element:t}=e.instance;typeof t.showPopover==`function`&&!t.matches(`:popover-open`)&&t.showPopover(),e.instance.place(),e.instance.revealActive()}watch(e){this.release=new AbortController;let{signal:t}=this.release,n=this.document.defaultView,o=a=>{let r=this.menu?.instance;if(r&&a.target!==r.element){let{top:l,bottom:J}=e.getBoundingClientRect();J<0||l>n.innerHeight?this.close():r.place()}};n.addEventListener(`scroll`,o,{capture:!0,signal:t}),n.addEventListener(`resize`,o,{signal:t}),n.addEventListener(`blur`,a=>a.target===n&&this.close(),{signal:t});let s=new MutationObserver(a=>{!e.isConnected||e.disabled?this.close():a.some(r=>e.contains(r.target))&&(this.menu?.instance.read(),this.show())});s.observe(this.document.body,{childList:!0,characterData:!0,subtree:!0}),t.addEventListener(`abort`,()=>s.disconnect())}choose(e){let t=this.menu.instance.select();this.close(),t.focus({preventScroll:!0}),e.selected||(e.selected=!0,t.dispatchEvent(new Event(`input`,{bubbles:!0})),t.dispatchEvent(new Event(`change`,{bubbles:!0})))}onMouseDown(e){let t=e.target,n=this.menu?.instance;if(n?.element.contains(t))return;this.close();let o=e.button===0?q(t):null;o&&(e.preventDefault(),o!==n?.select()&&this.open(o))}onKeyDown(e){if(e.isComposing||oe.has(e.key))return;let t=this.menu?.instance;if(!t){let n=ne.has(e.key)&&!e.ctrlKey&&!e.metaKey&&q(e.target);n&&(X(e),this.open(n));return}if(e.key===`Tab`){t.chooseActive(),this.close();return}if(e.ctrlKey||e.metaKey){this.close();return}X(e),e.key===`Escape`||e.key===`F4`?this.close():e.key===`Enter`||e.key===` `&&!t.isTyping(e)?t.chooseActive():(t.handleKey(e),this.menu.changeDetectorRef.detectChanges(),t.revealActive())}static ɵfac=function(t){return new(t||i)};static ɵprov=Pr({token:i,factory:i.ɵfac})};function q(i){let e=i instanceof Element?i.closest(`select`):null;return e&&!e.disabled&&!e.multiple&&e.size<=1?e:null}function X(i){i.preventDefault(),i.stopPropagation()}var h$1=`/*
 * Alle Farben von Daylane als Farbrollen. Jede Rolle hat einen Wert f\xFCr hell
 * und dunkel; die Oberfl\xE4che nennt nur Rollen, nie feste Farben
 * (\`npm run check:colors\` pr\xFCft das). Durchscheinende T\xF6ne mischt
 * \`color-mix()\` aus einer Rolle.
 *
 * Die Zeitspur und die klassische Oberfl\xE4che teilen sich diese Werte. Wer in
 * den Einstellungen eigene Farben w\xE4hlt, \xFCberschreibt damit die Rollen aus
 * \`color-roles.ts\`; ihre Vorgaben liest die App aus dieser Datei, jede als
 * \`--rolle: light-dark(#rrggbb, #rrggbb)\`.
 */
:root {
  /* ---------- Fl\xE4chen ---------- */

  /* Blatt, auf dem Inhalte stehen. */
  --bg: light-dark(#ffffff, #15111d);
  /* Abgesetzte Fl\xE4che: Kn\xF6pfe, Karten, Hinweise. */
  --surface: light-dark(#f4f1f8, #211b2d);
  /* Grund, auf dem Leiste und Ordner stehen; Liste und Lesebereich liegen als Bl\xE4tter darauf. */
  --ground: light-dark(#ece7f4, #0e0b14);
  --line: light-dark(#e2ddea, #352d45);
  /* Schatten und der Schleier hinter Dialogen; wie stark, sagt die Stelle. */
  --shadow: light-dark(#1b1230, #000000);
  --scrim: #000000;
  /* Schatten aufgeklappter Men\xFCs, im dunklen Design kr\xE4ftiger. */
  --menu-shadow: light-dark(
    color-mix(in srgb, var(--shadow) 16%, transparent),
    color-mix(in srgb, var(--shadow) 50%, transparent)
  );

  /* ---------- Schrift ---------- */

  --text: light-dark(#221a33, #f0ecf7);
  --muted: light-dark(#645b78, #b0a6c4);

  /* ---------- Akzent ---------- */

  --accent: light-dark(#35245c, #cbb8ff);
  --accent-fg: light-dark(#ffffff, #1b1230);
  --selected-bg: light-dark(#e6dff5, #3a2f55);
  --selected-fg: light-dark(#35245c, #e4d9ff);

  /* ---------- Meldungen ---------- */

  --error-bg: light-dark(#fde8e8, #3a1d1f);
  --error-fg: light-dark(#8a1c1c, #ffb4b4);
  --warning-bg: light-dark(#fdf1d9, #3b3018);
  --warning-fg: light-dark(#7a4f00, #f5cf83);
  /* Punkt f\xFCr Neues in einem anderen Konto. */
  --notice: light-dark(#c4320a, #ff9a6b);

  /* ---------- Kalender ---------- */

  /* Jetzt-Linie und heutiger Tag. */
  --now: light-dark(#cf2a14, #ff705c);
  --now-fg: light-dark(#ffffff, #1b1230);
  /* Zettel eingeplanter Mails und Termine, die keine Zeit belegen, auf dem Himmel. */
  --slip: light-dark(#ffffff, #2b2439);
  --slip-line: light-dark(#35245c, #8f7cc4);
  /* Striche zwischen den Stunden. */
  --sky-line: light-dark(
    color-mix(in srgb, var(--bg) 56%, transparent),
    color-mix(in srgb, var(--text) 7%, transparent)
  );
  /* Himmel der Zeitspur je Stunde ab Mitternacht; im dunklen Design mischt ihn die Spur mit \`--bg\` ab. */
  --sky-0: #a8a2d6;
  --sky-1: #a7a3d8;
  --sky-2: #a9a6da;
  --sky-3: #b1abdc;
  --sky-4: #c3b2dd;
  --sky-5: #dcbbd6;
  --sky-6: #f0c0c3;
  --sky-7: #fac9b4;
  --sky-8: #fbdcc0;
  --sky-9: #f3e8d8;
  --sky-10: #dcecf5;
  --sky-11: #cde6f8;
  --sky-12: #bfdff9;
  --sky-13: #bfdff9;
  --sky-14: #c9def8;
  --sky-15: #d3dbf6;
  --sky-16: #ddd2f2;
  --sky-17: #e6c4e4;
  --sky-18: #d0abdd;
  --sky-19: #bfa3da;
  --sky-20: #b3a0d8;
  --sky-21: #aca0d7;
  --sky-22: #a9a1d6;
  --sky-23: #a8a2d6;

  /* ---------- Markenfl\xE4che der Anmeldeseite, in hell und dunkel gleich ---------- */

  --hero-start: #35245c;
  --hero-end: #1b1230;
  --hero-text: #f4f7fb;
  --hero-cool: var(--sky-12);
  --hero-warm: var(--sky-8);
  --hero-violet: #bcb0ff;

  /* ---------- Fest: Vorgabe von Microsoft f\xFCr den Anmeldeknopf, keine Rolle ---------- */

  --ms-line: light-dark(#8c8c8c, #5e5e5e);
  --ms-bg: light-dark(#ffffff, #2f2f2f);
  --ms-fg: light-dark(#3b3b3b, #ffffff);
}

/*
 * Farben, deren Farbton von einer Person, einem Konto oder einer Kategorie
 * kommt. Das Element tr\xE4gt diese Klasse und setzt \`--hue\`, selbst oder \xFCber
 * ein Element dar\xFCber.
 */
.dl-hue {
  --avatar-bg: oklch(0.87 0.075 var(--hue));
  --avatar-fg: #221a33;
  --category-bg: light-dark(hsl(var(--hue) 55% 90%), hsl(var(--hue) 30% 28%));
  --category-fg: light-dark(hsl(var(--hue) 60% 22%), hsl(var(--hue) 60% 88%));
  --category-dot: light-dark(hsl(var(--hue) 55% 45%), hsl(var(--hue) 55% 65%));
  --account-bg: hsl(var(--hue) 45% 33%);
  --account-fg: #ffffff;
}
`;var{roles:L,roleHints:O,groups:u}=r.settings.colors,A=O;function c(...n){return n.map(e=>({id:e,label:L[e],hint:A[e]}))}var M=c(`bg`,`ground`,`text`,`accent`,`accent-fg`,`selected-bg`,`selected-fg`);var T=[{label:u.surfaces,roles:c(`surface`,`line`,`muted`)},{label:u.messages,roles:c(`error-bg`,`error-fg`,`warning-bg`,`warning-fg`,`notice`)},{label:u.calendar,roles:c(`now`,`now-fg`,`slip`,`slip-line`)}];var b=[...M,...T.flatMap(n=>n.roles)];var i=D(h$1);function D(n){let e={},r={};for(let[,t,o,l]of n.matchAll(/--([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi))e[t]=o,r[t]=l;return{light:e,dark:r}}var F=[...h$1.matchAll(/--sky-\d+:\s*(#[0-9a-f]{6})/gi)].map(n=>n[1]);function m(n,e){let r=l$1({},i[n]);for(let{id:t}of b)c$2(e[t]??``)&&(r[t]=e[t]);return r}function z(n){let e=n.trim().replace(/^#/,``).toLowerCase();return/^[0-9a-f]{3}$/.test(e)?`#${[...e].map(r=>r+r).join(``)}`:/^[0-9a-f]{6}$/.test(e)?`#${e}`:null}var N=[[`text`,[`bg`,`ground`,`surface`,`slip`]],[`muted`,[`bg`,`ground`,`surface`]],[`accent`,[`bg`]],[`accent-fg`,[`accent`]],[`selected-fg`,[`selected-bg`]],[`error-fg`,[`error-bg`]],[`warning-fg`,[`warning-bg`]],[`now`,[`bg`]],[`now-fg`,[`now`]]];function Z(n,e){return N.flatMap(([r,t])=>{let o=t.map(a=>({text:r,on:a,ratio:C(e[r],e[a])}));r===`text`&&n===`light`&&o.push({text:r,on:null,ratio:Math.min(...F.map(a=>C(e[r],a)))});let l=o.reduce((a,k)=>k.ratio<a.ratio?k:a);return l.ratio<4.5?[l]:[]})}function C(n,e){let[r,t]=[c$2(n),c$2(e)];return r&&t?i$1(r,t):1}var P=class n{settings=D$1(O$1);trial=ke(null);custom=tt(()=>{let{light:e,dark:r}=this.settings.settings().colors,t=this.trial(),o={light:e,dark:r};return t?m$1(l$1({},o),{[t.scheme]:m$1(l$1({},o[t.scheme]),{[t.role]:t.color})}):o});palettes=tt(()=>{let{light:e,dark:r}=this.custom();return{light:m(`light`,e),dark:m(`dark`,r)}});constructor(){Ia(()=>K(this.palettes()))}try(e,r,t){this.trial.set(t===null?null:{scheme:e,role:r,color:t})}set(e,r){let t=l$1({},this.settings.settings().colors[e]);for(let[o,l]of Object.entries(r))l===null||l===i[e][o]?delete t[o]:t[o]=l;this.replace(e,t)}replace(e,r={}){this.trial.set(null),this.settings.update(`colors`,{[e]:r})}static ɵfac=function(r){return new(r||n)};static ɵprov=Pr({token:n,factory:n.ɵfac})};function K({light:n,dark:e}){let r=globalThis.document?.documentElement.style;for(let{id:t}of b)n[t]===i.light[t]&&e[t]===i.dark[t]?r?.removeProperty(`--${t}`):r?.setProperty(`--${t}`,`light-dark(${n[t]}, ${e[t]})`)}var chunk_DXGWUA62_exports=/* @__PURE__ */ __exportAll({appConfig:()=>h});var l=[{path:``,loadComponent:()=>import(`./chunk-e2-E9czc.js`).then(r=>r.AccountHome)},...T0()?[{path:`dev/icons`,loadComponent:()=>import(`./chunk-ItRlwXhv.js`).then(r=>r.IconGallery)}]:[]];var h={providers:[sy(),go(l),cD(()=>(D$1(P),D$1(W),D$1(O$1).load()))]};export{Z as a,h as appConfig,z as c,T as i,W as l,M as n,b as o,P as r,i as s,chunk_DXGWUA62_exports as t};