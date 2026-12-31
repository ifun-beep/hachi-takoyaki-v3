(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=(e,t=document)=>t.querySelector(e),t=(e,t=document)=>[...t.querySelectorAll(e)],n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r={"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`},i=e=>String(e).replace(/[&<>"']/g,e=>r[e]),a;function o(t){let n=e(`#toast`);n.textContent=t,n.showPopover?(n.matches(`:popover-open`)&&n.hidePopover(),n.showPopover()):((e(`dialog[open]`)||document.body).append(n),n.classList.add(`is-on`)),clearTimeout(a),a=setTimeout(()=>{n.hidePopover?n.matches(`:popover-open`)&&n.hidePopover():n.classList.remove(`is-on`)},2800)}async function s(e,t){try{return await navigator.clipboard.writeText(e),!0}catch{if(!t)return!1;t.focus(),t.select();try{return document.execCommand(`copy`)}catch{return!1}}}var c=e=>`sms:+15879901391?&body=${encodeURIComponent(e)}`;function l(e){e.scrollIntoView({behavior:n?`auto`:`smooth`,block:`start`})}function u(e,t){let n=0,r=0,i=e=>{let a=Math.min((e-r)/1e3,.05);r=e,t(a,e/1e3),n=requestAnimationFrame(i)};new IntersectionObserver(([e])=>{e.isIntersecting&&!n?(r=performance.now(),n=requestAnimationFrame(i)):!e.isIntersecting&&n&&(cancelAnimationFrame(n),n=0)}).observe(e)}var d=(e=new Date)=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function f(e){if(!e)return``;let[t,n,r]=e.split(`-`).map(Number);return new Date(t,n-1,r).toLocaleDateString(`en-CA`,{weekday:`short`,month:`short`,day:`numeric`})}function p(e){if(!e)return``;let[t,n]=e.split(`:`).map(Number);return`${t%12||12}:${String(n).padStart(2,`0`)} ${t<12?`am`:`pm`}`}var m=`attribute vec2 p; varying vec2 v;
void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`,h=`precision highp float;
varying vec2 v;
uniform sampler2D uPhoto, uBlur, uMask;
uniform vec2 uRes, uPic, uFocus;
uniform float uTime, uDpr, uReveal;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }
vec2 cover(vec2 uv){
  float a=uRes.x/uRes.y, b=uPic.x/uPic.y;
  vec2 s = a>b ? vec2(1., b/a) : vec2(a/b, 1.);
  return clamp(uv*s + (1.-s)*uFocus, 0., 1.);
}
vec3 bead(vec2 px, float size, float keep){
  vec2 g=px/size, c=floor(g), f=fract(g)-.5;
  float k=h(c);
  vec2 o=(vec2(h(c+3.1),h(c+8.7))-.5)*.5;
  float r=.05+.2*k*k;
  vec2 d=(f-o)*vec2(1.,.86);
  float m=smoothstep(r,r*.7,length(d))*step(keep,h(c+17.));
  return vec3(d/r*m, m);
}
void main(){
  vec2 px=v*uRes/uDpr;
  vec2 e=3.*uDpr/uRes;
  float m=texture2D(uMask,v).r;
  float gx=texture2D(uMask,v+vec2(e.x,0.)).r-texture2D(uMask,v-vec2(e.x,0.)).r;
  float gy=texture2D(uMask,v+vec2(0.,e.y)).r-texture2D(uMask,v-vec2(0.,e.y)).r;
  float c=smoothstep(.34,.6,m+(n(px*.22)-.5)*.16);

  vec3 sharp=texture2D(uPhoto,cover(v+vec2(gx,gy)*.022)).rgb;
  // Lift the shadows toward lamplight so every letter glows, even over dark iron.
  sharp=pow(sharp,vec3(.84))*1.08;
  float lum=dot(sharp,vec3(.3,.59,.11));
  sharp+=vec3(.26,.115,.025)*(1.-smoothstep(0.,.5,lum));
  float steam=fbm(vec2(v.x*4.,v.y*2.4-uTime*.11));
  sharp+=smoothstep(.52,.9,steam)*.18*v.y;

  vec3 soft=texture2D(uBlur,cover(v)).rgb;
  float mist=fbm(v*vec2(3.4,2.)+vec2(uTime*.018,-uTime*.03));
  vec3 frost=vec3(.94,.88,.76);
  vec3 fog=mix(soft*1.12,frost,clamp(.6+.24*v.y+.3*(mist-.5),0.,.93));
  vec3 b1=bead(px,24.,.5), b2=bead(px+90.,11.,.35);
  vec3 b=b1.z>b2.z?b1:b2;
  vec3 lens=texture2D(uBlur,cover(v-b.xy*.05)).rgb;
  fog=mix(fog, lens*.85+.18+.16*b.y, b.z*.55);
  fog+=(h(px)-.5)*.018;

  // Scroll-driven defrost clears the condensation smoothly from the bottom up.
  float defrost = smoothstep(0., 0.55, uReveal * 1.55 - (1. - v.y) * 0.55);
  float clearMask = max(c, defrost);
  vec3 col = mix(fog, sharp, clearMask);
  float rim = clearMask * (1. - clearMask) * 4.;
  col += rim * clamp(gy * 1.4, -.3, .3) * .55 * (1. - defrost);
  gl_FragColor = vec4(col, 1.);
}`,g=Array.from({length:19},(e,t)=>{let n=(-48-t/18*264)*(Math.PI/180);return[.37+Math.cos(n)*.37,.5+Math.sin(n)*.5]}),_={w:.68,s:[[[.05,.02],[.02,.5],[.04,1]],[[.62,0],[.65,.5],[.63,.98]],[[.04,.53],[.34,.49],[.64,.48]]]},v={w:.76,s:[[[.38,0],[.22,.46],[0,1]],[[.38,0],[.56,.48],[.75,.99]],[[.14,.68],[.62,.65]]]},y={w:.64,s:[g]},b={w:.08,s:[[[.04,.01],[.05,.5],[.03,1]]]},x=.27;function ee(e,t,n,r){let i=e.map(e=>e.reduce((e,t)=>e+t.w,0)+x*(e.length-1)),a=e.length+.26*(e.length-1),o=Math.min(t*.86/Math.max(...i),(n-r)*.76/a),s=r+(n-r-o*a)/2,c=[];return e.forEach((e,n)=>{let r=(t-i[n]*o)/2;e.forEach(e=>{e.s.forEach(e=>c.push(e.map(([e,t])=>[r+e*o,s+t*o]))),r+=(e.w+x)*o}),s+=o*1.26}),{strokes:c,size:o}}var S=e=>e.slice(1).reduce((t,n,r)=>t+Math.hypot(n[0]-e[r][0],n[1]-e[r][1]),0);function C(e,t,n){e.lineCap=e.lineJoin=`round`,e.strokeStyle=`#fff`;for(let r=0;r<6;r++)e.globalAlpha=r===5?1:.26,e.lineWidth=n*(1.3-r*.1),e.beginPath(),e.moveTo(...t[0]),t.slice(1).forEach(t=>e.lineTo(...t)),e.stroke();e.globalAlpha=1}function te(e,t){let n=[e[0]];for(let r=1;r<e.length&&t>0;r++){let[i,a]=e[r-1],[o,s]=e[r],c=Math.hypot(o-i,s-a)||1,l=Math.min(1,t/c);n.push([i+(o-i)*l,a+(s-a)*l]),t-=c}return n}function w(e){let t=e;for(let e of[256,96,36,72,144,288]){let n=document.createElement(`canvas`);n.width=n.height=e;let r=n.getContext(`2d`);r.imageSmoothingQuality=`high`,r.drawImage(t,0,0,e,e),t=n}return t}var ne=`attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`,re=`precision highp float;
varying vec2 v;
uniform sampler2D uPlate, uTop;
uniform vec2 uMove;
uniform float uTime, uLift, uBoost;

float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(
    mix(h(i), h(i+vec2(1.,0.)), f.x),
    mix(h(i+vec2(0.,1.)), h(i+vec2(1.,1.)), f.x),
    f.y
  );
}
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }

