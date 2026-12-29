/* The world behind the text, in plain WebGL2. It is nearly black, and the typing cursor is its only lamp:
   it lights the words, casts the shadows and glows in the dust.
     const S = Scene(canvas)      null when the browser cannot
     S.write(id, lines)           a trail or a ruler, drawn up to a point
     S.type(id, glyphs)           words that stand in the world, typed up to a point
     S.draw(state)                one frame
   Positions are metres on the surface; in space the planet has a radius of 10. */
(function () {
  'use strict';
  /* ── small maths ── */
  const V = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]), norm: a => V.mul(a, 1 / (V.len(a) || 1)), mix: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
  };
  const M = {
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    persp(fy, asp, n, f, sx = 0, sy = 0) { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, -sx, -sy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    look(e, c, up = [0, 1, 0]) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]), x, y, z }; },
    place(p, yaw = 0, tilt = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), a = Math.cos(tilt), b = Math.sin(tilt); return new Float32Array([c * a, b, -s * a, 0, -c * b, a, s * b, 0, s, 0, c, 0, p[0], p[1], p[2], 1]); }
  };
  /* ── the ground, the same numbers for the mesh, the rocks and whatever stands on it ── */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function ground(x, z) {
    const away = step(2.5, 15, Math.abs(z)), back = step(-9, -34, z);
    let h = (noise(x * .045 + 7, z * .045) - .5) * 3.4 + (noise(x * .16, z * .16 + 3) - .5) * .9;
    h *= .07 + .93 * away;
    h += back * (1 - Math.abs(Math.sin(x * .07 + z * .19 + noise(x * .03, z * .05) * 5))) * 2.2;
    return h + (noise(x * .9, z * .9) - .5) * .05;
  }

  /* ── shaders ── */
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
  const LIGHT = `
  uniform vec3 uCam,uL,uSun,uZen,uHor,uHalo,uWarm;uniform float uLI,uScale,uFog,uDust,uHaloK,uStars,uAmb,uTime;uniform vec4 uRA[3],uRB[3];uniform int uRN;
  uniform vec3 uHot,uGold;
  #define HOT uHot
  #define GOLD uGold
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  uniform sampler2D uNz,uSand;
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/128.,0.).r;}
  /* light on a point from the lamp and from the rows of writing it has left behind */
  vec3 lamp(vec3 p,vec3 n,float sh,float wrap){
    vec3 d=uL-p;float r2=dot(d,d),s2=uScale*uScale;float k=max((dot(n,d)/sqrt(r2+1e-5)+wrap)/(1.+wrap),0.);
    vec3 c=HOT*uLI*k*sh*s2/(r2+.32*s2);
    for(int i=0;i<uRN;i++){vec3 a=uRA[i].xyz,b=uRB[i].xyz-a;float t=clamp(dot(p-a,b)/max(dot(b,b),1e-4),0.,1.);vec3 e=a+b*t-p;float q=dot(e,e);c+=GOLD*uRB[i].w*max((dot(n,e)/sqrt(q+1e-5)+wrap)/(1.+wrap),0.)*s2/(q+.25*s2);}
    return c/(1.+.26*max(c.r,c.g));}
  /* the lamp seen through dusty air */
  vec3 haze(vec3 rd,float t){vec3 o=uL-uCam;float b=dot(o,rd),h=sqrt(max(dot(o,o)-b*b,0.)+.004*uScale*uScale);return mix(HOT,GOLD,.45)*uLI*uDust*uScale*(atan((t-b)/h)+atan(b/h))/h*.0095;}
  vec3 air(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-y*4.2));float s=max(dot(rd,uSun),0.);return c+uHalo*uHaloK*(pow(s,7.)*.55+pow(s,48.)*.7+pow(s,900.)*3.)+uWarm*pow(s,2.)*.25;}
  vec3 far(vec3 rd){float s=max(dot(rd,uSun),0.),q=s*s;return mix(uHor,uZen,.05)+uHalo*uHaloK*q*q*q*s*.55+uWarm*q*.25;}
  vec3 fogged(vec3 c,vec3 rd,float t){return mix(c,far(rd),1.-exp(-t*uFog))+haze(rd,t);}
  `;
  const SHADOW = `uniform sampler2DShadow uSh;uniform mat4 uShM;uniform float uShK;
  float shade(vec3 p){if(uShK<.01)return 1.;vec4 q=uShM*vec4(p,1.);if(q.w<=.02)return 1.;vec3 c=q.xyz/q.w*.5+.5;if(any(lessThan(c.xy,vec2(.004)))||any(greaterThan(c.xy,vec2(.996))))return 1.;
    
#ifdef LEAN
    return mix(1.,texture(uSh,vec3(c.xy,c.z-.0005)),uShK);
#endif
    float s=0.;for(int i=0;i<4;i++)s+=texture(uSh,vec3(c.xy+(vec2(float(i&1),float(i>>1))-.5)*.0017,c.z-.00035));return mix(1.,s*.25,uShK);}`;
  const QUAD = `out vec2 vP;void main(){vP=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(vP,.99999,1.);}`;

  const SRC = {
    sky: [QUAD, LIGHT + `in vec2 vP;out vec4 o;uniform vec3 uX,uY,uZ;uniform vec4 uProj;uniform vec3 uEarth;uniform float uEarthK,uRidge;
    float star(vec3 d,float n){vec3 a=abs(d);vec2 u=a.x>a.y&&a.x>a.z?d.yz/d.x:a.y>a.z?d.xz/d.y:d.xy/d.z;u=u*n+dot(sign(d),vec3(7.,17.,31.));vec2 i=floor(u),f=fract(u)-.5;float h=h21(i);if(h<.86)return 0.;vec2 q=(vec2(h21(i+3.1),h21(i+7.7))-.5)*.7;float m=pow(fract(h*91.7),5.);float b=length(f-q);return (.12+m*1.6)*smoothstep(.05+m*.07,0.,b);}
    void main(){vec3 rd=normalize(uX*(vP.x+uProj.z)*uProj.x+uY*(vP.y+uProj.w)*uProj.y-uZ);vec3 c=air(rd);
      if(uStars>.01&&rd.y>-.02)c+=vec3(1.,.95,.88)*(star(rd,70.)+star(rd.yzx,38.))*uStars*smoothstep(-.02,.25,rd.y);
      if(uEarthK>.01){float e=max(dot(rd,uEarth),0.);c+=vec3(.62,.8,1.)*uEarthK*(pow(e,90000.)*9.+pow(e,2600.)*.16);}
      if(rd.y<.1&&uRidge>.01){float az=atan(rd.x,-rd.z);
      for(int i=0;i<3;i++){float k=float(i),q=az*(3.+k*2.3)+k*9.+uCam.x*(.0016+k*.0022);float r=vn(vec2(q,k))*.6+vn(vec2(q*3.1,k+4.))*.25;r=smoothstep(.28,.62,r)*.7+r*.3;r=(r*(.085-.018*k)-.006*k)*uRidge;float e=smoothstep(r,r-.0016,rd.y);
        vec3 body=mix(air(normalize(vec3(rd.x,.015,rd.z)))*(.8-.17*k),vec3(.05,.03,.035),.26+.16*k);c=mix(c,body*(1.-.25*smoothstep(0.,r+.001,rd.y)*vn(vec2(q*22.,rd.y*260.))),e);}}
      o=vec4(c+haze(rd,220.),1.);}`],
    globe: [QUAD, LIGHT + `in vec2 vP;out vec4 o;uniform vec3 uX,uY,uZ;uniform vec4 uProj;uniform sampler2D uTex,uWords;uniform vec4 uSite[6];uniform vec3 uEarth;uniform float uEarthK,uLod;
    float star(vec3 d,float n){vec3 a=abs(d);vec2 u=a.x>a.y&&a.x>a.z?d.yz/d.x:a.y>a.z?d.xz/d.y:d.xy/d.z;u=u*n+dot(sign(d),vec3(7.,17.,31.));vec2 i=floor(u),f=fract(u)-.5;float h=h21(i);if(h<.8)return 0.;vec2 q=(vec2(h21(i+3.1),h21(i+7.7))-.5)*.7;float m=pow(fract(h*91.7),6.);return (.1+m*1.9)*smoothstep(.04+m*.07,0.,length(f-q));}
    vec2 uvOf(vec3 n){return vec2(atan(n.x,n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159265);}
    vec3 map(vec3 n){vec3 t=textureLod(uTex,uvOf(n),uLod).rgb;return t*t;}
    float words(vec3 n){vec2 u=uvOf(n);vec2 dx=dFdx(u),dy=dFdy(u);if(abs(dx.x)>.5)dx.x-=sign(dx.x);if(abs(dy.x)>.5)dy.x-=sign(dy.x);return textureGrad(uWords,u,dx*.7,dy*.7).r;}
    void main(){vec3 rd=normalize(uX*(vP.x+uProj.z)*uProj.x+uY*(vP.y+uProj.w)*uProj.y-uZ),ro=uCam;vec3 c=vec3(.004,.003,.003);
      c+=mix(vec3(1.,.9,.78),vec3(.78,.88,1.),h21(floor(rd.xy*40.)))*(star(rd,64.)+star(rd.yzx,34.))*.35;
      float e=max(dot(rd,uEarth),0.);c+=vec3(.55,.78,1.)*uEarthK*(pow(e,60000.)*14.+pow(e,1800.)*.3+pow(e,160.)*.03);
      float b=dot(ro,rd),q=dot(ro,ro)-b*b,t=1e3;float rim=sqrt(max(q,0.));
      if(b<0.&&q<100.){t=-b-sqrt(100.-q);vec3 p=ro+rd*t,n=p*.1;vec3 al=map(n);
        vec3 m=n;
        float day=smoothstep(-.12,.5,dot(m,uSun));float wd=words(n);float g0=dot(al,vec3(.5,.35,.15));al*=vec3(1.5,1.1,.9);al=al*.06+wd*mix(al*3.4,vec3(.9,.42,.2)*(.12+g0*2.6),.5);
        c=al*(day*vec3(.42,.3,.22)+vec3(.02,.013,.012))+al*lamp(p,m,1.,.12)*1.1;
        float fr=pow(1.-max(dot(n,-rd),0.),3.5);c+=vec3(.95,.45,.22)*fr*(.02+.13*smoothstep(-.35,.5,dot(n,uSun)));
        for(int i=0;i<6;i++){float a=max(dot(n,uSite[i].xyz),0.);c+=GOLD*uSite[i].w*(smoothstep(.99990,.99996,a)*2.5+pow(a,9000.)*.7);}
      }else{float a=max(1.-(rim-10.)/1.1,0.);if(b<0.&&rim>10.)c+=vec3(.95,.5,.3)*a*a*a*(.015+.11*smoothstep(-.3,.6,dot(normalize(ro+rd*-b),uSun)));}
      o=vec4(c+haze(rd,t),1.);}`],
    land: [`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP;out vec3 vW,vN;void main(){vW=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`,
    LIGHT + SHADOW + `in vec3 vW,vN;out vec4 o;uniform vec4 uTrk;uniform vec3 uTrkB;
    /* .--- .--. .-.. : J, P and L, as Curiosity's wheels press them into the sand */
    float morse(vec2 q){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;int r=int(q.y*3.);int c=int(q.x*4.);int code=r==0?14:(r==1?6:2);float dash=float((code>>c)&1);vec2 f=vec2(fract(q.x*4.)-.5,fract(q.y*3.)-.5);return smoothstep(.06,0.,max(abs(f.x)-mix(.12,.4,dash),abs(f.y)-.24));}
    float track(vec2 p,out float mark){mark=0.;float x=uTrk.x-p.x;if(uTrk.z<.01||x<-.1||x>uTrkB.x)return 0.;float wob=(vn(vec2(p.x*.35,2.))-.5)*.35*smoothstep(.5,6.,x);float v=abs(p.y-uTrk.y-wob)-uTrk.z;float w=uTrk.w*.5;float in1=smoothstep(w*1.15,w*.9,abs(v))*smoothstep(-.1,.05,x)*smoothstep(uTrkB.x,uTrkB.x*.6,x);
      float cl=.5+.5*sin(x*6.2831853/uTrkB.y);mark=in1*(uTrkB.z>.5?morse(vec2(mod(x-.75,1.57)/.62,v/(2.*w)+.5)):0.);return in1*(.72+.28*cl);}
    void main(){vec3 d=vW-uCam;float t=length(d);vec3 rd=d/t;vec2 p=vW.xz;
      vec4 s1=texture(uSand,p/9.),s2=texture(uSand,p.yx/2.3+.37);float calm=smoothstep(.3,.65,vn(p*.31+9.));
      vec2 g=(s1.xy*2.-1.)*mix(.35,1.,calm)*.9+(s2.yx*2.-1.)*.28;float mk,tr=track(p,mk);
      if(uTrk.z>.01&&p.x<uTrk.x+.2&&p.x>uTrk.x-uTrkB.x){float e=.008+t*.0016,m1,m2;float h0=mk*.03-tr*.045;g-=vec2(track(p+vec2(e,0),m1)*-.045+m1*.03-h0,track(p+vec2(0,e),m2)*-.045+m2*.03-h0)/e;}
      vec3 n=normalize(vN);n=normalize(vec3(n.x+g.x,n.y,n.z+g.y));
      float tone=s1.a*.6+s2.a*.4;vec3 al=mix(vec3(.3,.15,.092),vec3(.56,.33,.2),tone);al*=1.-.32*tr;al=mix(al,vec3(.72,.46,.3),mk*.6);
      float sh=shade(vW+n*.004);vec3 c=al*(mix(uHor,uZen,.5+.4*n.y)*uAmb*(.55+.45*n.y)+(uHalo*.5+uWarm)*max(dot(n,uSun),0.)*uAmb*1.6);c+=al*lamp(vW,n,sh,0.);
      vec3 hv=normalize(normalize(uL-vW)-rd);c+=HOT*pow(max(dot(n,hv),0.),40.)*uLI*.05*sh*uScale*uScale/(dot(uL-vW,uL-vW)+.1);
      o=vec4(fogged(c,rd,t),1.);}`],
    mesh: [`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=4)in vec4 iP;layout(location=5)in vec4 iS;uniform mat4 uVP,uM;uniform float uRock;out vec3 vW,vN,vO;out vec4 vC;flat out float vSeed;
      void main(){vec3 p=aP,n=aN;vSeed=0.;vO=aP;vC=aC;if(uRock>.5){float c=cos(iP.w),s=sin(iP.w);p*=iS.xyz;n/=iS.xyz;p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)+iP.xyz;n=normalize(vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s));vSeed=iS.w;}else{p=(uM*vec4(p,1.)).xyz;n=mat3(uM)*n;}vW=p;vN=n;gl_Position=uVP*vec4(p,1.);}`,
    LIGHT + SHADOW + `in vec3 vW,vN,vO;in vec4 vC;flat in float vSeed;out vec4 o;uniform float uRock,uCoat,uAlive;
      void main(){vec3 d=vW-uCam;float t=length(d);vec3 rd=d/t,n=normalize(vN);if(dot(n,rd)>0.)n=-n;vec3 al=vC.rgb*vC.rgb;float mat=vC.a,gl=24.,sp=.12;vec3 em=vec3(0.);
        if(uRock>.5){vec3 q=vW*14.+vSeed*30.,k=vW*47.;float fd=1./(1.+t*t*.05/max(uScale*uScale,.02));float g=vn(q.xy+q.z)*.6+vn(k.xy-k.z)*.4*fd;vec3 bn=vec3(vn(q.yz+q.x),vn(q.zx+q.y),vn(k.xy+q.z))-.5;n=normalize(n+bn*.75);al=mix(vec3(.12,.07,.058),vec3(.3,.18,.125),g)*(.7+.6*vSeed);al=mix(al,vec3(.46,.27,.165),smoothstep(.5,.95,n.y)*.7);sp=.05;}
        else{
          if(mat>5.5){n=normalize(n+(vec3(vn(vO.xy*34.),vn(vO.yz*34.),vn(vO.zx*34.))-.5)*.9);sp=1.3;gl=30.;}
          else if(mat>4.5){sp=.7;gl=20.;}else if(mat>3.5){em=al*4.;}
          else if(mat>2.5){sp=2.5;gl=90.;em=vec3(1.,.8,.5)*uAlive*2.2;}
          else if(mat>1.5){vec2 g=abs(fract(vO.xz*vec2(12.,24.))-.5);float l=smoothstep(.44,.5,max(g.x,g.y));al=mix(al,vec3(.3,.3,.34),l*.5);sp=.9;gl=60.;}
          else if(mat>.5){sp=.8;gl=36.;}
          float up=smoothstep(.1,.95,normalize(vN).y);float spk=vn(vO.xz*26.)*.5+vn(vO.xz*7.)*.5;float cv=clamp(uCoat*(.35+.95*up)*(.6+.8*spk),0.,1.);al=mix(al,vec3(.42,.23,.13),cv);sp*=1.-cv*.85;}
        float sh=uRock>.5?shade(vW+n*.02):shade(vW+n*.012);float ao=uRock>.5?1.:mix(.55,1.,smoothstep(0.,.5,vO.y));
        vec3 c=al*mix(uHor,uZen,.5+.5*n.y)*uAmb*(.6+.4*n.y)*ao+al*lamp(vW,n,sh,.06)+em;
        vec3 l=uL-vW;float r2=dot(l,l),s2=uScale*uScale;vec3 hv=normalize(normalize(l)-rd);c+=mix(vec3(1.),al*2.,.35)*HOT*pow(max(dot(n,hv),0.),gl)*sp*uLI*sh*s2/(r2+.08*s2);
        float rim=pow(1.-max(dot(n,-rd),0.),3.);c+=(uHalo*.6+uHor)*rim*(.35+.65*max(dot(n,uSun),0.))*uAmb*1.2;
        o=vec4(fogged(c,rd,t),1.);}`],
    cast: [`layout(location=0)in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*(uM*vec4(aP,1.));}`, `void main(){}`],
    pen: [`layout(location=0)in vec3 aA;layout(location=1)in vec3 aB;layout(location=2)in vec2 aS;uniform mat4 uVP;uniform vec3 uCam;uniform float uW,uPx;out vec2 vQ;out vec3 vW;flat out vec3 vI;flat out vec2 vS;
      void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)*2-1);vec3 d=aB-aA;float L=max(length(d),1e-5);vec3 u=d/L;vec3 mid=(aA+aB)*.5;float dist=length(uCam-mid);float w=max(uW,uPx*dist);float R=w*7.;vec3 s=normalize(cross(u,uCam-mid));vec3 p=(q.x<.5?aA-u*R:aB+u*R)+s*q.y*R;vQ=vec2(q.x<.5?-R:L+R,q.y*R);vI=vec3(L,w,uW/w);vS=aS;vW=p;gl_Position=uVP*vec4(p,1.);}`,
    `in vec2 vQ;in vec3 vW;flat in vec3 vI;flat in vec2 vS;out vec4 o;uniform float uPen,uCool,uEmber,uSpace,uDim;uniform vec3 uCam,uHot,uGold;
      void main(){float x=clamp(vQ.x,0.,vI.x);float s=mix(vS.x,vS.y,x/vI.x);if(s>uPen){x=vI.x*(uPen-vS.x)/max(vS.y-vS.x,1e-5);if(x<0.)discard;s=uPen;}
        if(uSpace>.5){vec3 rd=normalize(vW-uCam);float b=dot(uCam,rd),q=dot(uCam,uCam)-b*b;if(b<0.&&q<99.&&-b-sqrt(99.-q)<length(vW-uCam)-.05)discard;}
        float d=length(vec2(vQ.x-x,vQ.y))/vI.y;float core=smoothstep(1.15,.55,d),glow=exp(-d*1.1)*.24;float age=(uPen-s)/uCool,hot=exp(-age*5.);
        vec3 warm=mix(mix(uHot,vec3(.9,.82,.7),.35),uGold*.55,uEmber),c=mix(warm,mix(uHot,vec3(1.),.25*core),hot);float k=mix(.95,.4,uEmber)*(1.+hot*1.5)*uDim*mix(.45,1.,vI.z);float a=core+glow*smoothstep(7.,3.,d);o=vec4(c*a*k,1.);}`],
    /* aR: x, y, width, height in the plane; aT: its cell in the atlas; aS: when it is typed */
    type: [`layout(location=0)in vec4 aR;layout(location=1)in vec4 aT;layout(location=2)in float aS;uniform mat4 uVP;uniform vec3 uO,uU,uV,uN;uniform float uPen,uLayer,uFlip;out vec2 vT;out vec3 vW;out float vAge,vY;
      void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vAge=uPen-aS;if(vAge<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}float k=1.+.3*exp(-vAge*2.2);vec2 c=aR.xy+aR.zw*.5,p=c+(q-.5)*aR.zw*k;vT=mix(aT.xy,aT.zw,vec2(q.x,1.-q.y));vY=p.y;if(uFlip>-90.)p.y=2.*uFlip-p.y;vW=uO+uU*p.x+uV*p.y+uN*uLayer;gl_Position=uVP*vec4(vW,1.);}`,
    LIGHT + `in vec2 vT;in vec3 vW;in float vAge,vY;out vec4 o;uniform sampler2D uAt;uniform float uFloor,uCool,uDim,uLayer,uFlip,uGain,uSpace,uFogOn,uEm;
      void main(){float d=texture(uAt,vT).r,w=max(fwidth(d)*.75,.01);if(uFlip>-90.)w=.12;float f=smoothstep(.5-w,.5+w,d);float heat=exp(-vAge/uCool);vec3 cream=mix(vec3(.93,.83,.7),uHot,.25);
        if(uSpace>.5){vec3 rd=normalize(vW-uCam);float b=dot(uCam,rd),q=dot(uCam,uCam)-b*b;if(b<0.&&q<99.&&-b-sqrt(99.-q)<length(vW-uCam)-.05)discard;}
        if(uLayer<-.0001){o=vec4(cream*(uFloor+.25)*.09*f*uDim,f*uDim);return;}
        vec3 l=uL-vW;float s2=uScale*uScale;float lit=uLI*s2/(dot(l,l)+.5*s2);vec3 c=cream*(uFloor+min(lit*uGain,1.1));c=mix(c,uGold*1.25+uHot*.1,min(heat,1.));
        float glow=smoothstep(.02,.5,d);glow=glow*glow*(1.-f)*(.55*heat+.05*uFloor);
        if(uFlip>-90.){float z=.26*exp(-(vY-uFlip)/(uEm*.75));f*=z;glow*=z;}
        if(uFogOn>.5){vec3 v=vW-uCam;float t=length(v);c=c*exp(-t*uFog*.6);}
        o=vec4((c*f+uGold*glow)*uDim,f*uDim);}`],
    castType: [`layout(location=0)in vec4 aR;layout(location=1)in vec4 aT;layout(location=2)in float aS;uniform mat4 uVP;uniform vec3 uO,uU,uV;uniform float uPen;out vec2 vT;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);if(uPen<aS){gl_Position=vec4(2.,2.,2.,1.);return;}vT=mix(aT.xy,aT.zw,vec2(q.x,1.-q.y));vec2 p=aR.xy+q*aR.zw;gl_Position=uVP*vec4(uO+uU*p.x+uV*p.y,1.);}`,
    `in vec2 vT;uniform sampler2D uAt;void main(){if(texture(uAt,vT).r<.5)discard;}`],
    motes: [`layout(location=0)in vec4 aR;uniform mat4 uVP;uniform vec3 uCam,uL,uBox;uniform float uTime,uLI,uScale,uH;out float vB;
      void main(){vec3 p=aR.xyz+vec3(uTime*.012*(aR.w+.4),sin(uTime*.2+aR.w*40.)*.012,uTime*.004);p=(fract(p-uCam/uBox+.5)-.5)*uBox+uCam;gl_Position=uVP*vec4(p,1.);vec3 d=uL-p;float r2=dot(d,d),s2=uScale*uScale;vB=uLI*s2/(r2*3.+.12*s2)*(.3+aR.w);float t=length(p-uCam);vB*=smoothstep(uBox.x*.5,uBox.x*.2,t);gl_PointSize=clamp(uH*.0035*uScale*(.4+aR.w)/max(t,.05),1.,9.);}`,
    `in float vB;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;o=vec4(vec3(1.,.74,.5)*vB*.38*smoothstep(.5,.0,length(q)),1.);}`],
    dots: [`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform mat4 uVP;uniform float uH;out vec4 vC;void main(){gl_Position=uVP*vec4(aP.xyz,1.);vC=aC;gl_PointSize=clamp(aP.w*uH/max(gl_Position.w,.01),1.,420.);}`,
    `in vec4 vC;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float g=max(1.-r,0.);o=vec4(vC.rgb*(vC.a>.5?smoothstep(.22,.1,r)*5.+g*g*g*.55:smoothstep(1.,.2,r)),1.);}`],
    down: [QUAD, `in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform float uCut;void main(){vec2 u=vP*.5+.5;vec3 c=texture(uT,u).rgb*.4;c+=(texture(uT,u+uD).rgb+texture(uT,u-uD).rgb+texture(uT,u+uD*vec2(1,-1)).rgb+texture(uT,u-uD*vec2(1,-1)).rgb)*.15;c=min(c,vec3(24.));if(uCut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCut*.6,uCut*1.8,l);}o=vec4(c,1.);}`],
    up: [QUAD, `in vec2 vP;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform float uK;void main(){vec2 u=vP*.5+.5;vec3 c=texture(uT,u).rgb*4.;c+=(texture(uT,u+vec2(uD.x,0)).rgb+texture(uT,u-vec2(uD.x,0)).rgb+texture(uT,u+vec2(0,uD.y)).rgb+texture(uT,u-vec2(0,uD.y)).rgb)*2.;c+=texture(uT,u+uD).rgb+texture(uT,u-uD).rgb+texture(uT,u+uD*vec2(1,-1)).rgb+texture(uT,u-uD*vec2(1,-1)).rgb;o=vec4(c/16.*uK,1.);}`],
    end: [QUAD, `in vec2 vP;out vec4 o;uniform sampler2D uT,uB;uniform vec4 uScrim;uniform vec3 uVeilC;uniform float uVeil,uSeed,uTall,uGlow;float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
      void main(){vec2 u=vP*.5+.5;vec3 c=texture(uT,u).rgb+texture(uB,u).rgb*uGlow;float s=uScrim.x*(uTall>.5?smoothstep(.62,.3,u.y):smoothstep(.62,.12,u.x));c*=1.-s*.86;c*=1.-uScrim.y*.9;c*=1.-.22*dot(vP,vP)*.5;c=mix(c,uVeilC,uVeil);
        c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(u*917.+uSeed)-.5)*.018;o=vec4(c,1.);}`]
  };

  window.Scene = function (canvas, opt = {}) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); if (!half) return null;
    gl.getExtension('OES_texture_float_linear');
    const P = {};
    for (const k in SRC) {
      const p = gl.createProgram(); [[gl.VERTEX_SHADER, 0], [gl.FRAGMENT_SHADER, 1]].forEach(([t, i]) => { const s = gl.createShader(t); gl.shaderSource(s, (opt.lean ? HEAD + '#define LEAN\n' : HEAD) + SRC[k][i]); gl.compileShader(s); gl.attachShader(p, s); P[k + i] = s; });
      gl.linkProgram(p); P[k] = p;
    }
    for (const k in SRC) {
      if (!gl.getProgramParameter(P[k], gl.LINK_STATUS)) { console.error(k, gl.getProgramInfoLog(P[k]), gl.getShaderInfoLog(P[k + 0]), gl.getShaderInfoLog(P[k + 1])); return null; }
      const u = {}, n = gl.getProgramParameter(P[k], gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P[k], i), nm = a.name.replace('[0]', ''); u[nm] = [gl.getUniformLocation(P[k], a.name), a.type]; } P[k].u = u;
    }
    let now = null;
    const use = k => { now = P[k]; gl.useProgram(now); };
    const set = o => { for (const k in o) { const u = now.u[k]; if (!u) continue; const v = o[k]; switch (u[1]) { case gl.FLOAT: gl.uniform1f(u[0], v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u[0], v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u[0], v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u[0], v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u[0], false, v); break; default: gl.uniform1i(u[0], v); } } };
    const buf = (d, t = gl.ARRAY_BUFFER, h = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, h); return b; };
    const attr = (i, n, stride, off, div = 0, type = gl.FLOAT) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, false, stride, off); if (div) gl.vertexAttribDivisor(i, div); };
    const none = gl.createVertexArray();

    /* ── the land: fine near the road, coarse far from it ── */
    const lean = !!opt.lean, HDR = gl.getExtension('EXT_color_buffer_float') ? [gl.R11F_G11F_B10F, gl.RGB, gl.UNSIGNED_INT_10F_11F_11F_REV] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
    const X0 = -45, X1 = opt.end || 430, land = (() => {
      const zs = []; for (let z = 26; z > -78;) { zs.push(z); z -= (z > 7 ? 1.1 : z > -7 ? .35 : z > -22 ? .8 : 2) * (lean ? 1.5 : 1); }
      const DX = lean ? 1 : .6;
      const nx = Math.round((X1 - X0) / DX), nz = zs.length, v = new Float32Array((nx + 1) * nz * 6), H = new Float32Array((nx + 1) * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = ground(X0 + i * DX, zs[j]);
      for (let j = 0; j < nz; j++) for (let i = 0; i <= nx; i++) {
        const q = j * (nx + 1) + i, a = H[j * (nx + 1) + Math.max(i - 1, 0)], b = H[j * (nx + 1) + Math.min(i + 1, nx)], j0 = Math.max(j - 1, 0), j1 = Math.min(j + 1, nz - 1), n = V.norm([-(b - a) * .5 / DX, 1, -(H[j0 * (nx + 1) + i] - H[j1 * (nx + 1) + i]) / (zs[j0] - zs[j1])]);
        v.set([X0 + i * DX, H[q], zs[j], n[0], n[1], n[2]], q * 6);
      }
      /* one strip of indices for every 40 m, so only the near ones are drawn */
      const W = Math.round(40 / DX), vao = gl.createVertexArray(), parts = [], ix = []; for (let c = 0; c < nx; c += W) { const s = ix.length; for (let i = c; i < Math.min(c + W, nx); i++) for (let j = 0; j < nz - 1; j++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; ix.push(a, b, d, b, e, d); } parts.push([X0 + c * DX, s, ix.length - s]); }
      gl.bindVertexArray(vao); buf(v); attr(0, 3, 24, 0); attr(1, 3, 24, 12); buf(new Uint32Array(ix), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { vao, parts };
    })();

    /* ── rocks ── */
    const rocks = (() => {
      const t = (1 + Math.sqrt(5)) / 2; let vs = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(V.norm), fs = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
      const tri = []; fs.forEach(f => { const [a, b, c] = f.map(i => vs[i]), m = (p, q) => V.norm(V.add(p, q)), d = m(a, b), e = m(b, c), g = m(c, a); tri.push([a, d, g], [d, b, e], [g, e, c], [d, e, g]); });
      const fine = []; tri.forEach(([a, b, c]) => { const m = (p, q) => V.norm(V.add(p, q)), d = m(a, b), e = m(b, c), g = m(c, a); fine.push([a, d, g], [d, b, e], [g, e, c], [d, e, g]); });
      const kinds = [0, 1, 2].map(k => { const dent = p => { let r = .78 + noise(p[0] * 1.6 + k * 9 + 5, p[1] * 1.6 + p[2] * 1.3 + 5) * .5 + (noise(p[0] * 4.2 + k * 5 + 9, p[1] * 4.2 - p[2] * 3.7 + 19) - .5) * .2; [[.6, .5, .3], [-.5, .3, .7], [.1, .9, -.4], [.2, .3, 1], [-.9, .4, -.1]].forEach((cut, q) => { const d = V.dot(p, V.norm(cut)), lim = .62 + ((q + k) % 3) * .07; if (d * r > lim * .82) r = lim * .82 / d; }); return V.mul(p, r); }; const make = list => { const o = []; list.forEach(T => { const q = T.map(dent), n = V.norm(V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0]))); q.forEach((p, i) => { let m = soft(T[i]); if (V.dot(m, n) < 0) m = V.mul(m, -1); o.push(...p, ...V.norm(V.mix(m, n, .35)), .5, .3, .2, 0); }); }); return o; }, soft = p => { const u = V.norm(V.cross(p, [.31, .87, .4])), w = V.cross(p, u), e = .16, P = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => dent(V.norm(V.add(p, V.add(V.mul(u, a * e), V.mul(w, b * e)))))); return V.norm(V.cross(V.sub(P[0], P[2]), V.sub(P[1], P[3]))); }; return [make(tri), make(fine)]; });
      const both = kinds, out = [];
      both.forEach((geo, k) => {
        const I = [], N = lean ? 420 : 650; for (let i = 0; i < N; i++) {
          const a = hash(i * 1.7 + k * 31, 1.3), b = hash(i * 2.3, k * 7 + 2.9), c = hash(i * .77 + 5, k + 8.1), x = X0 + a * (X1 - X0), near = c < .5; let z = near ? (b - .5) * 14 : 8 - b * 62; const s = .025 + Math.pow(hash(i, k + 3.3), 7) * (near ? .42 : 1.5) + (near ? 0 : .05);
          if (opt.stations && opt.stations.some(q => Math.abs(x - q[0]) < q[1] && Math.abs(z) < q[1] * .8 && s > .05) || (opt.stations || []).some(q => Math.abs(x - q[0]) < q[1] * 3 + 1 && z > 0 && s > .035 * q[1] + .02)) continue; if (Math.abs(z) < 1 && s > .16) z += 2.4 * Math.sign(z || 1);
          I.push(x, ground(x, z) - s * .12, z, a * 40, s * (1 + b * .5), s * (.55 + c * .35), s, hash(i, 9));
        }
        (opt.boulders || []).filter((_, i) => i % 3 === k).forEach(([x, z, s, y]) => I.push(x, ground(x, z) - s * .12, z, y || 1, s * 1.15, s * .95, s, .55));
        /* small stones get few faces, big ones many; both in lots of 60 m, so only those in sight are drawn */
        const lots = {}; for (let i = 0; i < I.length; i += 8) { const big = I[i + 6] > .3 ? 1 : 0, c = Math.floor((I[i] - X0) / 60); (lots[big + ':' + c] = lots[big + ':' + c] || []).push(...I.slice(i, i + 8)); }
        for (const key in lots) { const [big, c] = key.split(':').map(Number), o = geo[big], vao = gl.createVertexArray(); gl.bindVertexArray(vao); if (geo.b && geo.b[big]) gl.bindBuffer(gl.ARRAY_BUFFER, geo.b[big]); else (geo.b = geo.b || [])[big] = buf(new Float32Array(o)); attr(0, 3, 40, 0); attr(1, 3, 40, 12); attr(2, 4, 40, 24); buf(new Float32Array(lots[key])); attr(4, 4, 32, 0, 1); attr(5, 4, 32, 16, 1); gl.bindVertexArray(null); out.push({ vao, n: o.length / 10, c: lots[key].length / 8, x: X0 + c * 60 }); }
      });
      return out;
    })();

    /* ── rovers, writing, dust ── */
    const rovers = {};
    const rover = k => rovers[k] || (rovers[k] = (() => { const d = window.ROVERS[k].mesh().data(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); buf(d); attr(0, 3, 40, 0); attr(1, 3, 40, 12); attr(2, 4, 40, 24); gl.bindVertexArray(null); return { vao, n: d.length / 10 }; })());
    /* ── the typeface, as a distance field: sharp at any size, and it knows how to glow ── */
    const CELL = 128, PX = 84, CHARS = opt.chars || '', COLS = 12, at = {}, aw = COLS * CELL, ah = Math.ceil(CHARS.length / COLS) * CELL, atlas = gl.createTexture();
    { const c = document.createElement('canvas'); c.width = c.height = CELL; const x = c.getContext('2d', { willReadFrequently: true }), out = new Uint8Array(aw * ah), INF = 1e10, N = CELL, f = new Float64Array(N), v = new Int16Array(N), z = new Float64Array(N + 1);
      const pass = (g, o, st) => { for (let i = 0; i < N; i++) f[i] = g[o + i * st]; v[0] = 0; z[0] = -INF; z[1] = INF; for (let i = 1, k = 0, s; i < N; i++) { do { const r = v[k]; s = (f[i] - f[r] + i * i - r * r) / (i - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = INF; } for (let i = 0, k = 0; i < N; i++) { while (z[k + 1] < i) k++; const r = v[k]; g[o + i * st] = f[r] + (i - r) * (i - r); } }, edt = g => { for (let i = 0; i < N; i++) pass(g, i, N); for (let i = 0; i < N; i++) pass(g, i * N, 1); };
      x.font = PX + 'px ' + opt.font; x.fillStyle = '#fff'; [...CHARS].forEach((ch, n) => { x.clearRect(0, 0, N, N); x.fillText(ch, 20, 92); const d = x.getImageData(0, 0, N, N).data, A = new Float64Array(N * N), B = new Float64Array(N * N); for (let i = 0; i < N * N; i++) { const a = d[i * 4 + 3] / 255; A[i] = a === 1 ? 0 : a === 0 ? INF : Math.max(0, .5 - a) ** 2; B[i] = a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - .5) ** 2; } edt(A); edt(B); const X = n % COLS * N, Y = Math.floor(n / COLS) * N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = Math.sqrt(A[j * N + i]) - Math.sqrt(B[j * N + i]); out[(Y + j) * aw + X + i] = Math.max(0, Math.min(255, 127.5 - q * 127.5 / 18)); } at[ch] = [X / aw, Y / ah, (X + N) / aw, (Y + N) / ah]; });
      gl.bindTexture(gl.TEXTURE_2D, atlas); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, aw, ah, 0, gl.RED, gl.UNSIGNED_BYTE, out); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    const words = {};
    /* glyphs: [character, x of its left edge, y of its baseline, em, when] */
    const type = (id, g) => { const d = []; g.forEach(([c, x, y, em, s]) => { const t = at[c]; if (!t) return; const k = em / PX; d.push(x - 20 * k, y - (CELL - 92) * k, CELL * k, CELL * k, ...t, s); }); const f = new Float32Array(d), w = words[id]; if (w) { gl.bindBuffer(gl.ARRAY_BUFFER, w.b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW); w.n = d.length / 9; return; } const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = buf(f); attr(0, 4, 36, 0, 1); attr(1, 4, 36, 16, 1); attr(2, 1, 36, 32, 1); gl.bindVertexArray(null); words[id] = { vao, b, n: d.length / 9 }; };
    /* the planet's skin: its place names, row after row, wide enough at every latitude */
    const skin = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, skin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    if (opt.names) { const c = document.createElement('canvas'), sw = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), k = sw / 4096; c.width = sw; c.height = sw / 2; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, sw, sw / 2); x.fillStyle = '#fff'; x.font = 40 * k + 'px ' + opt.font; let n = 0; const ROW = 43 * k; for (let y = ROW * .8; y < sw / 2; y += ROW) { const st = 1 / Math.max(.09, Math.cos((y / (sw / 2) - .5) * Math.PI)); x.save(); x.scale(st, 1); let p = -((n * 137) % 300) * k; while (p * st < sw) { const w = opt.names[n++ % opt.names.length]; x.fillText(w, p, y); p += x.measureText(w).width + 15 * k; } x.restore(); }
      gl.bindTexture(gl.TEXTURE_2D, skin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    /* loose lines that change all the time: the cursor, the blank it holds open */
    const lineV = gl.createVertexArray(); gl.bindVertexArray(lineV); const lineB = buf(new Float32Array(8), gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); attr(0, 3, 32, 0, 1); attr(1, 3, 32, 12, 1); attr(2, 2, 32, 24, 1); gl.bindVertexArray(null);
    const pens = {};
    const write = (id, segs) => { if (pens[id]) { gl.deleteVertexArray(pens[id].vao); gl.deleteBuffer(pens[id].b); } const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = buf(new Float32Array(segs)); attr(0, 3, 32, 0, 1); attr(1, 3, 32, 12, 1); attr(2, 2, 32, 24, 1); gl.bindVertexArray(null); pens[id] = { vao, b, n: segs.length / 8 }; };
    const NM = lean ? 350 : 700, motes = gl.createVertexArray(); gl.bindVertexArray(motes); { const a = new Float32Array(NM * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); buf(a); attr(0, 4, 16, 0); }
    const dots = gl.createVertexArray(); gl.bindVertexArray(dots); const dotB = buf(new Float32Array(8 * 256), gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); attr(0, 4, 32, 0); attr(1, 4, 32, 16); gl.bindVertexArray(null);
    /* the planet's face */
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 95, 65, 255]));
    if (opt.map) { const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (opt.ready) opt.ready(); }; im.src = opt.map; }
    /* shadow map */
    const SM = 1024, shT = gl.createTexture(), shF = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, shT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);

    /* noise and sand, both worked out once, here */
    const tile = (w, ch, fmt, ifmt, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, w, 0, fmt, gl.UNSIGNED_BYTE, data); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; };
    const rnd = new Uint8Array(128 * 128); for (let i = 0; i < rnd.length; i++) rnd[i] = hash(i % 128, Math.floor(i / 128)) * 255; const nzT = tile(128, 1, gl.RED, gl.R8, rnd);
    const sandT = (() => {
      const N = 512, H = new Float32Array(N * N), A = new Float32Array(N * N), out = new Uint8Array(N * N * 4), at = (x, y, P) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => rnd[((b % P + P) % P) * 128 + (a % P + P) % P] / 255; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, q = y * N + x, w = at(u * 7, v * 7, 7) * 2.6 + at(u * 3, v * 3, 3) * 5, rp = Math.pow(.5 + .5 * Math.sin((v * 19 + u * 5) * Math.PI * 2 + w * 2), 1.6); H[q] = rp * .034 + at(u * 63, v * 63, 63) * .018 + at(u * 126, v * 126, 126) * .008; A[q] = at(u * 5, v * 5, 5) * .5 + at(u * 27, v * 27, 27) * .28 + at(u * 120, v * 120, 120) * .22; }
      const e = 9 / N, c = x => Math.max(0, Math.min(255, 127.5 + x * 127.5)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = y * N + x, h = H[q]; out.set([c(-(H[y * N + (x + 1) % N] - h) / e), c(-(H[((y + 1) % N) * N + x] - h) / e), h * 4000, A[q] * 255], q * 4); }
      const t = tile(N, 4, gl.RGBA, gl.RGBA8, out), an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
    })();

    /* ── targets, remade when the window changes ── */
    let W = 0, H = 0, T = null;
    function size(w, h) {
      if (w === W && h === H) return; W = w; H = h; canvas.width = w; canvas.height = h; if (T) { T.all.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); T.rb.forEach(r => gl.deleteRenderbuffer(r)); gl.deleteFramebuffer(T.ms); }
      const make = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, HDR[0], w, h, 0, HDR[1], HDR[2], null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
      const full = make(w, h), chain = []; for (let i = 0, a = lean ? w >> 1 : w, b = lean ? h >> 1 : h; i < (lean ? 4 : 6); i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); chain.push(make(a, b)); }
      const sm = Math.min(lean ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)), ms = gl.createFramebuffer(), rb = [HDR[0], gl.DEPTH_COMPONENT24].map((f, i) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, f, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r); return r; });
      T = { full, chain, ms, rb, all: [full, ...chain] };
    }
    const tri3 = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const tex2 = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

    /* ── one frame ── */
    const zero = new Float32Array(12);
    function draw(s) {
      if (gl.isContextLost()) return;
      const asp = W / H, view = M.look(s.cam, s.look, s.up), proj = M.persp(s.fov, asp, s.space ? .5 : .03, s.space ? 200 : 260, s.shift[0], s.shift[1]), vp = M.mul(proj, view.m), ty = Math.tan(s.fov / 2);
      const RA = zero.slice(), RB = zero.slice(); s.rows.slice(lean ? -1 : -3).forEach((r, i) => { RA.set(r.a, i * 4); RB.set([...r.b, r.k], i * 4); });
      const K = s.sky, com = { uCam: s.cam, uL: s.light, uLI: s.power, uScale: s.scale, uRA: RA, uRB: RB, uRN: Math.min(lean ? 1 : 3, s.rows.length), uSun: K.sun, uZen: K.zen, uHor: K.hor, uHalo: K.halo, uWarm: K.warm, uHaloK: K.haloK, uFog: K.fog, uDust: K.dust, uStars: K.stars, uAmb: K.amb, uTime: s.time, uNz: 4, uSand: 5, uVP: vp, uX: view.x, uY: view.y, uZ: view.z, uProj: [ty * asp, ty, -s.shift[0], -s.shift[1]], uEarth: s.earth, uEarthK: s.earthK, uHot: s.tint.hot, uGold: s.tint.gold };
      const R = s.rovers.map(r => ({ ...r, g: rover(r.kind), m: M.place(r.at, r.yaw || 0, r.tilt || 0) }));
      /* shadow of the rover the light is at */
      const caster = R.find(r => r.shadow); let shM = null, shK = 0;
      if (caster) {
        const S0 = window.ROVERS[caster.kind], c = V.add(caster.at, [caster.kind === 'perseverance' ? .5 : 0, S0.top * .42, 0]), d = V.len(V.sub(s.light, c)), rad = S0.size * (caster.kind === 'perseverance' ? .95 : .74); shK = Math.max(0, 1 - Math.max(0, d - rad * 9) / (rad * 5));
        if (shK > 0 && d > rad * .3) {
          const f = d > rad * 1.05 ? Math.min(2.5, 2 * Math.asin(rad / d) * 1.06) : 2.5; const dir = V.norm(V.sub(c, s.light)); shM = M.mul(M.persp(f, 1, Math.max(.03, (d - rad * 1.2)), d + rad * 14), M.look(s.light, c, Math.abs(dir[1]) > .96 ? [1, 0, 0] : [0, 1, 0]).m);
          gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.viewport(0, 0, SM, SM); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); use('cast'); set({ uVP: shM, uM: caster.m }); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.bindVertexArray(caster.g.vao); gl.drawArrays(gl.TRIANGLES, 0, caster.g.n); gl.disable(gl.POLYGON_OFFSET_FILL);
        } else shK = 0;
      } else if (s.standing) {
        /* or of the words standing nearby */
        const c = s.standing.at, d = V.len(V.sub(s.light, c)), rad = s.standing.rad; shK = 1; const f = d > rad * 1.05 ? Math.min(2.4, 2 * Math.asin(rad / d) * 1.05) : 2.4, dir = V.norm(V.sub(c, s.light)); shM = M.mul(M.persp(f, 1, .05, d + rad * 14), M.look(s.light, c, Math.abs(dir[1]) > .96 ? [1, 0, 0] : [0, 1, 0]).m);
        gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.viewport(0, 0, SM, SM); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); use('castType'); tex2(3, atlas); s.texts.forEach(t => { const g = words[t.id]; if (!g || !t.cast) return; set({ uVP: shM, uAt: 3, uO: t.o, uU: t.u, uV: t.v, uPen: t.pen }); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, g.n); });
      }
      const shU = { uSh: 1, uShM: shM || vp, uShK: shK };
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); gl.viewport(0, 0, W, H); gl.depthMask(true); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, nzT); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, sandT); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); tex2(1, shT); tex2(0, tex);
      if (s.space) { gl.disable(gl.DEPTH_TEST); tex2(2, skin); use('globe'); set(com); set({ uTex: 0, uWords: 2, uSite: s.sites, uLod: Math.max(0, Math.log2(2048 / (H * 1.2))) }); tri3(); }
      else {
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        use('mesh'); set(com); set(shU); R.forEach(r => { set({ uM: r.m, uRock: 0, uCoat: r.coat || 0, uAlive: r.alive || 0 }); gl.bindVertexArray(r.g.vao); gl.drawArrays(gl.TRIANGLES, 0, r.g.n); });
        set({ uRock: 1 }); rocks.forEach(k => { if (k.x < s.cam[0] - 85 || k.x > s.cam[0] + 32) return; gl.bindVertexArray(k.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, k.n, k.c); });
        use('land'); set(com); set(shU); const t = s.track; set({ uTrk: t ? [t.x, t.z, t.gauge, t.width] : [0, 0, 0, 0], uTrkB: t ? [t.length, t.pitch, t.morse ? 1 : 0] : [1, 1, 0] }); gl.bindVertexArray(land.vao); land.parts.forEach(p => { if (p[0] > s.cam[0] - 95 && p[0] < s.cam[0] + 60) gl.drawElements(gl.TRIANGLES, p[2], gl.UNSIGNED_INT, p[1] * 4); });
        use('sky'); set(com); set({ uRidge: K.ridge == null ? 1 : K.ridge }); tri3();
      }
      /* writing: the brighter of the two wins, so joints and crossings do not flare */
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); if (!s.space) gl.enable(gl.DEPTH_TEST);
      gl.blendEquation(gl.MAX); use('pen'); set({ uVP: vp, uCam: s.cam, uSpace: s.space ? 1 : 0, uPx: ty * 2 / H * .62, uHot: s.tint.hot, uGold: s.tint.gold }); s.pens.forEach(p => { const g = pens[p.id]; if (!g || p.pen <= 0) return; set({ uW: p.w, uPen: p.pen, uCool: p.cool, uEmber: p.ember, uDim: p.dim }); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, g.n); }); gl.blendEquation(gl.FUNC_ADD);
      /* words: their reflection where the floor is glass, their sides if they are thick, then their face */
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use('type'); set(com); tex2(3, atlas); s.texts.forEach(t => { const g = words[t.id]; if (!g || t.dim <= .004) return; gl.bindVertexArray(g.vao); const n = V.cross(t.u, t.v); set({ uAt: 3, uO: t.o, uU: t.u, uV: t.v, uN: n, uPen: t.pen, uFloor: t.floor * .62, uEm: t.em || 1, uCool: t.cool, uDim: t.dim, uGain: t.gain == null ? .5 : t.gain, uSpace: s.space ? 1 : 0, uFogOn: s.space ? 0 : 1 }); const go = (layer, flip) => { set({ uLayer: layer, uFlip: flip }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, g.n); }; if (t.mirror != null) go(0, t.mirror); for (let i = t.slices || 0; i > 0; i--) go(-i / t.slices * t.depth, -100); go(0, -100); });
      gl.blendFunc(gl.ONE, gl.ONE); gl.blendEquation(gl.MAX); use('pen'); set({ uVP: vp, uCam: s.cam, uSpace: 0, uPx: ty * 2 / H * .7, uHot: s.tint.hot, uGold: s.tint.gold }); gl.bindVertexArray(lineV); s.lines.forEach(l => { gl.bindBuffer(gl.ARRAY_BUFFER, lineB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([...l.a, ...l.b, 0, 1])); set({ uW: l.w, uPen: 1 + (l.old || 0), uCool: 1, uEmber: l.ember || 0, uDim: l.dim }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); }); gl.blendEquation(gl.FUNC_ADD);
      if (!s.space && K.dust > 0) { use('motes'); set(com); const b = 7 * Math.max(s.scale, .5); set({ uBox: [b, b * .7, b], uH: H }); gl.bindVertexArray(motes); gl.drawArrays(gl.POINTS, 0, NM); }
      if (s.dots.length) { const a = new Float32Array(s.dots.slice(0, 256).flat()); gl.bindBuffer(gl.ARRAY_BUFFER, dotB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); use('dots'); set({ uVP: vp, uH: H / (2 * ty) }); gl.bindVertexArray(dots); gl.drawArrays(gl.POINTS, 0, a.length / 8); }
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.full.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      /* bloom */
      use('down'); let src = T.full; T.chain.forEach((c, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.viewport(0, 0, c.w, c.h); tex2(0, src.t); set({ uT: 0, uD: [(lean && !i ? 1.5 : 1) / src.w, (lean && !i ? 1.5 : 1) / src.h], uCut: i ? 0 : .5 }); tri3(); src = c; });
      use('up'); gl.enable(gl.BLEND); for (let i = T.chain.length - 1; i > 0; i--) { const a = T.chain[i], b = T.chain[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); tex2(0, a.t); set({ uT: 0, uD: [1 / a.w, 1 / a.h], uK: .8 }); tri3(); } gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); use('end'); tex2(0, T.full.t); tex2(1, T.chain[0].t); set({ uT: 0, uB: 1, uScrim: s.scrim, uVeil: s.veil, uVeilC: s.veilC, uSeed: s.time % 7, uGlow: .34, uTall: asp < .85 ? 1 : 0 }); tri3();
      return { vp, view, ty, asp };
    }
    const sync = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); };
    return { draw, size, write, type, sync, warm: () => Object.keys(window.ROVERS).forEach(k => { if (k !== 'MAT') rover(k); }), has: id => !!pens[id], gl };
  };
  window.Scene.V = V; window.Scene.M = M; window.Scene.ground = ground;
})();
