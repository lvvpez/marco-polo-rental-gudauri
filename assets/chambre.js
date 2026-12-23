/* La chambre : velours, lumière, fenêtre, drapeau. Un seul dessin WebGL, calculé à l'image. Renvoie null sans WebGL. */
window.Chambre = function (hote, opt) {
  var cv = document.createElement('canvas'), g = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!g) return null;
  cv.setAttribute('aria-hidden', 'true'); cv.className = 'toile';
  var V = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var F = [
    'precision highp float;varying vec2 u;uniform sampler2D P,D,B,J,N,M;',
    'uniform vec3 od;uniform float ech,T,A,jour,expo,soir,av,vent,rais,px,n,neige;uniform vec2 lag,m,fui;uniform vec4 ph,fr,rd,ch,so;uniform vec3 cp;uniform float pen;',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
    /* ---- dehors : photo en relief, poudrerie, drapeau qui claque, neige */
    'vec2 rel(vec2 t,float d){return fui+(t-fui)*(1.-av*(.05+.50*d))-m*(d-.35)*.022;}',
    'vec4 drap(vec2 g,float c){if(g.x<0.||g.x>1.||g.y<0.||g.y>1.)return vec4(0.);return texture2D(B,vec2((g.x+c)*.5,g.y));}',
    'vec3 lin(vec3 c){return c*c*(.35+.65*c);}',
    'vec3 dehors(vec2 q){vec2 t=(q-ph.xy)/ph.zw;float d=texture2D(D,t).r;vec2 w=t;for(int i=0;i<3;i++){w=rel(t,d);d=mix(d,texture2D(D,w).r,.6);}',
    ' vec3 c=lin(texture2D(P,vec2((w.x-cp.x)/cp.y,abs(w.y))).rgb);',
    ' float pou=bruit(vec2(w.x*9.-T*1.1,w.y*46.+sin(w.x*9.)*2.))*bruit(vec2(w.x*24.-T*2.3,w.y*90.));c=mix(c,vec3(.93,.95,1.),smoothstep(.22,.62,pou)*smoothstep(.52,.80,d)*.55*neige);',
    ' vec2 f=(rel(t,.63)-vec2(.30208,.13219))/vec2(.171875,.71151);',
    ' float mat=.182-.122*(f.y-.017),s=clamp((f.x-mat-.015)/.78,0.,1.),k=6.4*s-T*5.4+f.y*2.6,k2=k*1.83+1.3-T*.7;',
    ' vec2 o=s*vent*vec2(.026*sin(k*.9+2.)+.012*sin(k2),.0135*sin(k)+.0065*sin(k2));vec4 a=drap(f+o*vec2(1.,1.)-vec2(0.,s*(vent-1.)*.03),0.);',
    ' float ec=1.+s*vent*(.24*cos(k)+.13*cos(k2));vec3 r=lin(a.a>0.?a.rgb/a.a:a.rgb)*mix(1.,ec,step(.03,s));c=mix(c,r,a.a*(1.-soir));',
    ' float fl=0.;for(int i=0;i<3;i++){float e=float(i);vec2 z=q*vec2(A,1.)*(5.+e*5.)-vec2(T*(1.5-.25*e),-0.)-vec2(0.,T*(.50-.08*e))+e*7.3;vec2 id=floor(z),fz=fract(z)-.5;float r0=h1(id);vec2 cc=vec2(r0-.5,fract(r0*17.)-.5)*.7;vec2 dd=(fz-cc)*vec2(.62,1.);fl+=smoothstep(.055,.0,length(dd))*step(.45,fract(r0*31.))*(.9-.22*e);}',
    ' c=mix(c,vec3(1.),fl*.75*neige);',
    /* le soir : bleu profond, un reste de rose à l'horizon */
    ' float l=dot(c,vec3(.25,.45,.30)),mo=smoothstep(.10,.55,d);l=mix(l*.62,l*(.30+1.65*l),mo);vec3 nu=l*vec3(.105,.262,.47)*2.7+vec3(.003,.006,.020);nu+=vec3(.40,.21,.07)*(smoothstep(.02,.34,w.y)*smoothstep(.40,.31,w.y))*(1.-smoothstep(.0,.3,d))*.17*(.3+l);vec2 et=t*vec2(150.,100.);float eh=h1(floor(et));nu+=vec3(.75,.82,1.)*smoothstep(.16,.0,length(fract(et)-.5-.3*vec2(eh-.5,fract(eh*7.)-.5)))*step(.955,eh)*(.55+.45*sin(T*(.8+eh)+eh*90.))*(1.-smoothstep(.16,.30,w.y))*(1.-mo)*.8;',
    ' return mix(c,nu,soir)*expo;}',
    /* ---- velours : plis qui se serrent quand le rideau s'ouvre */
    'float pli(float f){float s=sin(3.14159*f);return sqrt(s*s+.012)+.15*sin(6.28318*(f*2.27+.2));}',
    'vec4 rideau(float x,float y,float o,float e,float lg,float gr){',
    ' float ee=e+lg*y*y+(.0045*sin(y*3.3+T*.75+gr)+.0028*sin(y*7.1-T*1.2+gr*3.))*vent,k=ee-x;if(k<-.03)return vec4(0.);',
    ' float la=max(ee-o,.02),c=(x-o)/la,f=c*n+.55*(bruit(vec2(c*n*.55+gr,y*1.15))-.5)+.05*sin(y*4.2+c*19.+T*.55)*vent+.10*lg*y*9.;f+=od.z*exp(-((x-od.x)*(x-od.x)*26.+(y-od.y)*(y-od.y)*9.))*sin((y-od.y)*13.-T*6.);',
    ' float h=pli(f),dh=(pli(f+.03)-pli(f-.03))/.06,pe=clamp(dh*n/la*.0175*ech,-3.2,3.2);vec3 N0=normalize(vec3(-pe,.05,1.));',
    ' float fw=exp(-max(k,0.)*2.1)*jour,wr=max(dot(N0,normalize(vec3(.88,-.12,.34)))*.85+.10,0.),la1=max(dot(N0,normalize(vec3(-.42,-.40,.80))),0.);',
    ' float ao=mix(.10,1.,smoothstep(.05,.85,h)),sh=pow(1.-N0.z,1.5),nap=.86+.28*bruit(vec2(x*330.,y*30.))*(.5+bruit(vec2(x*17.,y*9.)));',
    ' float ha=mix(.55,1.,smoothstep(-.05,.35,y))*mix(1.,.62,smoothstep(.55,1.1,y));vec3 lam=mix(vec3(.98,.60,.42),vec3(1.25,.74,.44),soir),wi=mix(vec3(1.,.90,.78),vec3(.16,.26,.55),soir);',
    ' vec3 co=vec3(.150,.0085,.019)*(lam*(.16+1.05*la1*ha)*ao+wi*wr*fw*3.1*(.35+.65*ao))+vec3(.36,.040,.062)*sh*(lam*.30*ha*ao+wi*fw*1.05*smoothstep(-.1,.5,-pe*-1.+.35));',
    ' co*=nap;co+=vec3(.52,.035,.028)*exp(-max(k,0.)*24.)*jour*(1.-soir)*.55;',
    ' float b=k/.0125;if(b<1.&&b>0.){float cy=sin(b*3.14159),to=.5+.5*sin(y*330.+b*4.2);co=vec3(.80,.47,.17)*(.10+.55*cy)*(.35+.75*to)*(lam*.55*ha+wi*fw*1.7)+vec3(1.,.86,.55)*pow(cy*to,7.)*(.25+fw)*.75;}',
    ' return vec4(co,smoothstep(-px,px,k));}',
    'void main(){vec2 q=u;float x=q.x*A;vec3 c=vec3(0.);vec4 r1=rideau(x,q.y,rd.x,rd.y,lag.x,0.),r2=rideau(A-x,q.y,A-rd.w,A-rd.z,lag.y,1.7);',
    ' if(max(r1.a,r2.a)<1.){vec2 f=(q-fr.xy)/fr.zw;vec4 j=vec4(0.);if(fr.z<9.)j=texture2D(J,f);if(j.a<1.)c=dehors(q);',
    '  if(j.a>0.){vec3 nn=texture2D(N,f).rgb,jj=j.rgb/j.a;jj=mix(nn*nn,jj*jj*mix(vec3(1.),vec3(.150,.185,.250),soir)+nn*nn*soir*2.7,jour);',
    '  float om=min(exp(-max(x-rd.y,0.)*9.),1.)*.55+min(exp(-max(rd.z-x,0.)*9.),1.)*.55;c=mix(c,jj*(1.-om),j.a);}',
    /* le sol devant la fenêtre : plinthe, moquette, flaque de jour, filet de laiton */
    '  float ys=q.y-so.x;if(ys>-so.y){float lb=min(.26,A*.22),bx=smoothstep(rd.y-.02,rd.y+lb,x)*smoothstep(rd.z+.02,rd.z-lb,x),se=so.y;if(ys<0.){float a=-ys/se;c=vec3(.40,.33,.24)*(.10+.34*jour*bx)*(.62+.38*smoothstep(.80,.92,a)+.25*smoothstep(.10,.0,a)*-1.);}',
    '   else{float k=ys/so.z,po=exp(-k*so.w)*bx;vec2 g=vec2((x-A*.5)/(so.z*(.10+k)),1./(.10+k));float fi=.80+.40*bruit(vec2(x*260.,q.y*420.));c=vec3(.150,.0085,.019)*(.10+.10*jour+2.5*po*jour)*fi;c+=vec3(.55,.33,.12)*smoothstep(.10,.0,abs(g.y-6.6)/1.)*(.06+.55*po*jour);c+=vec3(1.,.80,.62)*po*jour*.055*fi;c*=smoothstep(0.,.012,k)*.6+.4;}}',
    /* le chariot : le matériel à louer, à contre-jour puis éclairé */
    '  if(ch.z>0.){vec2 h=(q-ch.xy)/ch.zw;h.x+=pen*(1.-h.y);if(h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.){vec4 k=texture2D(M,h);if(k.a>.002){vec3 e=k.rgb/k.a;e*=e*mix(vec3(.055,.050,.060),vec3(1.06),smoothstep(.34,1.,jour));c=mix(c,e,k.a);}}}}',
    ' c=mix(c,r1.rgb,r1.a);c=mix(c,r2.rgb,r2.a);',
    /* rais de lumière et poussière dans la pièce */
    ' vec2 z=vec2(x-rd.y,q.y)*mat2(.86,.51,-.51,.86);float ra=(.55+.45*bruit(vec2(z.y*7.+T*.05,1.)))*bruit(vec2(z.y*19.-T*.03,4.));ra*=smoothstep(.95,.0,abs(x-mix(rd.y,rd.z,.3))/max(A*.62,.4))*smoothstep(1.15,.25,q.y);c+=vec3(1.,.80,.58)*ra*rais*.105;',
    ' vec2 y=q*vec2(A,1.)*15.+vec2(T*.10+sin(T*.21),-T*.16);vec2 id=floor(y);float gr=h1(id);vec2 pz=fract(y)-.5-.33*vec2(sin(gr*40.+T*.4),cos(gr*70.+T*.3));c+=vec3(1.,.82,.60)*smoothstep(.045,.0,length(pz))*step(.72,gr)*(.5+.5*sin(T*1.1+gr*50.))*rais*.40;',
    ' vec2 v=q-.5;c*=1.-dot(v,v)*.42*(1.-.7*step(9.,fr.z));c=max(c,0.);c=sqrt(c);c+=(h1(u*913.+fract(T))-.5)*.014;gl_FragColor=vec4(c,1.);}'
  ].join('\n');
  function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, 35713)) { console.warn(g.getShaderInfoLog(x)); return null; } return x; }
  var a = sh(35633, V), b = sh(35632, F); if (!a || !b) return null;
  var P = g.createProgram(); g.attachShader(P, a); g.attachShader(P, b); g.linkProgram(P); if (!g.getProgramParameter(P, 35714)) return null; g.useProgram(P);
  g.bindBuffer(34962, g.createBuffer()); g.bufferData(34962, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 35044); var l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, 5126, false, 0, 0);
  g.activeTexture(33989); g.bindTexture(3553, g.createTexture()); g.texImage2D(3553, 0, 6408, 1, 1, 0, 6408, 5121, new Uint8Array(4)); [10241, 10240].forEach(function (k) { g.texParameteri(3553, k, 9728); });
  var lieu = {}, U = function (n) { return lieu[n] || (lieu[n] = g.getUniformLocation(P, n)); }, perdu = false;
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdu = true; if (opt.perdu) opt.perdu(); });
  function charge(src, n, nom, alpha) {
    return new Promise(function (ok, non) {
      var i = new Image(); i.decoding = 'async'; i.onerror = non; i.onload = function () {
        g.activeTexture(33984 + n); g.bindTexture(3553, g.createTexture()); g.pixelStorei(37441, !!alpha);
        [10242, 10243].forEach(function (k) { g.texParameteri(3553, k, 33071); }); g.texParameteri(3553, 10241, 9729); g.texParameteri(3553, 10240, 9729);
        g.texImage2D(3553, 0, alpha ? 6408 : 6407, alpha ? 6408 : 6407, 5121, i); g.uniform1i(U(nom), n); ok();
      }; i.src = src;
    });
  }
  var inf = g.getExtension('WEBGL_debug_renderer_info'), nom = inf ? String(g.getParameter(inf.UNMASKED_RENDERER_WEBGL)) : '';
  var o = {
    lente: /swiftshader|llvmpipe|software|basic render/i.test(nom), /* pas de carte graphique : on dessine moins souvent et moins fin */
    cv: cv, W: 0, H: 0, q: 1,
    pret: Promise.all([charge(opt.vue, 0, 'P'), charge(opt.prof, 1, 'D'), charge(opt.drapeau, 2, 'B', 1), charge(opt.jour, 3, 'J', 1), charge(opt.nuit, 4, 'N')].concat(opt.chariot ? charge(opt.chariot, 5, 'M', 1) : [])).then(function () { g.uniform1i(U('M'), 5); }),
    taille: function () {
      o.W = hote.clientWidth; o.H = hote.clientHeight; var d = Math.min(devicePixelRatio || 1, 1.5), w = o.W * d * o.q, h = o.H * d * o.q, k = Math.min(1, Math.sqrt(2.6e6 / (w * h)));
      cv.width = Math.round(w * k); cv.height = Math.round(h * k); g.viewport(0, 0, cv.width, cv.height);
    },
    dessine: function (v) {
      if (perdu) return;
      for (var k in v) { var x = v[k]; if (typeof x === 'number') g.uniform1f(U(k), x); else g['uniform' + x.length + 'fv'](U(k), x); }
      g.uniform1f(U('A'), o.W / o.H); g.uniform1f(U('px'), 1.1 / cv.height); g.drawArrays(5, 0, 4);
    }
  };
  if (o.lente) o.q = .6;
  hote.appendChild(cv); o.taille(); return o;
};