void main(){
  vec2 q = v * 1080.;
  vec3 col = texture2D(uPlate, v).rgb;

  // Dynamic soft shadow under the lifted takoyaki that softens as it rises.
  float near = length((q - vec2(525. + uMove.x * 0.4, 650.)) / vec2(170., 56.));
  float shadowAmt = (0.36 - 0.18 * clamp(uLift, 0., 1.)) * (1. - smoothstep(0.15, 1., near));
  col *= 1. - shadowAmt;

  // Ambient wispy steam rising off the resting takoyaki on the wooden board.
  float up1 = clamp((690. - q.y) / 620., 0., 1.);
  float sway1 = (n(vec2(q.y * 0.005 + uTime * 0.2, 1.7)) - 0.5) * 140. * up1;
  float body1 = 1. - smoothstep(0.2, 1., abs(q.x - 495. - sway1) / (250. + up1 * 120.));
  float st1 = fbm(vec2((q.x - sway1) * 0.0078, q.y * 0.0046 + uTime * 0.26));
  st1 = smoothstep(0.46, 0.88, st1) * body1 * smoothstep(0., 0.16, up1) * (1. - smoothstep(0.5, 1., up1));
  col += vec3(0.96, 0.90, 0.80) * st1 * 0.16;

  // Composite chopsticks + lifted takoyaki ball.
  vec2 tq = q - uMove;
  vec4 t = vec4(0.);
  if (tq.x > 0. && tq.y > 0. && tq.x < 1080. && tq.y < 1080.) {
    t = texture2D(uTop, tq / 1080.);
  }
  col = col * (1. - t.a) + t.rgb;

  // Foreground wisps rising directly off the lifted steaming takoyaki ball.
  vec2 origin = vec2(525., 335.) + uMove * 0.85;
  float up2 = clamp((origin.y - q.y) / 360., 0., 1.);
  float sway2 = (n(vec2(q.y * 0.0075 - uTime * 0.25, 5.1)) - 0.5) * 110. * up2;
  float body2 = 1. - smoothstep(0.18, 1., abs(q.x - origin.x - sway2) / (155. + up2 * 105.));
  float st2 = fbm(vec2((q.x - sway2) * 0.011, q.y * 0.0068 + uTime * 0.34));
  st2 = smoothstep(0.48, 0.88, st2) * body2 * smoothstep(0., 0.14, up2) * (1. - smoothstep(0.55, 1., up2));
  col += vec3(0.98, 0.92, 0.84) * st2 * (0.20 + 0.14 * uBoost);

  gl_FragColor = vec4(col, 1.);
}`;async function ie(t){let r=e(`#tako-canvas`),i=[e(`#tako-plate`),e(`#tako-top`)],a=e(`#tako-lift-btn`),o=()=>{r.remove(),a?.remove(),e(`#tako-plate`).style.opacity=`1`},s=r.getContext(`webgl`,{antialias:!1,alpha:!1});if(!s)return o();i.forEach(e=>{e.loading=`eager`});try{await Promise.all(i.map(e=>e.decode()))}catch{return o()}let c=s.createProgram();for(let[e,t]of[[s.VERTEX_SHADER,ne],[s.FRAGMENT_SHADER,re]]){let n=s.createShader(e);s.shaderSource(n,t),s.compileShader(n),s.attachShader(c,n)}if(s.linkProgram(c),!s.getProgramParameter(c,s.LINK_STATUS))return console.warn(`Takoyaki lift shader unavailable, showing the photo instead.`),o();s.useProgram(c),s.bindBuffer(s.ARRAY_BUFFER,s.createBuffer()),s.bufferData(s.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),s.STATIC_DRAW);let l=s.getAttribLocation(c,`p`);s.enableVertexAttribArray(l),s.vertexAttribPointer(l,2,s.FLOAT,!1,0,0);let d=Object.fromEntries([`uPlate`,`uTop`,`uMove`,`uTime`,`uLift`,`uBoost`].map(e=>[e,s.getUniformLocation(c,e)]));s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),i.forEach((e,t)=>{s.activeTexture(s.TEXTURE0+t),s.bindTexture(s.TEXTURE_2D,s.createTexture());for(let e of[s.TEXTURE_WRAP_S,s.TEXTURE_WRAP_T])s.texParameteri(s.TEXTURE_2D,e,s.CLAMP_TO_EDGE);s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,e)}),s.uniform1i(d.uPlate,0),s.uniform1i(d.uTop,1);let f=()=>{let e=Math.min(1200,Math.round(r.clientWidth*Math.min(devicePixelRatio||1,2)));e&&e!==r.width&&(r.width=r.height=e,s.viewport(0,0,e,e))};new ResizeObserver(f).observe(r),f();let p=0,m=0,h=0,g=!1,_=0,v=0,y=e=>{_=Math.max(_,v+e)};t.addEventListener(`pointerdown`,e=>{e.button||e.target.closest(`button, a`)||(g=!0,y(1.1))});for(let e of[`pointerup`,`pointercancel`])addEventListener(e,()=>{g=!1});a?.addEventListener(`click`,()=>{y(1.4),a.textContent=`Lift another bite`}),n&&a?.remove();let b=(e,t)=>{v+=e;let r=n?.25:.38+.24*Math.sin(t*1.15),i=!n&&(g||v<_);m+=(((i?1:r)-p)*28-m*8.5)*e,p=n?.25:p+m*e,h+=(+!!i-h)*Math.min(1,e*3.5);let a=10*p,o=-52*(p-.38);s.uniform2f(d.uMove,a,o),s.uniform1f(d.uTime,n?4:t%1e3),s.uniform1f(d.uLift,p),s.uniform1f(d.uBoost,h),s.drawArrays(s.TRIANGLES,0,3)};b(0,4),r.classList.add(`is-on`),u(t,b)}var T=`./assets/images/photos-v3/`,E=`./assets/images/photos-vibrant/`,D={instagram:`https://www.instagram.com/hachitakoyaki_yeg/`,facebook:`https://www.facebook.com/talk.about.takoyaki/`,facebookReviews:`https://www.facebook.com/talk.about.takoyaki/reviews`,streetFood:`https://streetfoodapp.com/edmonton/hachi-takoyaki`,sms:`+15879901391`,email:`talkabouttakoyaki.ltd@gmail.com`},ae=[{id:`original`,name:`Original Takoyaki`,tag:`House classic. Seafood.`,inside:`Tender diced octopus and red pickled ginger`,img:T+`takoyaki-3.jpg`,seafood:!0},{id:`chizuyaki`,name:`Chizuyaki`,tag:`Cheesy favorite. No seafood, kid friendly.`,inside:`Molten melted cheese and red pickled ginger`,img:E+`menu-chizuyaki.jpg`,seafood:!1},{id:`kaniyaki`,name:`Kaniyaki`,tag:`Sweet crab. Seafood.`,inside:`Tender Japanese crab stick and red pickled ginger`,img:E+`menu-kaniyaki.jpg`,seafood:!0},{id:`veggieyaki`,name:`Veggieyaki`,tag:`Vegetarian friendly. No seafood.`,inside:`Savory mushrooms, sweet golden corn and red pickled ginger`,img:E+`menu-veggieyaki.jpg`,seafood:!1},{id:`loaded`,name:`Loaded Takoyaki`,tag:`All-in house special. Fan favorite.`,inside:`Octopus, crab stick, melty cheese, mushroom, sweet corn and red pickled ginger`,img:T+`craft-all-fillings.jpg`,seafood:!0}],O=[{id:`classic`,name:`Classic Kewpie Sauce`,short:`Classic`,color:`#FFF4D2`},{id:`mild`,name:`Mild Sauce`,short:`Mild`,color:`#F2A472`},{id:`spicy`,name:`Spicy Sauce`,short:`Spicy`,color:`#E64B28`},{id:`garlic`,name:`Garlic Sauce`,short:`Garlic`,color:`#E9C265`},{id:`sesame`,name:`Sesame Sauce`,short:`Sesame`,color:`#B88652`}],k=[{id:`bonito`,name:`Bonito Flakes`},{id:`aonori`,name:`Aonori Seaweed`},{id:`cheese`,name:`+ Cheese Sauce on top`}],oe=[4,6,8,32],A=[...O.map(e=>({id:e.id,name:e.short,color:e.color})),{id:`cheese`,name:`Cheese Sauce`,color:`#F2A324`}],j=[`16 oz`,`20 oz`],M=[{id:`ube-matcha`,name:`Ube Matcha Cloud`,layers:[`#F4EFE6`,`#7E9B45`,`#8D6BB8`]},{id:`matcha-strawberry`,name:`Matcha Strawberry Cloud`,layers:[`#E8788A`,`#F7DDDD`,`#8CA653`]},{id:`strawberry-ube`,name:`Strawberry Ube Cloud`,layers:[`#E8788A`,`#F7E4E4`,`#8D6BB8`]},{id:`mango`,name:`Mango Refresher`,layers:[`#F5A623`,`#FFC845`,`#FFE184`]},{id:`honeydew`,name:`Honeydew Refresher`,layers:[`#9CC86A`,`#B5D988`,`#D3EBB2`]},{id:`peach`,name:`Peach Refresher`,layers:[`#EE9B3C`,`#F5B45C`,`#FAD28E`]}],N=[{id:`chef`,name:`Chef's Classic`,set:{filling:`original`,mayo:`classic`,toppings:[`bonito`,`aonori`],size:6}},{id:`garlic`,name:`Garlic Chizuyaki`,set:{filling:`chizuyaki`,mayo:`garlic`,toppings:[`aonori`,`cheese`],size:6}},{id:`veggie`,name:`Veggieyaki (No Bonito)`,set:{filling:`veggieyaki`,mayo:`sesame`,toppings:[`aonori`],size:6}},{id:`spicy`,name:`Spicy Loaded`,set:{filling:`loaded`,mayo:`spicy`,toppings:[`bonito`,`aonori`],size:8}},{id:`party`,name:`32-Pc Party`,set:{filling:`original`,mayo:`classic`,toppings:[`bonito`,`aonori`],size:32}}],P=[{id:`all`,name:`All`},{id:`noseafood`,name:`No Seafood`},{id:`halalgf`,name:`Halal & GF`},{id:`veg`,name:`Vegetarian`}],F=[{id:`takoyaki`,span:`lead-tako`,name:`Hachi Cast-Iron Takoyaki`,desc:`Turned by hand on hot cast iron with red pickled ginger inside every bite. Choose Original Octopus, Chizuyaki, Kaniyaki, Veggieyaki, or Loaded — finished with dark Osaka glaze and your pick of 5 scratch-made sauces.`,meta:`4, 6, 8 or 32 pcs · Seafood, cheese & vegetarian fillings.`,img:T+`takoyaki-slate-clean.jpg`,alt:`A tower of golden cast-iron takoyaki on black slate`,diet:[`noseafood`,`veg`],buildLink:`#builder`},{id:`birria-builder`,span:`full`,type:`birria-builder`,name:`Hachi Birria Tacos`,diet:[`noseafood`,`halalgf`]},{id:`ube-matcha`,name:`Ube Matcha Cloud`,desc:`White milk, ceremonial matcha and a purple ube foam.`,meta:`Iced · 16 oz or 20 oz`,img:T+`ube-matcha-clean.jpg`,alt:`Layered ube matcha drink`,diet:[`noseafood`,`veg`],bag:`ube-matcha`,drink:!0},{id:`matcha-strawberry`,name:`Matcha Strawberry Cloud`,desc:`Velvety matcha foam poured over cold strawberry milk.`,meta:`Iced · 16 oz or 20 oz`,img:T+`matcha-strawberry-2.jpg`,alt:`Matcha foam being poured over strawberry milk`,tight:!0,diet:[`noseafood`,`veg`],bag:`matcha-strawberry`,drink:!0},{id:`strawberry-ube`,name:`Strawberry Ube Cloud`,desc:`Strawberry milk with ube foam on top. Pink, purple, gone.`,meta:`Iced · 16 oz or 20 oz`,img:E+`menu-strawberry-ube.jpg`,alt:`Strawberry ube cloud drink`,diet:[`noseafood`,`veg`],bag:`strawberry-ube`,drink:!0},{id:`mango`,name:`Mango Refresher`,desc:`Bright chilled golden mango with real fruit bits poured over ice.`,meta:`Iced · 16 oz or 20 oz`,img:T+`mango-refresher.jpg`,alt:`Chilled golden Mango Refresher over ice on a wooden board`,diet:[`noseafood`,`veg`],bag:`mango`,drink:!0}],I={birria:{key:`birria`,name:`Hachi Birria Tacos`,detail:`Halal & gluten-free, corn tortillas, consommé and lime`},"ube-matcha":{key:`ube-matcha`,name:`Ube Matcha Cloud`,detail:`Iced`},"matcha-strawberry":{key:`matcha-strawberry`,name:`Matcha Strawberry Cloud`,detail:`Iced`},"strawberry-ube":{key:`strawberry-ube`,name:`Strawberry Ube Cloud`,detail:`Iced`},mango:{key:`mango`,name:`Mango Refresher`,detail:`Iced`},honeydew:{key:`honeydew`,name:`Honeydew Refresher`,detail:`Iced`},peach:{key:`peach`,name:`Peach Refresher`,detail:`Iced`}},L=[{id:`birria`,label:`+ Birria Tacos`},{id:`ube-matcha`,label:`+ Ube Matcha (16 oz)`},{id:`mango`,label:`+ Mango Refresher (16 oz)`}],R=[{id:`glaze`,name:`Hachi Glaze`,desc:`Tender teriyaki chicken cooked in house teriyaki sauce over fluffy steamed rice, drizzled with house-made garlic mayo sauce and topped with sesame seeds.`,img:T+`glaze-2.jpg`,alt:`Tender teriyaki chicken glazed over steamed rice with garlic mayo and sesame seeds`,tight:!0},{id:`soba`,name:`Hachi Soba`,desc:`Japanese stir-fry noodles with carrots, cabbage, and bell pepper, topped with Japanese mayo, bonito flakes, and pickled ginger.`,img:T+`soba-2.jpg`,alt:`Chopsticks lifting Hachi Soba stir-fry noodles`,tight:!0},{id:`tiramisu`,name:`House Tiramisu`,desc:`Made in-house with espresso-soaked layers and velvety mascarpone, spooned out last.`,img:T+`tiramisu-v3.jpg`,alt:`Handmade House Tiramisu dusted with dark cocoa powder on dark slate`},{id:`rolls`,name:`Hachi Rolls`,desc:`Crispy golden rolls, served steaming with house-made garlic mayo.`,img:T+`rolls-2.jpg`,alt:`Chopsticks lifting a crispy Hachi Roll with garlic mayo`,tight:!0},{id:`mango`,name:`Mango Refresher`,desc:`Chilled golden mango with real fruit bits over ice. 16 oz or 20 oz.`,img:T+`mango-refresher.jpg`,alt:`Mango Refresher over ice`},{id:`honeydew`,name:`Honeydew Refresher`,desc:`Chilled green honeydew over ice. 16 oz or 20 oz.`,img:E+`menu-honeydew.jpg`,alt:`Honeydew Refresher over ice`},{id:`peach`,name:`Peach Refresher`,desc:`Bright golden peach over ice. 16 oz or 20 oz.`,img:E+`menu-peach.jpg`,alt:`Peach Refresher over ice`}],z=[{title:`Savory House Batter`,text:`Poured fresh onto oiled cast-iron pans for a crisp, delicate golden crust.`,img:T+`craft-1-batter.jpg`,alt:`Pouring batter into a cast-iron takoyaki pan`},{title:`Fillings & Pickled Ginger`,text:`Loaded with octopus, crab, cheese or veggies, plus vibrant red pickled ginger inside every bite.`,img:T+`craft-2-ginger.jpg`,alt:`Sprinkling red pickled ginger over sizzling batter`},{title:`Hand-Turned on Cast Iron`,text:`Flipped carefully until perfectly round, piping hot and caramelized all around.`,img:T+`craft-3-flip.jpg`,alt:`Lifting golden takoyaki off the griddle`},{title:`Crowned to Order`,text:`Finished with dark takoyaki glaze, your choice of 5 house-made sauces, smoky dancing bonito, aonori or cheese.`,img:T+`craft-4-drizzle.jpg`,alt:`Drizzling three lines of house sauce over takoyaki`}],se={stops:[],live:[{title:`Street Food App YEG`,text:`See when we're open and where we're parked.`,href:D.streetFood},{title:`@hachitakoyaki_yeg`,text:`New spots and last-minute changes go up here first.`,href:D.instagram},{title:`Bring the truck to you`,text:`Offices, weddings, festivals and backyards.`,href:`#catering`}]},B=[{title:`Kaleido Family Arts Festival`,text:`Cooking live on 118 Ave.`,img:T+`craft-3-flip.jpg`,alt:`Golden takoyaki hand-turned on steaming cast iron`},{title:`32-piece office drops`,text:`Party Packs for Downtown YEG and St. Albert.`,img:T+`takoyaki-boat-clean.jpg`,alt:`A paper boat of takoyaki, half classic and half spicy sauce`},{title:`Brewery patios, late`,text:`Halal birria pop-ups after dark.`,img:T+`birria-2.jpg`,alt:`Quesabirria taco and consommé`,tight:!0}],V=[{quote:`We ordered 32-piece Party Packs for our office lunch and every single piece vanished in ten minutes.`,by:`Downtown Edmonton Team`},{quote:`The best takoyaki in town — hot, crispy on the outside, creamy inside, and packed with flavor!`,by:`Edmonton Customer, 5.0 ★`},{quote:`The Garlic Chizuyaki + Strawberry Ube Cloud combo is unreal. We hunt down their truck every weekend!`,by:`YEG Street Food Fan`}],H=[`Did you know? "Hachi" means 8 in Japanese — it stands for our 8 signature cast-iron wells AND lucky abundance in Osaka street-food culture! Oh, and takoyaki literally translates to "grilled octopus" (tako = octopus, yaki = grilled).`,`Catering tip from Pika: plan on 5 pieces per guest so everyone gets to try hot takoyaki straight off the pan — for 60 guests, that’s 10 trays of 32!`,`Why red pickled ginger (beni shoga)? Every single Hachi takoyaki has bright ginger tucked inside to cut through the rich savory glaze and keep each bite super lively!`],ce=[{id:`truck`,name:`Onsite Food Truck`},{id:`packs`,name:`32-Pc Party Packs`},{id:`truck-drinks`,name:`Truck + Cloud Drinks`}],le=[{id:`drinks`,name:`Cloud Drinks Bar`},{id:`rolls`,name:`Hachi Rolls Platter`},{id:`birria`,name:`Birria Taco Station`},{id:`veg`,name:`Veg & Cheese Trays`}];function ue(e){let t=[];try{let n=JSON.parse(localStorage.getItem(e));Array.isArray(n)&&(t=n.filter(e=>e&&e.key&&e.name&&e.qty>0))}catch{}let n=new Set,r=()=>{try{localStorage.setItem(e,JSON.stringify(t))}catch{}n.forEach(e=>e(t))};return{get items(){return t},get count(){return t.reduce((e,t)=>e+t.qty,0)},add({key:e,name:n,detail:i=``,qty:a=1}){let o=t.find(t=>t.key===e);o?o.qty+=a:t.push({key:e,name:n,detail:i,qty:a}),r()},step(e,n){let i=t.find(t=>t.key===e);i&&(i.qty+=n,i.qty<1&&(t=t.filter(e=>e!==i)),r())},remove(e){t=t.filter(t=>t.key!==e),r()},clear(){t=[],r()},subscribe(e){n.add(e),e(t)}}}var U=ue(`hachi_bag_v1`),W=ue(`hachi_quote_v1`),G={name:``,day:``,time:``,notes:``},de=!1;function et(){let e=U.items.map(e=>`${e.qty} x ${e.name}${e.detail?` (${e.detail})`:``}`),t=[f(G.day),p(G.time)].filter(Boolean).join(`, `),n=[G.name.trim()&&`Name: ${G.name.trim()}`,t&&`Preferred timing: ${t}`,G.notes.trim()&&`Notes: ${G.notes.trim()}`].filter(Boolean);return[`Hi Hachi! I'd like to place an order ahead:`,e.join(`
`),n.join(`
`),`Could you confirm the total and let me know when you can fulfill this order? Thank you!`].filter(Boolean).join(`

