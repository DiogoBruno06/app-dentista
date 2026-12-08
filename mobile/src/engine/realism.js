// Textura de superfície gerada no shader, sem imagens: fibras nos músculos (na direção do músculo),
// poros no osso, lóbulos e pigmento nos pulmões, manchas leves nos órgãos.
// Funciona em qualquer malha sem coordenadas de textura (ruído 3D no espaço do modelo; 1 unidade = 10 cm).
// O mesmo arquivo é usado no site e no app.

// Tipos de tecido (o número vai para o shader).
export const TISSUE = { muscle: 0, bone: 1, cord: 2, organ: 3, brain: 4, lung: 5, tooth: 6, gland: 7, cartilage: 8 };
// Corte ligado (1) ou não (0), compartilhado por todos os materiais: com o corte, o lado de dentro das peças opacas
// é pintado como a superfície cortada (osso esponjoso, músculo, dentina), e a peça parece maciça em vez de oca.
export const CAP = { value: 0 };

// Direção principal (eixo mais longo) de um conjunto de geometrias: as fibras do músculo correm ao longo dele.
// Mede só o lado direito (x >= 0): com os dois lados juntos o eixo mais longo seria o de um lado ao outro.
export function fiberAxis(geos) {
  const right = geos.some(g => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) if (p[i] > 0.02) return true; return false; });
  let n = 0, mx = 0, my = 0, mz = 0;
  for (const g of geos) {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { if (right && p[i] < 0) continue; mx += p[i]; my += p[i + 1]; mz += p[i + 2]; n++; }
  }
  if (!n) return [0, 1, 0];
  mx /= n; my /= n; mz /= n;
  let xx = 0, xy = 0, xz = 0, yy = 0, yz = 0, zz = 0;
  for (const g of geos) {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      if (right && p[i] < 0) continue;
      const x = p[i] - mx, y = p[i + 1] - my, z = p[i + 2] - mz;
      xx += x * x; xy += x * y; xz += x * z; yy += y * y; yz += y * z; zz += z * z;
    }
  }
  // Iteração de potência: autovetor do maior autovalor da covariância.
  let v = [0.577, 0.577, 0.577];
  for (let k = 0; k < 24; k++) {
    const a = xx * v[0] + xy * v[1] + xz * v[2], b = xy * v[0] + yy * v[1] + yz * v[2], c = xz * v[0] + yz * v[1] + zz * v[2];
    const l = Math.hypot(a, b, c) || 1;
    v = [a / l, b / l, c / l];
  }
  return v;
}

