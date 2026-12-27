# Soit. Créé par Noah Himbert. © 2026, tous droits réservés.
# Découpe les lettres du titre en triangles : python3 outils/titre.py (fonttools, brotli ; NODE_PATH vers earcut)
import json, math, subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f = TTFont('../abril-fatface-latin-400-normal.woff2'); gs = f.getGlyphSet(); cmap = f.getBestCmap(); U = f['head'].unitsPerEm
def contours(g):
    p = DecomposingRecordingPen(gs); gs[g].draw(p); out = []; c = []
    for op, a in p.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None:  # un contour sans aucun point d'appui : on part d'un milieu
                pts = pts[:-1]; m = ((pts[-1][0]+pts[0][0])/2, (pts[-1][1]+pts[0][1])/2); c = [m]; pts.append(m)
            q0 = c[-1]
            for i in range(len(pts) - 1):
                k = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((k[0] + pts[i + 1][0]) / 2, (k[1] + pts[i + 1][1]) / 2)
                for t in (.34, .67, 1): c.append(((1-t)**2*q0[0]+2*t*(1-t)*k[0]+t*t*e[0], (1-t)**2*q0[1]+2*t*(1-t)*k[1]+t*t*e[1]))
                q0 = e
        elif op == 'curveTo':
            q0 = c[-1]; k1, k2, e = a
            for t in (.2, .4, .6, .8, 1): u = 1 - t; c.append(tuple(u**3*q0[j]+3*u*u*t*k1[j]+3*u*t*t*k2[j]+t**3*e[j] for j in (0, 1)))
        elif op in ('closePath', 'endPath'):
            if len(c) > 2: out.append(c)
    return out
def rdp(P, tol):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; L = math.dist(a, b); m = k = 0
    for i in range(1, len(P) - 1):
        d = abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/L if L else math.dist(P[i], a)
        if d > m: m, k = d, i
    return rdp(P[:k+1], tol)[:-1] + rdp(P[k:], tol) if m > tol else [a, b]
aire = lambda P: sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P)))/2
x = 0; formes = []; point = None
for ch in 'Soit':
    g = cmap[ord(ch)]; C = contours(g)
    C = [[(round((q[0]+x)/U*1000), round(q[1]/U*1000)) for q in c] for c in C]
    C = [rdp(c + [c[0]], 4)[:-1] for c in C]; C.sort(key=lambda c: -abs(aire(c)))
    if ch == 'i':  # le point du i devient la flamme
        pt = max(C, key=lambda c: min(q[1] for q in c)); C.remove(pt); point = [sum(q[0] for q in pt)/len(pt), min(q[1] for q in pt)]
    s = aire(C[0]) > 0; ext = [c for c in C if (aire(c) > 0) == s]; tr = [c for c in C if (aire(c) > 0) != s]
    for e in ext: formes.append({'e': e, 't': tr if e is ext[0] else []})
    x += f['hmtx'][g][0]
js = "const l=require('earcut'),E=l.default||l;const F=JSON.parse(require('fs').readFileSync(0));let o=[];for(const f of F){const v=f.e.flat(),h=[];for(const t of f.t){h.push(v.length/2);v.push(...t.flat())}const r=E(v,h);for(let i=0;i<r.length;i+=3)o.push([0,1,2].flatMap(k=>[v[r[i+k]*2],v[r[i+k]*2+1]]))}console.log(JSON.stringify(o))"
T = json.loads(subprocess.run(['node', '-e', js], input=json.dumps(formes), capture_output=True, text=True, check=True).stdout)
open('src/serveur/Titre.luau', 'w').write("-- Soit. Créé par Noah Himbert. © 2026, tous droits réservés.\n-- Fichier produit par outils/titre.py : ne pas modifier à la main. Les lettres du titre, en millièmes.\nreturn { largeur = %d, point = { %d, %d }, triangles = {\n%s\n} }\n" % (x/U*1000, *point, '\n'.join('\t{ %s },' % ', '.join(map(str, t)) for t in T)))
print(len(T), 'triangles', x/U*1000, point)
