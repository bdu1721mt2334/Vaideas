import{W as N,a as $,P as k,g as ee,L as te,i as oe,D as se,f as ae,j as ne,M as ie}from"./three.module-Bevh6AAp.js";function le(c,Q){const W={alpha:!0,antialias:!0,powerPreference:"low-power"},X=c.getContext("webgl2",W)||c.getContext("webgl",W),r=X?null:c.getContext("2d"),b=X?new N({canvas:c,context:X,...W}):null,H=new $,F=new k(60,1,.1,4);F.position.z=1;const M=document.createElement("canvas");M.width=2048,M.height=1440;const m=M.getContext("2d");m.imageSmoothingQuality="high",m.fillStyle="#090609",m.fillRect(0,0,M.width,M.height);const P=new ee(M);P.flipY=!1,P.generateMipmaps=!1,P.minFilter=te;let T=0,O=!1;const V=Q.map((n,i)=>{const a=new Image;return a.decoding="async",a.onload=()=>{if(O)return;const h=i%4*512,v=Math.floor(i/4)*360,t=Math.max(498/a.width,280/a.height),o=498/t,s=280/t;m.drawImage(a,(a.width-o)/2,(a.height-s)/2,o,s,h+7,v+40,498,280),m.fillStyle="#ffebd5";for(let e=0;e<16;e++)for(const l of[10,331])m.beginPath(),m.roundRect(h+7+e*32,v+l,18,19,3),m.fill();T||(T=requestAnimationFrame(()=>{P.needsUpdate=!0,T=0}))},a.src=n+".webp",a}),u={frames:{value:P},offset:{value:0},stride:{value:5},wash:{value:0},phase:{value:0}},Z=new oe({uniforms:u,side:se,vertexShader:`
     varying vec2 st;
     varying float depth;
     void main(){
       st=uv;
       depth=position.z;
       gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
     }`,fragmentShader:`
     uniform sampler2D frames;
     uniform float offset, stride, wash, phase;
     varying vec2 st;
     varying float depth;
     void main(){
       float u=offset+(st.x-.5)*stride;
       float i=mod(floor(u),16.);
       vec2 tile=vec2(mod(i,4.),floor(i/4.));
       vec2 local=vec2(fract(u),1.-st.y);
       vec3 c=texture2D(frames,(tile+clamp(local,.002,.998))/4.).rgb;
       float l=dot(c,vec3(.299,.587,.114));
       c=mix(c,vec3(l*1.07,l*.37,l*.33),wash*.62);
       c*=.95+depth*1.25;
       float shine=pow(max(0.,cos(st.x*19.+phase+st.y*.24)),14.);
       c+=vec3(1.,.7,.6)*shine*.115;
       float rim=1.-smoothstep(.002,.01,min(st.y,1.-st.y));
       c+=vec3(.68,.27,.17)*rim;
       gl_FragColor=vec4(c,1.);
     }`}),f=110,L=new ae(1,1,f,1),S=L.attributes.position;S.setUsage(ne);const _=new ie(L,Z);_.frustumCulled=!1,H.add(_);let d,p,g;function A(){if(d=c.clientWidth,p=c.clientHeight,!(!d||!p)){if(g=d/p,F.aspect=g,F.fov=360/Math.PI*Math.atan(.5/g),F.updateProjectionMatrix(),r){const n=Math.min(devicePixelRatio,1.45,1660/d);c.width=Math.round(d*n),c.height=Math.round(p*n);return}b.setPixelRatio(Math.min(devicePixelRatio,1.65,2400/d,1600/p)),b.setSize(d,p,!1)}}A();function B(){const n=c.width,i=c.height;r.resetTransform(),r.clearRect(0,0,n,i);const a=s=>{const e=n/(1-S.getZ(s));return[n*.5+S.getX(s)*e,i*.5-S.getY(s)*e]},h=u.stride.value,v=u.offset.value;let t=a(0),o=a(f+1);for(let s=0;s<f;s++){const e=a(s+1),l=a(s+2+f);if(Math.max(t[0],o[0],e[0],l[0])>=0&&Math.min(t[0],o[0],e[0],l[0])<=n){let y=function(w,G,K,q){w=(w+16)%16,r.drawImage(M,(w%4+G)*512,Math.floor(w/4)*360,C*q*512,360,K-I*.5,0,q+I,1)};const Y=v+(s/f-.5)*h,C=h/f,R=(e[0]-t[0]+l[0]-o[0])*.5,x=(e[1]-t[1]+l[1]-o[1])*.5,j=(o[0]-t[0]+l[0]-e[0])*.5,U=(o[1]-t[1]+l[1]-e[1])*.5;r.setTransform(R,x,j,U,t[0]+(e[0]-t[0]-R)*.5,t[1]+(e[1]-t[1]-x)*.5);const I=1.25/Math.max(1,Math.abs(R)),D=Math.floor(Y),E=Y-D,z=Math.min(1,(1-E)/C);y(D,E,0,z),z<1&&y(D+1,0,z,1-z)}t=e,o=l}r.resetTransform(),r.globalCompositeOperation="source-atop",r.fillStyle="rgba(135,12,5,"+u.wash.value*.29+")",r.fillRect(0,0,n,i),r.globalCompositeOperation="source-over"}function J({t:n,reveal:i,exit:a,x:h,y:v,clock:t}){if((!d||!p)&&(A(),!d||!p))return;const o=g<=.95,s=1-i,e=s*Math.min(o?.27:.135,.245/g)+i*Math.min(o?.54:.29,.53/g),l=e*360/512,Y=1.74,C=Math.sin(t*.48)*.48+h*.9+n*3,R=o?.056:.26;for(let x=0;x<=f;x++){const j=(x/f-.5)*Y,U=j*7.2+C,I=Math.sin(U)*(o?.072:.105)+.012*h,D=Math.cos(U)*.47+v*.3,z=(o?.386:.758)*s+.49*i-a*.87-(j-.17*s)*R+Math.sin(j*9+C-1.35)*(o?.009+i*.012:.029+i*.014)+v*(o?.012:.026);for(let y=0;y<2;y++){const w=(.5-y)*l,G=I+w*Math.sin(D);S.setXYZ(x+y*(f+1),j+w*R/g+h*.012,(.5-z)*(1-I)/g+w*Math.cos(D),G)}}S.needsUpdate=!0,u.stride.value=Y/e,u.offset.value=8+(n-.42)*3.75+s*(.52*Math.sin(t*.34)+h*.28),u.phase.value=C*.8+t*.35,u.wash.value=s,r?B():b.render(H,F)}return{render:J,resize:A,dispose(){O=!0,V.forEach(n=>n.onload=null),cancelAnimationFrame(T),L.dispose(),Z.dispose(),P.dispose(),b==null||b.dispose()}}}export{le as makeStrip};