`)}var tt=()=>e(`#bag-message`).value,nt=()=>{e(`#send-sms`).href=c(tt())};function rt(){de||(e(`#bag-message`).value=et()),e(`#bag-edited`).hidden=!de,nt()}function it(t){e(`#bag-body`).classList.toggle(`is-empty`,!t.length),e(`#bag-list`).innerHTML=t.map(e=>`
    <li><div><b>${i(e.name)}</b><small>${i(e.detail)}</small>
      <button class="link" type="button" data-remove="${i(e.key)}" aria-label="Remove ${i(e.name)}">Remove</button></div>
      <div class="step"><button type="button" data-key="${i(e.key)}" data-by="-1" aria-label="One less ${i(e.name)}">−</button><output>${e.qty}</output><button type="button" data-key="${i(e.key)}" data-by="1" aria-label="One more ${i(e.name)}">+</button></div>
    </li>`).join(``);let n=U.count;e(`#bag-badge`).hidden=!n,e(`#bag-badge`).textContent=n,e(`#bag-open`).setAttribute(`aria-label`,n?`Order ahead, ${n} in bag`:`Order ahead`),e(`#pill-count`).textContent=n,e(`#bag-pill`).hidden=!n,rt()}function K(){let t=e(`#bag`);t.open||t.showModal()}async function at(){o(await s(tt(),e(`#bag-message`))?`Order copied. Paste it into your message.`:`Couldn't copy. Select the message and copy it by hand.`)}var ot=`attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`,st=`precision highp float;