const NOISE = /* glsl */ `
varying vec3 vDetailPos;
uniform float uTissue;
uniform vec3 uAxis;
uniform float uSeed;
uniform float uCej;
uniform float uDir;
uniform float uCap;
vec3 dt_tint=vec3(1.0);
// Ruído simplex 3D (Ashima Arts / Stefan Gustavson, licença MIT).
vec3 dt_m289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 dt_m289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 dt_perm(vec4 x){return dt_m289(((x*34.0)+10.0)*x);}
float dt_snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=dt_m289(i);
  vec4 p=dt_perm(dt_perm(dt_perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=inversesqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
// Apaga o detalhe quando ele fica menor que um pixel (evita serrilhado de longe).
float dt_fade(float freq){ float fw=length(fwidth(vDetailPos)); return clamp(1.5-fw*freq*1.2,0.0,1.0); }
// Ruído esticado ao longo do eixo das fibras: listras finas que correm na direção do músculo.
// O eixo é medido no lado direito; no esquerdo (x < 0) ele é espelhado.
float dt_fiber(vec3 p, float freq, float stretch){
  vec3 ax=uAxis; if(p.x<0.0) ax.x=-ax.x;
  float a=dot(p,ax); vec3 q=(p-ax*a)*freq+ax*a*freq*stretch;
  return dt_snoise(q+uSeed);
}
// Fibra em relevo: crista estreita (1 - |ruído|), como feixes paralelos.
float dt_ridge(vec3 p, float freq, float stretch){ float n=1.0-abs(dt_fiber(p,freq,stretch)); return n*n*2.0-1.0; }
// Altura (em unidades do modelo) e fator de cor de cada tecido.
void dt_surface(out float h, out float shade, out float rough){
  vec3 p=vDetailPos; h=0.0; shade=1.0; rough=1.0;
  int t=int(uTissue+0.5);
  if(t==0){ // músculo: fibras (~0,7 mm), feixes e fáscia
    float fd=dt_fade(110.0);
    float f=dt_ridge(p,110.0,0.03)*fd;
    float b=dt_ridge(p,24.0,0.06);
    float m=dt_snoise(p*9.0+uSeed);
    h=(f*0.55+b*0.45)*0.0012;
    shade=0.86+0.1*f+0.07*b+0.06*m;
    rough=1.0+0.15*b;
  } else if(t==1){ // osso: manchas suaves e poros
    float m=dt_snoise(p*5.0)*0.6+dt_snoise(p*17.0)*0.4;
    float pore=dt_snoise(p*260.0)*dt_fade(260.0);
    h=(dt_snoise(p*45.0)*0.6+pore*0.4)*0.0007;
    shade=0.95+0.06*m-0.04*max(pore,0.0);
    rough=1.0+0.1*m;
  } else if(t==2){ // nervos e vasos: estrias finas ao longo do cordão
    float f=dt_ridge(p,220.0,0.03)*dt_fade(220.0);
    h=f*0.00035; shade=0.95+0.05*f+0.04*dt_snoise(p*12.0+uSeed);
  } else if(t==3){ // órgãos úmidos: superfície levemente irregular e manchada
    float m=dt_snoise(p*14.0+uSeed);
    float s=dt_snoise(p*90.0+uSeed)*dt_fade(90.0);
    h=(s*0.6+m*0.4)*0.0006; shade=0.92+0.07*m+0.03*s;
  } else if(t==4){ // encéfalo: substância cinzenta com manchas e pequenos vasos
    float m=dt_snoise(p*10.0+uSeed);
    float v=1.0-smoothstep(0.0,0.06,abs(dt_snoise(p*14.0+3.1)));
    h=dt_snoise(p*120.0)*dt_fade(120.0)*0.0003;
    shade=(0.95+0.05*m)*(1.0-0.18*v);
  } else if(t==5){ // pulmão: rede de lóbulos e pontos de pigmento (antracose)
    float lob=1.0-smoothstep(0.02,0.16,abs(dt_snoise(p*16.0+uSeed)));
    float pig=smoothstep(0.45,0.8,dt_snoise(p*34.0+7.0))*dt_fade(34.0)+0.5*smoothstep(0.55,0.9,dt_snoise(p*9.0+2.0));
    float m=dt_snoise(p*6.0+uSeed);
    h=(dt_snoise(p*70.0)*dt_fade(70.0)*0.5-lob*0.5)*0.0006;
    shade=(0.88+0.12*m)*(1.0-0.38*lob)*(1.0-0.45*min(pig,1.0));
    rough=1.0+0.1*m;
  } else if(t==6){ // dente: coroa em esmalte (branca, lisa) e raiz em cemento (amarelada, fosca)
    // uDir = 0: vários dentes juntos, coroa até ~8,5 mm do plano oclusal (uCej); senão a coroa fica do lado de uDir a partir da junção.
    float tc=uDir==0.0 ? 0.0085*10.0-abs(p.y-uCej) : (p.y-uCej)*uDir;
    float crown=smoothstep(-0.003,0.003,tc);
    float m=dt_snoise(p*30.0);
    h=dt_snoise(p*200.0)*dt_fade(200.0)*mix(0.0003,0.0001,crown);
    shade=0.97+0.03*m;
    dt_tint=mix(vec3(0.9,0.78,0.56)*(0.95+0.05*dt_snoise(p*60.0)),vec3(1.0,0.995,0.98),crown);
    rough=mix(2.4,0.9,crown);
  } else if(t==7){ // glândula: lóbulos
    float c=abs(dt_snoise(p*55.0+uSeed));
    h=-(1.0-smoothstep(0.0,0.12,c))*0.0008*dt_fade(55.0); shade=0.9+0.1*smoothstep(0.0,0.2,c);
  } else { // cartilagem: lisa, quase sem variação
    float m=dt_snoise(p*12.0);
    h=m*0.0002; shade=0.97+0.03*m;
  }
}
// Cor da superfície cortada de cada tecido.
vec3 dt_cap(vec3 base){
  vec3 p=vDetailPos; int t=int(uTissue+0.5);
  if(t==1){ // osso: trabéculas do osso esponjoso
    float tr=smoothstep(-0.3,0.5,dt_snoise(p*150.0))*dt_fade(150.0);
    return base*mix(0.8,1.0,tr)*vec3(1.0,0.95,0.88);
  }
  if(t==0){ float s=dt_snoise(p*170.0)*dt_fade(170.0); return base*(0.8+0.1*s); } // músculo: feixes cortados
  if(t==6) return vec3(0.92,0.85,0.66); // dente: dentina
  return base*0.92;
}
bool dt_isCap(float a){ return uCap>0.5 && !gl_FrontFacing && a>0.97; }
vec3 dt_perturb(vec3 surf_pos, vec3 surf_norm, float hh, float faceDir){
  vec3 sx=dFdx(surf_pos), sy=dFdy(surf_pos);
  vec3 r1=cross(sy,surf_norm), r2=cross(surf_norm,sx);
  float det=dot(sx,r1)*faceDir;
  vec3 grad=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2);
  return normalize(abs(det)*surf_norm-grad);
}
`;

// Liga o detalhe ao material. kind: um valor de TISSUE; axis: direção das fibras (músculos, nervos e vasos).
// tooth: { cej, dir } — altura da junção amelocementária e o lado da coroa (+1 para cima, -1 para baixo, 0 = plano oclusal).
export function addDetail(material, kind, axis = [0, 1, 0], seed = Math.random() * 50, tooth = { cej: 0, dir: 0 }) {
  const uniforms = { uTissue: { value: kind }, uAxis: { value: { x: axis[0], y: axis[1], z: axis[2], isVector3: true } }, uSeed: { value: seed },
    uCej: { value: tooth.cej }, uDir: { value: tooth.dir }, uCap: CAP };
  material.userData.detail = uniforms;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDetailPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDetailPos = transformed;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat dtH, dtShade, dtRough; dt_surface(dtH, dtShade, dtRough);\ndiffuseColor.rgb *= dtShade * dt_tint;\nbool dtCap = dt_isCap(diffuseColor.a); if (dtCap) diffuseColor.rgb = dt_cap(diffuse);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = dtCap ? 0.85 : clamp(roughnessFactor * dtRough, 0.04, 1.0);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = dtCap ? vec3(0.0, 0.0, 1.0) : dt_perturb(-vViewPosition, normal, dtH, faceDirection);');
  };
  // Todos os materiais com detalhe compartilham o mesmo programa; o tipo de tecido vai por uniform.
  material.customProgramCacheKey = () => 'detail';
  material.needsUpdate = true;
  return material;
}

// Coroa de cada grupo de dente (em unidades do modelo): incisivos e caninos mais longos, molares mais curtos.
const CROWN = { ic: 0.105, il: 0.095, c: 0.1, pm1: 0.085, pm2: 0.08, m1: 0.075, m2: 0.072 };
// Junção amelocementária de um dente (chave d_<grupo>_<sup|inf>) a partir das suas geometrias.
export function toothCej(key, geos) {
  const m = /^d_([a-z0-9]+)_(sup|inf)$/.exec(key);
  if (!m) return { cej: 0, dir: 0 };
  let lo = Infinity, hi = -Infinity;
  for (const g of geos) { const p = g.attributes.position.array; for (let i = 1; i < p.length; i += 3) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; } }
  const len = Math.min(CROWN[m[1]] || 0.085, (hi - lo) * 0.45);
  return m[2] === 'sup' ? { cej: lo + len, dir: -1 } : { cej: hi - len, dir: 1 };
}
// Plano oclusal (meio entre a ponta dos dentes de cima e a dos de baixo), para as malhas com vários dentes.
export function occlusalY(upper, lower) {
  let lo = Infinity, hi = -Infinity;
  for (const g of upper) { const p = g.attributes.position.array; for (let i = 1; i < p.length; i += 3) if (p[i] < lo) lo = p[i]; }
  for (const g of lower) { const p = g.attributes.position.array; for (let i = 1; i < p.length; i += 3) if (p[i] > hi) hi = p[i]; }
  return isFinite(lo) && isFinite(hi) ? (lo + hi) / 2 : 0;
}