varying vec2 v;
uniform sampler2D uPlate, uTaco;
uniform vec4 uDrops[8]; // x, y, age, strength
uniform vec2 uMove;
uniform float uTime, uSoak, uHeat;
const vec2 BOWL = vec2(542., 714.);
const vec2 RIM = vec2(320., 124.);
const float SURFACE = 738.;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }
float wave(vec2 q){
  float w = (n(q*vec2(.016,.04)+vec2(uTime*.35,-uTime*.2))-.5)*.5;
  for (int i=0;i<8;i++){
    vec4 d = uDrops[i];
    float r = length((q-d.xy)*vec2(1.,2.58));
    float front = d.z*170.;
    w += d.w*sin((r-front)*.105)*exp(-abs(r-front)/52.)*exp(-d.z*1.25);
  }
  return w;
}
void main(){
  vec2 q = v*1080.;
  float e = length((q-BOWL)/RIM);
  float soup = 1.-smoothstep(.9,.985,e);

  vec2 off = vec2(0.);
  float w = 0.;
  if (soup>0.) {
    w = wave(q);
    off = vec2(wave(q+vec2(3.,0.))-w, wave(q+vec2(0.,2.))-w)*soup;
  }
  vec3 col = texture2D(uPlate,(q+off*vec2(26.,15.))/1080.).rgb;
  // Harmonize cool dark-blue plate background into warm cast-iron charcoal (#1E1718)
  float coolBg = clamp((col.b - max(col.r, col.g * 0.94)) * 7.5, 0., 1.) * (1. - soup);
  float bgLum = dot(col, vec3(.3, .59, .11));
  vec3 ironTone = vec3(30./255., 23./255., 24./255.) * mix(.92, 1.35, clamp(bgLum * 4.5, 0., 1.));
  col = mix(col, ironTone, coolBg);
  col *= 1.+clamp(off.y*1.1-off.x*.5,-.3,.5);
  col += vec3(1.,.62,.3)*pow(clamp(off.y*1.5-off.x*.9,0.,1.),2.)*.75;

  // Shade under the taco as it comes down to the broth.
  float down = uMove.y/125.;
  float near = length((q-vec2(600.,728.))/vec2(150.,46.));
  col *= 1.-soup*.55*clamp(down,0.,1.)*(1.-smoothstep(.2,1.,near));

  vec2 tq = q-uMove;
  vec4 t = vec4(0.);
  if (tq.x>0. && tq.y>0. && tq.x<1080.) t = texture2D(uTaco,tq/1080.);
  float edge = SURFACE+w*3.;
  float dry = 1.-smoothstep(edge-3.,edge+2.,q.y);
  // Soaked up to the dip line, uneven the way a tortilla takes it up.
  float line = 592.+(n(tq*.045)-.5)*34.;
  float wet = uSoak*smoothstep(line-10.,line+16.,tq.y);
  t.rgb *= mix(vec3(1.),vec3(1.02,.66,.46),wet);
  t.rgb += t.a*wet*vec3(1.,.55,.25)*smoothstep(.66,.86,n(tq*vec2(.09,.05)))*.22;
  float lip = smoothstep(edge-9.,edge-2.,q.y);
  t.rgb = mix(t.rgb, t.a*vec3(.62,.22,.06), lip*.6*clamp(down,0.,1.));
  t *= dry;
  col = col*(1.-t.a)+t.rgb;

  // Steam leaves the bowl, drifts and thins out.
  float up = clamp((720.-q.y)/600.,0.,1.);
  float sway = (n(vec2(q.y*.006+uTime*.22,3.))-.5)*150.*up;
  float body = 1.-smoothstep(.15,1.,abs(q.x-560.-sway)/(270.+up*90.));
  float st = fbm(vec2((q.x-sway)*.0085, q.y*.0052+uTime*.3));
  st = smoothstep(.44,.86,st)*body*smoothstep(0.,.14,up)*(1.-smoothstep(.45,1.,up));
  col += vec3(.95,.86,.78)*st*(.24+.2*uHeat);
  gl_FragColor = vec4(col,1.);
}`,ct=[545,738],lt=[-14,125],ut=.78;async function dt(t){let r=e(`#birria-canvas`),i=[e(`#birria-plate`),e(`#birria-taco`)],a=e(`#dip`),o=()=>{r.remove(),a.remove()},s=r.getContext(`webgl`,{antialias:!1,alpha:!1});if(!s)return o();i.forEach(e=>{e.loading=`eager`});try{await Promise.all(i.map(e=>e.decode()))}catch{return o()}let c=s.createProgram();for(let[e,t]of[[s.VERTEX_SHADER,ot],[s.FRAGMENT_SHADER,st]]){let n=s.createShader(e);s.shaderSource(n,t),s.compileShader(n),s.attachShader(c,n)}if(s.linkProgram(c),!s.getProgramParameter(c,s.LINK_STATUS))return console.warn(`Birria shader unavailable, showing the photo instead.`),o();s.useProgram(c),s.bindBuffer(s.ARRAY_BUFFER,s.createBuffer()),s.bufferData(s.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),s.STATIC_DRAW);let l=s.getAttribLocation(c,`p`);s.enableVertexAttribArray(l),s.vertexAttribPointer(l,2,s.FLOAT,!1,0,0);let d=Object.fromEntries([`uPlate`,`uTaco`,`uDrops`,`uMove`,`uTime`,`uSoak`,`uHeat`].map(e=>[e,s.getUniformLocation(c,e)]));s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),i.forEach((e,t)=>{s.activeTexture(s.TEXTURE0+t),s.bindTexture(s.TEXTURE_2D,s.createTexture());for(let e of[s.TEXTURE_WRAP_S,s.TEXTURE_WRAP_T])s.texParameteri(s.TEXTURE_2D,e,s.CLAMP_TO_EDGE);s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,e)}),s.uniform1i(d.uPlate,0),s.uniform1i(d.uTaco,1);let f=()=>{let e=Math.min(1300,Math.round(r.clientWidth*Math.min(devicePixelRatio||1,2)));e&&e!==r.width&&(r.width=r.height=e,s.viewport(0,0,e,e))};new ResizeObserver(f).observe(r),f();let p=new Float32Array(32).fill(0);for(let e=0;e<8;e++)p[e*4+2]=99;let m=0,h=(e,t,n)=>{p.set([e,t,0,n],m*4),m=(m+1)%8},g=0,_=0,v=0,y=0,b=!1,x=0,ee=0,S=0,C=e=>{x=Math.max(x,ee+e)},te=e=>{let t=r.getBoundingClientRect();return[(e.clientX-t.left)/t.width*1080,(e.clientY-t.top)/t.height*1080]},w=null;t.addEventListener(`pointermove`,e=>{let[t,n]=te(e);Math.hypot((t-542)/310,(n-714)/118)>1?w=null:w&&Math.hypot(t-w[0],n-w[1])<34||(w=[t,n],h(t,n,.55))}),t.addEventListener(`pointerdown`,e=>{e.button||e.target.closest(`button, a`)||(b=!0,C(.75))});for(let e of[`pointerup`,`pointercancel`])addEventListener(e,()=>{b=!1});if(a.addEventListener(`click`,()=>{C(1.1),a.textContent=`Dip it again`}),n)a.remove();else{let e=new IntersectionObserver(([t])=>{t.isIntersecting&&(e.disconnect(),setTimeout(()=>C(1),500))},{threshold:.6});e.observe(t)}let ne=(e,t)=>{ee+=e;let r=g;_+=(((!n&&(b||ee<x)?1:0)-g)*62-_*11.5)*e,g+=_*e,r<ut&&g>=ut&&h(570,728,2.1),r>=ut&&g<ut&&(h(555,734,1.5),S=1.6),v=g>ut?Math.min(1,v+e*3):Math.max(0,v-e/14),y+=(+(g>.5)-y)*e*1.4,(S+=e*(v>.6?1.8:1))>2.4&&g<.5&&!n&&(S=0,h(ct[0],ct[1],.8));for(let t=0;t<8;t++)p[t*4+2]+=e;let i=n?0:Math.sin(t*1.1)*2.5*(1-Math.min(1,Math.max(0,g)));s.uniform4fv(d.uDrops,p),s.uniform2f(d.uMove,lt[0]*g,lt[1]*g+i),s.uniform1f(d.uTime,n?4:t%1e3),s.uniform1f(d.uSoak,v),s.uniform1f(d.uHeat,y),s.drawArrays(s.TRIANGLES,0,3)};ne(0,4),r.classList.add(`is-on`),u(t,ne)}function en(e){let t=e*0x9e3779b1>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function q(e,t,n,r,i,a,o=1){let s=Array.from({length:10},(e,s)=>{let c=s/10*Math.PI*2,l=r*(1+(a()-.5)*i);return[t+Math.cos(c)*l,n+Math.sin(c)*l*o]});e.beginPath(),s.forEach((t,n)=>{let r=s[(n+1)%10],i=(t[0]+r[0])/2,a=(t[1]+r[1])/2;if(n===0){let n=s[9];e.moveTo((n[0]+t[0])/2,(n[1]+t[1])/2)}e.quadraticCurveTo(t[0],t[1],i,a)}),e.closePath()}var tn={octopus(e,t,n,r,i,a){e.translate(t,n),e.rotate(i),e.fillStyle=`#8A2A49`,q(e,0,0,r,.22,a,.82),e.fill(),e.shadowColor=`transparent`,e.fillStyle=`#FCE6DD`,q(e,0,-r*.06,r*.78,.18,a,.76),e.fill(),e.fillStyle=`rgba(232,160,160,.45)`,q(e,r*.1,0,r*.4,.4,a,.6),e.fill();for(let t=-1;t<=1;t++)e.fillStyle=`#F3B5B3`,e.beginPath(),e.arc(t*r*.46,r*.72-Math.abs(t)*r*.14,r*.2,0,7),e.fill(),e.fillStyle=`#A63F5C`,e.beginPath(),e.arc(t*r*.46,r*.74-Math.abs(t)*r*.14,r*.09,0,7),e.fill()},cheese(e,t,n,r,i,a){e.translate(t,n),e.rotate(i),e.fillStyle=`#F9A91C`,q(e,0,0,r,.5,a,.72),e.fill(),e.shadowColor=`transparent`,e.fillStyle=`#FFC93F`,q(e,-r*.03,-r*.05,r*.84,.45,a,.68),e.fill(),e.fillStyle=`rgba(255,247,205,.85)`,e.beginPath(),e.ellipse(-r*.3,-r*.24,r*.26,r*.07,-.4,0,7),e.fill()},crab(e,t,n,r,i){e.translate(t,n),e.rotate(i),e.fillStyle=`#FFF1E8`,e.beginPath(),e.roundRect(-r,-r*.42,r*2,r*.84,r*.22),e.fill(),e.shadowColor=`transparent`,e.fillStyle=`#E2382C`,e.beginPath(),e.roundRect(-r,-r*.42,r*2,r*.32,[r*.22,r*.22,r*.05,r*.05]),e.fill(),e.strokeStyle=`rgba(226,120,100,.5)`,e.lineWidth=.012;for(let t=0;t<4;t++){let n=r*(.02+t*.1);e.beginPath(),e.moveTo(-r*.86,n),e.quadraticCurveTo(0,n+r*.05,r*.86,n),e.stroke()}},mushroom(e,t,n,r,i){e.translate(t,n),e.rotate(i),e.fillStyle=`#E6CBA3`,e.strokeStyle=`#7B4C2A`,e.lineWidth=r*.13,e.lineJoin=`round`,e.beginPath(),e.moveTo(-r,r*.1),e.bezierCurveTo(-r,-r*.95,r,-r*.95,r,r*.1),e.quadraticCurveTo(r*.6,r*.3,r*.28,r*.14),e.lineTo(r*.24,r*.8),e.quadraticCurveTo(0,r*.95,-r*.24,r*.8),e.lineTo(-r*.28,r*.14),e.quadraticCurveTo(-r*.6,r*.3,-r,r*.1),e.closePath(),e.stroke(),e.shadowColor=`transparent`,e.fill(),e.fillStyle=`rgba(123,76,42,.4)`,e.beginPath(),e.ellipse(0,-r*.02,r*.62,r*.08,0,0,7),e.fill()},corn(e,t,n,r,i){e.translate(t,n),e.rotate(i),e.fillStyle=`#FFC71F`,e.beginPath(),e.moveTo(0,r),e.bezierCurveTo(-r*1.1,r*.4,-r*.9,-r,0,-r*.9),e.bezierCurveTo(r*.9,-r,r*1.1,r*.4,0,r),e.fill(),e.shadowColor=`transparent`,e.fillStyle=`rgba(255,248,190,.9)`,e.beginPath(),e.ellipse(-r*.25,-r*.35,r*.2,r*.32,.4,0,7),e.fill()}},nn={original:[[`octopus`,-.3,.02,.37,-.4],[`octopus`,.36,.24,.3,.7],[`octopus`,.2,-.42,.24,2.4]],chizuyaki:[[`cheese`,-.02,.1,.66,.2],[`cheese`,.26,-.46,.24,-.4],[`cheese`,-.46,-.36,.18,.8]],kaniyaki:[[`crab`,-.16,-.32,.4,-.35],[`crab`,.14,.12,.44,.22],[`crab`,-.2,.48,.32,-.2]],veggieyaki:[[`mushroom`,-.32,-.16,.34,-.4],[`mushroom`,.36,.16,.32,.5],[`mushroom`,-.14,.5,.22,2.6],[`corn`,.12,-.5,.13,.3],[`corn`,.36,-.38,.13,1.3],[`corn`,.02,.1,.13,2.2],[`corn`,-.52,.34,.13,.8],[`corn`,.22,.58,.12,3.4],[`corn`,.02,-.26,.11,4.2]],loaded:[[`cheese`,.02,.08,.58,.4],[`octopus`,-.36,-.18,.3,-.5],[`crab`,.26,-.36,.33,.35],[`mushroom`,.4,.22,.26,.6],[`octopus`,-.12,.48,.22,.4],[`corn`,-.02,-.02,.11,.3],[`corn`,-.5,.28,.11,1.6],[`corn`,.2,.58,.1,2.6],[`corn`,-.14,-.58,.11,.9]]};function rn(e,t){let n=e.width,r=e.getContext(`2d`),i=en(t.charCodeAt(0)*31+t.length);r.setTransform(1,0,0,1,0,0),r.clearRect(0,0,n,n),r.save(),r.translate(n/2,n/2),r.scale(n/2,n/2),r.fillStyle=`#9A4C16`,r.fillRect(-1,-1,2,2),r.fillStyle=`#D9872F`,q(r,0,0,.91,.03,i),r.fill();let a=r.createRadialGradient(0,0,.1,0,0,.86);a.addColorStop(0,`#FDE6B0`),a.addColorStop(.75,`#F8D084`),a.addColorStop(1,`#E5A244`),r.fillStyle=a,q(r,0,0,.85,.05,i),r.fill();for(let e=0;e<90;e++){let e=i()*7,t=Math.sqrt(i())*.8;r.fillStyle=i()>.4?`rgba(217,150,70,.28)`:`rgba(255,255,245,.55)`,r.beginPath(),r.ellipse(Math.cos(e)*t,Math.sin(e)*t,.012+i()*.03,.01+i()*.018,e,0,7),r.fill()}for(let[e,a,o,s,c]of nn[t])r.save(),r.shadowColor=`rgba(96,40,4,.75)`,r.shadowBlur=n*.02,r.shadowOffsetY=n*.008,tn[e](r,a,o,s*1.18,c,i),r.restore();r.lineCap=`round`;for(let e=0;e<13;e++){let e=i()*7,t=.18+i()*.52,n=Math.cos(e)*t,a=Math.sin(e)*t,o=i()*7,s=.09+i()*.08;r.strokeStyle=i()>.4?`#D3173A`:`#F04A62`,r.lineWidth=.042,r.beginPath(),r.moveTo(n-Math.cos(o)*s,a-Math.sin(o)*s),r.quadraticCurveTo(n+Math.sin(o)*.06,a-Math.cos(o)*.06,n+Math.cos(o)*s,a+Math.sin(o)*s),r.stroke()}r.restore()}var an=`modulepreload`,on=function(e,t){return new URL(e,t).href},sn={},cn={},ln=function(e){return e.pathname.endsWith(`.css`)},un=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},dn=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=on(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=ln(i);return un(sn,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?cn[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:an,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete cn[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(cn[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},J={filling:`original`,mayo:`classic`,toppings:[`bonito`,`aonori`],size:6,qty:1,dips:{},drink:`none`,drinkSize:`16 oz`,note:``},er=null,Y=!1,X=(e,t)=>e.find(e=>e.id===t);function tr(e,t){let n=e.toUpperCase()===`#FFF4D2`,r=n?`#5A3D1C`:`rgba(30,23,24,.72)`,i=n?`#D61F3A`:`#FFF4D2`,a=t===`spicy`?`#9B1418`:t===`sesame`?`#4A2C16`:t===`garlic`?`#7E5710`:t===`mild`?`#A44820`:`#D61F3A`;return`<svg class="bottle-svg" viewBox="0 0 48 76" width="44" height="70" aria-hidden="true">
    <path d="M21 5 L27 5 L26 17 L22 17 Z" fill="${a}" stroke="${r}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="17" y="16" width="14" height="7" rx="2.5" fill="${a}" stroke="${r}" stroke-width="1.6"/>
    <path d="M16 23 L32 23 Q37 26 37 33 L37 64 Q37 71 30 71 L18 71 Q11 71 11 64 L11 33 Q11 26 16 23 Z" fill="${e}" stroke="${r}" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="13" y="42" width="22" height="12" rx="3" fill="${i}" opacity=".9"/>
    <rect x="17" y="46" width="14" height="4" rx="2" fill="${n?`#FFF4D2`:`#1E1718`}" opacity=".65"/>
    <path d="M16 29 Q14.5 34 15 40" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55" fill="none"/>
    <path d="M15.5 58 L15.5 64" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".4" fill="none"/>
  </svg>`}function nr(){let e=X(ae,J.filling),t=J.toppings.map(e=>X(k,e).name.replace(`+ `,``)),n=A.filter(e=>J.dips[e.id]).map(e=>`${J.dips[e.id]} ${e.name}`),r=[X(O,J.mayo).name,t.length?t.join(`, `):`No extra toppings`,n.length&&`Dipping cups: ${n.join(`, `)}`,J.drink!==`none`&&`Drink: ${X(M,J.drink).name} (${J.drinkSize})`,J.note.trim()&&`Note: ${J.note.trim()}`].filter(Boolean).join(`. `);return{name:`${e.name}, ${J.size} pcs`,detail:r,key:`box:${e.id}:${J.size}:${r}`,qty:J.qty}}var Z=(e,t,n,r,i)=>`
  <label class="${i}" id="${n}-label"><input type="radio" name="${e}" value="${t}">${r}</label>`;function rr(){return`
  <fieldset><legend>Start from a favorite</legend>
    <div class="chips">${N.map(e=>`<button class="chip" type="button" id="preset-${e.id}" data-preset="${e.id}" aria-pressed="false">${e.name}</button>`).join(``)}</div>
  </fieldset>
  <fieldset><legend>Filling</legend>
    <div class="fills">${ae.map(e=>Z(`filling`,e.id,`fill-${e.id}`,`<canvas class="fill-art" data-fill="${e.id}" width="128" height="128" aria-hidden="true"></canvas><span><b>${e.name}</b><small>${e.tag}</small></span>`,`fill`)).join(``)}</div>
  </fieldset>
  <fieldset><legend>Sauce</legend>
    <div class="mayos">${O.map(e=>Z(`mayo`,e.id,`mayo-${e.id}`,`${tr(e.color,e.id)}<span>${e.short}</span>`,`mayo`)).join(``)}</div>
    <p class="hint">All sauces are made in-house from scratch — drizzled over our dark, sweet-savory Osaka glaze.</p>
  </fieldset>
  <fieldset><legend>On top</legend>
    <div class="chips">${k.map(e=>`<label class="chip" id="top-${e.id}-label"><input type="checkbox" name="topping" value="${e.id}">${e.name}</label>`).join(``)}</div>
    <p class="hint" id="top-note" aria-live="polite"></p>
  </fieldset>
  <fieldset><legend>Box size</legend>
    <div class="sizes">${oe.map(e=>Z(`size`,e,`size-${e}`,`<b>${e}</b><span>${e===32?`Party Pack`:`pcs`}</span>`,`size`)).join(``)}</div>
  </fieldset>
  <fieldset><legend>Extra dipping cups</legend>
    <div class="dips">${A.map(e=>`
      <div class="dip"><i style="--c:${e.color}"></i><span>${e.name}</span>
        <div class="step"><button type="button" data-dip="${e.id}" data-by="-1" aria-label="One less ${e.name} cup">−</button><output id="dip-${e.id}">0</output><button type="button" data-dip="${e.id}" data-by="1" aria-label="One more ${e.name} cup">+</button></div>
      </div>`).join(``)}</div>
  </fieldset>
  <fieldset><legend>Add a drink</legend>
    <div class="chips">
      ${Z(`drink`,`none`,`drink-none`,`No Drink`,`chip`)}
      ${M.map(e=>Z(`drink`,e.id,`drink-${e.id}`,e.name,`chip`)).join(``)}
    </div>
    <div class="drink-sizes" id="drink-size-row" hidden>
      <span class="ds-label">Size:</span>
      <div class="chips">${j.map(e=>Z(`drinkSize`,e,`ds-${e.replace(/\s+/g,``)}`,e,`chip chip-sm`)).join(``)}</div>
    </div>
  </fieldset>
  <div class="note-wrap">
    <label class="field"><span>Kitchen note (or Half &amp; Half request)</span>
      <input type="text" id="box-note" maxlength="140" placeholder="Allergies, extra ginger, or Half Original / Half Chizuyaki"></label>
    <p class="hint">Half &amp; half pricing varies depending on which two fillings you mix — Chef Lineth will confirm your exact price when you order.</p>
  </div>
  <div class="deck">
    <div class="deck-sum"><p id="box-summary" aria-live="polite"></p>
      <div class="step"><button type="button" data-qty="-1" aria-label="One less box">−</button><output id="box-qty">1</output><button type="button" data-qty="1" aria-label="One more box">+</button></div>
    </div>
    <div class="deck-act">
      <button class="btn btn-main" type="submit" id="add-box">Add to order bag</button>
      <button class="btn btn-line" type="button" id="add-box-quote">Add to catering quote</button>
    </div>
  </div>`}function ir({set:e}){return e.filling===J.filling&&e.mayo===J.mayo&&e.size===J.size&&e.toppings.length===J.toppings.length&&e.toppings.every(e=>J.toppings.includes(e))}function ar(){let n=e(`#panel`),r=(e,r)=>{t(`input[name="${e}"]`,n).forEach(e=>{e.checked=e.value===String(r)})};r(`filling`,J.filling),r(`mayo`,J.mayo),r(`size`,J.size),r(`drink`,J.drink),r(`drinkSize`,J.drinkSize),t(`input[name="topping"]`,n).forEach(e=>{e.checked=J.toppings.includes(e.value)}),A.forEach(t=>{e(`#dip-${t.id}`).textContent=J.dips[t.id]||0}),e(`#box-qty`).textContent=J.qty,e(`#drink-size-row`).hidden=J.drink===`none`,N.forEach(t=>e(`#preset-${t.id}`).setAttribute(`aria-pressed`,ir(t)));let i=X(ae,J.filling),a=J.toppings.includes(`bonito`);e(`#top-note`).textContent=J.filling===`veggieyaki`?`${a?`Bonito is fish, so take it off for vegetarian. `:``}Strictly vegetarian? Confirm the dashi batter and glaze with the kitchen.`:!i.seafood&&a?`Bonito is fish. Take it off if you want no seafood.`:``,e(`#stage-hint`)?.toggleAttribute(`hidden`,Y),e(`#inside-note`).textContent=Y?`Inside: ${i.inside.charAt(0).toLowerCase()}${i.inside.slice(1)}.`:``;let o=nr();e(`#box-summary`).innerHTML=`<b></b><span></span>`,e(`#box-summary b`).textContent=o.name,e(`#box-summary span`).textContent=o.detail,e(`#stage-canvas`).setAttribute(`aria-label`,`3D preview: ${o.name}. ${o.detail}`),er?.set(J)}var Q={qty:3,cheese:!1,cilantro:!0,onions:!0,lime:!0,consomme:!0};function or(){let e=Q.cheese?`With Melted Cheese (Extra — Quesabirria)`:`No Cheese (Classic Birria)`,t=[Q.cilantro&&`Cilantro`,Q.onions&&`Onions`,Q.lime&&`Fresh Lime (Squeezed)`,Q.consomme&&`Hot Consommé Sauce`].filter(Boolean),n=`${Q.cheese?`Hachi Quesabirria Tacos`:`Hachi Birria Tacos`}, ${Q.qty} ${Q.qty===1?`pc`:`pcs`}`,r=[`Halal & GF · Corn tortillas`,e,t.length?t.join(`, `):`No extra toppings`].join(`. `);return{key:`birria:${Q.qty}:${Q.cheese}:${Q.cilantro}:${Q.onions}:${Q.lime}:${Q.consomme}`,name:n,detail:r,qty:1}}var sr={},cr=e=>{if(e.type===`birria-builder`)return`
  <article class="dish dish-full bb-card" id="birria-builder" aria-labelledby="bb-title">
    <div class="bb-visual">
      <div class="ph"><img src="./assets/images/photos-vibrant/menu-quesabirria.jpg" alt="Slow-braised Halal beef birria tacos on corn tortillas with melted cheese, onion, cilantro, and lime" loading="lazy" width="1080" height="1080"></div>
      <div class="bb-overlay-pills" id="bb-pills" aria-hidden="true"></div>
      <div class="bb-props">
        <button class="bb-prop" type="button" id="bb-lime-btn" aria-pressed="true">
          <svg class="bb-svg-lime" viewBox="0 0 64 56" width="52" height="46" aria-hidden="true">
    <path d="M8 22 C8 44, 56 44, 56 22 Z" fill="#2F7D2E" stroke="#184718" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M12 23 C12 39, 52 39, 52 23 Z" fill="#C9E85B"/>
    <g stroke="#2F7D2E" stroke-width="1.8" opacity=".65">
      <line x1="32" y1="23" x2="20" y2="33"/>
      <line x1="32" y1="23" x2="32" y2="37"/>
      <line x1="32" y1="23" x2="44" y2="33"/>
    </g>
    <path d="M8 22 Q32 16 56 22" fill="none" stroke="#E4F59B" stroke-width="2.5" stroke-linecap="round"/>
    <g class="bb-drops" fill="#DDF556">
      <circle cx="24" cy="48" r="2.6"/>
      <circle cx="33" cy="52" r="3"/>
      <circle cx="42" cy="47" r="2.2"/>
    </g>
  </svg>
          <span class="bb-prop-txt"><b>Fresh Lime</b><small id="bb-lime-state">Squeezed!</small></span>
        </button>
        <button class="bb-prop" type="button" id="bb-consomme-btn" aria-pressed="true">
          <svg class="bb-svg-soup" viewBox="0 0 64 60" width="50" height="46" aria-hidden="true">
    <g class="bb-steam" fill="none" stroke="#FFF4D2" stroke-width="2.4" stroke-linecap="round" opacity=".82">
      <path d="M22 18 Q18 11 23 5"/>
      <path d="M32 16 Q36 9 31 3"/>
      <path d="M42 18 Q39 11 44 6"/>
    </g>
    <path d="M12 26 L17 50 Q18 54 22 54 L42 54 Q46 54 47 50 L52 26 Z" fill="#FFF4D2" stroke="#5A1510" stroke-width="2"/>
    <ellipse cx="32" cy="26" rx="20" ry="6.5" fill="#9E1E12" stroke="#5A1510" stroke-width="2"/>
    <ellipse cx="32" cy="26" rx="14" ry="4" fill="#C9331B"/>
    <ellipse class="bb-ripple" cx="32" cy="26" rx="9" ry="2.4" fill="none" stroke="#FFC52E" stroke-width="1.5"/>
    <circle cx="26" cy="25" r="1.4" fill="#FFC52E" opacity=".85"/>
    <circle cx="38" cy="27" r="1.1" fill="#FFC52E" opacity=".75"/>
  </svg>
          <span class="bb-prop-txt"><b>Consommé</b><small id="bb-consomme-state">Hot for dipping</small></span>
        </button>
      </div>
    </div>
    <form class="bb-form" id="bb-form" autocomplete="off">
      <div class="bb-head">
        <p class="meta">Halal · Gluten-Free · Griddled Corn Tortillas</p>
        <h3 id="bb-title">Build Your Birria Tacos</h3>
        <p>Slow-braised Halal beef tucked into golden corn tortillas. Pick 1 to 10 tacos — cheese is optional as an extra.</p>
      </div>
      <fieldset>
        <legend>How many pieces? <span class="bb-max">(1–10 max)</span></legend>
        <div class="bb-counts" role="group" aria-label="Number of birria tacos">
          ${Array.from({length:10},(e,t)=>t+1).map(e=>`
            <button class="bb-num" type="button" data-bb-qty="${e}" aria-pressed="${e===Q.qty}">${e}</button>
          `).join(``)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Cheese</legend>
        <div class="chips bb-chips">
          <label class="chip"><input type="radio" name="bb-cheese" value="no">No Cheese</label>
          <label class="chip"><input type="radio" name="bb-cheese" value="yes">+ Cheese (Extra)</label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Fresh Toppings</legend>
        <div class="chips bb-chips">
          <label class="chip"><input type="checkbox" name="bb-cilantro" value="1">Cilantro</label>
          <label class="chip"><input type="checkbox" name="bb-onions" value="1">Onions</label>
        </div>
      </fieldset>
      <div class="bb-sum-box">
        <p class="bb-summary" id="bb-summary" aria-live="polite"></p>
        <div class="row">
          <button class="btn btn-main" type="submit" id="bb-add-bag">Add to order bag</button>
          <button class="btn btn-line" type="button" id="bb-add-quote">Add to catering quote</button>
        </div>
      </div>
    </form>
  </article>`;if(e.buildLink)return`
    <article class="dish dish-${e.span||`lead-tako`}" id="dish-${e.id}">
      <div class="ph"><img src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="1080"></div>
      <div class="dish-text">
        <p class="meta">${e.meta}</p>
        <h3>${e.name}</h3>
        <p>${e.desc}</p>
        <a class="btn btn-dark" href="${e.buildLink}">Build your box ↑</a>
      </div>
    </article>`;let t=sr[e.id]||`16 oz`;return`
  <article class="dish ${e.span?`dish-${e.span}`:``}" id="dish-${e.id}">
    <div class="ph"><img class="${e.tight?`tight`:``}" src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="1080"></div>
    <div class="dish-text">
      <h3>${e.name}</h3>
      <p>${e.desc}</p>
      <p class="meta" data-meta="${e.id}">${e.drink?`Iced · ${t}`:e.meta}</p>
      ${e.drink?`
        <div class="card-sizes" role="group" aria-label="${e.name} size">
          ${j.map(n=>`<button type="button" class="sz-pill" data-drink-id="${e.id}" data-size="${n}" aria-pressed="${n===t}">${n}</button>`).join(``)}
        </div>
      `:``}
      <button class="btn btn-dark btn-sm" type="button" data-bag="${e.bag}" ${e.drink?`data-drink-card="${e.id}"`:``} aria-label="Add ${e.name} to bag">Add to bag</button>
    </div>
  </article>`},lr=e=>`
  <article class="vcard" id="vault-${e.id}">
    <div class="ph"><img class="${e.tight?`tight`:``}" src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="1080"></div>
    <div class="vcard-text">
      <h3>${e.name}</h3>
      <p>${e.desc}</p>
      <button class="btn btn-dark btn-sm" type="button" data-vault="${e.id}" aria-label="Add ${e.name} to quote">Add to quote</button>
    </div>
  </article>`;function ur(n){let r=0;F.forEach(t=>{let i=t.type===`birria-builder`?e(`#birria-builder`):e(`#dish-${t.id}`);if(!i)return;let a=n===`all`||t.diet.includes(n);i.hidden=!a,a&&r++}),e(`#dishes`).classList.toggle(`is-filtered`,n!==`all`),t(`#filters button`).forEach(e=>e.setAttribute(`aria-pressed`,e.dataset.filter===n)),e(`#dish-count`).textContent=n===`all`?`All ${r} menu highlights`:`${r} of ${F.length} menu highlights`,e(`#diet-note`).textContent={halalgf:`Our Halal and gluten-free dish is the Birria & Quesabirria tacos on corn tortillas. Takoyaki batter contains wheat.`,veg:`Order Veggieyaki with no bonito. The batter and glaze may contain dashi, so confirm with the kitchen if you are strictly vegetarian.`,noseafood:`Chizuyaki and Veggieyaki have no seafood filling. Skip the bonito, and ask us about dashi and shared pans if you have an allergy.`}[n]||`Allergies or a strict diet? Tell us when you order. Takoyaki is cooked on shared cast-iron pans.`}function dr(){let t=e(`#snow`),r=e(`#truck`),i=t.getContext(`2d`),a=0,o=0,s=[];new ResizeObserver(()=>{a=t.width=r.clientWidth,o=t.height=r.clientHeight,s=Array.from({length:Math.min(260,Math.round(a*o/9e3))},()=>({x:Math.random()*a,y:Math.random()*o,r:.6+Math.random()**3*3,p:Math.random()*7})),n&&c(0,0)}).observe(r);function c(e,t){i.clearRect(0,0,a,o),i.fillStyle=`#FFF4D2`;for(let n of s)n.y+=e*(14+n.r*16),n.x+=e*(Math.sin(t*.5+n.p)*9-6),n.y>o&&(n.y=-4),n.x<-4&&(n.x=a+4),i.globalAlpha=.18+n.r*.12,i.beginPath(),i.arc(n.x,n.y,n.r,0,7),i.fill()}n||u(r,c)}var $={guests:60,service:`truck`,addons:[]},ei=250,ti=()=>$.guests>=ei?`${ei}+`:String($.guests),ni=e=>e.toLocaleString(`en-CA`);function ri(){let e=$.guests*5,t=Math.ceil(e/32),n=[];return $.service===`packs`?n.push(`${t} Party Packs of 32 (${ni(t*32)} pieces)`):n.push(`Onsite truck, about ${ni(e)} pieces cooked fresh`),$.service===`truck-drinks`&&n.push(`About ${$.guests} Cloud Drinks, one per guest`),$.addons.forEach(e=>{(e!==`drinks`||$.service!==`truck-drinks`)&&n.push(le.find(t=>t.id===e).name)}),{pieces:e,packs:t,lines:n}}function ii({pieces:t,packs:n}){let r=e(`#tray-canvas`),i=r.clientWidth,a=r.clientHeight;if(!i||!a)return;let o=Math.min(devicePixelRatio||1,2);r.width=i*o,r.height=a*o;let s=r.getContext(`2d`);s.scale(o,o);let c={tw:0,cols:1};for(let e=1;e<=12;e++){let t=Math.ceil(n/e),r=Math.min((i-(e-1)*8)/e,(a-(t-1)*8)/t*1.9,250);r>c.tw&&(c={tw:r,cols:e})}let{tw:l,cols:u}=c,d=l/1.9,f=0;for(let e=0;e<n;e++){let n=e%u*(l+8),r=Math.floor(e/u)*(d+8);s.fillStyle=`#D9B27A`,s.beginPath(),s.roundRect(n,r,l,d,l*.05),s.fill();let i=l*.94/8;for(let e=0;e<32;e++){let a=n+l*.03+i*(e%8+.5),o=r+d/2+i*(Math.floor(e/8)-1.5);s.globalAlpha=f++<t?1:.28,s.fillStyle=`#A9591C`,s.beginPath(),s.arc(a,o,i*.45,0,7),s.fill(),s.fillStyle=`#3A160A`,s.beginPath(),s.arc(a,o-i*.05,i*.32,0,7),s.fill(),i>7&&(s.strokeStyle=`#FFF0CB`,s.lineWidth=i*.09,s.beginPath(),s.moveTo(a-i*.24,o+i*.06),s.lineTo(a-i*.08,o-i*.2),s.lineTo(a+i*.05,o+i*.1),s.lineTo(a+i*.2,o-i*.16),s.stroke())}s.globalAlpha=1}}function ai(){let t=ri(),n=t.packs*32-t.pieces;e(`#guest-out`).textContent=ti(),e(`#guests`).setAttribute(`aria-valuetext`,`${ti()} guests`),e(`#guests`).style.setProperty(`--p`,`${($.guests-15)/235*100}%`),e(`#piece-out`).textContent=`${ni(t.pieces)} pieces, or ${t.packs} trays of 32${n?` with ${n} to spare`:``}`,e(`#plan-lines`).innerHTML=t.lines.map(e=>`<li>${e}</li>`).join(``)+($.guests>=150?`<li>Big crowd. Tell us your serving window so we can plan the line.</li>`:``),ii(t)}function oi(e){let t=Object.fromEntries(new FormData(e)),n=(e,t)=>t&&t.trim()&&`${e}: ${t.trim()}`;return[`Hi Hachi! I'd like a catering quote.`,n(`Name`,t.name),n(`Contact`,t.contact),n(`Date`,f(t.date)&&`${f(t.date)} (${t.date})`),n(`Location`,t.place),n(`Guests`,t.guests),n(`Setup`,t.setup),W.items.length&&`Menu items:
${W.items.map(e=>`- ${e.qty} x ${e.name}${e.detail?` (${e.detail})`:``}`).join(`
`)}`,n(`Notes`,t.notes),`Could you confirm availability and price? Thank you!`].filter(Boolean).join(`
`)}function si(t,n){e(`#quote-ready`).hidden=!1,e(`#ready-title`).textContent=t,e(`#ready-text`).value=n,ci(),e(`#quote-ready`).scrollIntoView({block:`nearest`}),e(`#ready-title`).focus({preventScroll:!0})}function ci(){let t=e(`#ready-text`).value;e(`#ready-email`).href=`mailto:${D.email}?subject=Catering%20quote%20request&body=${encodeURIComponent(t)}`,e(`#ready-sms`).href=c(t)}async function li(e){e.preventDefault();let t=e.currentTarget;if(t.reportValidity())return si(`Your request is ready. Pick how to send it.`,oi(t))}(function(){let t=e(`#tako-scene`);if(!t)return;let n=new IntersectionObserver(([e])=>{e.isIntersecting&&(n.disconnect(),ie(t))},{rootMargin:`600px`});n.observe(t)})(),function(){let r=e(`#panel`);r.innerHTML=rr(),t(`.fill-art`,r).forEach(e=>rn(e,e.dataset.fill)),r.addEventListener(`change`,e=>{let{name:n,value:i}=e.target;if(n===`topping`)J.toppings=t(`input[name="topping"]:checked`,r).map(e=>e.value);else if(n===`size`)J.size=Number(i);else if([`filling`,`mayo`,`drink`,`drinkSize`].includes(n))J[n]=i;else return;ar()}),e(`#box-note`).addEventListener(`input`,e=>{J.note=e.target.value,ar()}),r.addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(t){if(t.dataset.preset)Object.assign(J,structuredClone(X(N,t.dataset.preset).set));else if(t.dataset.dip)J.dips[t.dataset.dip]=Math.min(12,Math.max(0,(J.dips[t.dataset.dip]||0)+Number(t.dataset.by)));else if(t.dataset.qty)J.qty=Math.min(20,Math.max(1,J.qty+Number(t.dataset.qty)));else return;ar()}}),r.addEventListener(`submit`,e=>{e.preventDefault(),U.add(nr()),K(),o(J.qty>1?`${J.qty} boxes added to your bag`:`Box added to your bag`)}),e(`#add-box-quote`).addEventListener(`click`,()=>{W.add(nr()),o(`Box added to your catering quote`)}),e(`#cutaway`).addEventListener(`click`,e=>{Y=!Y,e.currentTarget.setAttribute(`aria-pressed`,Y),e.currentTarget.textContent=Y?`Close it up`:`Look inside`,er?.setCut(Y),ar()}),ar();let i=new IntersectionObserver(async([t])=>{if(t.isIntersecting){i.disconnect();try{let{createStage:t}=await dn(async()=>{let{createStage:e}=await import(`./stage-2SiV9wIV.js`);return{createStage:e}},[],import.meta.url);(er=t(e(`#stage-canvas`),{reduced:n,state:J,onInteract:()=>e(`#stage-hint`).classList.add(`is-gone`)})).setCut(Y)}catch(t){console.warn(`3D preview unavailable, showing a photo instead.`,t);let n=new Image;n.src=`./assets/images/photos-v3/takoyaki-boat-clean.jpg`,n.alt=`A paper boat of takoyaki, half classic sauce and half spicy sauce`,n.className=`stage-fallback`,e(`#stage-canvas`).replaceWith(n),e(`#cutaway`).hidden=!0,e(`#stage-hint`).remove();let r=document.createElement(`span`);r.id=`stage-canvas`,r.hidden=!0,e(`#stage`).append(r)}}},{rootMargin:`900px`});i.observe(e(`#stage`))}(),function(){let t=I.birria,n=e(`#birria-bag`);n&&n.addEventListener(`click`,()=>{U.add(t),K(),o(`${t.name} added to your bag`)});let r=e(`#birria-quote`);r&&(r.addEventListener(`click`,()=>{W.add(t),o(`${t.name} added to your catering quote`)}),W.subscribe(e=>{let n=e.find(e=>e.key===t.key)?.qty;r.textContent=n?`On your quote (${n})`:`Add to catering quote`}));let i=e(`#birria-scene`);if(!i)return;let a=new IntersectionObserver(([e])=>{e.isIntersecting&&(a.disconnect(),dt(i))},{rootMargin:`700px`});a.observe(i)}(),e(`#filters`).innerHTML=P.map(e=>`<button class="chip" type="button" id="filter-${e.id}" data-filter="${e.id}">${e.name}</button>`).join(``),e(`#dishes`).innerHTML=F.map(cr).join(``),e(`#vault-grid`).innerHTML=R.map(lr).join(``),function(){let n=e(`#bb-form`);if(!n)return;function r(){t(`[data-bb-qty]`,n).forEach(e=>{e.setAttribute(`aria-pressed`,Number(e.dataset.bbQty)===Q.qty)}),t(`input[name="bb-cheese"]`,n).forEach(e=>{e.checked=e.value===`yes`===Q.cheese}),e(`input[name="bb-cilantro"]`,n).checked=Q.cilantro,e(`input[name="bb-onions"]`,n).checked=Q.onions;let r=e(`#bb-lime-btn`);r.setAttribute(`aria-pressed`,Q.lime),r.classList.toggle(`is-active`,Q.lime),e(`#bb-lime-state`).textContent=Q.lime?`Squeezed!`:`Tap to squeeze`;let i=e(`#bb-consomme-btn`);i.setAttribute(`aria-pressed`,Q.consomme),i.classList.toggle(`is-active`,Q.consomme),e(`#bb-consomme-state`).textContent=Q.consomme?`Hot for dipping`:`Tap to add dip`;let a=[`${Q.qty} ${Q.qty===1?`taco`:`tacos`}`,Q.cheese?`+ Cheese`:`No cheese`,Q.cilantro&&`Cilantro`,Q.onions&&`Onions`].filter(Boolean);e(`#bb-pills`).innerHTML=a.map(e=>`<span>${e}</span>`).join(``);let o=or();e(`#bb-summary`).innerHTML=`<b></b><span></span>`,e(`#bb-summary b`).textContent=o.name,e(`#bb-summary span`).textContent=o.detail}n.addEventListener(`click`,e=>{let t=e.target.closest(`[data-bb-qty]`);t&&(Q.qty=Number(t.dataset.bbQty),r())}),n.addEventListener(`change`,e=>{e.target.name===`bb-cheese`&&(Q.cheese=e.target.value===`yes`),e.target.name===`bb-cilantro`&&(Q.cilantro=e.target.checked),e.target.name===`bb-onions`&&(Q.onions=e.target.checked),r()}),e(`#bb-lime-btn`).addEventListener(`click`,()=>{Q.lime=!Q.lime;let t=e(`#bb-lime-btn`);t.classList.remove(`is-squeezing`),t.offsetWidth,Q.lime&&t.classList.add(`is-squeezing`),r()}),e(`#bb-consomme-btn`).addEventListener(`click`,()=>{Q.consomme=!Q.consomme;let t=e(`#bb-consomme-btn`);t.classList.remove(`is-dipping`),t.offsetWidth,Q.consomme&&t.classList.add(`is-dipping`),r()}),n.addEventListener(`submit`,e=>{e.preventDefault();let t=or();U.add(t),K(),o(`${t.name} added to your bag`)}),e(`#bb-add-quote`).addEventListener(`click`,()=>{let e=or();W.add(e),o(`${e.name} added to your catering quote`)}),r()}(),ur(`all`),e(`#filters`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);t&&ur(t.dataset.filter)}),e(`#dishes`).addEventListener(`click`,n=>{let r=n.target.closest(`[data-drink-id]`);if(r){let n=r.dataset.drinkId,i=r.dataset.size;sr[n]=i,t(`[data-drink-id="${n}"]`).forEach(e=>e.setAttribute(`aria-pressed`,e.dataset.size===i));let a=e(`[data-meta="${n}"]`);a&&(a.textContent=`Iced · ${i}`);return}if(n.target.closest(`a[href="#builder"]`)){n.preventDefault(),l(e(`#builder`));return}let i=n.target.closest(`button[data-bag]`);if(!i)return;let a=I[i.dataset.bag];if(a){if(i.dataset.drinkCard){let e=sr[i.dataset.drinkCard]||`16 oz`,t={key:`${a.key}:${e}`,name:`${a.name} (${e})`,detail:`Iced · ${e}`};U.add(t),K(),o(`${t.name} added to your bag`)}else U.add(a),K(),o(`${a.name} added to your bag`)}}),e(`#vault-grid`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(!t)return;let n=R.find(e=>e.id===t.dataset.vault);W.add({key:`vault:${n.id}`,name:n.name}),o(`${n.name} added to your catering quote`)}),W.subscribe(e=>{t(`[data-vault]`).forEach(t=>{let n=e.find(e=>e.key===`vault:${t.dataset.vault}`)?.qty;t.textContent=n?`On your quote (${n})`:`Add to quote`})});var ui=function(){let r=e(`#craft`);e(`#craft-photo`).innerHTML=z.map((e,t)=>`<img src="${e.img}" alt="${e.alt}" width="1080" height="1080" ${t?`loading="lazy"`:``}>`).join(``),e(`#steps`).innerHTML=z.map((e,t)=>`
    <li><button type="button" id="craft-step-${t+1}" data-i="${t}"><i>0${t+1}</i><span>${e.title}</span></button>
      <div class="step-more"><p>${e.text}</p></div></li>`).join(``);let i=t(`#craft-photo img`),a=t(`#steps li`),o=-1,s=()=>r.offsetHeight-innerHeight;function c(){let t=-r.getBoundingClientRect().top/s();{let n=Math.min(z.length-1,Math.max(0,Math.floor(t*z.length)));n!==o&&(o=n,i.forEach((e,t)=>{e.classList.toggle(`is-on`,t===n),e.setAttribute(`aria-hidden`,t!==n)}),a.forEach((t,r)=>{t.classList.toggle(`is-on`,r===n),e(`button`,t).setAttribute(`aria-current`,r===n?`step`:`false`)}))}}return e(`#steps`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(!t)return;let i=r.getBoundingClientRect().top+scrollY+(Number(t.dataset.i)+.5)/z.length*s();scrollTo({top:i,behavior:n?`auto`:`smooth`})}),addEventListener(`scroll`,c,{passive:!0}),addEventListener(`resize`,c),c(),c}();(function(){let t=d(),n=se.stops.filter(e=>e.date>=t).sort((e,t)=>e.date.localeCompare(t.date));e(`#schedule`).innerHTML=`
    ${n.length?`<ul class="stops">${n.map(e=>`
      <li><time datetime="${i(e.date)}">${f(e.date)}</time>
        <div><b>${e.url?`<a href="${i(e.url)}" target="_blank" rel="noopener">${i(e.place)}</a>`:i(e.place)}</b>
        <span>${[e.area&&i(e.area),e.start&&`${p(e.start)}${e.end?` to ${p(e.end)}`:``}`].filter(Boolean).join(`, `)}</span></div></li>`).join(``)}</ul>`:``}
    <ul class="live" data-todo="schedule: add dates to SCHEDULE.stops in src/data.js">${se.live.map(e=>`
      <li><a href="${e.href}" ${e.href[0]===`#`?``:`target="_blank" rel="noopener"`}><b>${e.title}</b><span>${e.text}</span><i aria-hidden="true">${e.href[0]===`#`?`↓`:`↗`}</i></a></li>`).join(``)}</ul>`,e(`#popup-row`).innerHTML=B.map(e=>`
    <figure><div class="ph"><img class="${e.tight?`tight`:``}" src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="900"></div>
      <figcaption><b>${e.title}</b><span>${e.text}</span></figcaption></figure>`).join(``),e(`#review-row`).innerHTML=V.map(e=>`<blockquote><p>“${e.quote}”</p><footer>${e.by}</footer></blockquote>`).join(``);let r=e(`#reviews-fb-link`);r&&(r.href=D.facebookReviews),dr()})(),function(){let t=e(`#pika-fact`),n=e(`#pika-next`),r=e(`#pika-avatar`);if(!t||!n)return;let i=0,a=(e=!1)=>{t.textContent=H[i],e&&r&&(r.classList.remove(`is-hop`),r.offsetWidth,r.classList.add(`is-hop`))},o=()=>{i=(i+1)%H.length,a(!0)};n.addEventListener(`click`,o),r?.addEventListener(`click`,o),a(!1)}(),function(){let n=e(`#estimator`);n.innerHTML=`
    <label class="guests"><span>Guests</span><output id="guest-out" for="guests"></output>
      <input type="range" id="guests" min="15" max="${ei}" step="5" value="${$.guests}"></label>
    <p class="pieces" id="piece-out" aria-live="polite"></p>
    <canvas id="tray-canvas" aria-hidden="true"></canvas>
    <fieldset><legend>Service</legend><div class="chips">${ce.map(e=>`
      <label class="chip" id="service-${e.id}-label"><input type="radio" name="service" value="${e.id}" ${e.id===$.service?`checked`:``}>${e.name}</label>`).join(``)}</div></fieldset>
    <fieldset><legend>Add-ons, if you want them</legend><div class="chips">${le.map(e=>`
      <label class="chip" id="addon-${e.id}-label"><input type="checkbox" name="addon" value="${e.id}">${e.name}</label>`).join(``)}</div></fieldset>
    <div class="plan"><h3>We'd suggest</h3><ul id="plan-lines"></ul>
      <button class="btn btn-dark" type="button" id="use-plan">Use this setup</button></div>`;let r=e(`#quote-form`);r.innerHTML=`
    <h3>Ask for a quote</h3>
    <div class="two">
      <label class="field"><span>Name</span><input name="name" type="text" autocomplete="name" required></label>
      <label class="field"><span>Phone or email</span><input name="contact" type="text" required></label>
      <label class="field"><span>Event date</span><input name="date" type="date" min="${d()}" required></label>
      <label class="field"><span>City or venue</span><input name="place" type="text" placeholder="St. Albert" required></label>
    </div>
    <label class="field"><span>Guests</span><input name="guests" id="q-guests" type="text" inputmode="numeric"></label>
    <label class="field"><span>Setup</span><textarea name="setup" id="q-setup" rows="3" placeholder="Use the planner, or describe what you have in mind"></textarea></label>
    <div class="q-items"><h4>Menu items</h4><ul id="q-list"></ul></div>
    <label class="field"><span>Anything else</span><textarea name="notes" rows="2" placeholder="Serving time, allergies, power on site"></textarea></label>
    <button class="btn btn-main" type="submit" id="quote-submit">Prepare my request</button>
    <div class="ready" id="quote-ready" hidden>
      <h4 id="ready-title" tabindex="-1"></h4>
      <label class="field"><span class="vh">Your request</span><textarea id="ready-text" rows="8"></textarea></label>
      <div class="send">
        <a class="btn btn-dark" id="ready-email" href="mailto:${D.email}">Send by email</a>
        <a class="btn btn-dark" id="ready-sms" href="sms:${D.sms}">Send by text</a>
        <button class="btn btn-dark" type="button" id="ready-copy">Copy request</button>
      </div>
      <p class="hint">Nothing is sent until you do one of these.</p>
    </div>
    <p class="ready" id="quote-sent" role="status" hidden>Request sent. Hachi will reply to the contact you gave.</p>`,n.addEventListener(`submit`,e=>e.preventDefault()),n.addEventListener(`input`,e=>{e.target.id===`guests`&&($.guests=Number(e.target.value)),e.target.name===`service`&&($.service=e.target.value),e.target.name===`addon`&&($.addons=t(`input[name="addon"]:checked`,n).map(e=>e.value)),ai()}),e(`#use-plan`).addEventListener(`click`,()=>{e(`#q-guests`).value=ti(),e(`#q-setup`).value=ri().lines.join(`
`),o(`Setup copied into your quote`),matchMedia(`(max-width: 960px)`).matches&&l(r)}),e(`#q-list`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);t&&(t.dataset.by?W.step(t.dataset.key,Number(t.dataset.by)):W.remove(t.dataset.key))}),W.subscribe(t=>{e(`#q-list`).innerHTML=t.length?t.map(e=>`
      <li><div><b>${i(e.name)}</b>${e.detail?`<small>${i(e.detail)}</small>`:``}
        <button class="link" type="button" data-key="${i(e.key)}" aria-label="Remove ${i(e.name)} from quote">Remove</button></div>
        <div class="step"><button type="button" data-key="${i(e.key)}" data-by="-1" aria-label="One less ${i(e.name)}">−</button><output>${e.qty}</output><button type="button" data-key="${i(e.key)}" data-by="1" aria-label="One more ${i(e.name)}">+</button></div></li>`).join(``):`<li class="q-none">None yet. Add boxes from the builder or dishes from the <a href="#vault">catering vault</a>.</li>`}),r.addEventListener(`submit`,li),e(`#ready-text`).addEventListener(`input`,ci),e(`#ready-copy`).addEventListener(`click`,async()=>{let t=e(`#ready-text`);o(await s(t.value,t)?`Request copied`:`Couldn't copy. Select the text and copy it by hand.`)}),new ResizeObserver(ai).observe(e(`#tray-canvas`)),ai()}(),function(){let t=e(`#bag`);t.innerHTML=`
  <div class="bag-in">
    <header><h2 id="bag-h">Order ahead</h2><button class="link bag-has" type="button" id="bag-clear">Clear bag</button><button class="x" type="button" id="bag-close" aria-label="Close order bag">×</button></header>
    <div class="bag-body" id="bag-body">
      <p class="bag-ahead"><strong>Order ahead:</strong> Same-day pickup isn't always possible. Once Chef Lineth receives your order on Instagram DM, Facebook, or text, she'll reply to confirm when it can be fulfilled.</p>
      <div class="bag-none"><p>Nothing in here yet.</p><p>Build a box, or start with one of these.</p>
        <button class="btn btn-dark" type="button" id="bag-build">Build a box</button></div>
      <ul class="bag-list" id="bag-list"></ul>
      <div class="quick" id="quick-adds">${L.map(e=>`<button class="chip" type="button" data-quick="${e.id}">${e.label}</button>`).join(``)}</div>
      <div class="bag-form bag-has">
        <div class="who">
          <label class="field"><span>Name</span><input type="text" name="name" autocomplete="name"></label>
          <label class="field"><span>Preferred day</span><input type="date" name="day" min="${d()}"></label>
          <label class="field"><span>Preferred time</span><input type="time" name="time"></label>
        </div>
        <label class="field"><span>Special notes</span><input type="text" name="notes" placeholder="Allergies, no bonito, extra ginger, or Half &amp; Half"></label>
        <label class="field"><span>Your message. Edit it however you like.</span><textarea id="bag-message" rows="6"></textarea></label>
        <p class="hint" id="bag-edited" hidden>You've edited this, so bag changes won't update it. <button class="link" type="button" id="bag-rebuild">Rebuild from bag</button></p>
      </div>
    </div>
    <footer class="bag-has">
      <button class="btn btn-main" type="button" id="copy-order">Copy Order for DM / Text</button>
      <div class="send">
        <a class="btn btn-ghost" id="send-ig" href="${D.instagram}" target="_blank" rel="noopener">Instagram DM</a>
        <a class="btn btn-ghost" id="send-fb" href="${D.facebook}" target="_blank" rel="noopener">Facebook</a>
        <a class="btn btn-ghost" id="send-sms" href="sms:${D.sms}">Text 587-990-1391</a>
      </div>
      <p>Instagram and Facebook copy your order first, so just paste it in. Chef Lineth replies with the total and when your order can be fulfilled.</p>
    </footer>
  </div>`,e(`#bag-open`).addEventListener(`click`,K),e(`#bag-pill`).addEventListener(`click`,K),e(`#bag-close`).addEventListener(`click`,()=>t.close()),e(`#bag-build`).addEventListener(`click`,()=>{t.close(),e(`#builder`).scrollIntoView()}),t.addEventListener(`click`,e=>{if(e.target===t)return t.close();let n=e.target.closest(`button`);if(n){if(n.dataset.quick){let e=I[n.dataset.quick],t=[`ube-matcha`,`mango`].includes(n.dataset.quick)?{key:`${e.key}:16 oz`,name:`${e.name} (16 oz)`,detail:`Iced · 16 oz`}:e;U.add(t),o(`${t.name} added`)}n.dataset.remove&&U.remove(n.dataset.remove),n.dataset.key&&U.step(n.dataset.key,Number(n.dataset.by))}}),e(`#bag-clear`).addEventListener(`click`,()=>{de=!1,U.clear(),o(`Bag cleared`)}),e(`#bag-rebuild`).addEventListener(`click`,()=>{de=!1,rt()}),t.addEventListener(`input`,t=>{t.target.id===`bag-message`?(de=!0,e(`#bag-edited`).hidden=!1,nt()):t.target.name in G&&(G[t.target.name]=t.target.value,rt())}),e(`#copy-order`).addEventListener(`click`,at),e(`#send-ig`).addEventListener(`click`,at),e(`#send-fb`).addEventListener(`click`,at),U.subscribe(it);let n=new Set,r=new IntersectionObserver(t=>{t.forEach(e=>e.isIntersecting?n.add(e.target):n.delete(e.target)),e(`#bag-pill`).classList.toggle(`is-away`,n.size>0)});[e(`.hero`),e(`#tako-lift`),e(`.birria-text`),e(`.builder-grid`),e(`#catering`),e(`#footer`)].filter(Boolean).forEach(e=>r.observe(e))}(),async function(){let t=e(`#top`),r=e(`#pane`),i=e(`#fog`),a=e(`.pane-photo`),o=i.getContext(`webgl`,{antialias:!1,alpha:!1});if(!o)return i.remove();try{await a.decode()}catch{return i.remove()}let s=o.createProgram();for(let[e,t]of[[o.VERTEX_SHADER,m],[o.FRAGMENT_SHADER,h]]){let n=o.createShader(e);o.shaderSource(n,t),o.compileShader(n),o.attachShader(s,n)}if(o.linkProgram(s),!o.getProgramParameter(s,o.LINK_STATUS))return console.warn(`Fog shader unavailable, showing the photo instead.`),i.remove();o.useProgram(s),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW);let c=o.getAttribLocation(s,`p`);o.enableVertexAttribArray(c),o.vertexAttribPointer(c,2,o.FLOAT,!1,0,0);let l=e=>o.getUniformLocation(s,e),d=l(`uTime`),f=l(`uRes`),p=l(`uDpr`),g=l(`uReveal`);o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0);let x=(e,t)=>{let n=o.createTexture();o.activeTexture(o.TEXTURE0+e),o.bindTexture(o.TEXTURE_2D,n),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),t&&o.texImage2D(o.TEXTURE_2D,0,o.RGB,o.RGB,o.UNSIGNED_BYTE,t)},ne=l(`uPic`),re=l(`uFocus`);function ie(){x(0,a),x(1,w(a)),o.uniform2f(ne,a.naturalWidth,a.naturalHeight),o.uniform2f(re,.5,a.currentSrc.includes(`craft-3`)?.155:.52)}ie(),a.addEventListener(`load`,ie),x(2),o.uniform1i(l(`uPhoto`),0),o.uniform1i(l(`uBlur`),1),o.uniform1i(l(`uMask`),2);let T=.5,E=()=>{let e=document.createElement(`canvas`);return[e,e.getContext(`2d`)]},[D,ae]=E(),[O,k]=E(),[oe,A]=E(),j=0,M=0,N=[],P=1,F=1,I=+!!n,L=!1,R=[],z=0,se=0,B=0,V=0,H=()=>{let e=Math.max(1,t.offsetHeight*.48);V=Math.min(1,Math.max(0,scrollY/e)),i.dataset.reveal=V.toFixed(2)};addEventListener(`scroll`,H,{passive:!0}),addEventListener(`resize`,H),H();function ce(){let t=r.clientWidth,n=r.clientHeight;if(!t||!n||t===j&&n===M)return;j=t,M=n;let a=Math.min(devicePixelRatio||1,1.75);i.width=Math.round(j*a),i.height=Math.round(M*a),o.viewport(0,0,i.width,i.height),o.uniform2f(f,i.width,i.height),o.uniform1f(p,a);for(let e of[D,O,oe])e.width=Math.ceil(j*T),e.height=Math.ceil(M*T);k.fillStyle=`#000`,k.fillRect(0,0,O.width,O.height);let s=j/M<1.05?[[_,v],[y,_,b]]:[[_,v,y,_,b]];({strokes:N,size:P}=ee(s,j*T,M*T,e(`#bar`).offsetHeight*T)),F=N.reduce((e,t)=>e+S(t),0),R=[],L=!1}function le(){ae.clearRect(0,0,D.width,D.height);let e=F*I;for(let t of N){if(e<=0)break;C(ae,te(t,e),P*.19),e-=S(t)}L=I>=1}function ue(e){if((z+=e)>1.3&&R.length<6){z=0;let[e,t]=N[Math.floor(Math.random()*N.length)].reduce((e,t)=>t[1]>e[1]?t:e);R.push({x:e+(Math.random()-.5)*P*.12,y:t+P*.08,r:1.4+Math.random()*1.6,end:t+P*(.25+Math.random()*.6),p:Math.random()*6})}k.fillStyle=`#fff`,R=R.filter(t=>(t.p+=e*2.4,t.y+=e*(6+26*Math.max(0,Math.sin(t.p))),k.beginPath(),k.arc(t.x,t.y,t.r,0,7),k.fill(),t.y<t.end&&t.y<O.height))}let U=null;r.addEventListener(`pointermove`,e=>{let t=r.getBoundingClientRect(),n=[(e.clientX-t.left)*T,(e.clientY-t.top)*T];U&&C(k,[U,n],Math.min(j,M)*T*.11),U=n}),r.addEventListener(`pointerleave`,()=>{U=null}),r.addEventListener(`pointercancel`,()=>{U=null}),r.addEventListener(`pointerdown`,e=>{e.pointerType!==`mouse`&&(U=null)}),new ResizeObserver(ce).observe(r),ce(),i.classList.add(`is-on`),u(r,(e,t)=>{I<1&&(I=Math.min(1,I+e/2.6),L=!1),L||le(),I>=1&&!n&&ue(e),++se%9==0&&(k.fillStyle=`rgba(0,0,0,.045)`,k.fillRect(0,0,O.width,O.height)),B=n?V:B+(V-B)*Math.min(1,e*8),A.globalCompositeOperation=`source-over`,A.drawImage(O,0,0),A.globalCompositeOperation=`lighten`,A.drawImage(D,0,0),o.activeTexture(o.TEXTURE2),o.texImage2D(o.TEXTURE_2D,0,o.RGB,o.RGB,o.UNSIGNED_BYTE,oe),o.uniform1f(d,n?4:t%1e3),o.uniform1f(g,B),o.drawArrays(o.TRIANGLES,0,3)})}(),window.__jump=ui;var di=e(`#nav-toggle`),ea=t=>{e(`#bar`).classList.toggle(`is-open`,t),di.setAttribute(`aria-expanded`,t)};di.addEventListener(`click`,()=>ea(di.getAttribute(`aria-expanded`)!==`true`)),addEventListener(`keydown`,e=>{e.key===`Escape`&&ea(!1)}),document.addEventListener(`click`,t=>{let n=t.target.closest(`a[href^="#"]`);if(!n)return;let r=e(n.getAttribute(`href`));r&&(t.preventDefault(),ea(!1),l(r),history.replaceState(null,``,n.getAttribute(`href`)),n.classList.contains(`skip`)&&(r.tabIndex=-1,r.focus({preventScroll:!0})))}),e(`#year`).textContent=new Date().getFullYear();export{u as i,M as n,O as r,A as t};