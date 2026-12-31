(() => {
  var SJ = Object.defineProperty;
  var uJ = (e, t) => {
    for (var i in t) SJ(e, i, { get: t[i], enumerable: true });
  };
  var $e = Uint8Array.fromBase64 || (() => {
    for (var e = new Uint8Array(128), t = 0; t < 64; t++) e[t < 26 ? t + 65 : t < 52 ? t + 71 : t < 62 ? t - 4 : t * 4 - 205] = t;
    return (i) => {
      for (var n = i.length, s = new Uint8Array((n - (i[n - 1] == "=") - (i[n - 2] == "=")) * 3 / 4 | 0), r = 0, o = 0; r < n; ) {
        var R = e[i.charCodeAt(r++)], l = e[i.charCodeAt(r++)], I = e[i.charCodeAt(r++)], a = e[i.charCodeAt(r++)];
        s[o++] = R << 2 | l >> 4, s[o++] = l << 4 | I >> 2, s[o++] = I << 6 | a;
      }
      return s;
    };
  })();
  var Nt = { antwort: "PACKED_1_LEN_24892", ast: "PACKED_2_LEN_15036", fluegel0: "PACKED_3_LEN_11964", fluegel1: "PACKED_4_LEN_12348", fluegel2: "PACKED_5_LEN_12220", fluegel3: "PACKED_6_LEN_11804", laub0: "PACKED_7_LEN_43676", laub1: "PACKED_8_LEN_44220", laub2: "PACKED_9_LEN_39356", laub3: "PACKED_10_LEN_34684", ruf0: "PACKED_11_LEN_60220", ruf1: "PACKED_12_LEN_38844", ruf2: "PACKED_13_LEN_69948", rufwald0: "PACKED_14_LEN_49148", rufwald1: "PACKED_15_LEN_49308", spritzer: "PACKED_16_LEN_21948", ufer: "PACKED_17_LEN_759100", wald: "PACKED_18_LEN_1316028", wasser: "PACKED_19_LEN_79164", wind: "PACKED_20_LEN_604220" };
  var so = {};
  uJ(so, { H: () => At, K: () => ie, P: () => Zt, S: () => g, TAU: () => qt, auf: () => rt, boden: () => Ta, clamp: () => F, fluss: () => ni, hoehe: () => ht, kurs: () => nI, kurz: () => ut, mix: () => nt, netzBoden: () => rI, ort: () => di, profil: () => sI, rand: () => Ui, shaderNetz: () => Ps, sonne: () => eI, ufer: () => fi, weg: () => Di, winkel: () => ki });
  var Zt = 768, At = 384, ie = 2 * Math.PI / 768, qt = 2 * Math.PI, { round: ya, abs: tI, min: fs, max: Ka, sin: qi, cos: Ge, sqrt: Ca, floor: Ua } = Math, F = (e, t = 0, i = 1) => Ka(t, fs(e, i)), nt = (e, t, i) => e + (t - e) * i, g = (e, t, i) => {
    let n = F((i - e) / (t - e));
    return n * n * (3 - 2 * n);
  }, ut = (e) => e - ya(e / 768) * 768, di = (e, t) => t + ut(e - t), ki = (e) => e - qt * ya(e / qt), rt = (e, t, i, n) => nt(e, t, 1 - Math.exp(-i * n)), eI = [0.457, 0.593, -0.664], ni = (e) => 16.7 * qi(ie * 2 * e + 0.45) + 7.3 * qi(ie * 5 * e - 1.42) + 2.05 * qi(ie * 10 * e + 0.7), nI = (e) => Math.atan2(ni(e + 0.5) - ni(e - 0.5), 1), fi = (e) => 8.45 + 1.35 * qi(ie * 9 * e + 0.8) + 0.73 * qi(ie * 21 * e) + 0.32 * qi(ie * 62 * e) + 3.6 * g(0.17, 0.95, Ge(ie * 4 * e + 0.45)), Di = (e) => ni(e) - 17.5 + 3.1 * qi(ie * 6 * e + 0.24) + 0.95 * qi(ie * 17 * e), Ui = (e, t) => tI(ut(e - ni(t))) - fi(t);
  function Ta(e, t) {
    let i = Ui(e, t), n = ie * e, s = ie * t, r = 1 - g(0.12, 2.4, tI(i)), o = tI(ut(e - Di(t))), R = g(1, 21, i), l = g(24, 118, i), I = g(65, 226, i), a = Ge(4 * n - 3 * s) * 1.6 + qi(7 * n + 5 * s) * 1.2 + Ge(6 * n - 14 * s) * 0.89, m = qi(5 * s + 2.7 * qi(3 * n)) + 0.64 * Ge(7 * n + 4 * s + 2.6 * qi(3 * s)) + 0.23 * Ge(17 * n - 14 * s);
    return -1.08 + g(-2.87, 1.35, i) * 1.44 + g(0, 8, i) * 0.86 + r * (0.102 * qi(n * 249 + s * 109) + 0.054 * qi(n * 475 - s * 210) + 0.023 * qi(s * 382 - n * 348)) - 0.081 * (1 - g(0.15, 1.23, o)) + R * (0.46 * Ge(44 * n + 18 * s) + 0.27 * qi(23 * s - 48 * n) + 0.19 * Ge(52 * s)) + l * (4.4 + a + 0.88 * qi(14 * n + 17 * s) + 0.36 * Ge(32 * n - 27 * s)) + I * (13.9 + m * 6.2 + a * 1.36 + 6 * g(-0.2, 0.98, Ge(2 * n + s)) + 1.4 * qi(20 * s - 9 * n));
  }
  var Un = [], no = [];
  for (let e = -384; e < 384; e += e < -48 || e >= 48 ? 2 : 0.5) Un.push(e);
  Un.push(384);
  for (let e = -384; e <= 384; e += 1) no.push(e);
  var Xt = Un.length, Ee = no.length, iI = (e) => fs(168, (e + 384) * 0.5) + F((e + 48) * 2, 0, 192) + Ka(0, (e - 48) * 0.5), Yi = new Float32Array(Xt * Ee);
  for (let e = 0; e < Ee; e++) for (let t = 0; t < Xt; t++) Yi[t + e * Xt] = Ta(Un[t], no[e]);
  function ht(e, t) {
    let i = iI(ut(e)), n = ut(t) + 384, s = fs(Xt - 2, Ua(i)), r = fs(Ee - 2, Ua(n)), o = i - s, R = n - r, l = s + r * Xt;
    return o + R <= 1 ? Yi[l] * (1 - o - R) + o * Yi[l + 1] + R * Yi[l + Xt] : Yi[l + Xt + 1] * (o + R - 1) + (1 - o) * Yi[l + Xt] + (1 - R) * Yi[l + 1];
  }
  var Ps = `
fn zelle(pos:vec2f)->vec2f {
 let p=pos-768.*floor((pos+384.)/768.);
 return vec2f(min(168.,(p.x+384.)*.5)+clamp((p.x+48.)*2.,0.,192.)+max(0.,(p.x-48.)*.5),p.y+384.);
}
fn flu(t:f32)->f32{
 let k=t*TAU/768.;
 return 16.7*sin(k*2.+.45)+7.3*sin(k*5.-1.42)+2.05*sin(k*10.+.7);
}
fn breite(t:f32)->f32{
 let k=t*TAU/768.;
 return 8.45+1.35*sin(k*9.+.8)+.73*sin(k*21.)+.32*sin(k*62.)+3.6*smoothstep(.17,.95,cos(k*4.+.45));
}
// The soil net uses the diagonal from (1.0) to (0.1).
fn untergrund(p:vec3f)->f32{
 let q=zelle(vec2f(p.x,-p.z));
 let k=vec2i(floor(q));
 let f=fract(q);
 let unten=f.x+f.y<=1.;
 let h=textureLoad(hoehen,k+select(vec2i(1),vec2i(0),unten),0).r;
 let hx=textureLoad(hoehen,k+vec2i(1,0),0).r;
 let hz=textureLoad(hoehen,k+vec2i(0,1),0).r;
 let uv=select(1.-f.yx,f,unten);
 return h+dot(uv,vec2f(hx,hz)-h);
}
`;
  function sI() {
    return { w: Xt, h: Ee, data: Yi, hoehe: ht, verankern(e, t) {
      for (let i of e) {
        let n = t[i.k];
        if (n.schwimmt) {
          i.erde = -999;
          continue;
        }
        i.erde = ht(i.x, -i.z), i.y = i.erde - fs(0.079, 0.016 * i.size * Ca(n.h));
      }
    } };
  }
  function rI() {
    let e = new Float32Array(Xt * Ee * 8);
    for (let s = 0; s < Ee; s++) for (let r = 0; r < Xt; r++) {
      let o = r + s * Xt, R = Un[r], l = no[s], I = r === 0 || r === Xt - 1 ? 4 : Un[r + 1] - Un[r - 1], a = (Yi[o - (r === 0 ? 2 - Xt : 1)] - Yi[o + (r === Xt - 1 ? 2 - Xt : 1)]) / I, m = 0.5 * (Yi[o + (s === Ee - 1 ? 2 - Ee : 1) * Xt] - Yi[o - (s === 0 ? 2 - Ee : 1) * Xt]), A = 1 / Ca(1 + a * a + m * m);
      e.set([R, Yi[o], -l, a * A, A, m * A, F(R - Di(l), -15, 15), F(Ui(R, l), -8.8, 8.9)], o * 8);
    }
    let t = new Uint32Array(6 * (Ee - 1) * (Xt - 1)), i = [], n = 0;
    for (let s = -384; s < 384; s += 32) for (let r = -384; r < 384; r += 32) {
      let o = n, R = iI(r), l = iI(r + 32);
      for (let I = s + 384; I < s + 384 + 32; I++) for (let a = R; a < l; a++) {
        let m = a + I * Xt;
        t[n++] = m, t[n++] = m + 1, t[n++] = m + Xt, t[n++] = m + 1, t[n++] = m + Xt + 1, t[n++] = m + Xt;
      }
      i.push({ x: r + 16, z: -s - 16, y: ht(r + 16, s + 16), start: o, n: n - o, r: 36 });
    }
    return { v: e, tr: t, teile: i };
  }
  var { abs: za, min: oI, max: ja, floor: _e } = Math, ae = 8, Me = 768 / ae;
  function Ga(e) {
    let t = 0, i = 1 / 0, n = -1 / 0, s = Array.from({ length: ae * ae }, () => e.map(() => []));
    for (let a of e) if (a.bo) for (let m of a.group) {
      let A = oI(ae - 1, _e((m.x + 384) / Me)), q = oI(ae - 1, _e((m.z + 384) / Me));
      s[A + ae * q][a.index].push(m), t = ja(t, m.r), i = oI(i, m.y - 2), n = ja(n, m.y + m.h + 2);
    }
    let r = (n + i) * 0.5, o = Math.hypot((n - i) * 0.5, Me / Math.SQRT2 + t) + 2, R = [], l = [];
    function I(a, m, A, q, V, c, J, p) {
      R.length = 0;
      let u = r - a.y, y = p + o, k = _e((a.x + 384 - y) / Me), Z = _e((a.x + 384 + y) / Me), C = _e((a.z + 384 - y) / Me), E = _e((a.z + 384 + y) / Me);
      for (let U = C; U <= E; U++) {
        let S = _e(U / ae), h = (U + 0.5) * Me - 384 - a.z;
        for (let d = k; d <= Z; d++) {
          let K = (d + 0.5) * Me - 384 - a.x;
          if (K * K + h * h > y * y) continue;
          let G = K * m.x + u * m.y + h * m.z;
          if (G < -o || za(K * A[0] + u * A[4] + h * A[8]) > q * G + c * o || za(K * A[1] + u * A[5] + h * A[9]) > V * G + J * o) continue;
          let T = _e(d / ae), z = l[R.length] ?? (l[R.length] = {});
          z.liste = s[d - ae * T + ae * (U - ae * S)], z.x = T * 768, z.z = S * 768, z.d = K * K + u * u + h * h, R.push(z);
        }
      }
      return R.sort((U, S) => U.d - S.d), R;
    }
    return I;
  }
  var { abs: ZJ, min: Ze, max: me, cos: QJ, sin: dJ, atan2: kJ, ceil: Ma, floor: ro } = Math, Wa = [];
  function ga(e, t) {
    let i = e * 2 + 1, n = new Float32Array(i * i);
    return n.fill(-1.78), { n: e, k: i, f: n, r: 1 / t };
  }
  function Na(e, t, i, n, s, r, o, R, l, I, a, m) {
    let { n: A, k: q, f: V, r: c } = e, J = t * c + A, p = n * c + A, u = s * c, y = o * c, k = R * c, Z = I * c, C = me(0, Ma(J + Ze(0, u, k))), E = Ze(q - 1, ro(J + me(0, u, k))), U = me(0, Ma(p + Ze(0, y, Z))), S = Ze(q - 1, ro(p + me(0, y, Z))), h = a / c;
    for (let d = U; d <= S; d++) for (let K = C; K <= E; K++) {
      let G = ((K - J) * I - (d - p) * R) * h, T = ((d - p) * s - (K - J) * o) * h;
      if (G < -1e-5 || T < -1e-5 || G + T > 1.00001) continue;
      let z = i + G * r + T * l;
      z < m && z > V[K + d * q] && (V[K + d * q] = z);
    }
  }
  function oo(e, t, i, n, s, r, o = 0, R = null) {
    let l = ga(27, 0.035), I = ga(15, 9e-3);
    for (let a = n; a < s; a += 3) {
      let m = i[a] - o;
      if (R && R[m * 60 + 15] !== 0) continue;
      let A = m * r, q = (i[a + 1] - o) * r, V = (i[a + 2] - o) * r, c = t[A] - e.x, J = t[A + 1] - e.y, p = t[A + 2] - e.z, u = t[q] - t[A], y = t[q + 1] - t[A + 1], k = t[q + 2] - t[A + 2], Z = t[V] - t[A], C = t[V + 1] - t[A + 1], E = t[V + 2] - t[A + 2];
      if (J + Ze(0, y, C) > 0.24 || J + me(0, y, C) < -0.88 || c + Ze(0, u, Z) > 0.96 || c + me(0, u, Z) < -0.96 || p + Ze(0, k, E) > 0.96 || p + me(0, k, E) < -0.96) continue;
      let U = u * E - k * Z;
      ZJ(U) < 1e-8 || (Na(l, c, J, p, u, y, k, Z, C, E, 1 / U, 0.24), Na(I, c, J, p, u, y, k, Z, C, E, 1 / U, 0.066));
    }
    return Wa.push({ grob: l, fein: I }) - 1;
  }
  function UJ(e, t, i) {
    let { n, k: s, f: r, r: o } = e, R = n + t * o, l = n + i * o;
    if (R < 0 || l < 0 || R >= s - 1 || l >= s - 1) return -1.78;
    let I = ro(R), a = ro(l), m = I + a * s, A = R - I, q = l - a, V = r[m], c = r[m + 1], J = r[m + s], p = r[m + s + 1];
    return me(V, c, J, p) - Ze(V, c, J, p) > 0.17 ? r[m + (A > 0.5 ? 1 : 0) + (q > 0.5 ? s : 0)] : ((1 - A) * V + A * c) * (1 - q) + q * ((1 - A) * J + A * p);
  }
  function wa(e, t, i) {
    let n = e?.astform, s = Wa[n?.profil];
    if (!s) return null;
    let { grob: r, fein: o } = s, R = QJ(t), l = dJ(t), I = e.id === -1 ? e.host : null, a = I?.size ?? 1, m = (R * (I?.c ?? 1) + l * (I?.s ?? 0)) / a, A = (l * (I?.c ?? 1) - R * (I?.s ?? 0)) / a, q = (c, J, p = false) => UJ(p ? o : r, c * m + J * A, c * A - J * m) * a, V = 0.92;
    for (let c = 0; c < 19; c++) {
      let J = 0.094 + c * 0.034, p = J < 0.34 ? 0.06 : 0.036, u = me(q(0, -J), q(-p, -J), q(p, -J));
      V = Ze(V, kJ(0.077 - u, J));
    }
    if (i) for (let c = 0; c < 8; c++) {
      let J = c < 4 ? -1 : 1, p = c % 4, u = p % 2 ? 1 : -1, y = p === 1 || p === 2 ? 0.055 : 0.044;
      for (let k = 0; k < 4; k++) {
        let Z = k * 0.286, C = J * (0.037 + u * Z * 0.021), E = (p < 2 ? 1 : -1) * Z * y, U = q(C, E, true);
        i[c * 4 + k] = me(-0.046, Ze(0.041, U));
      }
    }
    return me(-0.165, V);
  }
  var Ae = [{ id: "kapok", h: 16.282089233398438, ymin: -0.1550450325012207, rad: 11.653708060621682, leafMin: 0.5282106399536133, count: 88800, levels: [[119982, 0], [73428, 119982], [42222, 193410], [27654, 235632], [18732, 263286]], breite: 2.24, texel: 1024, relief: 1.25, moos: 0.63, fern: 1, w: 1536 }, { id: "wuergfeige", h: 13.33224868774414, ymin: -0.15299320220947266, rad: 11.754913396560626, leafMin: 0.8087239265441895, count: 115586, levels: [[126867, 0], [77946, 126867], [47802, 204813], [33789, 252615], [26001, 286404]], breite: 1.513, texel: 1024, relief: 0.886, moos: 0.646, fern: 1, w: 1536 }, { id: "mahagoni", h: 26.93099021911621, ymin: -0.19873714447021484, rad: 14.269142332404309, leafMin: 1.299799919128418, count: 81632, levels: [[113685, 0], [72792, 113685], [41343, 186477], [24618, 227820], [13602, 252438]], breite: 2.078, texel: 1024, relief: 1.307, moos: 0.43, fern: 1, w: 1536 }, { id: "paranuss", h: 24.858875274658203, ymin: -0.17860722541809082, rad: 14.228577123475029, leafMin: 0.3128695487976074, count: 81299, levels: [[114618, 0], [71364, 114618], [40419, 185982], [23088, 226401], [13599, 249489]], breite: 2.012, texel: 1024, relief: 1.19, moos: 0.839, fern: 1, w: 1536 }, { id: "bretter", h: 14.400873184204102, ymin: -0.16225290298461914, rad: 9.648270541698313, leafMin: 0.6832151412963867, count: 104083, levels: [[115413, 0], [74022, 115413], [43368, 189435], [25941, 232803], [15762, 258744]], breite: 1.88, texel: 1024, relief: 1.15, moos: 1, fern: 1, w: 1536 }, { id: "capirona", h: 22.840572357177734, ymin: -0.18482255935668945, rad: 9.60977502685389, leafMin: 7.649738311767578, count: 66642, levels: [[86472, 0], [58143, 86472], [36672, 144615], [22449, 181287], [13089, 203736]], breite: 2.66, texel: 1024, relief: 0.68, moos: 0.123, fern: 1, w: 1536 }, { id: "kautschuk", h: 19.885967254638672, ymin: -0.15822649002075195, rad: 9.134017131851847, leafMin: 1.3189873695373535, count: 57465, levels: [[76464, 0], [49770, 76464], [30846, 126234], [18789, 157080], [11082, 175869]], breite: 1.923, texel: 1024, relief: 0.937, moos: 0.43, fern: 1, w: 1536 }, { id: "gumbolimbo", h: 14.212257385253906, ymin: -0.15914297103881836, rad: 9.681742093542152, leafMin: 1.1001849174499512, count: 40291, levels: [[40968, 0], [34434, 40968], [24555, 75402], [15216, 99957], [7068, 115173]], breite: 1.52, texel: 1024, relief: 0.925, moos: 0.197, fern: 1, w: 1536 }, { id: "jequitiba", h: 17.563735961914062, ymin: -0.13848495483398438, rad: 7.739991920503978, leafMin: 0.38665771484375, count: 75199, levels: [[112653, 0], [72438, 112653], [41157, 185091], [24846, 226248], [13653, 251094]], breite: 1.795, texel: 1024, relief: 1.328, moos: 0.853, fern: 1, w: 1536 }, { id: "jatoba", h: 16.75782012939453, ymin: -0.1524200439453125, rad: 9.346206639579224, leafMin: 0.16718053817749023, count: 69082, levels: [[113361, 0], [50604, 113361], [34938, 163965], [20433, 198903], [11205, 219336]], breite: 2.18, texel: 1024, relief: 0.942, moos: 1.072, fern: 1, w: 1536 }, { id: "buriti", h: 20.503847122192383, ymin: -0.2962641716003418, rad: 5.219274830808417, leafMin: 13.555025100708008, count: 6616, levels: [[8607, 0], [7041, 8607], [5301, 15648], [2919, 20949], [2415, 23868]], breite: 1.96, texel: 1024, relief: 1.18, moos: 0.569, fern: 1, w: 1536, trieb: "rohr" }, { id: "socratea", h: 9.306072235107422, ymin: -0.19585537910461426, rad: 3.4406983638858444, leafMin: 5.0913848876953125, count: 33448, levels: [[39621, 0], [31020, 39621], [23160, 70641], [15990, 93801], [10854, 109791]], breite: 1.944, texel: 1024, relief: 0.943, moos: 0.329, fern: 0.7905493377483445, w: 1536, trieb: "rohr" }, { id: "huasai", h: 16.26558494567871, ymin: -0.299884557723999, rad: 4.59747078658435, leafMin: 9.296542167663574, count: 28171, levels: [[44391, 0], [35133, 44391], [25683, 79524], [17871, 105207], [11484, 123078]], breite: 1.43, texel: 1024, relief: 0.794, moos: 0.289, fern: 1, w: 1536, trieb: "rohr" }, { id: "cetico", h: 11.870770454406738, ymin: -0.11233997344970703, rad: 4.013251561527891, leafMin: 0.09275197982788086, count: 28300, levels: [[41766, 0], [34146, 41766], [21726, 75912], [10200, 97638], [6363, 107838]], breite: 1.476, texel: 1024, relief: 0.81, moos: 0.261, fern: 0.8408023178807947, w: 1536 }, { id: "acai", h: 15.866846084594727, ymin: -0.21620416641235352, rad: 5.700678102298681, leafMin: 5.684613227844238, count: 31471, levels: [[43359, 0], [34221, 43359], [26598, 77580], [19941, 104178], [14034, 124119]], breite: 1.415, texel: 1024, relief: 0.81, moos: 0.332, fern: 0.8663693708609271, w: 1536, trieb: "rohr" }, { id: "kakao", h: 4.464105606079102, ymin: -0.05416417121887207, rad: 2.9316959061388554, leafMin: 1.2649383544921875, count: 46672, levels: [[68370, 0], [41376, 68370], [24894, 109746], [14640, 134640], [9996, 149280]], breite: 1.376, texel: 512, relief: 0.953, moos: 0.541, fern: 0.4541951986754967, w: 1536 }, { id: "inga", h: 4.128280162811279, ymin: -0.05772995948791504, rad: 4.2965648070178135, leafMin: 1.0919265747070312, count: 46933, levels: [[48693, 0], [36402, 48693], [25500, 85095], [15840, 110595], [9879, 126435]], breite: 1.534, texel: 512, relief: 0.787, moos: 0.428, fern: 0.460033940397351, w: 1536 }, { id: "ameisenbaum", h: 2.91886043548584, ymin: -0.03651285171508789, rad: 1.6300056518653432, leafMin: 1.1731648445129395, count: 14331, levels: [[12018, 0], [9906, 12018], [7275, 21924], [4749, 29199], [3354, 33948]], breite: 1.425, texel: 512, relief: 0.87, moos: 0.3, fern: 0.320766059602649, w: 1536 }, { id: "bambuspalme", h: 2.2125372886657715, ymin: -0.04617786407470703, rad: 1.2491238280060546, leafMin: 0.14912080764770508, count: 12442, levels: [[11814, 0], [10734, 11814], [9390, 22548], [7470, 31938], [4086, 39408]], breite: 0.83, texel: 512, relief: 0.73, moos: 0.388, fern: 0.2841746688741722, w: 1536, trieb: "rohr" }, { id: "wildbanane", h: 3.263312339782715, ymin: -0.06509733200073242, rad: 2.157293028183153, leafMin: 0.8499531745910645, count: 4282, levels: [[6660, 0], [5124, 6660], [3840, 11784], [1278, 15624], [930, 16902]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.33159205298013245, w: 1536, trieb: "staude", aufbau: "scheide" }, { id: "monstera", h: 2.381075859069824, ymin: -0.08214306831359863, rad: 1.5322616800601851, leafMin: 0.08649992942810059, count: 3785, levels: [[6420, 0], [5337, 6420], [3405, 11757], [1206, 15162], [870, 16368]], breite: 1.406, texel: 512, relief: 1, moos: 0.689, fern: 0.2819102649006623, w: 1536, trieb: "staude", aufbau: "kletter" }, { id: "rostrata", h: 3.102842330932617, ymin: -0.06127524375915527, rad: 1.9406089452737478, leafMin: 0.602851152420044, count: 7271, levels: [[12387, 0], [9345, 12387], [5901, 21732], [3459, 27633], [2469, 31092]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.3009809602649007, w: 1536, trieb: "staude", aufbau: "scheide" }, { id: "helikonie", h: 2.3110604286193848, ymin: -0.04534578323364258, rad: 1.4239478594829893, leafMin: 0.5363645553588867, count: 5840, levels: [[9789, 0], [7533, 9789], [5361, 17322], [1929, 22683], [1545, 24612]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.24720761589403975, w: 1536, trieb: "staude", aufbau: "scheide" }, { id: "blattpfeffer", h: 1.3578004837036133, ymin: -0.03910636901855469, rad: 0.9489295272580474, leafMin: 0.2523641586303711, count: 12429, levels: [[18720, 0], [14724, 18720], [10050, 33444], [6834, 43494], [4434, 50328]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.224417880794702, w: 1536, trieb: "staude", aufbau: "stock" }, { id: "anthurie", h: 0.5744245052337646, ymin: -0.0183260440826416, rad: 0.5700952546026204, leafMin: 0.03805208206176758, count: 2573, levels: [[3798, 0], [2856, 3798], [1818, 6654], [762, 8472], [738, 9234]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.14247317880794702, w: 1536, trieb: "staude", aufbau: "rosette" }, { id: "schwertfarn", h: 0.713916540145874, ymin: -0.027776002883911133, rad: 0.8438589601893063, leafMin: 0.016643762588500977, count: 5706, levels: [[5055, 0], [4653, 5055], [4221, 9708], [3957, 13929], [3639, 17886]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.1764152317880795, w: 1536, trieb: "staude", aufbau: "rosette" }, { id: "einblatt", h: 0.763298511505127, ymin: -0.025411605834960938, rad: 0.6398401106057281, leafMin: 0.1733081340789795, count: 4194, levels: [[6645, 0], [5289, 6645], [3513, 11934], [1275, 15447], [927, 16722]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.15495976821192053, w: 1536, trieb: "staude", aufbau: "stiel" }, { id: "mangrovenfarn", h: 1.6022915840148926, ymin: -0.043323516845703125, rad: 1.3569392211546172, leafMin: 0.05245566368103027, count: 4007, levels: [[3567, 0], [3345, 3567], [3087, 6912], [2823, 9999], [2565, 12822]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.25660463576158943, w: 1536, trieb: "staude", aufbau: "rosette" }, { id: "taro", h: 1.9816856384277344, ymin: -0.04490327835083008, rad: 1.7560894511595806, leafMin: 0.4062652587890625, count: 3822, levels: [[6411, 0], [4977, 6411], [3258, 11388], [1194, 14646], [864, 15840]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.2796402317880795, w: 1536, trieb: "staude", aufbau: "stiel" }, { id: "rosettenfarn", h: 0.7663321495056152, ymin: -0.025941848754882812, rad: 0.6210016853022594, leafMin: 0.038494110107421875, count: 5510, levels: [[5625, 0], [5223, 5625], [4755, 10848], [4419, 15603], [4035, 20022]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.16445496688741723, w: 1536, trieb: "staude", aufbau: "rosette" }, { id: "bahiagras", h: 0.451674222946167, ymin: -0.012623310089111328, rad: 0.325024906680435, leafMin: -0.001806020736694336, count: 6818, levels: [[7431, 0], [5847, 7431], [4263, 13278], [3219, 17541], [2127, 20760]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.09150314569536425, w: 1536, trieb: "staude", aufbau: "horst" }, { id: "victoria", h: 1.0071625709533691, ymin: -0.0773000717163086, rad: 3.066703566523011, leafMin: 0.39704394340515137, count: 10591, levels: [[19824, 0], [14658, 19824], [9408, 34482], [4956, 43890], [2793, 48846]], breite: 1, texel: 512, relief: 1, moos: 0.689, fern: 0.3686478476821192, w: 1536, trieb: "staude", aufbau: "teich" }];
  var { sin: Ba, cos: KJ, abs: Ro, min: CJ, max: Oa, floor: Je, sqrt: TJ, round: qV } = Math, Kn = [], zi = [], RI = {}, vs = [];
  function Cn(e) {
    return function() {
      return e = Math.imul(e, 1664525) + 1013904223 >>> 0, e / 4294967296;
    };
  }
  var yn = 768 / 16, II = (e, t) => e - Math.floor(e / yn) * yn + yn * (t - Math.floor(t / yn) * yn), Io = (e, t) => II(Je(e / 16), Je(t / 16));
  function lo() {
    return Array.from({ length: yn * yn }, () => []);
  }
  var lI = lo(), zJ = lo();
  function aI(e, t, i, n, s = []) {
    s.length = 0;
    for (let r = Je((i - n) / 16); r <= Je((i + n) / 16); r++) for (let o = Je((t - n) / 16); o <= Je((t + n) / 16); o++) {
      let R = e[II(o, r)];
      for (let l = 0; l < R.length; l++) s.push(R[l]);
    }
    return s;
  }
  function xa() {
    let e = Cn(1932913), t = (c, J) => c + (J - c) * e(), i = (c) => c[Je(e() * c.length)], n = {};
    for (let c = 0; c < Ae.length; c++) {
      let J = Ae[c];
      J.index = c, J.group = [], J.bo = J.h > 7, J.klein = J.h < 2.8, J.schwimmt = J.id === "victoria", J.stop = J.bo ? 232 : J.h > 1.8 ? 98 : J.h > 1 ? 57 : J.id === "bahiagras" ? 14 : 36, n[J.id] = J;
    }
    function s(c, J, p, u, y = qt * e(), k = false) {
      J = ut(J), p = ut(p);
      let Z = n[c], C = Z.schwimmt ? 0.014 - Z.leafMin * u : ht(J, p) - CJ(0.079, 0.016 * u * TJ(Z.h)), E = { x: J, y: C, z: -p, c: KJ(y), s: Ba(y), h: Z.h * u, r: Z.rad * u, size: u, k: Z.index, farbe: t(0.84, 1.12), erde: C, sicht: 1, keeper: k };
      Kn.push(E), Z.group.push(E);
      let U = Z.bo ? lI : zJ;
      return (E.h > 0.48 || Z.schwimmt) && U[Io(E.x, E.z)].push(E), E;
    }
    let r = 0;
    for (let c of [0, 86, 174, 268, 357, 450, 552, 644]) {
      let J = r % 2 ? -1 : 1, p = ni(c), u = p + J * (fi(c) + 1.62), y = s("capirona", u, c, 0.91 + 0.08 * Ba(r * 23), 0.53 + r * 1.17, true);
      vs.push({ host: y, sign: J, xf: p, t: ut(c), id: r++ });
    }
    let o = ["buriti", "socratea", "acai", "huasai", "socratea", "cetico"], R = ["kapok", "paranuss", "mahagoni", "bretter", "wuergfeige", "capirona", "jequitiba", "kautschuk", "gumbolimbo", "jatoba", "paranuss"], l = vs.length, I = lo();
    for (let { host: c } of vs) I[Io(c.x, c.z)].push([c.x, c.z, 3.8]);
    function a(c, J, p) {
      for (let u = Je((J - 7) / 16); u <= Je((J + 7) / 16); u++) for (let y = Je((c - 7) / 16); y <= Je((c + 7) / 16); y++) for (let [k, Z, C] of I[II(y, u)]) if (ut(k - c) ** 2 + ut(Z - J) ** 2 < (C + p) ** 2) return true;
      return false;
    }
    for (let c = 0; c < 2; c++) {
      let J = c ? 160 : 98, p = 768 / J;
      for (let u = 0; u < J; u++) for (let y = 0; y < J; y++) {
        let k = (u + t(0.02, 0.98)) * p - 384, Z = (y + t(0.02, 0.98)) * p - 384, C = Ui(k, Z), E = Ro(ut(k - Di(Z)));
        if (c === 1 && e() > 0.46 || C < (c ? 0.92 : 5.7) || E < (c ? 2.55 : 4.7) || a(k, -Z, c ? 0.96 : 2.33)) continue;
        let U = t(0.8, 1.37), S = i(c ? o : R);
        I[Io(k, -Z)].push([k, -Z, (n[S].rad > 6 ? 2.36 : 1.04) * U]), ++l * 37 % 5 !== 0 ? s(S, k, Z, U) : (e(), e());
      }
    }
    let m = Kn.length;
    Object.assign(RI, { vorher: l, nachher: m, prozent: 100 * (1 - m / l) });
    let A = ["schwertfarn", "einblatt", "monstera", "anthurie", "schwertfarn", "rosettenfarn", "blattpfeffer", "schwertfarn", "helikonie", "bambuspalme"], q = ["kakao", "inga", "bambuspalme", "wildbanane", "wildbanane", "ameisenbaum", "rostrata", "monstera"], V = ["wildbanane", "taro", "mangrovenfarn", "rostrata", "helikonie", "mangrovenfarn"];
    for (let c = 0; c < 41e3; c++) {
      let J = t(-384, 384), p = c < 6200 ? ni(J) + i([-1, 1]) * t(5, 34) : t(-384, 384), u = Ui(p, J), y = Ro(ut(p - Di(J)));
      u < 0.71 || y < 1.73 || y < 3.2 && e() < 0.8 || s(i(u < 4 ? V : q), p, J, t(0.57, 1.17));
    }
    for (let c = 0; c < 38500; c++) {
      let J = t(-384, 384), p = c < 8800 ? ni(J) + i([-1, 1]) * t(7, 29) : t(-384, 384), u = i(Ui(p, J) < 4 ? ["mangrovenfarn", "taro", "schwertfarn", "einblatt"] : A), y = n[u].h < 1 ? 8 : 4;
      for (let k = 0; k < y; k++) {
        let Z = p + t(-2.2, 2.2), C = J + t(-2.2, 2.2), E = t(0.48, 1.2);
        Ui(Z, C) < 0.23 || Ro(ut(Z - Di(C))) < 0.83 + E * 0.42 || s(u, Z, C, E);
      }
    }
    for (let c = 0; c < 9800; c++) {
      let J = t(-384, 384), p = i([-1, 1]), u = c < 3300 ? Di(J) + t(-4.3, 4.3) : c < 6900 ? ni(J) + p * (fi(J) + t(-0.16, 4.2)) : t(-384, 384);
      for (let y = 0; y < 6; y++) {
        let k = u + t(-0.86, 0.86), Z = J + t(-0.79, 0.79);
        Ro(ut(Di(Z) - k)) > 0.64 && Ui(k, Z) > 0.08 && s("bahiagras", k, Z, t(0.36, 1.1));
      }
    }
    for (let c = 0; c < 156; c++) {
      let J = (c + e() * 0.33) * 768 / 156 - 384, p = c % 3 === 0 ? 1 : -1;
      e() < 0.79 && s("victoria", ni(J) + p * (fi(J) - t(2.91, 4.55)), J, t(0.47, 0.82));
    }
  }
  function Da(e) {
    e.zonen = lo();
    let t = 0;
    for (let i of e.group) e.zonen[Io(i.x, i.z)].push(i), t = Oa(t, i.size);
    e.suchradius = 60.4 * e.fern * Oa(0.78, t);
  }
  function Ha(e, t, i) {
    return aI(e.zonen, t.x, t.z, e.suchradius, i);
  }
  var { abs: mI, min: Tn, max: Pi, sqrt: Fa, floor: yi, ceil: AI, hypot: fa } = Math;
  function Pa(e, t, i) {
    if (e.schwimmt || e.h < 0.48) return;
    let s = 1 / (e.bo ? Pi(0.091, Tn(0.164, e.h / 130)) : Pi(0.045, e.h / 48)), r = AI(2 * e.rad * s) + 5, o = AI((e.h - e.ymin) * s) + 5, R = r * 0.5, l = 2 - e.ymin * s, I = new Uint8Array(Math.ceil(r * o * r / 4)), [a, m] = e.levels[0], A = new Float32Array(t.buffer, t.byteOffset, 15 * e.count), q = new Uint32Array(t.buffer, t.byteOffset + 60 * e.count + m * 4, a), V = i.data, c = i.width, J = (k) => [A[15 * k], A[15 * k + 1], A[15 * k + 2], A[15 * k + 5], 1 - A[15 * k + 6]], p = (k, Z) => Fa((k[0] - Z[0]) ** 2 + (k[1] - Z[1]) ** 2 + (k[2] - Z[2]) ** 2), u = [];
    for (let k = 0; k < a; k += 3) {
      let Z = q[k], C = q[k + 1], E = q[k + 2], U = t[Z * 60 + 15], S = U === 0 ? 3 : U === 1 ? 2 : 1, h = J(Z), d = J(C), K = J(E), G = Pi(1, AI(Pi(p(h, d), p(d, K), p(h, K)) * s * 1.72));
      if (S === 3 && e.bo && h[1] > 2.5 && mI(h[0]) + mI(h[2]) > 0.93) {
        let T = (t[Z * 60 + 13] << 24 >> 24) + (t[C * 60 + 13] << 24 >> 24) + (t[E * 60 + 13] << 24 >> 24);
        if (T > 274 && T <= 381) {
          let z = (h[0] + d[0] + K[0]) / 3, W = (h[1] + d[1] + K[1]) / 3, N = (h[2] + d[2] + K[2]) / 3, O = d[0] - h[0], M = d[2] - h[2], w = K[0] - h[0], B = K[2] - h[2], x = mI(O * B - M * w);
          if (x > 27e-4 && Pi(h[1], d[1], K[1]) - Tn(h[1], d[1], K[1]) < 0.36) {
            let Y = d[1] - h[1], X = K[1] - h[1], st = O * B - M * w, tt = F((Y * B - M * X) / st, -0.41, 0.41), It = F((O * X - Y * w) / st, -0.41, 0.41), Tt = fa(z, N);
            u.push({ x: z, y: W, z: N, surf: x, sx: tt, sz: It, rx: N / Tt, rz: -z / Tt, r: F(1.09 * Fa(x), 0.063, 0.193) });
          }
        }
      }
      for (let T = 0; T < 5; T++) d[T] = (d[T] - h[T]) / G, K[T] = (K[T] - h[T]) / G;
      for (let T = 0; T <= G; T++) {
        let z = h[0] + T * d[0], W = h[1] + T * d[1], N = h[2] + T * d[2], O = h[3] + T * d[3], M = h[4] + T * d[4];
        for (let w = 0; w <= G - T; w++) {
          if (U !== 2 || V[((yi(O * c) & c - 1) + (yi(M * c) & c - 1) * c) * 4 + 3] > 79) {
            let B = yi(z * s + R) + r * (yi(W * s + l) + o * yi(N * s + R)), x = B >>> 2, Y = (B & 3) * 2, X = I[x] >>> Y & 3;
            S > X && (I[x] += S - X << Y);
          }
          z += K[0], W += K[1], N += K[2], O += K[3], M += K[4];
        }
      }
    }
    let y = jJ(I, r, o, s, R, l);
    if (e.treffer = y, e.sitze = [], e.gitter = I.byteLength, e.bo) {
      u.sort((k, Z) => Z.surf - k.surf);
      for (let k of u) {
        if (e.sitze.length >= 14) break;
        y(k.x, k.y + 0.42, k.z, 0.19) || y(k.x, k.y + 0.82, k.z, 0.22) || e.sitze.some((Z) => (Z.x - k.x) ** 2 + (Z.y - k.y) ** 2 + (Z.z - k.z) ** 2 < 1.6) || (k.profil = oo(k, A, q, 0, a, 15, 0, t), e.sitze.push(k));
      }
    }
  }
  function jJ(e, t, i, n, s, r) {
    return function(R, l, I, a) {
      let m = R * n + s, A = l * n + r, q = I * n + s, V = a * n, c = Pi(0, yi(m - V)), J = Tn(t - 1, yi(m + V)), p = Pi(0, yi(A - V)), u = Tn(i - 1, yi(A + V)), y = 0;
      for (let k = Pi(0, yi(q - V)), Z = Tn(t - 1, yi(q + V)); k <= Z; k++) for (let C = p; C <= u; C++) {
        let E = t * (C + i * k);
        for (let U = E + c; U <= E + J; U++) {
          let S = e[U >>> 2] >>> (U & 3) * 2 & 3;
          if (S === 3) return 3;
          y = Pi(S, y);
        }
      }
      return y;
    };
  }
  var qI = [];
  function cI(e, t, i, n, s) {
    let r = t.x - e.x, o = t.y - e.y, R = t.z - e.z;
    qI.push({ ...e, u: r, v: o, w: R, l: 1 / (r * r + o * o + R * R), r: i, s: n, id: s });
  }
  var JI = 256, va = (e, t) => (e & 255) + JI * (t & 255), es, ao;
  function Ya(e, t) {
    let i = new Uint32Array(JI * JI + 1), n, s;
    for (let r = 0; r < 2; r++) {
      for (let o = 0; o < e.length; o++) {
        let R = e[o];
        if (!t && (R.h < 0.48 || !Ae[R.k].treffer)) continue;
        let l = 0.417 + (t ? Pi(R.r, R.s) : R.r), I = t ? R.x + R.u : R.x, a = t ? R.z + R.w : R.z, m = yi((Tn(R.x, I) - l) / 3), A = yi((Pi(R.x, I) + l) / 3), q = yi((Tn(R.z, a) - l) / 3), V = yi((Pi(R.z, a) + l) / 3);
        for (let c = m; c <= A; c++) for (let J = q; J <= V; J++) {
          let p = va(c, J);
          r === 0 ? i[p + 1]++ : s[n[p]++] = o;
        }
      }
      if (!r) {
        for (let o = 1; o < i.length; o++) i[o] += i[o - 1];
        n = i.slice(), s = new Uint32Array(i.at(-1));
      }
    }
    return { start: i, idx: s };
  }
  function qe() {
    es || (es = Ya(Kn, false), ao = Ya(qI, true));
  }
  function Lt(e, t, i, n = 0, s = null) {
    es || qe();
    let r = va(yi(e / 3), yi(i / 3)), o = 0;
    for (let R = ao.start[r], l = ao.start[r + 1]; R < l; R++) {
      let I = qI[ao.idx[R]];
      if (s !== null && I.id === s) continue;
      let a = ut(e - I.x), m = t - I.y, A = ut(i - I.z), q = F((a * I.u + m * I.v + A * I.w) * I.l);
      if ((a - q * I.u) ** 2 + (m - q * I.v) ** 2 + (A - q * I.w) ** 2 < (n + I.r + (I.s - I.r) * q) ** 2) return 3;
    }
    for (let R = es.start[r], l = es.start[r + 1]; R < l; R++) {
      let I = Kn[es.idx[R]], a = t - I.y;
      if (a > I.h + n || a < -n) continue;
      let m = ut(e - I.x), A = ut(i - I.z);
      if (m * m + A * A > (n + I.r) ** 2) continue;
      let q = 1 / I.size;
      if (o = Pi(o, Ae[I.k].treffer((m * I.c + A * I.s) * q, a * q, (A * I.c - m * I.s) * q, n * q)), o === 3) return 3;
    }
    return o;
  }
  function mo(e, t = 18) {
    let i = [];
    for (let s of zi) fa(ut(s.x - e.x), s.y - e.y, ut(s.z - e.z)) < t && i.push({ ...s, x: di(s.x, e.x), z: di(s.z, e.z) });
    let n = aI(lI, e.x, e.z, t + 20);
    for (let s of n) {
      let r = ut(s.x - e.x), o = ut(s.z - e.z);
      if (!(r * r + o * o > (t + s.r) ** 2 || e.y > s.y + s.h + t)) for (let R of Ae[s.k].sitze) {
        let l = r + (R.x * s.c - R.z * s.s) * s.size, I = s.y + R.y * s.size - e.y, a = o + (R.z * s.c + R.x * s.s) * s.size;
        if (l * l + I * I + a * a < t * t) {
          let m = { sx: R.sx * s.c - R.sz * s.s, sz: R.sz * s.c + R.sx * s.s, rx: R.rx * s.c - R.rz * s.s, rz: R.rz * s.c + R.rx * s.s, r: R.r * s.size, profil: R.profil };
          i.push({ x: e.x + l, y: e.y + I, z: e.z + a, yaw: e.yaw, id: -1, host: s, astform: m });
        }
      }
    }
    return i;
  }
  var Ao = $e("PACKED_21_LEN_729096");
  var { cos: vi, sin: bt, abs: ge, min: hI, max: Ls, sqrt: Jo, floor: jV, round: La, hypot: bs } = Math, tn = [], ba = [], MJ = (e, t) => bs(e.x - t.x, e.y - t.y, e.z - t.z);
  function Xa(e = false) {
    let t = rI(), i = [], n = [], s = t.v.length / 8, r = Cn(657411), o = (E, U) => E + (U - E) * r();
    function R(E, U, S, h, d, K, G, T) {
      i.push(E, U, S, h, d, K, G, T);
    }
    function l(E) {
      let U = s + i.length / 8 - 1;
      n.push(U - E - 1, U - 1, U, U - E - 1, U, U - E);
    }
    function I(E, U, S, h, d, K = 350, G = 0) {
      let T = n.length;
      d(), n.length > T && tn.push({ x: E, y: U, z: S, start: t.tr.length + T, n: n.length - T, r: h, weit: K, typ: G });
    }
    function a(E, U, S = null) {
      let h = 0;
      for (let d = 0; d < E.length; d++) {
        let K = E[Ls(0, d - 1)], G = E[d], T = E[hI(d + 1, E.length - 1)];
        d && (h += MJ(K, G), S !== null && cI(K, G, K.r, G.r, S));
        let z = T.x - K.x, W = T.z - K.z, N = T.y - K.y, O = bs(z, W) || 1, M = bs(z, W, N) || 1, w = W / O, B = -z / O, x = O / M;
        for (let Y = 0; Y <= U; Y++) {
          let X = Y / U * qt, st = vi(X), tt = bt(X), It = st * w - tt * z / O * N / M, Tt = tt * x, ti = st * B - tt * W / O * N / M, ft = G.r * (0.99 + 0.041 * bt(X * 3 + h * 2) + 0.018 * vi(X * 5 - h * 12));
          R(G.x + ft * It, G.y + ft * Tt, G.z + ft * ti, It, Tt, ti, Y / U, -26 + h * 0.49), d && Y && l(U + 1);
        }
        if (d === 0 || d === E.length - 1) {
          let Y = s + i.length / 8 - 1 - U;
          for (let X = 1; X < U - 1; X++) n.push(Y, Y + X, Y + X + 1);
        }
      }
    }
    for (let { host: E, xf: U, sign: S, id: h, t: d } of vs) {
      let K = E.x, G = E.z, T = U + S * hI(4.65, 0.42 * fi(d)), z = E.y + 2.72 + 0.57 * bt(h * 2.7), W = z + 1.86 + 0.76 * vi(h * 3), N = G + 0.48 * bt(6.91 * h);
      I(K, z, G, 15, () => {
        let O = [];
        for (let tt = 0; tt <= 36; tt++) {
          let It = tt / 30, Tt = It - 1, ti = nt(K, T, It), ft = nt(G, N, It) + bt(6.28 * It) * 0.31 + 0.122 * bt(13.71 * It), dt = nt(z, W, 1 - Tt * Tt) + 0.135 * bt(7.31 * It) + 0.088 * bt(17.16 * It), wt = (0.061 + 0.409 * (1 - F(It / 1.26)) ** 2.12 + 6e-3 * vi(10 * It) + 6e-3 * bt(22.5 * It)) * (1 - 0.83 * g(1.035, 1.21, It));
          O.push({ x: ti, y: dt, z: ft, r: wt });
        }
        let M = n.length;
        a(O, 16, h);
        let w = O[30], B = O[31].x - O[29].x, x = O[31].z - O[29].z, Y = O[31].y - O[29].y, X = B * B + x * x, st = { sx: B * Y / X, sz: x * Y / X, rx: x / Jo(X), rz: -B / Jo(X), r: w.r };
        zi.push({ id: h, x: w.x, y: w.y + w.r * 0.978, z: w.z, r: w.r, astform: st, host: E, yaw: nI(d) - 0.26 * S, flusst: ut(d) }), st.profil = oo(zi.at(-1), i, n, M, n.length, 8, s);
        for (let tt of [8, 15, 20, 35]) {
          let It = O[tt], Tt = tt === 20 ? -1 : 1, ti = [], ft = tt === 35 ? 0.125 : 0.87;
          for (let dt = 0; dt <= 11; dt++) {
            let wt = dt / 11;
            ti.push({ x: It.x - S * (0.98 + bt(tt) * 0.41) * wt * ft, y: It.y + wt * (1.46 + 0.19 * bt(6.283 * wt)) * ft, z: It.z + Tt * (1.55 * wt + 0.26 * bt(4 * wt)) * ft, r: nt(hI(0.185, It.r * 0.83), 0.016 * ft, wt) });
          }
          a(ti, 8, h);
          for (let dt = 0; dt < 2; dt++) {
            let wt = ti[5 + dt * 3], Et = [];
            for (let kt = 0; kt <= 4; kt++) Et.push({ x: wt.x + S * (dt - 0.5) * 0.49 * kt * ft, y: wt.y + kt * 0.083 * ft, z: wt.z + 0.23 * kt * Tt * ft, r: wt.r * 0.58 * (1 - 0.23 * kt) });
            a(Et, 5, h);
          }
        }
      }, 310, 1);
    }
    function m(E, U, S, h) {
      let d = bt(h) * S, K = vi(h) * S, G = o(0.18, 0.37), T = r(), z = o(-0.16, 0.16);
      for (let W = 0; W <= 3; W++) {
        let N = W / 1.5 - 1, O = (1 - N * N) * G + 0.014;
        for (let M = -1; M <= 1; M++) {
          let w = O * M + z * N * N, B = E + N * d - w * K, x = U + N * K + w * d, Y = ht(B, x) + 4e-3 + S * (0.156 * N * N + ge(M) * 0.073);
          R(B, Y, -x, M * 0.32 + N * 0.12, 1, -M * 0.18, T, -10 + ge(M) * 0.24), W && M > -1 && l(3);
        }
      }
    }
    function A(E, U, S, h) {
      let d = ht(E, U) - 0.15 * S, K = o(0.66, 1.31), G = o(0.4, 0.99), T = r(), z = o(0, 6), W = h ? 10 : 6, N = h ? 6 : 3;
      for (let O = 0; O <= N; O++) {
        let M = 0.01 + 2.79 * O / N;
        for (let w = 0; w <= W; w++) {
          let B = z + w * qt / W, x = vi(B) * bt(M), Y = bt(B) * bt(M), X = S * (1 + 0.092 * vi(B * 3 + M) + 0.111 * bt(M * 7 + B * 4));
          R(E + x * X, d + vi(M) * G * X, -U - Y * X * K, x, vi(M) / G, -Y / K, T, -15), w && O && l(W + 1);
        }
      }
      h && S > 0.32 && cI({ x: E, y: d, z: -U }, { x: E, y: d + 0.025, z: -U }, S * 0.62, S * G * 0.8, -2);
    }
    for (let E = -384; E < 384; E += 24) {
      let U = E + 12;
      for (let S of [-1, 1]) {
        let h = ni(U) + fi(U) * S;
        I(h, 1, -U, 23, () => {
          for (let d = 0; d < 57; d++) {
            let K = o(E, E + 24), G = ni(K) + (fi(K) + o(-0.62, 1.8)) * S;
            bt(K * 0.37 + S) + bt(0.194 * K) * 0.72 > -0.52 && A(G, K, 0.071 + 0.849 * r() ** 3, true);
          }
          if (r() < 0.86) {
            let d = ni(U) + (fi(U) + o(0.43, 0.92)) * S, K = [];
            for (let G = 0; G <= 14; G++) {
              let T = G / 14, z = d - 1.42 * S * T + 0.16 * bt(4.74 * T), W = U + 3.16 * T;
              K.push({ x: z, y: ht(z, W) + 0.082 + 0.052 * bt(6 * T), z: -W, r: 0.167 - 0.059 * T + 0.016 * vi(24 * T) });
            }
            a(K, 10, -3);
          }
        }, 153), I(h, 1, -U, 26, () => {
          for (let d = 0; d < 85; d++) {
            let K = o(E, E + 24), G = ni(K) + (fi(K) + o(-0.85, 0.88)) * S;
            A(G, K, 0.029 + 0.136 * r() ** 2, false);
          }
          for (let d = 0; d < 144; d++) {
            let K = o(E, E + 24), G = ni(K) + (fi(K) + o(0.21, 5.51)) * S;
            m(G, K, o(0.035, 0.159), r() * qt);
          }
        }, 31, 2);
      }
      I(Di(U), 1, -U, 26, () => {
        for (let S = 0; S < 390; S++) {
          let h = o(E, E + 24), d = Di(h) + o(-3.2, 3.2);
          Ui(d, h) < 0.38 || ge(d - Di(h)) < 0.4 && r() < 0.7 || m(d, h, o(0.042, 0.18), r() * qt);
        }
        for (let S = 0; S < 55; S++) {
          let h = o(E, E + 24), d = Di(h) + o(-2.6, 2.6);
          A(d, h, 0.032 + 0.11 * r() ** 2, false);
        }
      }, 28, 2);
    }
    let q = e ? 8 : 4;
    for (let E = -384; E < 384; E += 96) for (let U = -384; U < 384; U += 96) I(U + 48, 12, E + 48, 89, () => {
      let S = 96 / q + 1;
      for (let h = 0; h < S; h++) for (let d = 0; d < S; d++) {
        let K = U + d * q, G = E + h * q;
        R(K, ht(K, -G) - 0.91, G, 0, 1, 0, 0, 18), d && h && l(S);
      }
    }, 1060, 4);
    let V = new Uint16Array(Ao.buffer, Ao.byteOffset, Ao.byteLength / 2), c = e ? 3 : 1, J = e ? 3 : 1, p = V[0] / c, u = Math.ceil((V[1] - 1) / J) + 1, y = s + i.length / 8, k = (E, U) => {
      E = (E + p) % p, U = F(U, 0, u - 1);
      let S = E / p * qt, h = U / (u - 1), d = 0.1 * h + 0.9 * h ** 1.8, K = V[2 + E * c + Math.round(U * (V[1] - 1) / (u - 1)) * V[0]], G = 4400 + d * 8700, T = 427 + 210 * (1 - g(0.46, 0.81, h)) * (1 - g(710, 1120, K)), z = 33 + g(0, 0.112, h) * 51 + g(0.09, 0.49, h) * (Ls(0, K - T) * 0.279 + 18) + 33 * h;
      return [bt(S) * G, z, -vi(S) * G];
    };
    for (let E = 0; E < p; E++) {
      let U = tn.length;
      I(0, 0, 0, 0, () => {
        for (let S = 0; S < u; S++) {
          let h = k(E, S), d = k(E - 1, S), K = k(E + 1, S), G = k(E, S - 1), T = k(E, S + 1), z = K.map((B, x) => B - d[x]), W = T.map((B, x) => B - G[x]), N = z[1] * W[2] - z[2] * W[1], O = z[2] * W[0] - z[0] * W[2], M = z[0] * W[1] - z[1] * W[0], w = bs(N, O, M);
          if (R(...h, N / w, O / w, M / w, S / (u - 1), 27), S) {
            let B = y + E * u + S, x = y + (E + 1) % p * u + S;
            n.push(B - 1, B, x, B - 1, x, x - 1);
          }
        }
      }, 999, 3), tn[U].winkel = qt * (E + 0.5) / p;
    }
    let Z = new Float32Array(t.v.length + i.length), C = new Uint32Array(t.tr.length + n.length);
    return Z.set(t.v), Z.set(i, t.v.length), C.set(t.tr), C.set(n, t.tr.length), tn.unshift(...t.teile), ba.push(...tn.filter((E) => E.typ === 4)), [Z, C];
  }
  function qo(e, t, i, n, s, r) {
    let o = -1, R = 0, l = -1, I = 0;
    function a() {
      R > 0 && (e.drawIndexed(R, 1, o, 0, l), I += R, R = 0);
    }
    function m(p, u) {
      (u !== l || p.start !== o + R) && (a(), o = p.start, l = u), R += p.n;
    }
    if (r === 2) {
      for (let p of tn) p.typ === 2 || p.typ >= 3 || m(p, 4);
      a();
      for (let [p, u] of [[1, 0], [0, -1], [1, -1], [-1, 0], [0, 1], [-1, 1], [1, 1], [-1, -1]]) {
        for (let y of tn) y.typ !== 2 && !(y.typ >= 3) && ge(y.x + p * 768) < 470 && ge(y.z + u * 768) < 470 && m(y, 4 + p + u * 3);
        a();
      }
      return I;
    }
    let A = Math.atan(Math.tan(n * 0.5) * bs(1, s)), q = vi(A), V = bt(A), c = 388 + 538 * g(8, 124, ge(t.y));
    for (let p of tn) {
      if (p.typ === 4) continue;
      if (p.typ === 3) {
        let h = p.winkel;
        if (i.x * bt(h) - i.z * vi(h) < q - 0.5 - ge(i.y) * 0.45) continue;
        m(p, 4);
        continue;
      }
      if (r === 1 && p.typ === 2) continue;
      let u = La((t.x - p.x) / 768), y = La((t.z - p.z) / 768), k = p.x + u * 768 - t.x, Z = p.y - (r === 1 ? -t.y : t.y), C = p.z + y * 768 - t.z, E = p.r;
      if (k * k + C * C > ((p.weit ?? 355) + E) ** 2) continue;
      let U = k * i.x + Z * i.y * (r === 1 ? -1 : 1) + C * i.z, S = k * k + Z * Z + C * C - E * E;
      S > 0 && (U < -E || U < q * Jo(S) - V * E) || m(p, 4 + u + y * 3);
    }
    a();
    let J = (c + 126) ** 2;
    for (let p = -2; p <= 2; p++) for (let u = -2; u <= 2; u++) {
      let y = u * 768 - t.x, k = p * 768 - t.z, Z = Ls(0, ge(y) - 384), C = Ls(0, ge(k) - 384);
      if (!(Z * Z + C * C > J)) for (let E of ba) {
        let U = E.x + y, S = E.z + k, h = E.y - (r === 1 ? -t.y : t.y), d = U * U + S * S;
        if (d < 28224 || d > J) continue;
        let K = U * i.x + h * i.y * (r === 1 ? -1 : 1) + S * i.z;
        K < -E.r || K < q * Jo(Ls(0, d + h * h - E.r * E.r)) - V * E.r || m(E, 9 + (u + 2) + 5 * (p + 2));
      }
    }
    return a(), I;
  }
  var $a = $e("PACKED_22_LEN_3538944");
  var _a = $e("PACKED_23_LEN_8617116");
  var tm = $e("PACKED_24_LEN_4815736");
  var im = `struct Camera {vp:mat4x4f, inv:mat4x4f, sunNear:mat4x4f, sunFar:mat4x4f, prev:mat4x4f,eye:vec4f, sun:vec4f, ctl:vec4f, dir:vec4f, wellen:array<vec4f,3>}
@group(0) @binding(0) var<uniform> C:Camera;
struct Fall {ort:vec4f,kurs:vec4f}
struct Hilfe {ziel:vec4f,folge:vec4f,fund:vec4f,ara:vec4f,laub:array<Fall,3>}
@group(1) @binding(0) var<uniform> A:Hilfe;
struct F { @builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) film:vec4f,@location(2) tint:vec3f }
const PI=3.14159265;
fn hash(i:f32)->f32{return fract(sin(dot(vec2f(i,i+11.),vec2f(.16423,71.719)))*3016.259);}
fn rot(p:vec2f,a:f32)->vec2f{return vec2f(cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y);}
@vertex fn feder(@builtin(instance_index) g:u32,@builtin(vertex_index) n:u32)->F{
 let nr=n/6u;
 let uv=(vec2f(f32(nr%8u),f32(nr/8u))+array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(1,0),vec2f(1,1),vec2f(0,1))[n%6u])/vec2f(8.,26.);
 let t=uv.y;let e=uv.x*2.-1.;let a=select(A.ziel,A.folge,g==1u);
 let s=C.eye.w+f32(g)*3.2;
 let y=(t-.5)*1.12;
 let line=sqrt(max(0.,sin(PI*t)));
 let l=(.009+.158*line*smoothstep(.094,.29,t))*e*(1.+.117*sign(e));
 let x=l+.105*sin(y*3.);
 let r=rot(vec2f(x,y),-.31-.14*sin(s*1.94));
 let h=rot(vec2f(r.x,.081*sin(y*4.)+.071*l*l),-atan2(C.dir.x,-C.dir.z)+.49*sin(s*1.861));
 let p=a.xyz+vec3f(h.x,r.y+.057*sin(s*3.),h.y);
 let z=select(1.,.51,g==1u);
 return F(C.vp*vec4f(p-C.eye.xyz,1.),vec2f(e,t),vec4f(a.w,z,0.,0.),vec3f(2.6,1.14,.136));
}
@fragment fn glanz(f:F)->@location(0) vec4f{
 if(f.film.x<.5){discard;}
 let ny=abs(f.uv.x);
 let u=sin(f.uv.y*98.-ny*6.8);
 let bart=smoothstep(.645,.96,ny)*u;
 if(bart>.74){discard;}
 let shaft=1.-smoothstep(.02,.083,ny);
 let glow=.125*u+.23*(1.-ny)+.53*shaft;
 return vec4f(mix(f.tint,vec3f(3.54,2.4,.927),glow)*f.film.y,2.);
}
@vertex fn staub(@builtin(vertex_index) n:u32,@builtin(instance_index) i:u32)->F{
 let q=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1),vec2f(1,-1),vec2f(1,1),vec2f(-1,1))[n];
 let s=C.eye.w;
 let j=f32(i);
 let v=hash(j);let w=hash(j+31.46);
 let t=hash(j+132.61);
 var p=vec3f(v,w,t)*32.-16.;
 p+=vec3f(.59*sin(s*.54+v*60.),.63*cos(s*.706+w*50.),.71*sin(s*.427+t*60.));
 p-=32.*round((p-C.eye.xyz)/32.);
 let d=distance(C.eye.xyz,p);
 var taille=.0022+.0071*abs(sin(t*51.31+s*1.4));
 var force=(1.-smoothstep(7.,14.,d))*smoothstep(.64,3.8,d)*(1.-smoothstep(9.,31.,p.y))*.34;
 var tint=vec3f(1.81,1.33,.45);
 if(i<64u){
  let a=v*6.283+s*.67;
  let r=.42+.31*w;
  p=A.ziel.xyz+vec3f(sin(a)*r,-.44+t+sin(2.6*s+9.31*t)*.08,cos(a)*r);
  taille=.009+.023*pow(abs(sin(s*1.9+w*6.)),5.);
  force=A.ziel.w*(.53+.47*sin(2.4*s+t*22.));
  tint=vec3f(2.72,1.35,.17);
 }else if(i<153u){
  let reste=A.fund.w;
  let a=v*6.283+reste*.71;
  let r=.36+(1.-reste)*1.98*w;
  p=mix(A.fund.xyz,A.ara.xyz,.654)+vec3f(sin(a)*r,(t-.39)*r*1.89+.43*(1.-reste),cos(a)*r);
  taille=.006+.012*t;
  force=reste*(.49+.44*w)*smoothstep(.42,1.71,length(C.eye.xyz-p));
  tint=vec3f(2.02,.985,.124);
 }
 if(i>=153u&&i<537u&&C.wellen[0].w>0.){
  let q0=C.wellen[(i-153u)/128u];
  let dt=max(0.,q0.z-.052*v);
  let speed=mix(.56,2.58,t)*q0.w;
  let head=w*6.28318;
  let travel=.026+speed*dt;
  let pos=q0.xy+vec2f(sin(head),cos(head))*travel;
  p=vec3f(pos.x,.016+(1.26+3.46*v)*sqrt(q0.w)*dt-4.905*dt*dt,pos.y);
  taille=.0035+.016*pow(t,2.);
  force=(.21+.706*w)*smoothstep(.0,.073,p.y)*q0.w;
  tint=vec3f(.88,1.3,1.49);
 }
 let clip=C.vp*vec4f(p-C.eye.xyz,1.);
 return F(clip+vec4f(q*vec2f(1.39*C.ctl.w/C.ctl.z,1.39)*taille,0.,0.),q,vec4f(force,0.,0.,0.),tint);
}
@fragment fn licht(f:F)->@location(0) vec4f{
 let v=1.-smoothstep(.0,1.,length(f.uv));
 return vec4f(f.tint*f.film.x*v,0.);
}


// Loose leaves follow briefly the wing and tumbling down.
// They stay at the contact point, even if the bird crosses the end of the valley.
@vertex fn laub(@builtin(vertex_index) n:u32,@builtin(instance_index) g:u32)->F{
 let nr=n/6u;
 let f=A.laub[g/9u];
 let j=f32(g%9u)+floor(f.ort.x+f.ort.z)*.135;
 let v=hash(j);let w=hash(j+71.61);let k=hash(j+44.3);
 let t=max(0.,f.ort.w-.061*v);let a=6.283*w;
 let uv=(vec2f(f32(nr%2u),f32(nr/2u))+array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(1,0),vec2f(1,1),vec2f(0,1))[n%6u])/vec2f(2.,4.);
 let s=2.*uv.x-1.;let d=2.*uv.y-1.;
 let size=(.047+.056*k)*(1.-smoothstep(.796+v*.176,1.43+.28*w,t))*step(f32(g%9u),8.*f.kurs.w);
 let milieu=max(.0,1.-d*d);
 let len=d*size;
 let point=vec2f(s*size*.412*milieu,len);
 let courbe=(.082*(1.-s*s)+.17*milieu)*size;
 let b=rot(point,9.*t+a);
 let c=rot(vec2f(b.y,courbe),(6.+w*8.4)*t+25.*k);
 let q=rot(vec2f(b.x,c.y),a-2.8*t);
 let dx=f.kurs.xy*(.07+.094*k)*f.kurs.z*(1.-exp(-3.9*t));
 let side=vec2f(cos(a),sin(a));
 let drift=side*(.053+.61*(1.-exp(-t*3.1))*(.32+.92*v))+.11*sin(vec2f(6.6,4.53)*t+a)*t;
 let xz=f.ort.xz+q+dx+drift;
 let y=f.ort.y+c.x+(.156+.37*k)*(1.-exp(-t*7.))-(1.14+.66*w)*(t-.165*(1.-exp(-t*6.)));
 let ton=mix(vec3f(.041,.122,.014),vec3f(.19,.178,.028),k*k)*(.48+.59*w);
 let p=vec3f(xz.x,y,xz.y);
 return F(C.vp*vec4f(p-C.eye.xyz,1.),vec2f(s,d),vec4f(t,y,v,w),ton);
}
@fragment fn gruen(f:F)->@location(0) vec4f{
 let licht=.684+.29*sin(14.*f.film.x+f.film.z*10.);
 let ader=.18*(1.-smoothstep(.0,.069,abs(f.uv.x)));
 if(f.film.y<.0){discard;}
 return vec4f(f.tint*(licht+ader)*(1.-.196*abs(f.uv.x)),2.);
}
\r
`;
  async function em({ d: e, q: t, global: i, main: n, shader: s, hdr: r }) {
    let o = await s(im), R = e.createBindGroupLayout({ entries: [{ binding: 0, visibility: 3, buffer: {} }] }), l = e.createBuffer({ size: 160, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), I = e.createBindGroup({ layout: R, entries: [{ binding: 0, resource: { buffer: l } }] }), a = (c, J, p = false) => e.createRenderPipelineAsync({ layout: e.createPipelineLayout({ bindGroupLayouts: [i, R] }), vertex: { module: o, entryPoint: c }, fragment: { module: o, entryPoint: J, targets: [{ format: r, ...p ? { blend: { color: { srcFactor: "one", dstFactor: "one" }, alpha: { srcFactor: "zero", dstFactor: "one" } } } : {} }] }, primitive: { topology: "triangle-list" }, depthStencil: { format: "depth24plus", depthWriteEnabled: !p, depthCompare: "less" } }), [m, A, q] = await Promise.all([a("feder", "glanz"), a("staub", "licht", true), a("laub", "gruen")]), V = new Float32Array(40);
    return (c, J, p) => {
      let { ziel: u, folge: y, fund: k, ara: Z } = J, C = (S, h = 1) => S ? [di(S.x, J.x), S.y, di(S.z, J.z), S.ast ? 0 : h] : [0, 0, 0, 0], E = J.blattflug, U = E?.length > 0 && J.sek - E[0].s < 1.73;
      if (p === n) {
        if (V.set(C(u)), V.set(C(y), 4), V.set(C(k, J.leucht ?? 0), 8), V.set(C(Z || J), 12), U) for (let S = 0; S < E.length; S++) {
          let h = E[S];
          V.set([di(h.x, J.x), h.y, di(h.z, J.z), J.sek - h.s, Math.sin(h.yaw), -Math.cos(h.yaw), h.v, h.stark ? 1 : 0.45], 16 + S * 8);
        }
        t.writeBuffer(l, 0, V);
      }
      c.setBindGroup(0, p.group), c.setBindGroup(1, I), u && !u.ast && (c.setPipeline(m), c.draw(1248, y && !y.ast ? 2 : 1)), U && (c.setPipeline(q), c.draw(48, E.length * 9)), p === n && (c.setPipeline(A), c.draw(6, 1230));
    };
  }
  function nm(e) {
    return e.aufbau === "horst" ? 76 : e.trieb === "rohr" ? e.h < 4 ? 100 : 144 : 0;
  }
  var Xs = 0.7;
  function sm(e, t) {
    let [i, n] = e.levels[4], s = new Float32Array(t.buffer, t.byteOffset, e.count * 15), r = new Uint32Array(t.buffer, t.byteOffset + 60 * e.count + n * 4, i), o = [], R = () => [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0, 0], l = (c, J) => {
      for (let p = 0; p < 3; p++) c[p] = Math.min(c[p], J[p]), c[p + 3] = Math.max(c[p + 3], J[p + 3]);
      c[6]++;
    }, I = (c, J) => {
      J[6] && (l(c, J), c[6] += J[6] - 1);
    }, a = (c) => {
      if (!c[6]) return 0;
      let J = c[3] - c[0], p = c[4] - c[1], u = c[5] - c[2];
      return c[6] * (J * p + p * u + u * J);
    };
    for (let c = 0; c < i; c += 3) {
      let J = R();
      for (let p = c; p < c + 3; p++) for (let u = 0; u < 3; u++) {
        let y = s[15 * r[p] + u];
        J[u] = Math.min(J[u], y), J[u + 3] = Math.max(J[u + 3], y);
      }
      J[6] = 1, J.push(c, (J[0] + J[3]) * 0.5, (J[1] + J[4]) * 0.5, (J[2] + J[5]) * 0.5), o.push(J);
    }
    let m = new Float32Array(28 * o.length), A = new Uint32Array(m.buffer), q = 0;
    function V(c, J) {
      let p = R(), u = q;
      q += 8;
      for (let C of c) l(p, C);
      for (let C = 0; C < 3; C++) m[u + C] = p[C] - 1e-5, m[u + C + 4] = p[C + 3] + 1e-5;
      let y = -1, k = 0, Z = 1 / 0;
      if (c.length > 4 && J < 32) for (let C = 0; C < 3; C++) {
        let E = 1 / 0, U = -1 / 0;
        for (let T of c) E = Math.min(E, T[C + 8]), U = Math.max(U, T[C + 8]);
        if (U - E < 1e-6) continue;
        let S = Array.from({ length: 8 }, R), h = 7.999999 / (U - E);
        for (let T of c) l(S[Math.floor((T[C + 8] - E) * h)], T);
        let d = R(), K = R(), G = [];
        for (let T = 7; T > 0; T--) I(K, S[T]), G[T] = a(K);
        for (let T = 1; T < 8; T++) {
          I(d, S[T - 1]);
          let z = a(d) + G[T];
          z < Z && (Z = z, y = C, k = E + T / h);
        }
      }
      if (y >= 0) {
        let C = [], E = [];
        for (let U of c) (U[y + 8] < k ? C : E).push(U);
        if (C.length && E.length) {
          V(C, J + 1), V(E, J + 1), A[u + 7] = q / 4;
          return;
        }
      }
      A[u + 3] = c.length;
      for (let C of c) {
        let E = C[7], U = r[E] * 15;
        for (let S = 0; S < 3; S++) {
          let h = r[E + S] * 15;
          for (let d = 0; d < 3; d++) m[q + d] = s[h + d] - (S ? s[U + d] : 0);
          A[q + 3] = h, q += 4;
        }
      }
      A[u + 7] = q / 4;
    }
    return V(o, 0), m.slice(0, q);
  }
  var rm = `// Test occlusion in the current view without delayed
// Read back. Each block stores the most distant pixel.
// A single clear view is enough to keep the plant.
struct Kamera {
 vp:mat4x4f, inv:mat4x4f, near:mat4x4f, wide:mat4x4f, prev:mat4x4f,
 eye:vec4f, sun:vec4f, ctl:vec4f, dir:vec4f
}
struct Anfang { loc:vec4f, cs:vec4f, masse:vec4f, basis:vec4f }
struct Exemplar { loc:vec4f, cs:vec4f, blend:vec4f }
struct Befehl { ecken:u32, n:atomic<u32>, start:u32, basis:u32 }
@group(0) @binding(0) var z:texture_depth_2d;
@group(0) @binding(1) var<storage,read_write> decke:array<f32>;
@group(0) @binding(2) var<uniform> cam:Kamera;
@group(0) @binding(3) var<storage,read> pfl:array<Anfang>;
@group(0) @binding(4) var<storage,read_write> bild:array<Exemplar>;
@group(0) @binding(5) var<storage,read_write> draws:array<Befehl>;
@group(0) @binding(6) var<uniform> cfg:vec4f;
@group(0) @binding(7) var<storage,read> grenze:array<f32>;
@compute @workgroup_size(8,8)
fn dach(@builtin(global_invocation_id) id:vec3u){
 let dim=textureDimensions(z);
 let tiles=(dim+7u)/8u;
 if(any(id.xy>=tiles)){return;}
 var m=0.;
 for(var j=0u;j<8u;j++){
  for(var i=0u;i<8u;i++){
   let p=min(dim-1u,id.xy*8u+vec2u(i,j));
   m=max(m,textureLoad(z,vec2i(p),0));
  }
 }
 decke[id.y*tiles.x+id.x]=m;
}
fn verborgen(lo:vec2f,hi:vec2f,nah:f32)->bool{
 if(nah<=.08||cfg.z<=0.){return false;}
 let dim=textureDimensions(z);
 let end=vec2f(dim-1u);
 let a=vec2u(clamp(lo-1.25,vec2f(0.),end))/8u;
 let b=vec2u(clamp(hi+1.25,vec2f(0.),end))/8u;
 if((b.x+1u-a.x)*(b.y+1u-a.y)>100u){return false;}
 let n=(dim.x+7u)/8u;
 let g=(1.-.075/nah)*1536./1535.925-.0000015;
 for(var y=a.y;y<=b.y;y++){
   for(var x=a.x;x<=b.x;x++){
      if(decke[y*n+x]>=g){return false;}
   }
 }
 return true;
}
@compute @workgroup_size(128)
fn pruefe(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;if(i>=arrayLength(&pfl)){return;}
 var o=pfl[i];
 o.loc.x+=768.*round((cam.eye.x-o.loc.x)/768.);
 o.loc.z+=768.*round((cam.eye.z-o.loc.z)/768.);
 let dir=o.loc.xyz-cam.eye.xyz;
 let xz2=dot(dir.xz,dir.xz);
 let h=o.masse.x;let r=o.masse.y;
 let d2=xz2+pow(max(0.,abs(dir.y+.45*h)-.45*h),2.);
 let weit=min(217.,140.+268.*smoothstep(20.,355.,abs(cam.eye.y)));
 if(xz2>(weit+155.)*(weit+155.)||d2<42.*42.*o.masse.z*o.masse.z){return;}
 let s=o.basis.z;
 let center=o.loc.xyz+vec3f(0.,(h+s)*.5,0.);
 let clip=cam.vp*vec4f(center-cam.eye.xyz,1.);
 let extent=length(vec2f(r,(h-s)*.5));
 let rad=extent*1.52;
 if(clip.w+rad<.075){return;}
 let dim=vec2f(textureDimensions(z));
 let u=cam.ctl.zw;
 let f=cfg.x;
 let radXY=rad*sqrt(vec2f(4.*f*f)/(u*u)+1.);
 if(any(abs(clip.xy)>clip.w+radXY)){return;}
 let inv=1./max(.07,clip.w);
 let sz=max(h,2.*r);
 let pix=sz*f*inv;
 // Hide only subpixel small nests. The direction of view and the
 // Resolutions go over the real position in the projection room.
 let mask=smoothstep(.72,2.25,pix)*(1.-smoothstep(weit,weit+155.,sqrt(xz2)));
 if(mask<.0005){return;}
 if(clip.w>rad+.075){
   let uv=clip.xy*inv;
   let mid=(uv*vec2f(.5,-.5)+.5)*dim;
   let halfBox=(vec2f(2.*f)/u+abs(uv))*rad/(clip.w-rad)*dim*.5;
   // The remote image has a limited depth correction of max. 1.06 radii.
   if(verborgen(mid-halfBox,mid+halfBox,clip.w-rad-1.07*extent)){
     if((u32(cfg.w)&1u)>0u){atomicAdd(&draws[arrayLength(&draws)-1u].n,1u);}
     return;
   }
 }
 let groesse=sz*f/max(.001,length(dir+vec3f(0.,h*.45,0.)));
 let genau=o.basis.w>0.&&groesse>grenze[u32(o.masse.w)]&&cfg.w<2.&&cam.sun.w==0.;
 let sIndex=u32(o.masse.w)*2u+u32(genau);
 let dst=u32(select(o.basis.x,o.basis.w,genau))+atomicAdd(&draws[sIndex].n,1u);
 let d=sqrt(d2)/o.masse.z;
 let lod=clamp(log2(o.basis.y*length(dir+vec3f(0.,h*.45,0.))/(sz*f))-.38,0.,3.);
 bild[dst]=Exemplar(o.loc,o.cs,vec4f(select(cfg.y,select(-groesse,1.+groesse,cfg.y>.5),genau),smoothstep(42.,60.4,d),lod,mask));
}`;
  async function om({ d: e, q: t, arten: i, shader: n, buf: s, bind: r }) {
    let o = GPUBufferUsage, R = i.filter((M) => M.unten), l = 0;
    for (let M of R) M.offset = l, l += M.group.length;
    let I = new Float32Array(16 * l), a = l;
    for (let M of R) M.fein && (M.fStart = a, a += M.group.length);
    for (let M of R) {
      let w = M.offset * 16;
      for (let B of M.group) {
        let x = B.size;
        I.set([B.x, B.y, B.z, x, B.c, B.s, B.farbe, B.erde, B.h, B.r, M.fern * Math.max(0.78, x), M.index, M.offset, M.px, M.ymin * x, M.fStart ?? 0], w), w += 16;
      }
    }
    let m = new Float32Array(i.length);
    for (let M of R) m[M.index] = M.fein * Xs;
    let A = s(m, o.STORAGE), q = s(I, o.STORAGE), V = s(48 * a, o.STORAGE | o.VERTEX), c = (2 * i.length + 1) * 16, J = s(c, o.STORAGE | o.INDIRECT | o.COPY_SRC | o.COPY_DST), p = s(c, o.COPY_SRC), u = s(16, o.UNIFORM), y = e.createBuffer({ size: c, usage: o.MAP_READ | o.COPY_DST }), k = 0, Z = await n(rm), C = e.createBindGroupLayout({ entries: [0, 1, 2, 3, 4, 5, 6, 7].map((M) => ({ binding: M, visibility: 4, ...M === 0 ? { texture: { sampleType: "depth" } } : { buffer: { type: M === 2 || M === 6 ? "uniform" : M === 3 || M === 7 ? "read-only-storage" : "storage" } } })) }), E = e.createPipelineLayout({ bindGroupLayouts: [C] }), U = (M) => e.createComputePipelineAsync({ layout: E, compute: { module: Z, entryPoint: M } }), [S, h] = await Promise.all([U("dach"), U("pruefe")]), d, K;
    function G(M, w, B) {
      d?.destroy(), d = s(Math.ceil(M.width / 8) * Math.ceil(M.height / 8) * 4, o.STORAGE), K = [M, w].map((x, Y) => r(C, [x, d, B[Y].u, q, V, J, u, A]));
    }
    function T(M, w, B) {
      if (k !== w) {
        let x = new Uint32Array(c / 4);
        for (let Y of R) x[Y.index * 8] = x[Y.index * 8 + 4] = w;
        t.writeBuffer(p, 0, x), k = w;
      }
      t.writeBuffer(u, 0, new Float32Array([M, w === 6 ? 1 : 0, B.offen ? 0 : 1, (B.statistik ? 1 : 0) + (B.nurAtlas ? 2 : 0)]));
    }
    function z(M, w, B, x) {
      M.copyBufferToBuffer(p, 0, J, 0, c);
      let Y = M.beginComputePass();
      Y.setBindGroup(0, K[+B]), x || (Y.setPipeline(S), Y.dispatchWorkgroups(Math.ceil(w.width / 64), Math.ceil(w.height / 64))), Y.setPipeline(h), Y.dispatchWorkgroups(Math.ceil(l / 128)), Y.end();
    }
    function W(M, w, B = w) {
      M.setPipeline(w);
      for (let x of R) M.setVertexBuffer(0, V, 48 * x.offset, 48 * x.group.length), M.setBindGroup(1, x.grp), M.drawIndirect(J, x.index * 32);
      M.setPipeline(B);
      for (let x of R) x.fein && (M.setVertexBuffer(0, V, 48 * x.fStart, 48 * x.group.length), M.setBindGroup(1, x.grp), M.drawIndirect(J, x.index * 32 + 16));
    }
    let N = false;
    async function O() {
      if (N) return null;
      N = true;
      try {
        let M = e.createCommandEncoder();
        M.copyBufferToBuffer(J, 0, y, 0, c), t.submit([M.finish()]), await y.mapAsync(GPUMapMode.READ);
        let w = new Uint32Array(y.getMappedRange()).slice();
        y.unmap();
        let B = 0, x = {}, Y = 0;
        for (let X of R) {
          let st = w[X.index * 8 + 5], tt = w[X.index * 8 + 1] + st;
          x[X.id] = tt, B += tt, Y += st;
        }
        return { n: B, fein: Y, verborgen: w[i.length * 8 + 1], tri: B * k / 3, proArt: x };
      } finally {
        N = false;
      }
    }
    return { resize: G, config: T, scanView: z, paint: W, counts: O, mehrBytes: 48 * (a - l) + m.byteLength + 48 * i.length };
  }
  function OJ(e) {
    let t = new Int32Array(48), i = new Float32Array(49), n = new Float32Array(48);
    for (let [s, r, o] of [[1, 48, 2304], [48, 2304, 1], [2304, 1, 48]]) for (let R = 0; R < 48; R++) for (let l = 0; l < 48; l++) {
      let I = R * r + l * o, a = 0;
      t[0] = 0, i[0] = -1 / 0, i[1] = 1 / 0;
      for (let m = 0; m < 48; m++) n[m] = e[I + s * m];
      for (let m = 1; m < 48; m++) {
        let A;
        for (; ; ) {
          let q = t[a];
          if (A = (n[m] - n[q] + m * m - q * q) / (2 * (m - q)), A > i[a]) break;
          a--;
        }
        a++, t[a] = m, i[a] = A, i[a + 1] = 1 / 0;
      }
      a = 0;
      for (let m = 0; m < 48; m++) {
        for (; i[a + 1] < m; ) a++;
        e[I + s * m] = (m - t[a]) ** 2 + n[t[a]];
      }
    }
  }
  function Rm(e, t, i) {
    let n = new Float32Array(110592).fill(1e6), [s, r] = e.levels[4], o = t.byteOffset, R = new Float32Array(t.buffer, o, e.count * 15), l = new Uint32Array(t.buffer, o + 60 * e.count + r * 4, s), I = 43 / (2 * e.rad), a = 43 / (e.h - e.ymin), m = document.createElement("canvas");
    m.width = m.height = 512;
    let A = m.getContext("2d", { willReadFrequently: true });
    A.imageSmoothingQuality = "high", A.drawImage(i, 0, 0, 512, 512);
    let q = A.getImageData(0, 0, 512, 512).data;
    function V(J) {
      let p = J * 15;
      return [48 * 0.5 + R[p] * I, 2.5 + (R[p + 1] - e.ymin) * a, 48 * 0.5 + R[p + 2] * I, R[p + 5] * 512, (1 - R[p + 6]) * 512];
    }
    let c = (J, p) => Math.hypot(J[0] - p[0], J[1] - p[1], J[2] - p[2]);
    for (let J = 0; J < s; J += 3) {
      let p = V(l[J]), u = V(l[J + 1]), y = V(l[J + 2]), k = Math.max(1, Math.ceil(1.6 * Math.max(c(p, u), c(u, y), c(y, p))));
      for (let C = 0; C < 5; C++) u[C] = (u[C] - p[C]) / k, y[C] = (y[C] - p[C]) / k;
      let Z = t[l[J] * 60 + 15] === 2;
      for (let C = 0; C <= k; C++) {
        let E = p[0] + C * u[0], U = p[1] + C * u[1], S = p[2] + C * u[2], h = p[3] + C * u[3], d = p[4] + C * u[4];
        for (let K = 0; K <= k - C; K++) {
          let G = Math.min(511, Math.max(0, h | 0)) + 512 * Math.min(511, Math.max(0, d | 0));
          (!Z || q[4 * G + 3] > 17) && (n[(E | 0) + 48 * (U | 0) + 2304 * (S | 0)] = 0), E += y[0], U += y[1], S += y[2], h += y[3], d += y[4];
        }
      }
    }
    return OJ(n), Uint8Array.from(n, (J) => Math.min(255, Math.round(Math.sqrt(J) * 8)));
  }
  function Im() {
    let i = new Float64Array(4096), n = new Uint8Array(4096), s = new Uint8Array(4096), r = [];
    for (let m = -5; m <= 5; m++) for (let A = -5; A <= 5; A++) r.push([A, m, Math.exp(-(A * A + m * m) / 4.5)]);
    function o(m, A) {
      n[m] = A;
      let q = m % 64, V = m >> 6;
      for (let [c, J, p] of r) i[(q + c & 63) + 64 * (V + J & 63)] += A ? p : -p;
    }
    function R(m) {
      let A = m ? -1 : 1 / 0, q = -1;
      for (let V = 0; V < 4096; V++) n[V] === m && (m ? i[V] > A : i[V] < A) && (q = V, A = i[V]);
      return q;
    }
    let l = 4312;
    for (let m = 0; m < 4096 / 8; ) {
      l = Math.imul(l, 1664525) + 1013904223 >>> 0;
      let A = l >>> 20;
      n[A] || (o(A, 1), m++);
    }
    for (let m = 0; m < 4096; m++) {
      let A = R(1);
      o(A, 0);
      let q = R(0);
      if (o(q, 1), A === q) break;
    }
    let I = n.slice(), a = i.slice();
    for (let m = 4096 / 8 - 1; m >= 0; m--) {
      let A = R(1);
      s[A] = m >> 4, o(A, 0);
    }
    i.set(a), n.set(I);
    for (let m = 4096 / 8; m < 4096; m++) {
      let A = R(0);
      s[A] = m >> 4, o(A, 1);
    }
    return s;
  }
  var co = { kapok: [1, "Kapok"], wuergfeige: [3, "Florida Strangler Fig"], mahagoni: [50, "Bigleaf Mahogany"], paranuss: [43, "Brazil Nut"], bretter: [0, "Buttress Tree"], capirona: [46, "Capirona"], kautschuk: [45, "Rubber Tree"], gumbolimbo: [7, "Gumbo-Limbo"], jequitiba: [8, "Pink Jequitibá"], jatoba: [6, "Jatobá"], buriti: [16, "Buriti Palm"], socratea: [13, "Stilt Palm"], huasai: [49, "Huasaí Palm"], cetico: [51, "Cetico"], acai: [12, "Açaí Palm"], kakao: [53, "Cacao"], inga: [10, "Ice Cream Bean"], ameisenbaum: [9, "Ant Tree"], bambuspalme: [17, "Bamboo Palm"], wildbanane: [25, "Wild Banana"], monstera: [24, "Swiss Cheese Plant"], rostrata: [54, "Hanging Heliconia"], helikonie: [27, "Heliconia"], blattpfeffer: [19, "Mexican Pepperleaf"], anthurie: [31, "Bird’s Nest Anthurium"], schwertfarn: [28, "Sword Fern"], einblatt: [26, "Peace Lily"], mangrovenfarn: [30, "Mangrove Fern"], taro: [21, "Taro"], rosettenfarn: [29, "Rosette Fern"], bahiagras: [38, "Bahiagrass"], victoria: [40, "Giant Amazon Water Lily"] };
  function ho(e) {
    let t = co[e]?.[0];
    return t <= 17 || t >= 43 && t <= 53;
  }
  var xJ = ["#44E99B", "#4ECEFF", "#F4DD53", "#FF9138", "#FC5478", "#AC89FF"], lm = "const stufen=array<vec3f,6>(" + xJ.map((e) => "vec3f(" + e.slice(1).match(/../g).map((t) => parseInt(t, 16) + ".").join(",") + ")/255.").join(",") + ");";
  function am(e, t) {
    if (e >= 42 || t >= 2.25 / 7.2) return e;
    let i = Math.min(28, 2.25 / t), n = Math.max(0, (e - i) / (42 - i));
    return e * (1 - (1 - 7.2 / i) * (1 - n * n * (3 - 2 * n)));
  }
  function mm(e, t) {
    let n = [], s = new Float32Array(t.buffer, t.byteOffset, e.count * 15), [r, o] = e.levels[0], R = new Uint32Array(t.buffer, t.byteOffset + 60 * e.count + o * 4, r);
    for (let l of R) {
      let I = 15 * l, a = s[I], m = s[I + 1], A = s[I + 2], q = Math.min(5, Math.floor((a / e.rad + 1) * 6 * 0.5)) + 6 * (Math.min(5, Math.max(0, Math.floor(m / e.h * 6))) + 6 * Math.min(5, Math.floor((A / e.rad + 1) * 6 * 0.5))), V = n[q] ??= [a, m, A, a, m, A];
      a < V[0] && (V[0] = a), m < V[1] && (V[1] = m), A < V[2] && (V[2] = A), a > V[3] && (V[3] = a), m > V[4] && (V[4] = m), A > V[5] && (V[5] = A);
    }
    return new Float32Array(n.flat());
  }
  function Am(e, t, i, n, s = i.x, r = i.z) {
    if (e <= 2.6 || e >= 28 || t.y > i.y + i.h + 8) return e;
    let o = 1 / i.size, R = ((t.x - s) * i.c + (t.z - r) * i.s) * o, l = (t.y - i.y) * o, I = ((t.z - r) * i.c - (t.x - s) * i.s) * o, a = 64 * o * o;
    for (let A = 0; A < n.length; A += 6) {
      let q = Math.max(0, n[A + 1] - l, l - n[A + 4]);
      if (q * q >= a) continue;
      let V = Math.max(0, n[A] - R, R - n[A + 3]), c = Math.max(0, n[A + 2] - I, I - n[A + 5]);
      a = Math.min(a, V * V + c * c + q * q);
    }
    let m = Math.max(0, (Math.sqrt(a) * i.size - 1.25) / 6.75);
    return Math.min(e, 2.6 + 25.4 * m * m * (3 - 2 * m));
  }
  var $s = [[0, 32], [12, 28], [25, 25], [38, 22], [51, 18], [64, 12], [77, 6], [90, 1]], DJ = $s.map((e, t) => $s.slice(0, t).reduce((i, n) => i + n[1], 0)), Jm = ["const start=array<i32,8>(" + DJ + ");", "const count=array<i32,8>(" + $s.map((e) => e[1]) + ");", "const phi=array<f32,8>(" + $s.map((e) => e[0] + ".") + ");"].join(`
`);
  function qm(e, t, i) {
    let { rad: n, h: s, ymin: r } = e, o = (s - r) * 0.5, R = (s + r) * 0.5, l = Math.hypot(n, o) * 1.06, I = e.bo ? Math.max(56 * e.fern, n * 5.85, o * 5.4) : 1 / 0, a = new Float32Array(640);
    a.set([n * 1.05, o * 1.052, R, 2 * l, e.breite, e.moos, e.count * 15, e.relief, 1 / I, 1 / i, 8 * (1 + e.index), e.istBaum ?? ho(e.id) ? 1 : -1]);
    let [m, A] = e.levels[4], q = t.byteOffset, V = new Float32Array(t.buffer, q, e.count * 15), c = new Uint32Array(t.buffer, q + 60 * e.count + A * 4, m), J = [], p = Array.from({ length: 12 }, () => [0, 1 / 0, -1 / 0, 0]);
    for (let y of new Set(c)) {
      let k = y * 15, Z = V[k], C = V[k + 1] - R, E = V[k + 2];
      J.push(Z, C, E);
      let U = p[Math.min(11, Math.max(0, Math.floor((C / o + 1) * 6)))];
      U[0] = Math.max(U[0], Math.hypot(Z, E)), U[1] = Math.min(U[1], C), U[2] = Math.max(U[2], C), U[3] = 1;
    }
    let u = 12;
    for (let [y, k] of $s) {
      let Z = y * Math.PI / 180, C = Math.cos(Z), E = Math.sin(Z);
      for (let U = 0; U < k; U++, u += 4) {
        if (!e.bo) {
          a.set([0.5, 0.5, 0.5 / a[0], -0.5 / (a[0] * E + a[1] * C)], u);
          continue;
        }
        let S = 2 * Math.PI * U / k, h = Math.cos(S), d = Math.sin(S), K = 1 / 0, G = -1 / 0, T = 1 / 0, z = -1 / 0;
        for (let M = 0; M < J.length; M += 3) {
          let w = J[M], B = J[M + 1], x = J[M + 2], Y = h * w + d * x, X = 1 / (1 - (Y * C + B * E) / I), st = (d * w - h * x) * X, tt = (B * C - Y * E) * X;
          K = Math.min(K, st), G = Math.max(G, st), T = Math.min(T, tt), z = Math.max(z, tt);
        }
        let W = 1 - 9 / i, N = W / Math.max(1e-3, G - K), O = -W / Math.max(1e-3, z - T);
        a.set([0.5 - (K + G) * 0.5 * N, 0.5 - (T + z) * 0.5 * O, N, O], u);
      }
    }
    for (let y of p) y[3] && a.set(y, u), u += 4;
    return a.set([e.fern, e.filz ? 1 : 0, 0, 0], u), a;
  }
  var zm = 1;
  var jm = 3;
  var GI = 0, MI = 1, gI = 2, NI = 3, WI = 4, wI = 5, BI = 6, OI = 7, Gm = 0, Mm = 1, gm = 2;
  var $I = 1, _I = 2, tl = 3, il = 4, el = 5, nl = 6, sl = 7;
  var rl = 300;
  var Nm = 302;
  var xI = 1e3, tr = 1001, DI = 1002;
  var Wm = 1006;
  var wm = 1008;
  var Bm = 1009;
  var Om = 1023;
  var er = 2300, Uo = 2301, Zo = 2302, HI = 2303, FI = 2400, YI = 2401, fI = 2402;
  var ol = "", ne = "srgb", PI = "srgb-linear", vI = "linear", Qo = "srgb";
  var ir = 2e3, zn = 2001;
  function HJ(e) {
    return ArrayBuffer.isView(e) && !(e instanceof DataView);
  }
  function LI(e) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", e);
  }
  var cm = {}, yo = null;
  function xm(e) {
    let t = e[0];
    if (typeof t == "string" && t.startsWith("TSL:")) {
      let i = e[1];
      i && i.isStackTrace ? e[0] += " " + i.getLocation() : e[1] = 'Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.';
    }
    return e;
  }
  function Mi(...e) {
    e = xm(e);
    let t = "THREE." + e.shift();
    if (yo) yo("warn", t, ...e);
    else {
      let i = e[0];
      i && i.isStackTrace ? console.warn(i.getError(t)) : console.warn(t, ...e);
    }
  }
  function ci(...e) {
    e = xm(e);
    let t = "THREE." + e.shift();
    if (yo) yo("error", t, ...e);
    else {
      let i = e[0];
      i && i.isStackTrace ? console.error(i.getError(t)) : console.error(t, ...e);
    }
  }
  function ko(...e) {
    let t = e.join(" ");
    t in cm || (cm[t] = true, Mi(...e));
  }
  var FJ = { [GI]: GI, [gI]: BI, [WI]: WI, [NI]: wI, [MI]: MI, [BI]: gI, [OI]: OI, [wI]: NI }, nr = class {
    addEventListener(t, i) {
      this._listeners === void 0 && (this._listeners = {});
      let n = this._listeners;
      n[t] === void 0 && (n[t] = []), n[t].indexOf(i) === -1 && n[t].push(i);
    }
    hasEventListener(t, i) {
      let n = this._listeners;
      return n === void 0 ? false : n[t] !== void 0 && n[t].indexOf(i) !== -1;
    }
    removeEventListener(t, i) {
      let n = this._listeners;
      if (n === void 0) return;
      let s = n[t];
      if (s !== void 0) {
        let r = s.indexOf(i);
        r !== -1 && s.splice(r, 1);
      }
    }
    dispatchEvent(t) {
      let i = this._listeners;
      if (i === void 0) return;
      let n = i[t.type];
      if (n !== void 0) {
        t.target = this;
        let s = n.slice(0);
        for (let r = 0, o = s.length; r < o; r++) s[r].call(this, t);
        t.target = null;
      }
    }
  }, ji = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"];
  var IS = Math.PI / 180, YJ = 180 / Math.PI;
  function Rl() {
    let e = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, i = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0;
    return (ji[e & 255] + ji[e >> 8 & 255] + ji[e >> 16 & 255] + ji[e >> 24 & 255] + "-" + ji[t & 255] + ji[t >> 8 & 255] + "-" + ji[t >> 16 & 15 | 64] + ji[t >> 24 & 255] + "-" + ji[i & 63 | 128] + ji[i >> 8 & 255] + "-" + ji[i >> 16 & 255] + ji[i >> 24 & 255] + ji[n & 255] + ji[n >> 8 & 255] + ji[n >> 16 & 255] + ji[n >> 24 & 255]).toLowerCase();
  }
  function lt(e, t, i) {
    return Math.max(t, Math.min(i, e));
  }
  function fJ(e, t) {
    return (e % t + t) % t;
  }
  function pI(e, t, i) {
    return (1 - i) * e + i * t;
  }
  var pe = class {
    static {
      this.prototype.isVector2 = true;
    }
    constructor(t = 0, i = 0) {
      this.x = t, this.y = i;
    }
    get width() {
      return this.x;
    }
    set width(t) {
      this.x = t;
    }
    get height() {
      return this.y;
    }
    set height(t) {
      this.y = t;
    }
    set(t, i) {
      return this.x = t, this.y = i, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setComponent(t, i) {
      switch (t) {
        case 0:
          this.x = i;
          break;
        case 1:
          this.y = i;
          break;
        default:
          throw new Error("THREE.Vector2: index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error("THREE.Vector2: index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this;
    }
    addVectors(t, i) {
      return this.x = t.x + i.x, this.y = t.y + i.y, this;
    }
    addScaledVector(t, i) {
      return this.x += t.x * i, this.y += t.y * i, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this;
    }
    subVectors(t, i) {
      return this.x = t.x - i.x, this.y = t.y - i.y, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    applyMatrix3(t) {
      let i = this.x, n = this.y, s = t.elements;
      return this.x = s[0] * i + s[3] * n + s[6], this.y = s[1] * i + s[4] * n + s[7], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
    }
    clamp(t, i) {
      return this.x = lt(this.x, t.x, i.x), this.y = lt(this.y, t.y, i.y), this;
    }
    clampScalar(t, i) {
      return this.x = lt(this.x, t, i), this.y = lt(this.y, t, i), this;
    }
    clampLength(t, i) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(lt(n, t, i));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y;
    }
    cross(t) {
      return this.x * t.y - this.y * t.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t) {
      let i = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (i === 0) return Math.PI / 2;
      let n = this.dot(t) / i;
      return Math.acos(lt(n, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let i = this.x - t.x, n = this.y - t.y;
      return i * i + n * n;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, i) {
      return this.x += (t.x - this.x) * i, this.y += (t.y - this.y) * i, this;
    }
    lerpVectors(t, i, n) {
      return this.x = t.x + (i.x - t.x) * n, this.y = t.y + (i.y - t.y) * n, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y;
    }
    fromArray(t, i = 0) {
      return this.x = t[i], this.y = t[i + 1], this;
    }
    toArray(t = [], i = 0) {
      return t[i] = this.x, t[i + 1] = this.y, t;
    }
    fromBufferAttribute(t, i) {
      return this.x = t.getX(i), this.y = t.getY(i), this;
    }
    rotateAround(t, i) {
      let n = Math.cos(i), s = Math.sin(i), r = this.x - t.x, o = this.y - t.y;
      return this.x = r * n - o * s + t.x, this.y = r * s + o * n + t.y, this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y;
    }
  }, Oe = class {
    constructor(t = 0, i = 0, n = 0, s = 1) {
      this.isQuaternion = true, this._x = t, this._y = i, this._z = n, this._w = s;
    }
    static slerpFlat(t, i, n, s, r, o, R) {
      let l = n[s + 0], I = n[s + 1], a = n[s + 2], m = n[s + 3], A = r[o + 0], q = r[o + 1], V = r[o + 2], c = r[o + 3];
      if (m !== c || l !== A || I !== q || a !== V) {
        let J = l * A + I * q + a * V + m * c;
        J < 0 && (A = -A, q = -q, V = -V, c = -c, J = -J);
        let p = 1 - R;
        if (J < 0.9995) {
          let u = Math.acos(J), y = Math.sin(u);
          p = Math.sin(p * u) / y, R = Math.sin(R * u) / y, l = l * p + A * R, I = I * p + q * R, a = a * p + V * R, m = m * p + c * R;
        } else {
          l = l * p + A * R, I = I * p + q * R, a = a * p + V * R, m = m * p + c * R;
          let u = 1 / Math.sqrt(l * l + I * I + a * a + m * m);
          l *= u, I *= u, a *= u, m *= u;
        }
      }
      t[i] = l, t[i + 1] = I, t[i + 2] = a, t[i + 3] = m;
    }
    static multiplyQuaternionsFlat(t, i, n, s, r, o) {
      let R = n[s], l = n[s + 1], I = n[s + 2], a = n[s + 3], m = r[o], A = r[o + 1], q = r[o + 2], V = r[o + 3];
      return t[i] = R * V + a * m + l * q - I * A, t[i + 1] = l * V + a * A + I * m - R * q, t[i + 2] = I * V + a * q + R * A - l * m, t[i + 3] = a * V - R * m - l * A - I * q, t;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get w() {
      return this._w;
    }
    set w(t) {
      this._w = t, this._onChangeCallback();
    }
    set(t, i, n, s) {
      return this._x = t, this._y = i, this._z = n, this._w = s, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t) {
      return this._x = t.x, this._y = t.y, this._z = t.z, this._w = t.w, this._onChangeCallback(), this;
    }
    setFromEuler(t, i = true) {
      let n = t._x, s = t._y, r = t._z, o = t._order, R = Math.cos, l = Math.sin, I = R(n / 2), a = R(s / 2), m = R(r / 2), A = l(n / 2), q = l(s / 2), V = l(r / 2);
      switch (o) {
        case "XYZ":
          this._x = A * a * m + I * q * V, this._y = I * q * m - A * a * V, this._z = I * a * V + A * q * m, this._w = I * a * m - A * q * V;
          break;
        case "YXZ":
          this._x = A * a * m + I * q * V, this._y = I * q * m - A * a * V, this._z = I * a * V - A * q * m, this._w = I * a * m + A * q * V;
          break;
        case "ZXY":
          this._x = A * a * m - I * q * V, this._y = I * q * m + A * a * V, this._z = I * a * V + A * q * m, this._w = I * a * m - A * q * V;
          break;
        case "ZYX":
          this._x = A * a * m - I * q * V, this._y = I * q * m + A * a * V, this._z = I * a * V - A * q * m, this._w = I * a * m + A * q * V;
          break;
        case "YZX":
          this._x = A * a * m + I * q * V, this._y = I * q * m + A * a * V, this._z = I * a * V - A * q * m, this._w = I * a * m - A * q * V;
          break;
        case "XZY":
          this._x = A * a * m - I * q * V, this._y = I * q * m - A * a * V, this._z = I * a * V + A * q * m, this._w = I * a * m + A * q * V;
          break;
        default:
          Mi("Quaternion: .setFromEuler() encountered an unknown order: " + o);
      }
      return i === true && this._onChangeCallback(), this;
    }
    setFromAxisAngle(t, i) {
      let n = i / 2, s = Math.sin(n);
      return this._x = t.x * s, this._y = t.y * s, this._z = t.z * s, this._w = Math.cos(n), this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t) {
      let i = t.elements, n = i[0], s = i[4], r = i[8], o = i[1], R = i[5], l = i[9], I = i[2], a = i[6], m = i[10], A = n + R + m;
      if (A > 0) {
        let q = 0.5 / Math.sqrt(A + 1);
        this._w = 0.25 / q, this._x = (a - l) * q, this._y = (r - I) * q, this._z = (o - s) * q;
      } else if (n > R && n > m) {
        let q = 2 * Math.sqrt(1 + n - R - m);
        this._w = (a - l) / q, this._x = 0.25 * q, this._y = (s + o) / q, this._z = (r + I) / q;
      } else if (R > m) {
        let q = 2 * Math.sqrt(1 + R - n - m);
        this._w = (r - I) / q, this._x = (s + o) / q, this._y = 0.25 * q, this._z = (l + a) / q;
      } else {
        let q = 2 * Math.sqrt(1 + m - n - R);
        this._w = (o - s) / q, this._x = (r + I) / q, this._y = (l + a) / q, this._z = 0.25 * q;
      }
      return this._onChangeCallback(), this;
    }
    setFromUnitVectors(t, i) {
      let n = t.dot(i) + 1;
      return n < 1e-8 ? (n = 0, Math.abs(t.x) > Math.abs(t.z) ? (this._x = -t.y, this._y = t.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -t.z, this._z = t.y, this._w = n)) : (this._x = t.y * i.z - t.z * i.y, this._y = t.z * i.x - t.x * i.z, this._z = t.x * i.y - t.y * i.x, this._w = n), this.normalize();
    }
    angleTo(t) {
      return 2 * Math.acos(Math.abs(lt(this.dot(t), -1, 1)));
    }
    rotateTowards(t, i) {
      let n = this.angleTo(t);
      if (n === 0) return this;
      let s = Math.min(1, i / n);
      return this.slerp(t, s), this;
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
    }
    dot(t) {
      return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t = this.length();
      return t === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (t = 1 / t, this._x = this._x * t, this._y = this._y * t, this._z = this._z * t, this._w = this._w * t), this._onChangeCallback(), this;
    }
    multiply(t) {
      return this.multiplyQuaternions(this, t);
    }
    premultiply(t) {
      return this.multiplyQuaternions(t, this);
    }
    multiplyQuaternions(t, i) {
      let n = t._x, s = t._y, r = t._z, o = t._w, R = i._x, l = i._y, I = i._z, a = i._w;
      return this._x = n * a + o * R + s * I - r * l, this._y = s * a + o * l + r * R - n * I, this._z = r * a + o * I + n * l - s * R, this._w = o * a - n * R - s * l - r * I, this._onChangeCallback(), this;
    }
    slerp(t, i) {
      let n = t._x, s = t._y, r = t._z, o = t._w, R = this.dot(t);
      R < 0 && (n = -n, s = -s, r = -r, o = -o, R = -R);
      let l = 1 - i;
      if (R < 0.9995) {
        let I = Math.acos(R), a = Math.sin(I);
        l = Math.sin(l * I) / a, i = Math.sin(i * I) / a, this._x = this._x * l + n * i, this._y = this._y * l + s * i, this._z = this._z * l + r * i, this._w = this._w * l + o * i, this._onChangeCallback();
      } else this._x = this._x * l + n * i, this._y = this._y * l + s * i, this._z = this._z * l + r * i, this._w = this._w * l + o * i, this.normalize();
      return this;
    }
    slerpQuaternions(t, i, n) {
      return this.copy(t).slerp(i, n);
    }
    random() {
      let t = 2 * Math.PI * Math.random(), i = 2 * Math.PI * Math.random(), n = Math.random(), s = Math.sqrt(1 - n), r = Math.sqrt(n);
      return this.set(s * Math.sin(t), s * Math.cos(t), r * Math.sin(i), r * Math.cos(i));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
    }
    fromArray(t, i = 0) {
      return this._x = t[i], this._y = t[i + 1], this._z = t[i + 2], this._w = t[i + 3], this._onChangeCallback(), this;
    }
    toArray(t = [], i = 0) {
      return t[i] = this._x, t[i + 1] = this._y, t[i + 2] = this._z, t[i + 3] = this._w, t;
    }
    fromBufferAttribute(t, i) {
      return this._x = t.getX(i), this._y = t.getY(i), this._z = t.getZ(i), this._w = t.getW(i), this._onChangeCallback(), this;
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._w;
    }
  }, L = class {
    static {
      this.prototype.isVector3 = true;
    }
    constructor(t = 0, i = 0, n = 0) {
      this.x = t, this.y = i, this.z = n;
    }
    set(t, i, n) {
      return n === void 0 && (n = this.z), this.x = t, this.y = i, this.z = n, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setComponent(t, i) {
      switch (t) {
        case 0:
          this.x = i;
          break;
        case 1:
          this.y = i;
          break;
        case 2:
          this.z = i;
          break;
        default:
          throw new Error("THREE.Vector3: index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error("THREE.Vector3: index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this;
    }
    addVectors(t, i) {
      return this.x = t.x + i.x, this.y = t.y + i.y, this.z = t.z + i.z, this;
    }
    addScaledVector(t, i) {
      return this.x += t.x * i, this.y += t.y * i, this.z += t.z * i, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this;
    }
    subVectors(t, i) {
      return this.x = t.x - i.x, this.y = t.y - i.y, this.z = t.z - i.z, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this;
    }
    multiplyVectors(t, i) {
      return this.x = t.x * i.x, this.y = t.y * i.y, this.z = t.z * i.z, this;
    }
    applyEuler(t) {
      return this.applyQuaternion(hm.setFromEuler(t));
    }
    applyAxisAngle(t, i) {
      return this.applyQuaternion(hm.setFromAxisAngle(t, i));
    }
    applyMatrix3(t) {
      let i = this.x, n = this.y, s = this.z, r = t.elements;
      return this.x = r[0] * i + r[3] * n + r[6] * s, this.y = r[1] * i + r[4] * n + r[7] * s, this.z = r[2] * i + r[5] * n + r[8] * s, this;
    }
    applyNormalMatrix(t) {
      return this.applyMatrix3(t).normalize();
    }
    applyMatrix4(t) {
      let i = this.x, n = this.y, s = this.z, r = t.elements, o = 1 / (r[3] * i + r[7] * n + r[11] * s + r[15]);
      return this.x = (r[0] * i + r[4] * n + r[8] * s + r[12]) * o, this.y = (r[1] * i + r[5] * n + r[9] * s + r[13]) * o, this.z = (r[2] * i + r[6] * n + r[10] * s + r[14]) * o, this;
    }
    applyQuaternion(t) {
      let i = this.x, n = this.y, s = this.z, r = t.x, o = t.y, R = t.z, l = t.w, I = 2 * (o * s - R * n), a = 2 * (R * i - r * s), m = 2 * (r * n - o * i);
      return this.x = i + l * I + o * m - R * a, this.y = n + l * a + R * I - r * m, this.z = s + l * m + r * a - o * I, this;
    }
    project(t) {
      return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
    }
    unproject(t) {
      return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
    }
    transformDirection(t) {
      let i = this.x, n = this.y, s = this.z, r = t.elements;
      return this.x = r[0] * i + r[4] * n + r[8] * s, this.y = r[1] * i + r[5] * n + r[9] * s, this.z = r[2] * i + r[6] * n + r[10] * s, this.normalize();
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this;
    }
    clamp(t, i) {
      return this.x = lt(this.x, t.x, i.x), this.y = lt(this.y, t.y, i.y), this.z = lt(this.z, t.z, i.z), this;
    }
    clampScalar(t, i) {
      return this.x = lt(this.x, t, i), this.y = lt(this.y, t, i), this.z = lt(this.z, t, i), this;
    }
    clampLength(t, i) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(lt(n, t, i));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, i) {
      return this.x += (t.x - this.x) * i, this.y += (t.y - this.y) * i, this.z += (t.z - this.z) * i, this;
    }
    lerpVectors(t, i, n) {
      return this.x = t.x + (i.x - t.x) * n, this.y = t.y + (i.y - t.y) * n, this.z = t.z + (i.z - t.z) * n, this;
    }
    cross(t) {
      return this.crossVectors(this, t);
    }
    crossVectors(t, i) {
      let n = t.x, s = t.y, r = t.z, o = i.x, R = i.y, l = i.z;
      return this.x = s * l - r * R, this.y = r * o - n * l, this.z = n * R - s * o, this;
    }
    projectOnVector(t) {
      let i = t.lengthSq();
      if (i === 0) return this.set(0, 0, 0);
      let n = t.dot(this) / i;
      return this.copy(t).multiplyScalar(n);
    }
    projectOnPlane(t) {
      return VI.copy(this).projectOnVector(t), this.sub(VI);
    }
    reflect(t) {
      return this.sub(VI.copy(t).multiplyScalar(2 * this.dot(t)));
    }
    angleTo(t) {
      let i = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (i === 0) return Math.PI / 2;
      let n = this.dot(t) / i;
      return Math.acos(lt(n, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let i = this.x - t.x, n = this.y - t.y, s = this.z - t.z;
      return i * i + n * n + s * s;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
    }
    setFromSpherical(t) {
      return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
    }
    setFromSphericalCoords(t, i, n) {
      let s = Math.sin(i) * t;
      return this.x = s * Math.sin(n), this.y = Math.cos(i) * t, this.z = s * Math.cos(n), this;
    }
    setFromCylindrical(t) {
      return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
    }
    setFromCylindricalCoords(t, i, n) {
      return this.x = t * Math.sin(i), this.y = n, this.z = t * Math.cos(i), this;
    }
    setFromMatrixPosition(t) {
      let i = t.elements;
      return this.x = i[12], this.y = i[13], this.z = i[14], this;
    }
    setFromMatrixScale(t) {
      let i = this.setFromMatrixColumn(t, 0).length(), n = this.setFromMatrixColumn(t, 1).length(), s = this.setFromMatrixColumn(t, 2).length();
      return this.x = i, this.y = n, this.z = s, this;
    }
    setFromMatrixColumn(t, i) {
      return this.fromArray(t.elements, i * 4);
    }
    setFromMatrix3Column(t, i) {
      return this.fromArray(t.elements, i * 3);
    }
    setFromEuler(t) {
      return this.x = t._x, this.y = t._y, this.z = t._z, this;
    }
    setFromColor(t) {
      return this.x = t.r, this.y = t.g, this.z = t.b, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z;
    }
    fromArray(t, i = 0) {
      return this.x = t[i], this.y = t[i + 1], this.z = t[i + 2], this;
    }
    toArray(t = [], i = 0) {
      return t[i] = this.x, t[i + 1] = this.y, t[i + 2] = this.z, t;
    }
    fromBufferAttribute(t, i) {
      return this.x = t.getX(i), this.y = t.getY(i), this.z = t.getZ(i), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
    }
    randomDirection() {
      let t = Math.random() * Math.PI * 2, i = Math.random() * 2 - 1, n = Math.sqrt(1 - i * i);
      return this.x = n * Math.cos(t), this.y = i, this.z = n * Math.sin(t), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z;
    }
  }, VI = new L(), hm = new Oe(), Rt = class {
    static {
      this.prototype.isMatrix3 = true;
    }
    constructor(t, i, n, s, r, o, R, l, I) {
      this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1], t !== void 0 && this.set(t, i, n, s, r, o, R, l, I);
    }
    set(t, i, n, s, r, o, R, l, I) {
      let a = this.elements;
      return a[0] = t, a[1] = s, a[2] = R, a[3] = i, a[4] = r, a[5] = l, a[6] = n, a[7] = o, a[8] = I, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
    }
    copy(t) {
      let i = this.elements, n = t.elements;
      return i[0] = n[0], i[1] = n[1], i[2] = n[2], i[3] = n[3], i[4] = n[4], i[5] = n[5], i[6] = n[6], i[7] = n[7], i[8] = n[8], this;
    }
    extractBasis(t, i, n) {
      return t.setFromMatrix3Column(this, 0), i.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
    }
    setFromMatrix4(t) {
      let i = t.elements;
      return this.set(i[0], i[4], i[8], i[1], i[5], i[9], i[2], i[6], i[10]), this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, i) {
      let n = t.elements, s = i.elements, r = this.elements, o = n[0], R = n[3], l = n[6], I = n[1], a = n[4], m = n[7], A = n[2], q = n[5], V = n[8], c = s[0], J = s[3], p = s[6], u = s[1], y = s[4], k = s[7], Z = s[2], C = s[5], E = s[8];
      return r[0] = o * c + R * u + l * Z, r[3] = o * J + R * y + l * C, r[6] = o * p + R * k + l * E, r[1] = I * c + a * u + m * Z, r[4] = I * J + a * y + m * C, r[7] = I * p + a * k + m * E, r[2] = A * c + q * u + V * Z, r[5] = A * J + q * y + V * C, r[8] = A * p + q * k + V * E, this;
    }
    multiplyScalar(t) {
      let i = this.elements;
      return i[0] *= t, i[3] *= t, i[6] *= t, i[1] *= t, i[4] *= t, i[7] *= t, i[2] *= t, i[5] *= t, i[8] *= t, this;
    }
    determinant() {
      let t = this.elements, i = t[0], n = t[1], s = t[2], r = t[3], o = t[4], R = t[5], l = t[6], I = t[7], a = t[8];
      return i * o * a - i * R * I - n * r * a + n * R * l + s * r * I - s * o * l;
    }
    invert() {
      let t = this.elements, i = t[0], n = t[1], s = t[2], r = t[3], o = t[4], R = t[5], l = t[6], I = t[7], a = t[8], m = a * o - R * I, A = R * l - a * r, q = I * r - o * l, V = i * m + n * A + s * q;
      if (V === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      let c = 1 / V;
      return t[0] = m * c, t[1] = (s * I - a * n) * c, t[2] = (R * n - s * o) * c, t[3] = A * c, t[4] = (a * i - s * l) * c, t[5] = (s * r - R * i) * c, t[6] = q * c, t[7] = (n * l - I * i) * c, t[8] = (o * i - n * r) * c, this;
    }
    transpose() {
      let t, i = this.elements;
      return t = i[1], i[1] = i[3], i[3] = t, t = i[2], i[2] = i[6], i[6] = t, t = i[5], i[5] = i[7], i[7] = t, this;
    }
    getNormalMatrix(t) {
      return this.setFromMatrix4(t).invert().transpose();
    }
    transposeIntoArray(t) {
      let i = this.elements;
      return t[0] = i[0], t[1] = i[3], t[2] = i[6], t[3] = i[1], t[4] = i[4], t[5] = i[7], t[6] = i[2], t[7] = i[5], t[8] = i[8], this;
    }
    setUvTransform(t, i, n, s, r, o, R) {
      let l = Math.cos(r), I = Math.sin(r);
      return this.set(n * l, n * I, -n * (l * o + I * R) + o + t, -s * I, s * l, -s * (-I * o + l * R) + R + i, 0, 0, 1), this;
    }
    scale(t, i) {
      return ko("Matrix3: .scale() is deprecated. Use .makeScale() instead."), this.premultiply(SI.makeScale(t, i)), this;
    }
    rotate(t) {
      return ko("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."), this.premultiply(SI.makeRotation(-t)), this;
    }
    translate(t, i) {
      return ko("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."), this.premultiply(SI.makeTranslation(t, i)), this;
    }
    makeTranslation(t, i) {
      return t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, i, 0, 0, 1), this;
    }
    makeRotation(t) {
      let i = Math.cos(t), n = Math.sin(t);
      return this.set(i, -n, 0, n, i, 0, 0, 0, 1), this;
    }
    makeScale(t, i) {
      return this.set(t, 0, 0, 0, i, 0, 0, 0, 1), this;
    }
    equals(t) {
      let i = this.elements, n = t.elements;
      for (let s = 0; s < 9; s++) if (i[s] !== n[s]) return false;
      return true;
    }
    fromArray(t, i = 0) {
      for (let n = 0; n < 9; n++) this.elements[n] = t[n + i];
      return this;
    }
    toArray(t = [], i = 0) {
      let n = this.elements;
      return t[i] = n[0], t[i + 1] = n[1], t[i + 2] = n[2], t[i + 3] = n[3], t[i + 4] = n[4], t[i + 5] = n[5], t[i + 6] = n[6], t[i + 7] = n[7], t[i + 8] = n[8], t;
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  }, SI = new Rt(), pm = new Rt().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322), Vm = new Rt().set(3.2409699, -1.5373832, -0.4986108, -0.9692436, 1.8759675, 0.0415551, 0.0556301, -0.203977, 1.0569715);
  function PJ() {
    let e = { enabled: true, workingColorSpace: PI, spaces: {}, convert: function(s, r, o) {
      return this.enabled === false || r === o || !r || !o || (this.spaces[r].transfer === Qo && (s.r = Be(s.r), s.g = Be(s.g), s.b = Be(s.b)), this.spaces[r].primaries !== this.spaces[o].primaries && (s.applyMatrix3(this.spaces[r].toXYZ), s.applyMatrix3(this.spaces[o].fromXYZ)), this.spaces[o].transfer === Qo && (s.r = As(s.r), s.g = As(s.g), s.b = As(s.b))), s;
    }, workingToColorSpace: function(s, r) {
      return this.convert(s, this.workingColorSpace, r);
    }, colorSpaceToWorking: function(s, r) {
      return this.convert(s, r, this.workingColorSpace);
    }, getPrimaries: function(s) {
      return this.spaces[s].primaries;
    }, getTransfer: function(s) {
      return s === ol ? vI : this.spaces[s].transfer;
    }, getToneMappingMode: function(s) {
      return this.spaces[s].outputColorSpaceConfig.toneMappingMode || "standard";
    }, getLuminanceCoefficients: function(s, r = this.workingColorSpace) {
      return s.fromArray(this.spaces[r].luminanceCoefficients);
    }, define: function(s) {
      Object.assign(this.spaces, s);
    }, _getMatrix: function(s, r, o) {
      return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ);
    }, _getDrawingBufferColorSpace: function(s) {
      return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
    }, _getUnpackColorSpace: function(s = this.workingColorSpace) {
      return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
    } }, t = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], i = [0.2126, 0.7152, 0.0722], n = [0.3127, 0.329];
    return e.define({ [PI]: { primaries: t, whitePoint: n, transfer: vI, toXYZ: pm, fromXYZ: Vm, luminanceCoefficients: i, workingColorSpaceConfig: { unpackColorSpace: ne }, outputColorSpaceConfig: { drawingBufferColorSpace: ne } }, [ne]: { primaries: t, whitePoint: n, transfer: Qo, toXYZ: pm, fromXYZ: Vm, luminanceCoefficients: i, outputColorSpaceConfig: { drawingBufferColorSpace: ne } } }), e;
  }
  var ee = PJ();
  function Be(e) {
    return e < 0.04045 ? e * 0.0773993808 : Math.pow(e * 0.9478672986 + 0.0521327014, 2.4);
  }
  function As(e) {
    return e < 31308e-7 ? e * 12.92 : 1.055 * Math.pow(e, 0.41666) - 0.055;
  }
  var ns, Ko = class {
    static getDataURL(t, i = "image/png") {
      if (/^data:/i.test(t.src) || typeof HTMLCanvasElement > "u") return t.src;
      let n;
      if (t instanceof HTMLCanvasElement) n = t;
      else {
        ns === void 0 && (ns = LI("canvas")), ns.width = t.width, ns.height = t.height;
        let s = ns.getContext("2d");
        t instanceof ImageData ? s.putImageData(t, 0, 0) : s.drawImage(t, 0, 0, t.width, t.height), n = ns;
      }
      return n.toDataURL(i);
    }
    static sRGBToLinear(t) {
      if (typeof HTMLImageElement < "u" && t instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t instanceof ImageBitmap) {
        let i = LI("canvas");
        i.width = t.width, i.height = t.height;
        let n = i.getContext("2d");
        n.drawImage(t, 0, 0, t.width, t.height);
        let s = n.getImageData(0, 0, t.width, t.height), r = s.data;
        for (let o = 0; o < r.length; o++) r[o] = Be(r[o] / 255) * 255;
        return n.putImageData(s, 0, 0), i;
      } else if (t.data) {
        let i = t.data.slice(0);
        for (let n = 0; n < i.length; n++) i instanceof Uint8Array || i instanceof Uint8ClampedArray ? i[n] = Math.floor(Be(i[n] / 255) * 255) : i[n] = Be(i[n]);
        return { data: i, width: t.width, height: t.height };
      } else return Mi("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), t;
    }
  }, vJ = 0, Co = class {
    constructor(t = null) {
      this.isTextureSource = true, Object.defineProperty(this, "id", { value: vJ++ }), this.uuid = Rl(), this.data = t, this.dataReady = true, this.version = 0;
    }
    getSize(t) {
      let i = this.data;
      return typeof HTMLVideoElement < "u" && i instanceof HTMLVideoElement ? t.set(i.videoWidth, i.videoHeight, 0) : typeof VideoFrame < "u" && i instanceof VideoFrame ? t.set(i.displayWidth, i.displayHeight, 0) : i !== null ? t.set(i.width || 0, i.height || 0, i.depth || 0) : t.set(0, 0, 0), t;
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
    toJSON(t) {
      let i = t === void 0 || typeof t == "string";
      if (!i && t.images[this.uuid] !== void 0) return t.images[this.uuid];
      let n = { uuid: this.uuid, url: "" }, s = this.data;
      if (s !== null) {
        let r;
        if (Array.isArray(s)) {
          r = [];
          for (let o = 0, R = s.length; o < R; o++) s[o].isDataTexture ? r.push(uI(s[o].image)) : r.push(uI(s[o]));
        } else r = uI(s);
        n.url = r;
      }
      return i || (t.images[this.uuid] = n), n;
    }
  };
  function uI(e) {
    return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap ? Ko.getDataURL(e) : e.data ? { data: Array.from(e.data), width: e.width, height: e.height, type: e.data.constructor.name } : (Mi("Texture: Unable to serialize Texture."), {});
  }
  var LJ = 0, EI = new L(), Js = class e extends nr {
    constructor(t = e.DEFAULT_IMAGE, i = e.DEFAULT_MAPPING, n = tr, s = tr, r = Wm, o = wm, R = Om, l = Bm, I = e.DEFAULT_ANISOTROPY, a = ol) {
      super(), this.isTexture = true, Object.defineProperty(this, "id", { value: LJ++ }), this.uuid = Rl(), this.name = "", this.source = new Co(t), this.mipmaps = [], this.mapping = i, this.channel = 0, this.wrapS = n, this.wrapT = s, this.magFilter = r, this.minFilter = o, this.anisotropy = I, this.format = R, this.internalFormat = null, this.type = l, this.offset = new pe(0, 0), this.repeat = new pe(1, 1), this.center = new pe(0, 0), this.rotation = 0, this.matrixAutoUpdate = true, this.matrix = new Rt(), this.generateMipmaps = true, this.mipmapsAutoUpdate = true, this.premultiplyAlpha = false, this.flipY = true, this.unpackAlignment = 4, this.colorSpace = a, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = false, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0, this.isPMREMTexture = false, this.normalized = false;
    }
    get width() {
      return this.source.getSize(EI).x;
    }
    get height() {
      return this.source.getSize(EI).y;
    }
    get depth() {
      return this.source.getSize(EI).z;
    }
    get image() {
      return this.source.data;
    }
    set image(t) {
      this.source.data = t;
    }
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    addUpdateRange(t, i) {
      this.updateRanges.push({ start: t, count: i });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.name = t.name, this.source = t.source, this.mipmaps = t.mipmaps.slice(0), this.mapping = t.mapping, this.channel = t.channel, this.wrapS = t.wrapS, this.wrapT = t.wrapT, this.magFilter = t.magFilter, this.minFilter = t.minFilter, this.anisotropy = t.anisotropy, this.format = t.format, this.internalFormat = t.internalFormat, this.type = t.type, this.normalized = t.normalized, this.offset.copy(t.offset), this.repeat.copy(t.repeat), this.center.copy(t.center), this.rotation = t.rotation, this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrix.copy(t.matrix), this.generateMipmaps = t.generateMipmaps, this.mipmapsAutoUpdate = t.mipmapsAutoUpdate, this.premultiplyAlpha = t.premultiplyAlpha, this.flipY = t.flipY, this.unpackAlignment = t.unpackAlignment, this.colorSpace = t.colorSpace, this.renderTarget = t.renderTarget, this.isRenderTargetTexture = t.isRenderTargetTexture, this.isPMREMTexture = t.isPMREMTexture, this.isArrayTexture = t.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t.userData)), this.needsUpdate = true, this;
    }
    setValues(t) {
      for (let i in t) {
        let n = t[i];
        if (n === void 0) {
          Mi(`Texture.setValues(): parameter '${i}' has value of undefined.`);
          continue;
        }
        let s = this[i];
        if (s === void 0) {
          Mi(`Texture.setValues(): property '${i}' does not exist.`);
          continue;
        }
        s && n && s.isVector2 && n.isVector2 || s && n && s.isVector3 && n.isVector3 || s && n && s.isMatrix3 && n.isMatrix3 ? s.copy(n) : this[i] = n;
      }
    }
    toJSON(t) {
      let i = t === void 0 || typeof t == "string";
      if (!i && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
      let n = { metadata: { version: 4.7, type: "Texture", generator: "Texture.toJSON" }, uuid: this.uuid, name: this.name, image: this.source.toJSON(t).uuid, mapping: this.mapping, channel: this.channel, repeat: [this.repeat.x, this.repeat.y], offset: [this.offset.x, this.offset.y], center: [this.center.x, this.center.y], rotation: this.rotation, wrap: [this.wrapS, this.wrapT], format: this.format, internalFormat: this.internalFormat, type: this.type, normalized: this.normalized, colorSpace: this.colorSpace, minFilter: this.minFilter, magFilter: this.magFilter, anisotropy: this.anisotropy, flipY: this.flipY, generateMipmaps: this.generateMipmaps, mipmapsAutoUpdate: this.mipmapsAutoUpdate, premultiplyAlpha: this.premultiplyAlpha, unpackAlignment: this.unpackAlignment };
      return Object.keys(this.userData).length > 0 && (n.userData = this.userData), i || (t.textures[this.uuid] = n), n;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    transformUv(t) {
      if (this.mapping !== rl) return t;
      if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1) switch (this.wrapS) {
        case xI:
          t.x = t.x - Math.floor(t.x);
          break;
        case tr:
          t.x = t.x < 0 ? 0 : 1;
          break;
        case DI:
          Math.abs(Math.floor(t.x) % 2) === 1 ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
          break;
      }
      if (t.y < 0 || t.y > 1) switch (this.wrapT) {
        case xI:
          t.y = t.y - Math.floor(t.y);
          break;
        case tr:
          t.y = t.y < 0 ? 0 : 1;
          break;
        case DI:
          Math.abs(Math.floor(t.y) % 2) === 1 ? t.y = Math.ceil(t.y) - t.y : t.y = t.y - Math.floor(t.y);
          break;
      }
      return this.flipY && (t.y = 1 - t.y), t;
    }
    set needsUpdate(t) {
      t === true && (this.version++, this.source.needsUpdate = true);
    }
    set needsPMREMUpdate(t) {
      t === true && this.pmremVersion++;
    }
  };
  Js.DEFAULT_IMAGE = null;
  Js.DEFAULT_MAPPING = rl;
  Js.DEFAULT_ANISOTROPY = 1;
  var qs = class {
    static {
      this.prototype.isVector4 = true;
    }
    constructor(t = 0, i = 0, n = 0, s = 1) {
      this.x = t, this.y = i, this.z = n, this.w = s;
    }
    get width() {
      return this.z;
    }
    set width(t) {
      this.z = t;
    }
    get height() {
      return this.w;
    }
    set height(t) {
      this.w = t;
    }
    set(t, i, n, s) {
      return this.x = t, this.y = i, this.z = n, this.w = s, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this.w = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setW(t) {
      return this.w = t, this;
    }
    setComponent(t, i) {
      switch (t) {
        case 0:
          this.x = i;
          break;
        case 1:
          this.y = i;
          break;
        case 2:
          this.z = i;
          break;
        case 3:
          this.w = i;
          break;
        default:
          throw new Error("THREE.Vector4: index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error("THREE.Vector4: index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this.w = t.w !== void 0 ? t.w : 1, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this.w += t.w, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this.w += t, this;
    }
    addVectors(t, i) {
      return this.x = t.x + i.x, this.y = t.y + i.y, this.z = t.z + i.z, this.w = t.w + i.w, this;
    }
    addScaledVector(t, i) {
      return this.x += t.x * i, this.y += t.y * i, this.z += t.z * i, this.w += t.w * i, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this.w -= t.w, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this.w -= t, this;
    }
    subVectors(t, i) {
      return this.x = t.x - i.x, this.y = t.y - i.y, this.z = t.z - i.z, this.w = t.w - i.w, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this.w *= t.w, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this.w *= t, this;
    }
    applyMatrix4(t) {
      let i = this.x, n = this.y, s = this.z, r = this.w, o = t.elements;
      return this.x = o[0] * i + o[4] * n + o[8] * s + o[12] * r, this.y = o[1] * i + o[5] * n + o[9] * s + o[13] * r, this.z = o[2] * i + o[6] * n + o[10] * s + o[14] * r, this.w = o[3] * i + o[7] * n + o[11] * s + o[15] * r, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this.w /= t.w, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    setAxisAngleFromQuaternion(t) {
      this.w = 2 * Math.acos(t.w);
      let i = Math.sqrt(1 - t.w * t.w);
      return i < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t.x / i, this.y = t.y / i, this.z = t.z / i), this;
    }
    setAxisAngleFromRotationMatrix(t) {
      let i, n, s, r, l = t.elements, I = l[0], a = l[4], m = l[8], A = l[1], q = l[5], V = l[9], c = l[2], J = l[6], p = l[10];
      if (Math.abs(a - A) < 0.01 && Math.abs(m - c) < 0.01 && Math.abs(V - J) < 0.01) {
        if (Math.abs(a + A) < 0.1 && Math.abs(m + c) < 0.1 && Math.abs(V + J) < 0.1 && Math.abs(I + q + p - 3) < 0.1) return this.set(1, 0, 0, 0), this;
        i = Math.PI;
        let y = (I + 1) / 2, k = (q + 1) / 2, Z = (p + 1) / 2, C = (a + A) / 4, E = (m + c) / 4, U = (V + J) / 4;
        return y > k && y > Z ? y < 0.01 ? (n = 0, s = 0.707106781, r = 0.707106781) : (n = Math.sqrt(y), s = C / n, r = E / n) : k > Z ? k < 0.01 ? (n = 0.707106781, s = 0, r = 0.707106781) : (s = Math.sqrt(k), n = C / s, r = U / s) : Z < 0.01 ? (n = 0.707106781, s = 0.707106781, r = 0) : (r = Math.sqrt(Z), n = E / r, s = U / r), this.set(n, s, r, i), this;
      }
      let u = Math.sqrt((J - V) * (J - V) + (m - c) * (m - c) + (A - a) * (A - a));
      return Math.abs(u) < 1e-3 && (u = 1), this.x = (J - V) / u, this.y = (m - c) / u, this.z = (A - a) / u, this.w = Math.acos((I + q + p - 1) / 2), this;
    }
    setFromMatrixPosition(t) {
      let i = t.elements;
      return this.x = i[12], this.y = i[13], this.z = i[14], this.w = i[15], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this.w = Math.min(this.w, t.w), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this.w = Math.max(this.w, t.w), this;
    }
    clamp(t, i) {
      return this.x = lt(this.x, t.x, i.x), this.y = lt(this.y, t.y, i.y), this.z = lt(this.z, t.z, i.z), this.w = lt(this.w, t.w, i.w), this;
    }
    clampScalar(t, i) {
      return this.x = lt(this.x, t, i), this.y = lt(this.y, t, i), this.z = lt(this.z, t, i), this.w = lt(this.w, t, i), this;
    }
    clampLength(t, i) {
      let n = this.length();
      return this.divideScalar(n || 1).multiplyScalar(lt(n, t, i));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, i) {
      return this.x += (t.x - this.x) * i, this.y += (t.y - this.y) * i, this.z += (t.z - this.z) * i, this.w += (t.w - this.w) * i, this;
    }
    lerpVectors(t, i, n) {
      return this.x = t.x + (i.x - t.x) * n, this.y = t.y + (i.y - t.y) * n, this.z = t.z + (i.z - t.z) * n, this.w = t.w + (i.w - t.w) * n, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
    }
    fromArray(t, i = 0) {
      return this.x = t[i], this.y = t[i + 1], this.z = t[i + 2], this.w = t[i + 3], this;
    }
    toArray(t = [], i = 0) {
      return t[i] = this.x, t[i + 1] = this.y, t[i + 2] = this.z, t[i + 3] = this.w, t;
    }
    fromBufferAttribute(t, i) {
      return this.x = t.getX(i), this.y = t.getY(i), this.z = t.getZ(i), this.w = t.getW(i), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z, yield this.w;
    }
  };
  var se = class e {
    static {
      this.prototype.isMatrix4 = true;
    }
    constructor(t, i, n, s, r, o, R, l, I, a, m, A, q, V, c, J) {
      this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], t !== void 0 && this.set(t, i, n, s, r, o, R, l, I, a, m, A, q, V, c, J);
    }
    set(t, i, n, s, r, o, R, l, I, a, m, A, q, V, c, J) {
      let p = this.elements;
      return p[0] = t, p[4] = i, p[8] = n, p[12] = s, p[1] = r, p[5] = o, p[9] = R, p[13] = l, p[2] = I, p[6] = a, p[10] = m, p[14] = A, p[3] = q, p[7] = V, p[11] = c, p[15] = J, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    clone() {
      return new e().fromArray(this.elements);
    }
    copy(t) {
      let i = this.elements, n = t.elements;
      return i[0] = n[0], i[1] = n[1], i[2] = n[2], i[3] = n[3], i[4] = n[4], i[5] = n[5], i[6] = n[6], i[7] = n[7], i[8] = n[8], i[9] = n[9], i[10] = n[10], i[11] = n[11], i[12] = n[12], i[13] = n[13], i[14] = n[14], i[15] = n[15], this;
    }
    copyPosition(t) {
      let i = this.elements, n = t.elements;
      return i[12] = n[12], i[13] = n[13], i[14] = n[14], this;
    }
    setFromMatrix3(t) {
      let i = t.elements;
      return this.set(i[0], i[3], i[6], 0, i[1], i[4], i[7], 0, i[2], i[5], i[8], 0, 0, 0, 0, 1), this;
    }
    extractBasis(t, i, n) {
      return this.determinantAffine() === 0 ? (t.set(1, 0, 0), i.set(0, 1, 0), n.set(0, 0, 1), this) : (t.setFromMatrixColumn(this, 0), i.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
    }
    makeBasis(t, i, n) {
      return this.set(t.x, i.x, n.x, 0, t.y, i.y, n.y, 0, t.z, i.z, n.z, 0, 0, 0, 0, 1), this;
    }
    extractRotation(t) {
      if (t.determinantAffine() === 0) return this.identity();
      let i = this.elements, n = t.elements, s = 1 / ss.setFromMatrixColumn(t, 0).length(), r = 1 / ss.setFromMatrixColumn(t, 1).length(), o = 1 / ss.setFromMatrixColumn(t, 2).length();
      return i[0] = n[0] * s, i[1] = n[1] * s, i[2] = n[2] * s, i[3] = 0, i[4] = n[4] * r, i[5] = n[5] * r, i[6] = n[6] * r, i[7] = 0, i[8] = n[8] * o, i[9] = n[9] * o, i[10] = n[10] * o, i[11] = 0, i[12] = 0, i[13] = 0, i[14] = 0, i[15] = 1, this;
    }
    makeRotationFromEuler(t) {
      let i = this.elements, n = t.x, s = t.y, r = t.z, o = Math.cos(n), R = Math.sin(n), l = Math.cos(s), I = Math.sin(s), a = Math.cos(r), m = Math.sin(r);
      if (t.order === "XYZ") {
        let A = o * a, q = o * m, V = R * a, c = R * m;
        i[0] = l * a, i[4] = -l * m, i[8] = I, i[1] = q + V * I, i[5] = A - c * I, i[9] = -R * l, i[2] = c - A * I, i[6] = V + q * I, i[10] = o * l;
      } else if (t.order === "YXZ") {
        let A = l * a, q = l * m, V = I * a, c = I * m;
        i[0] = A + c * R, i[4] = V * R - q, i[8] = o * I, i[1] = o * m, i[5] = o * a, i[9] = -R, i[2] = q * R - V, i[6] = c + A * R, i[10] = o * l;
      } else if (t.order === "ZXY") {
        let A = l * a, q = l * m, V = I * a, c = I * m;
        i[0] = A - c * R, i[4] = -o * m, i[8] = V + q * R, i[1] = q + V * R, i[5] = o * a, i[9] = c - A * R, i[2] = -o * I, i[6] = R, i[10] = o * l;
      } else if (t.order === "ZYX") {
        let A = o * a, q = o * m, V = R * a, c = R * m;
        i[0] = l * a, i[4] = V * I - q, i[8] = A * I + c, i[1] = l * m, i[5] = c * I + A, i[9] = q * I - V, i[2] = -I, i[6] = R * l, i[10] = o * l;
      } else if (t.order === "YZX") {
        let A = o * l, q = o * I, V = R * l, c = R * I;
        i[0] = l * a, i[4] = c - A * m, i[8] = V * m + q, i[1] = m, i[5] = o * a, i[9] = -R * a, i[2] = -I * a, i[6] = q * m + V, i[10] = A - c * m;
      } else if (t.order === "XZY") {
        let A = o * l, q = o * I, V = R * l, c = R * I;
        i[0] = l * a, i[4] = -m, i[8] = I * a, i[1] = A * m + c, i[5] = o * a, i[9] = q * m - V, i[2] = V * m - q, i[6] = R * a, i[10] = c * m + A;
      }
      return i[3] = 0, i[7] = 0, i[11] = 0, i[12] = 0, i[13] = 0, i[14] = 0, i[15] = 1, this;
    }
    makeRotationFromQuaternion(t) {
      return this.compose(bJ, t, XJ);
    }
    lookAt(t, i, n) {
      let s = this.elements;
      return Li.subVectors(t, i), Li.lengthSq() === 0 && (Li.z = 1), Li.normalize(), en.crossVectors(n, Li), en.lengthSq() === 0 && (Math.abs(n.z) === 1 ? Li.x += 1e-4 : Li.z += 1e-4, Li.normalize(), en.crossVectors(n, Li)), en.normalize(), po.crossVectors(Li, en), s[0] = en.x, s[4] = po.x, s[8] = Li.x, s[1] = en.y, s[5] = po.y, s[9] = Li.y, s[2] = en.z, s[6] = po.z, s[10] = Li.z, this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, i) {
      let n = t.elements, s = i.elements, r = this.elements, o = n[0], R = n[4], l = n[8], I = n[12], a = n[1], m = n[5], A = n[9], q = n[13], V = n[2], c = n[6], J = n[10], p = n[14], u = n[3], y = n[7], k = n[11], Z = n[15], C = s[0], E = s[4], U = s[8], S = s[12], h = s[1], d = s[5], K = s[9], G = s[13], T = s[2], z = s[6], W = s[10], N = s[14], O = s[3], M = s[7], w = s[11], B = s[15];
      return r[0] = o * C + R * h + l * T + I * O, r[4] = o * E + R * d + l * z + I * M, r[8] = o * U + R * K + l * W + I * w, r[12] = o * S + R * G + l * N + I * B, r[1] = a * C + m * h + A * T + q * O, r[5] = a * E + m * d + A * z + q * M, r[9] = a * U + m * K + A * W + q * w, r[13] = a * S + m * G + A * N + q * B, r[2] = V * C + c * h + J * T + p * O, r[6] = V * E + c * d + J * z + p * M, r[10] = V * U + c * K + J * W + p * w, r[14] = V * S + c * G + J * N + p * B, r[3] = u * C + y * h + k * T + Z * O, r[7] = u * E + y * d + k * z + Z * M, r[11] = u * U + y * K + k * W + Z * w, r[15] = u * S + y * G + k * N + Z * B, this;
    }
    multiplyScalar(t) {
      let i = this.elements;
      return i[0] *= t, i[4] *= t, i[8] *= t, i[12] *= t, i[1] *= t, i[5] *= t, i[9] *= t, i[13] *= t, i[2] *= t, i[6] *= t, i[10] *= t, i[14] *= t, i[3] *= t, i[7] *= t, i[11] *= t, i[15] *= t, this;
    }
    determinant() {
      let t = this.elements, i = t[0], n = t[4], s = t[8], r = t[12], o = t[1], R = t[5], l = t[9], I = t[13], a = t[2], m = t[6], A = t[10], q = t[14], V = t[3], c = t[7], J = t[11], p = t[15], u = l * q - I * A, y = R * q - I * m, k = R * A - l * m, Z = o * q - I * a, C = o * A - l * a, E = o * m - R * a;
      return i * (c * u - J * y + p * k) - n * (V * u - J * Z + p * C) + s * (V * y - c * Z + p * E) - r * (V * k - c * C + J * E);
    }
    determinantAffine() {
      let t = this.elements, i = t[0], n = t[4], s = t[8], r = t[1], o = t[5], R = t[9], l = t[2], I = t[6], a = t[10];
      return i * (o * a - R * I) - n * (r * a - R * l) + s * (r * I - o * l);
    }
    transpose() {
      let t = this.elements, i;
      return i = t[1], t[1] = t[4], t[4] = i, i = t[2], t[2] = t[8], t[8] = i, i = t[6], t[6] = t[9], t[9] = i, i = t[3], t[3] = t[12], t[12] = i, i = t[7], t[7] = t[13], t[13] = i, i = t[11], t[11] = t[14], t[14] = i, this;
    }
    setPosition(t, i, n) {
      let s = this.elements;
      return t.isVector3 ? (s[12] = t.x, s[13] = t.y, s[14] = t.z) : (s[12] = t, s[13] = i, s[14] = n), this;
    }
    invert() {
      let t = this.elements, i = t[0], n = t[1], s = t[2], r = t[3], o = t[4], R = t[5], l = t[6], I = t[7], a = t[8], m = t[9], A = t[10], q = t[11], V = t[12], c = t[13], J = t[14], p = t[15], u = i * R - n * o, y = i * l - s * o, k = i * I - r * o, Z = n * l - s * R, C = n * I - r * R, E = s * I - r * l, U = a * c - m * V, S = a * J - A * V, h = a * p - q * V, d = m * J - A * c, K = m * p - q * c, G = A * p - q * J, T = u * G - y * K + k * d + Z * h - C * S + E * U;
      if (T === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      let z = 1 / T;
      return t[0] = (R * G - l * K + I * d) * z, t[1] = (s * K - n * G - r * d) * z, t[2] = (c * E - J * C + p * Z) * z, t[3] = (A * C - m * E - q * Z) * z, t[4] = (l * h - o * G - I * S) * z, t[5] = (i * G - s * h + r * S) * z, t[6] = (J * k - V * E - p * y) * z, t[7] = (a * E - A * k + q * y) * z, t[8] = (o * K - R * h + I * U) * z, t[9] = (n * h - i * K - r * U) * z, t[10] = (V * C - c * k + p * u) * z, t[11] = (m * k - a * C - q * u) * z, t[12] = (R * S - o * d - l * U) * z, t[13] = (i * d - n * S + s * U) * z, t[14] = (c * y - V * Z - J * u) * z, t[15] = (a * Z - m * y + A * u) * z, this;
    }
    scale(t) {
      let i = this.elements, n = t.x, s = t.y, r = t.z;
      return i[0] *= n, i[4] *= s, i[8] *= r, i[1] *= n, i[5] *= s, i[9] *= r, i[2] *= n, i[6] *= s, i[10] *= r, i[3] *= n, i[7] *= s, i[11] *= r, this;
    }
    getMaxScaleOnAxis() {
      let t = this.elements, i = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], s = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(i, n, s));
    }
    makeTranslation(t, i, n) {
      return t.isVector3 ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1) : this.set(1, 0, 0, t, 0, 1, 0, i, 0, 0, 1, n, 0, 0, 0, 1), this;
    }
    makeRotationX(t) {
      let i = Math.cos(t), n = Math.sin(t);
      return this.set(1, 0, 0, 0, 0, i, -n, 0, 0, n, i, 0, 0, 0, 0, 1), this;
    }
    makeRotationY(t) {
      let i = Math.cos(t), n = Math.sin(t);
      return this.set(i, 0, n, 0, 0, 1, 0, 0, -n, 0, i, 0, 0, 0, 0, 1), this;
    }
    makeRotationZ(t) {
      let i = Math.cos(t), n = Math.sin(t);
      return this.set(i, -n, 0, 0, n, i, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    makeRotationAxis(t, i) {
      let n = Math.cos(i), s = Math.sin(i), r = 1 - n, o = t.x, R = t.y, l = t.z, I = r * o, a = r * R;
      return this.set(I * o + n, I * R - s * l, I * l + s * R, 0, I * R + s * l, a * R + n, a * l - s * o, 0, I * l - s * R, a * l + s * o, r * l * l + n, 0, 0, 0, 0, 1), this;
    }
    makeScale(t, i, n) {
      return this.set(t, 0, 0, 0, 0, i, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
    }
    makeShear(t, i, n, s, r, o) {
      return this.set(1, n, r, 0, t, 1, o, 0, i, s, 1, 0, 0, 0, 0, 1), this;
    }
    compose(t, i, n) {
      let s = this.elements, r = i._x, o = i._y, R = i._z, l = i._w, I = r + r, a = o + o, m = R + R, A = r * I, q = r * a, V = r * m, c = o * a, J = o * m, p = R * m, u = l * I, y = l * a, k = l * m, Z = n.x, C = n.y, E = n.z;
      return s[0] = (1 - (c + p)) * Z, s[1] = (q + k) * Z, s[2] = (V - y) * Z, s[3] = 0, s[4] = (q - k) * C, s[5] = (1 - (A + p)) * C, s[6] = (J + u) * C, s[7] = 0, s[8] = (V + y) * E, s[9] = (J - u) * E, s[10] = (1 - (A + c)) * E, s[11] = 0, s[12] = t.x, s[13] = t.y, s[14] = t.z, s[15] = 1, this;
    }
    decompose(t, i, n) {
      let s = this.elements;
      t.x = s[12], t.y = s[13], t.z = s[14];
      let r = this.determinantAffine();
      if (r === 0) return n.set(1, 1, 1), i.identity(), this;
      let o = ss.set(s[0], s[1], s[2]).length(), R = ss.set(s[4], s[5], s[6]).length(), l = ss.set(s[8], s[9], s[10]).length();
      r < 0 && (o = -o), ce.copy(this);
      let I = 1 / o, a = 1 / R, m = 1 / l;
      return ce.elements[0] *= I, ce.elements[1] *= I, ce.elements[2] *= I, ce.elements[4] *= a, ce.elements[5] *= a, ce.elements[6] *= a, ce.elements[8] *= m, ce.elements[9] *= m, ce.elements[10] *= m, i.setFromRotationMatrix(ce), n.x = o, n.y = R, n.z = l, this;
    }
    makePerspective(t, i, n, s, r, o, R = ir, l = false) {
      let I = this.elements, a = 2 * r / (i - t), m = 2 * r / (n - s), A = (i + t) / (i - t), q = (n + s) / (n - s), V, c;
      if (l) V = r / (o - r), c = o * r / (o - r);
      else if (R === ir) V = -(o + r) / (o - r), c = -2 * o * r / (o - r);
      else if (R === zn) V = -o / (o - r), c = -o * r / (o - r);
      else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + R);
      return I[0] = a, I[4] = 0, I[8] = A, I[12] = 0, I[1] = 0, I[5] = m, I[9] = q, I[13] = 0, I[2] = 0, I[6] = 0, I[10] = V, I[14] = c, I[3] = 0, I[7] = 0, I[11] = -1, I[15] = 0, this;
    }
    makeOrthographic(t, i, n, s, r, o, R = ir, l = false) {
      let I = this.elements, a = 2 / (i - t), m = 2 / (n - s), A = -(i + t) / (i - t), q = -(n + s) / (n - s), V, c;
      if (l) V = 1 / (o - r), c = o / (o - r);
      else if (R === ir) V = -2 / (o - r), c = -(o + r) / (o - r);
      else if (R === zn) V = -1 / (o - r), c = -r / (o - r);
      else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + R);
      return I[0] = a, I[4] = 0, I[8] = 0, I[12] = A, I[1] = 0, I[5] = m, I[9] = 0, I[13] = q, I[2] = 0, I[6] = 0, I[10] = V, I[14] = c, I[3] = 0, I[7] = 0, I[11] = 0, I[15] = 1, this;
    }
    equals(t) {
      let i = this.elements, n = t.elements;
      for (let s = 0; s < 16; s++) if (i[s] !== n[s]) return false;
      return true;
    }
    fromArray(t, i = 0) {
      for (let n = 0; n < 16; n++) this.elements[n] = t[n + i];
      return this;
    }
    toArray(t = [], i = 0) {
      let n = this.elements;
      return t[i] = n[0], t[i + 1] = n[1], t[i + 2] = n[2], t[i + 3] = n[3], t[i + 4] = n[4], t[i + 5] = n[5], t[i + 6] = n[6], t[i + 7] = n[7], t[i + 8] = n[8], t[i + 9] = n[9], t[i + 10] = n[10], t[i + 11] = n[11], t[i + 12] = n[12], t[i + 13] = n[13], t[i + 14] = n[14], t[i + 15] = n[15], t;
    }
  }, ss = new L(), ce = new se(), bJ = new L(0, 0, 0), XJ = new L(1, 1, 1), en = new L(), po = new L(), Li = new L(), Sm = new se(), um = new Oe(), sr = class e {
    constructor(t = 0, i = 0, n = 0, s = e.DEFAULT_ORDER) {
      this.isEuler = true, this._x = t, this._y = i, this._z = n, this._order = s;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get order() {
      return this._order;
    }
    set order(t) {
      this._order = t, this._onChangeCallback();
    }
    set(t, i, n, s = this._order) {
      return this._x = t, this._y = i, this._z = n, this._order = s, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(t) {
      return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t, i = this._order, n = true) {
      let s = t.elements, r = s[0], o = s[4], R = s[8], l = s[1], I = s[5], a = s[9], m = s[2], A = s[6], q = s[10];
      switch (i) {
        case "XYZ":
          this._y = Math.asin(lt(R, -1, 1)), Math.abs(R) < 0.9999999 ? (this._x = Math.atan2(-a, q), this._z = Math.atan2(-o, r)) : (this._x = Math.atan2(A, I), this._z = 0);
          break;
        case "YXZ":
          this._x = Math.asin(-lt(a, -1, 1)), Math.abs(a) < 0.9999999 ? (this._y = Math.atan2(R, q), this._z = Math.atan2(l, I)) : (this._y = Math.atan2(-m, r), this._z = 0);
          break;
        case "ZXY":
          this._x = Math.asin(lt(A, -1, 1)), Math.abs(A) < 0.9999999 ? (this._y = Math.atan2(-m, q), this._z = Math.atan2(-o, I)) : (this._y = 0, this._z = Math.atan2(l, r));
          break;
        case "ZYX":
          this._y = Math.asin(-lt(m, -1, 1)), Math.abs(m) < 0.9999999 ? (this._x = Math.atan2(A, q), this._z = Math.atan2(l, r)) : (this._x = 0, this._z = Math.atan2(-o, I));
          break;
        case "YZX":
          this._z = Math.asin(lt(l, -1, 1)), Math.abs(l) < 0.9999999 ? (this._x = Math.atan2(-a, I), this._y = Math.atan2(-m, r)) : (this._x = 0, this._y = Math.atan2(R, q));
          break;
        case "XZY":
          this._z = Math.asin(-lt(o, -1, 1)), Math.abs(o) < 0.9999999 ? (this._x = Math.atan2(A, I), this._y = Math.atan2(R, r)) : (this._x = Math.atan2(-a, q), this._y = 0);
          break;
        default:
          Mi("Euler: .setFromRotationMatrix() encountered an unknown order: " + i);
      }
      return this._order = i, n === true && this._onChangeCallback(), this;
    }
    setFromQuaternion(t, i, n) {
      return Sm.makeRotationFromQuaternion(t), this.setFromRotationMatrix(Sm, i, n);
    }
    setFromVector3(t, i = this._order) {
      return this.set(t.x, t.y, t.z, i);
    }
    reorder(t) {
      return um.setFromEuler(this), this.setFromQuaternion(um, t);
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
    }
    fromArray(t) {
      return this._x = t[0], this._y = t[1], this._z = t[2], t[3] !== void 0 && (this._order = t[3]), this._onChangeCallback(), this;
    }
    toArray(t = [], i = 0) {
      return t[i] = this._x, t[i + 1] = this._y, t[i + 2] = this._z, t[i + 3] = this._order, t;
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._order;
    }
  };
  sr.DEFAULT_ORDER = "XYZ";
  var To = class {
    constructor() {
      this.mask = 1;
    }
    set(t) {
      this.mask = (1 << t | 0) >>> 0;
    }
    enable(t) {
      this.mask |= 1 << t | 0;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(t) {
      this.mask ^= 1 << t | 0;
    }
    disable(t) {
      this.mask &= ~(1 << t | 0);
    }
    disableAll() {
      this.mask = 0;
    }
    test(t) {
      return (this.mask & t.mask) !== 0;
    }
    isEnabled(t) {
      return (this.mask & (1 << t | 0)) !== 0;
    }
  }, $J = 0, Em = new L(), rs = new Oe(), Ne = new se(), Vo = new L(), _s = new L(), _J = new L(), tq = new Oe(), Zm = new L(1, 0, 0), Qm = new L(0, 1, 0), dm = new L(0, 0, 1), km = { type: "added" }, iq = { type: "removed" }, os = { type: "childadded", child: null }, ZI = { type: "childremoved", child: null }, cs = class e extends nr {
    constructor() {
      super(), this.isObject3D = true, Object.defineProperty(this, "id", { value: $J++ }), this.uuid = Rl(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = e.DEFAULT_UP.clone();
      let t = new L(), i = new sr(), n = new Oe(), s = new L(1, 1, 1);
      function r() {
        n.setFromEuler(i, false);
      }
      function o() {
        i.setFromQuaternion(n, void 0, false);
      }
      i._onChange(r), n._onChange(o), Object.defineProperties(this, { position: { configurable: true, enumerable: true, value: t }, rotation: { configurable: true, enumerable: true, value: i }, quaternion: { configurable: true, enumerable: true, value: n }, scale: { configurable: true, enumerable: true, value: s }, modelViewMatrix: { value: new se() }, normalMatrix: { value: new Rt() } }), this.matrix = new se(), this.matrixWorld = new se(), this.matrixAutoUpdate = e.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = false, this.layers = new To(), this.visible = true, this.castShadow = false, this.receiveShadow = false, this.frustumCulled = true, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = false, this.userData = {}, this.pivot = null;
    }
    onBeforeShadow() {
    }
    onAfterShadow() {
    }
    onBeforeRender() {
    }
    onAfterRender() {
    }
    applyMatrix4(t) {
      this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t), this.matrix.decompose(this.position, this.quaternion, this.scale), this.pivot !== null && this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot);
    }
    applyQuaternion(t) {
      return this.quaternion.premultiply(t), this;
    }
    setRotationFromAxisAngle(t, i) {
      this.quaternion.setFromAxisAngle(t, i);
    }
    setRotationFromEuler(t) {
      this.quaternion.setFromEuler(t, true);
    }
    setRotationFromMatrix(t) {
      this.quaternion.setFromRotationMatrix(t);
    }
    setRotationFromQuaternion(t) {
      this.quaternion.copy(t);
    }
    rotateOnAxis(t, i) {
      return rs.setFromAxisAngle(t, i), this.quaternion.multiply(rs), this;
    }
    rotateOnWorldAxis(t, i) {
      return rs.setFromAxisAngle(t, i), this.quaternion.premultiply(rs), this;
    }
    rotateX(t) {
      return this.rotateOnAxis(Zm, t);
    }
    rotateY(t) {
      return this.rotateOnAxis(Qm, t);
    }
    rotateZ(t) {
      return this.rotateOnAxis(dm, t);
    }
    translateOnAxis(t, i) {
      return Em.copy(t).applyQuaternion(this.quaternion), this.position.add(Em.multiplyScalar(i)), this;
    }
    translateX(t) {
      return this.translateOnAxis(Zm, t);
    }
    translateY(t) {
      return this.translateOnAxis(Qm, t);
    }
    translateZ(t) {
      return this.translateOnAxis(dm, t);
    }
    localToWorld(t) {
      return this.updateWorldMatrix(true, false), t.applyMatrix4(this.matrixWorld);
    }
    worldToLocal(t) {
      return this.updateWorldMatrix(true, false), t.applyMatrix4(Ne.copy(this.matrixWorld).invert());
    }
    lookAt(t, i, n) {
      t.isVector3 ? Vo.copy(t) : Vo.set(t, i, n);
      let s = this.parent;
      this.updateWorldMatrix(true, false), _s.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? Ne.lookAt(_s, Vo, this.up) : Ne.lookAt(Vo, _s, this.up), this.quaternion.setFromRotationMatrix(Ne), s && (Ne.extractRotation(s.matrixWorld), rs.setFromRotationMatrix(Ne), this.quaternion.premultiply(rs.invert()));
    }
    add(t) {
      if (arguments.length > 1) {
        for (let i = 0; i < arguments.length; i++) this.add(arguments[i]);
        return this;
      }
      return t === this ? (ci("Object3D.add: object can't be added as a child of itself.", t), this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), t.dispatchEvent(km), os.child = t, this.dispatchEvent(os), os.child = null) : ci("Object3D.add: object not an instance of THREE.Object3D.", t), this);
    }
    remove(t) {
      if (arguments.length > 1) {
        for (let n = 0; n < arguments.length; n++) this.remove(arguments[n]);
        return this;
      }
      let i = this.children.indexOf(t);
      return i !== -1 && (t.parent = null, this.children.splice(i, 1), t.dispatchEvent(iq), ZI.child = t, this.dispatchEvent(ZI), ZI.child = null), this;
    }
    removeFromParent() {
      let t = this.parent;
      return t !== null && t.remove(this), this;
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(t) {
      return this.updateWorldMatrix(true, false), Ne.copy(this.matrixWorld).invert(), t.parent !== null && (t.parent.updateWorldMatrix(true, false), Ne.multiply(t.parent.matrixWorld)), t.applyMatrix4(Ne), t.removeFromParent(), t.parent = this, this.children.push(t), t.updateWorldMatrix(false, true), t.dispatchEvent(km), os.child = t, this.dispatchEvent(os), os.child = null, this;
    }
    getObjectById(t) {
      return this.getObjectByProperty("id", t);
    }
    getObjectByName(t) {
      return this.getObjectByProperty("name", t);
    }
    getObjectByProperty(t, i) {
      if (this[t] === i) return this;
      for (let n = 0, s = this.children.length; n < s; n++) {
        let o = this.children[n].getObjectByProperty(t, i);
        if (o !== void 0) return o;
      }
    }
    getObjectsByProperty(t, i, n = []) {
      this[t] === i && n.push(this);
      let s = this.children;
      for (let r = 0, o = s.length; r < o; r++) s[r].getObjectsByProperty(t, i, n);
      return n;
    }
    getWorldPosition(t) {
      return this.updateWorldMatrix(true, false), t.setFromMatrixPosition(this.matrixWorld);
    }
    getWorldQuaternion(t) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(_s, t, _J), t;
    }
    getWorldScale(t) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(_s, tq, t), t;
    }
    getWorldDirection(t) {
      this.updateWorldMatrix(true, false);
      let i = this.matrixWorld.elements;
      return t.set(i[8], i[9], i[10]).normalize();
    }
    raycast() {
    }
    intersectsFrustum() {
      return true;
    }
    traverse(t) {
      t(this);
      let i = this.children;
      for (let n = 0, s = i.length; n < s; n++) i[n].traverse(t);
    }
    traverseVisible(t) {
      if (this.visible === false) return;
      t(this);
      let i = this.children;
      for (let n = 0, s = i.length; n < s; n++) i[n].traverseVisible(t);
    }
    traverseAncestors(t) {
      let i = this.parent;
      i !== null && (t(i), i.traverseAncestors(t));
    }
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale);
      let t = this.pivot;
      if (t !== null) {
        let i = t.x, n = t.y, s = t.z, r = this.matrix.elements;
        r[12] += i - r[0] * i - r[4] * n - r[8] * s, r[13] += n - r[1] * i - r[5] * n - r[9] * s, r[14] += s - r[2] * i - r[6] * n - r[10] * s;
      }
      this.matrixWorldNeedsUpdate = true;
    }
    updateMatrixWorld(t) {
      this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, t = true);
      let i = this.children;
      for (let n = 0, s = i.length; n < s; n++) i[n].updateMatrixWorld(t);
    }
    updateWorldMatrix(t, i, n = false) {
      let s = this.parent;
      if (t === true && s !== null && s.updateWorldMatrix(true, false), this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || n) && (this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, n = true), i === true) {
        let r = this.children;
        for (let o = 0, R = r.length; o < R; o++) r[o].updateWorldMatrix(false, true, n);
      }
    }
    toJSON(t) {
      let i = t === void 0 || typeof t == "string", n = {};
      i && (t = { geometries: {}, materials: {}, textures: {}, images: {}, shapes: {}, skeletons: {}, animations: {}, nodes: {} }, n.metadata = { version: 4.7, type: "Object", generator: "Object3D.toJSON" });
      let s = {};
      s.uuid = this.uuid, s.type = this.type, s.name = this.name, s.castShadow = this.castShadow, s.receiveShadow = this.receiveShadow, s.visible = this.visible, s.frustumCulled = this.frustumCulled, s.renderOrder = this.renderOrder, s.static = this.static, s.matrixAutoUpdate = this.matrixAutoUpdate, Object.keys(this.userData).length > 0 && (s.userData = this.userData), s.layers = this.layers.mask, s.matrix = this.matrix.toArray(), s.up = this.up.toArray(), this.pivot !== null && (s.pivot = this.pivot.toArray()), this.morphTargetDictionary !== void 0 && (s.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (s.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (s.type = "InstancedMesh", s.count = this.count, s.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (s.type = "BatchedMesh", s.perObjectFrustumCulled = this.perObjectFrustumCulled, s.sortObjects = this.sortObjects, s.drawRanges = this._drawRanges, s.reservedRanges = this._reservedRanges, s.geometryInfo = this._geometryInfo.map((R) => ({ ...R, boundingBox: R.boundingBox ? R.boundingBox.toJSON() : void 0, boundingSphere: R.boundingSphere ? R.boundingSphere.toJSON() : void 0 })), s.instanceInfo = this._instanceInfo.map((R) => ({ ...R })), s.availableInstanceIds = this._availableInstanceIds.slice(), s.availableGeometryIds = this._availableGeometryIds.slice(), s.nextIndexStart = this._nextIndexStart, s.nextVertexStart = this._nextVertexStart, s.geometryCount = this._geometryCount, s.maxInstanceCount = this._maxInstanceCount, s.maxVertexCount = this._maxVertexCount, s.maxIndexCount = this._maxIndexCount, s.geometryInitialized = this._geometryInitialized, s.matricesTexture = this._matricesTexture.toJSON(t), s.indirectTexture = this._indirectTexture.toJSON(t), this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(t)), this.boundingSphere !== null && (s.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (s.boundingBox = this.boundingBox.toJSON()));
      function r(R, l) {
        return R[l.uuid] === void 0 && (R[l.uuid] = l.toJSON(t)), l.uuid;
      }
      if (this.isScene) this.background && (this.background.isColor ? s.background = this.background.toJSON() : this.background.isTexture && (s.background = this.background.toJSON(t).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== true && (s.environment = this.environment.toJSON(t).uuid);
      else if (this.isMesh || this.isLine || this.isPoints) {
        s.geometry = r(t.geometries, this.geometry);
        let R = this.geometry.parameters;
        if (R !== void 0 && R.shapes !== void 0) {
          let l = R.shapes;
          if (Array.isArray(l)) for (let I = 0, a = l.length; I < a; I++) {
            let m = l[I];
            r(t.shapes, m);
          }
          else r(t.shapes, l);
        }
      }
      if (this.isSkinnedMesh && (s.bindMode = this.bindMode, s.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (r(t.skeletons, this.skeleton), s.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
        let R = [];
        for (let l = 0, I = this.material.length; l < I; l++) R.push(r(t.materials, this.material[l]));
        s.material = R;
      } else s.material = r(t.materials, this.material);
      if (this.children.length > 0) {
        s.children = [];
        for (let R = 0; R < this.children.length; R++) s.children.push(this.children[R].toJSON(t).object);
      }
      if (this.animations.length > 0) {
        s.animations = [];
        for (let R = 0; R < this.animations.length; R++) {
          let l = this.animations[R];
          s.animations.push(r(t.animations, l));
        }
      }
      if (i) {
        let R = o(t.geometries), l = o(t.materials), I = o(t.textures), a = o(t.images), m = o(t.shapes), A = o(t.skeletons), q = o(t.animations), V = o(t.nodes);
        R.length > 0 && (n.geometries = R), l.length > 0 && (n.materials = l), I.length > 0 && (n.textures = I), a.length > 0 && (n.images = a), m.length > 0 && (n.shapes = m), A.length > 0 && (n.skeletons = A), q.length > 0 && (n.animations = q), V.length > 0 && (n.nodes = V);
      }
      return n.object = s, n;
      function o(R) {
        let l = [];
        for (let I in R) {
          let a = R[I];
          delete a.metadata, l.push(a);
        }
        return l;
      }
    }
    clone(t) {
      return new this.constructor().copy(this, t);
    }
    copy(t, i = true) {
      if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), this.pivot = t.pivot !== null ? t.pivot.clone() : null, this.matrix.copy(t.matrix), this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, this.static = t.static, this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), i === true) for (let n = 0; n < t.children.length; n++) {
        let s = t.children[n];
        this.add(s.clone());
      }
      return this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  };
  cs.DEFAULT_UP = new L(0, 1, 0);
  cs.DEFAULT_MATRIX_AUTO_UPDATE = true;
  cs.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
  var Dm = { aliceblue: 15792383, antiquewhite: 16444375, aqua: 65535, aquamarine: 8388564, azure: 15794175, beige: 16119260, bisque: 16770244, black: 0, blanchedalmond: 16772045, blue: 255, blueviolet: 9055202, brown: 10824234, burlywood: 14596231, cadetblue: 6266528, chartreuse: 8388352, chocolate: 13789470, coral: 16744272, cornflowerblue: 6591981, cornsilk: 16775388, crimson: 14423100, cyan: 65535, darkblue: 139, darkcyan: 35723, darkgoldenrod: 12092939, darkgray: 11119017, darkgreen: 25600, darkgrey: 11119017, darkkhaki: 12433259, darkmagenta: 9109643, darkolivegreen: 5597999, darkorange: 16747520, darkorchid: 10040012, darkred: 9109504, darksalmon: 15308410, darkseagreen: 9419919, darkslateblue: 4734347, darkslategray: 3100495, darkslategrey: 3100495, darkturquoise: 52945, darkviolet: 9699539, deeppink: 16716947, deepskyblue: 49151, dimgray: 6908265, dimgrey: 6908265, dodgerblue: 2003199, firebrick: 11674146, floralwhite: 16775920, forestgreen: 2263842, fuchsia: 16711935, gainsboro: 14474460, ghostwhite: 16316671, gold: 16766720, goldenrod: 14329120, gray: 8421504, green: 32768, greenyellow: 11403055, grey: 8421504, honeydew: 15794160, hotpink: 16738740, indianred: 13458524, indigo: 4915330, ivory: 16777200, khaki: 15787660, lavender: 15132410, lavenderblush: 16773365, lawngreen: 8190976, lemonchiffon: 16775885, lightblue: 11393254, lightcoral: 15761536, lightcyan: 14745599, lightgoldenrodyellow: 16448210, lightgray: 13882323, lightgreen: 9498256, lightgrey: 13882323, lightpink: 16758465, lightsalmon: 16752762, lightseagreen: 2142890, lightskyblue: 8900346, lightslategray: 7833753, lightslategrey: 7833753, lightsteelblue: 11584734, lightyellow: 16777184, lime: 65280, limegreen: 3329330, linen: 16445670, magenta: 16711935, maroon: 8388608, mediumaquamarine: 6737322, mediumblue: 205, mediumorchid: 12211667, mediumpurple: 9662683, mediumseagreen: 3978097, mediumslateblue: 8087790, mediumspringgreen: 64154, mediumturquoise: 4772300, mediumvioletred: 13047173, midnightblue: 1644912, mintcream: 16121850, mistyrose: 16770273, moccasin: 16770229, navajowhite: 16768685, navy: 128, oldlace: 16643558, olive: 8421376, olivedrab: 7048739, orange: 16753920, orangered: 16729344, orchid: 14315734, palegoldenrod: 15657130, palegreen: 10025880, paleturquoise: 11529966, palevioletred: 14381203, papayawhip: 16773077, peachpuff: 16767673, peru: 13468991, pink: 16761035, plum: 14524637, powderblue: 11591910, purple: 8388736, rebeccapurple: 6697881, red: 16711680, rosybrown: 12357519, royalblue: 4286945, saddlebrown: 9127187, salmon: 16416882, sandybrown: 16032864, seagreen: 3050327, seashell: 16774638, sienna: 10506797, silver: 12632256, skyblue: 8900331, slateblue: 6970061, slategray: 7372944, slategrey: 7372944, snow: 16775930, springgreen: 65407, steelblue: 4620980, tan: 13808780, teal: 32896, thistle: 14204888, tomato: 16737095, turquoise: 4251856, violet: 15631086, wheat: 16113331, white: 16777215, whitesmoke: 16119285, yellow: 16776960, yellowgreen: 10145074 }, nn = { h: 0, s: 0, l: 0 }, So = { h: 0, s: 0, l: 0 };
  function QI(e, t, i) {
    return i < 0 && (i += 1), i > 1 && (i -= 1), i < 1 / 6 ? e + (t - e) * 6 * i : i < 1 / 2 ? t : i < 2 / 3 ? e + (t - e) * 6 * (2 / 3 - i) : e;
  }
  var hi = class {
    constructor(t, i, n) {
      return this.isColor = true, this.r = 1, this.g = 1, this.b = 1, this.set(t, i, n);
    }
    set(t, i, n) {
      if (i === void 0 && n === void 0) {
        let s = t;
        s && s.isColor ? this.copy(s) : typeof s == "number" ? this.setHex(s) : typeof s == "string" && this.setStyle(s);
      } else this.setRGB(t, i, n);
      return this;
    }
    setScalar(t) {
      return this.r = t, this.g = t, this.b = t, this;
    }
    setHex(t, i = ne) {
      return t = Math.floor(t), this.r = (t >> 16 & 255) / 255, this.g = (t >> 8 & 255) / 255, this.b = (t & 255) / 255, ee.colorSpaceToWorking(this, i), this;
    }
    setRGB(t, i, n, s = ee.workingColorSpace) {
      return this.r = t, this.g = i, this.b = n, ee.colorSpaceToWorking(this, s), this;
    }
    setHSL(t, i, n, s = ee.workingColorSpace) {
      if (t = fJ(t, 1), i = lt(i, 0, 1), n = lt(n, 0, 1), i === 0) this.r = this.g = this.b = n;
      else {
        let r = n <= 0.5 ? n * (1 + i) : n + i - n * i, o = 2 * n - r;
        this.r = QI(o, r, t + 1 / 3), this.g = QI(o, r, t), this.b = QI(o, r, t - 1 / 3);
      }
      return ee.colorSpaceToWorking(this, s), this;
    }
    setStyle(t, i = ne) {
      function n(r) {
        r !== void 0 && parseFloat(r) < 1 && Mi("Color: Alpha component of " + t + " will be ignored.");
      }
      let s;
      if (s = /^(\w+)\(([^\)]*)\)/.exec(t)) {
        let r, o = s[1], R = s[2];
        switch (o) {
          case "rgb":
          case "rgba":
            if (r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(R)) return n(r[4]), this.setRGB(Math.min(255, parseInt(r[1], 10)) / 255, Math.min(255, parseInt(r[2], 10)) / 255, Math.min(255, parseInt(r[3], 10)) / 255, i);
            if (r = /^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(R)) return n(r[4]), this.setRGB(Math.min(100, parseFloat(r[1])) / 100, Math.min(100, parseFloat(r[2])) / 100, Math.min(100, parseFloat(r[3])) / 100, i);
            break;
          case "hsl":
          case "hsla":
            if (r = /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(R)) return n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, i);
            break;
          default:
            Mi("Color: Unknown color model " + t);
        }
      } else if (s = /^\#([A-Fa-f\d]+)$/.exec(t)) {
        let r = s[1], o = r.length;
        if (o === 3) return this.setRGB(parseInt(r.charAt(0), 16) / 15, parseInt(r.charAt(1), 16) / 15, parseInt(r.charAt(2), 16) / 15, i);
        if (o === 6) return this.setHex(parseInt(r, 16), i);
        Mi("Color: Invalid hex color " + t);
      } else if (t && t.length > 0) return this.setColorName(t, i);
      return this;
    }
    setColorName(t, i = ne) {
      let n = Dm[t.toLowerCase()];
      return n !== void 0 ? this.setHex(n, i) : Mi("Color: Unknown color " + t), this;
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(t) {
      return this.r = t.r, this.g = t.g, this.b = t.b, this;
    }
    copySRGBToLinear(t) {
      return this.r = Be(t.r), this.g = Be(t.g), this.b = Be(t.b), this;
    }
    copyLinearToSRGB(t) {
      return this.r = As(t.r), this.g = As(t.g), this.b = As(t.b), this;
    }
    convertSRGBToLinear() {
      return this.copySRGBToLinear(this), this;
    }
    convertLinearToSRGB() {
      return this.copyLinearToSRGB(this), this;
    }
    getHex(t = ne) {
      return ee.workingToColorSpace(Gi.copy(this), t), Math.round(lt(Gi.r * 255, 0, 255)) * 65536 + Math.round(lt(Gi.g * 255, 0, 255)) * 256 + Math.round(lt(Gi.b * 255, 0, 255));
    }
    getHexString(t = ne) {
      return ("000000" + this.getHex(t).toString(16)).slice(-6);
    }
    getHSL(t, i = ee.workingColorSpace) {
      ee.workingToColorSpace(Gi.copy(this), i);
      let n = Gi.r, s = Gi.g, r = Gi.b, o = Math.max(n, s, r), R = Math.min(n, s, r), l, I, a = (R + o) / 2;
      if (R === o) l = 0, I = 0;
      else {
        let m = o - R;
        switch (I = a <= 0.5 ? m / (o + R) : m / (2 - o - R), o) {
          case n:
            l = (s - r) / m + (s < r ? 6 : 0);
            break;
          case s:
            l = (r - n) / m + 2;
            break;
          case r:
            l = (n - s) / m + 4;
            break;
        }
        l /= 6;
      }
      return t.h = l, t.s = I, t.l = a, t;
    }
    getRGB(t, i = ee.workingColorSpace) {
      return ee.workingToColorSpace(Gi.copy(this), i), t.r = Gi.r, t.g = Gi.g, t.b = Gi.b, t;
    }
    getStyle(t = ne) {
      ee.workingToColorSpace(Gi.copy(this), t);
      let i = Gi.r, n = Gi.g, s = Gi.b;
      return t !== ne ? `color(${t} ${i.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})` : `rgb(${Math.round(i * 255)},${Math.round(n * 255)},${Math.round(s * 255)})`;
    }
    offsetHSL(t, i, n) {
      return this.getHSL(nn), this.setHSL(nn.h + t, nn.s + i, nn.l + n);
    }
    add(t) {
      return this.r += t.r, this.g += t.g, this.b += t.b, this;
    }
    addColors(t, i) {
      return this.r = t.r + i.r, this.g = t.g + i.g, this.b = t.b + i.b, this;
    }
    addScalar(t) {
      return this.r += t, this.g += t, this.b += t, this;
    }
    sub(t) {
      return this.r = Math.max(0, this.r - t.r), this.g = Math.max(0, this.g - t.g), this.b = Math.max(0, this.b - t.b), this;
    }
    multiply(t) {
      return this.r *= t.r, this.g *= t.g, this.b *= t.b, this;
    }
    multiplyScalar(t) {
      return this.r *= t, this.g *= t, this.b *= t, this;
    }
    lerp(t, i) {
      return this.r += (t.r - this.r) * i, this.g += (t.g - this.g) * i, this.b += (t.b - this.b) * i, this;
    }
    lerpColors(t, i, n) {
      return this.r = t.r + (i.r - t.r) * n, this.g = t.g + (i.g - t.g) * n, this.b = t.b + (i.b - t.b) * n, this;
    }
    lerpHSL(t, i) {
      this.getHSL(nn), t.getHSL(So);
      let n = pI(nn.h, So.h, i), s = pI(nn.s, So.s, i), r = pI(nn.l, So.l, i);
      return this.setHSL(n, s, r), this;
    }
    setFromVector3(t) {
      return this.r = t.x, this.g = t.y, this.b = t.z, this;
    }
    applyMatrix3(t) {
      let i = this.r, n = this.g, s = this.b, r = t.elements;
      return this.r = r[0] * i + r[3] * n + r[6] * s, this.g = r[1] * i + r[4] * n + r[7] * s, this.b = r[2] * i + r[5] * n + r[8] * s, this;
    }
    equals(t) {
      return t.r === this.r && t.g === this.g && t.b === this.b;
    }
    fromArray(t, i = 0) {
      return this.r = t[i], this.g = t[i + 1], this.b = t[i + 2], this;
    }
    toArray(t = [], i = 0) {
      return t[i] = this.r, t[i + 1] = this.g, t[i + 2] = this.b, t;
    }
    fromBufferAttribute(t, i) {
      return this.r = t.getX(i), this.g = t.getY(i), this.b = t.getZ(i), this;
    }
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      yield this.r, yield this.g, yield this.b;
    }
  }, Gi = new hi();
  hi.NAMES = Dm;
  var he = new L(), We = new L(), dI = new L(), we = new L(), Rs = new L(), Is = new L(), Um = new L(), kI = new L(), UI = new L(), yI = new L(), KI = new qs(), CI = new qs(), TI = new qs(), rr = class e {
    constructor(t = new L(), i = new L(), n = new L()) {
      this.a = t, this.b = i, this.c = n;
    }
    static getNormal(t, i, n, s) {
      s.subVectors(n, i), he.subVectors(t, i), s.cross(he);
      let r = s.lengthSq();
      return r > 0 ? s.multiplyScalar(1 / Math.sqrt(r)) : s.set(0, 0, 0);
    }
    static getBarycoord(t, i, n, s, r) {
      he.subVectors(s, i), We.subVectors(n, i), dI.subVectors(t, i);
      let o = he.dot(he), R = he.dot(We), l = he.dot(dI), I = We.dot(We), a = We.dot(dI), m = o * I - R * R;
      if (m === 0) return r.set(0, 0, 0), null;
      let A = 1 / m, q = (I * l - R * a) * A, V = (o * a - R * l) * A;
      return r.set(1 - q - V, V, q);
    }
    static containsPoint(t, i, n, s) {
      return this.getBarycoord(t, i, n, s, we) === null ? false : we.x >= 0 && we.y >= 0 && we.x + we.y <= 1;
    }
    static getInterpolation(t, i, n, s, r, o, R, l) {
      return this.getBarycoord(t, i, n, s, we) === null ? (l.x = 0, l.y = 0, "z" in l && (l.z = 0), "w" in l && (l.w = 0), null) : (l.setScalar(0), l.addScaledVector(r, we.x), l.addScaledVector(o, we.y), l.addScaledVector(R, we.z), l);
    }
    static getInterpolatedAttribute(t, i, n, s, r, o) {
      return KI.setScalar(0), CI.setScalar(0), TI.setScalar(0), KI.fromBufferAttribute(t, i), CI.fromBufferAttribute(t, n), TI.fromBufferAttribute(t, s), o.setScalar(0), o.addScaledVector(KI, r.x), o.addScaledVector(CI, r.y), o.addScaledVector(TI, r.z), o;
    }
    static isFrontFacing(t, i, n, s) {
      return he.subVectors(n, i), We.subVectors(t, i), he.cross(We).dot(s) < 0;
    }
    set(t, i, n) {
      return this.a.copy(t), this.b.copy(i), this.c.copy(n), this;
    }
    setFromPointsAndIndices(t, i, n, s) {
      return this.a.copy(t[i]), this.b.copy(t[n]), this.c.copy(t[s]), this;
    }
    setFromAttributeAndIndices(t, i, n, s) {
      return this.a.fromBufferAttribute(t, i), this.b.fromBufferAttribute(t, n), this.c.fromBufferAttribute(t, s), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this;
    }
    getArea() {
      return he.subVectors(this.c, this.b), We.subVectors(this.a, this.b), he.cross(We).length() * 0.5;
    }
    getMidpoint(t) {
      return t.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
    }
    getNormal(t) {
      return e.getNormal(this.a, this.b, this.c, t);
    }
    getPlane(t) {
      return t.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(t, i) {
      return e.getBarycoord(t, this.a, this.b, this.c, i);
    }
    getInterpolation(t, i, n, s, r) {
      return e.getInterpolation(t, this.a, this.b, this.c, i, n, s, r);
    }
    containsPoint(t) {
      return e.containsPoint(t, this.a, this.b, this.c);
    }
    isFrontFacing(t) {
      return e.isFrontFacing(this.a, this.b, this.c, t);
    }
    intersectsBox(t) {
      return t.intersectsTriangle(this);
    }
    closestPointToPoint(t, i) {
      let n = this.a, s = this.b, r = this.c, o, R;
      Rs.subVectors(s, n), Is.subVectors(r, n), kI.subVectors(t, n);
      let l = Rs.dot(kI), I = Is.dot(kI);
      if (l <= 0 && I <= 0) return i.copy(n);
      UI.subVectors(t, s);
      let a = Rs.dot(UI), m = Is.dot(UI);
      if (a >= 0 && m <= a) return i.copy(s);
      let A = l * m - a * I;
      if (A <= 0 && l >= 0 && a <= 0 && l - a > 0) return o = l / (l - a), i.copy(n).addScaledVector(Rs, o);
      yI.subVectors(t, r);
      let q = Rs.dot(yI), V = Is.dot(yI);
      if (V >= 0 && q <= V) return i.copy(r);
      let c = q * I - l * V;
      if (c <= 0 && I >= 0 && V <= 0) return R = I / (I - V), i.copy(n).addScaledVector(Is, R);
      let J = a * V - q * m;
      if (J <= 0 && m - a >= 0 && q - V >= 0) return Um.subVectors(r, s), R = (m - a) / (m - a + (q - V)), i.copy(s).addScaledVector(Um, R);
      let p = 1 / (J + c + A);
      return o = c * p, R = A * p, i.copy(n).addScaledVector(Rs, o).addScaledVector(Is, R);
    }
    equals(t) {
      return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
    }
  };
  var zI = new L(), eq = new L(), nq = new Rt(), or = class {
    constructor(t = new L(1, 0, 0), i = 0) {
      this.isPlane = true, this.normal = t, this.constant = i;
    }
    set(t, i) {
      return this.normal.copy(t), this.constant = i, this;
    }
    setComponents(t, i, n, s) {
      return this.normal.set(t, i, n), this.constant = s, this;
    }
    setFromNormalAndCoplanarPoint(t, i) {
      return this.normal.copy(t), this.constant = -i.dot(this.normal), this;
    }
    setFromCoplanarPoints(t, i, n) {
      let s = zI.subVectors(n, i).cross(eq.subVectors(t, i)).normalize();
      return this.setFromNormalAndCoplanarPoint(s, t), this;
    }
    copy(t) {
      return this.normal.copy(t.normal), this.constant = t.constant, this;
    }
    normalize() {
      let t = 1 / this.normal.length();
      return this.normal.multiplyScalar(t), this.constant *= t, this;
    }
    negate() {
      return this.constant *= -1, this.normal.negate(), this;
    }
    distanceToPoint(t) {
      return this.normal.dot(t) + this.constant;
    }
    distanceToSphere(t) {
      return this.distanceToPoint(t.center) - t.radius;
    }
    projectPoint(t, i) {
      return i.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
    }
    intersectLine(t, i, n = true) {
      let s = t.delta(zI), r = this.normal.dot(s);
      if (r === 0) return this.distanceToPoint(t.start) === 0 ? i.copy(t.start) : null;
      let o = -(t.start.dot(this.normal) + this.constant) / r;
      return n === true && (o < 0 || o > 1) ? null : i.copy(t.start).addScaledVector(s, o);
    }
    intersectsLine(t) {
      let i = this.distanceToPoint(t.start), n = this.distanceToPoint(t.end);
      return i < 0 && n > 0 || n < 0 && i > 0;
    }
    intersectsBox(t) {
      return t.intersectsPlane(this);
    }
    intersectsSphere(t) {
      return t.intersectsPlane(this);
    }
    coplanarPoint(t) {
      return t.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t, i) {
      let n = i || nq.getNormalMatrix(t), s = this.coplanarPoint(zI).applyMatrix4(t), r = this.normal.applyMatrix3(n).normalize();
      return this.constant = -s.dot(r), this;
    }
    translate(t) {
      return this.constant -= t.dot(this.normal), this;
    }
    equals(t) {
      return t.normal.equals(this.normal) && t.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { normal: this.normal.toArray(), constant: this.constant };
    }
    fromJSON(t) {
      return this.normal.fromArray(t.normal), this.constant = t.constant, this;
    }
  };
  function Hm(e) {
    let t = {};
    for (let i in e) {
      t[i] = {};
      for (let n in e[i]) {
        let s = e[i][n];
        if (ym(s)) s.isRenderTargetTexture ? (Mi("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), t[i][n] = null) : t[i][n] = s.clone();
        else if (Array.isArray(s)) if (ym(s[0])) {
          let r = [];
          for (let o = 0, R = s.length; o < R; o++) r[o] = s[o].clone();
          t[i][n] = r;
        } else t[i][n] = s.slice();
        else t[i][n] = s;
      }
    }
    return t;
  }
  function Wi(e) {
    let t = {};
    for (let i = 0; i < e.length; i++) {
      let n = Hm(e[i]);
      for (let s in n) t[s] = n[s];
    }
    return t;
  }
  function ym(e) {
    return e && (e.isColor || e.isMatrix3 || e.isMatrix4 || e.isVector2 || e.isVector3 || e.isVector4 || e.isTexture || e.isQuaternion);
  }
  function ls(e, t) {
    return !e || e.constructor === t ? e : typeof t.BYTES_PER_ELEMENT == "number" ? new t(e) : Array.prototype.slice.call(e);
  }
  function uo(e) {
    return e !== void 0 && e.inTangents !== void 0 && e.outTangents !== void 0;
  }
  var sn = class {
    constructor(t, i, n, s) {
      this.parameterPositions = t, this._cachedIndex = 0, this.resultBuffer = s !== void 0 ? s : new i.constructor(n), this.sampleValues = i, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
    }
    evaluate(t) {
      let i = this.parameterPositions, n = this._cachedIndex, s = i[n], r = i[n - 1];
      e: {
        t: {
          let o;
          i: {
            n: if (!(t < s)) {
              for (let R = n + 2; ; ) {
                if (s === void 0) {
                  if (t < r) break n;
                  return n = i.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
                }
                if (n === R) break;
                if (r = s, s = i[++n], t < s) break t;
              }
              o = i.length;
              break i;
            }
            if (!(t >= r)) {
              let R = i[1];
              t < R && (n = 2, r = R);
              for (let l = n - 2; ; ) {
                if (r === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
                if (n === l) break;
                if (s = r, r = i[--n - 1], t >= r) break t;
              }
              o = n, n = 0;
              break i;
            }
            break e;
          }
          for (; n < o; ) {
            let R = n + o >>> 1;
            t < i[R] ? o = R : n = R + 1;
          }
          if (s = i[n], r = i[n - 1], r === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
          if (s === void 0) return n = i.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
        }
        this._cachedIndex = n, this.intervalChanged_(n, r, s);
      }
      return this.interpolate_(n, r, t, s);
    }
    getSettings_() {
      return this.settings || this.DefaultSettings_;
    }
    copySampleValue_(t) {
      let i = this.resultBuffer, n = this.sampleValues, s = this.valueSize, r = t * s;
      for (let o = 0; o !== s; ++o) i[o] = n[r + o];
      return i;
    }
    interpolate_() {
      throw new Error("THREE.Interpolant: Call to abstract method.");
    }
    intervalChanged_() {
    }
  }, zo = class extends sn {
    constructor(t, i, n, s) {
      super(t, i, n, s), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = { endingStart: FI, endingEnd: FI };
    }
    intervalChanged_(t, i, n) {
      let s = this.parameterPositions, r = t - 2, o = t + 1, R = s[r], l = s[o];
      if (R === void 0) switch (this.getSettings_().endingStart) {
        case YI:
          r = t, R = 2 * i - n;
          break;
        case fI:
          r = s.length - 2, R = i + s[r] - s[r + 1];
          break;
        default:
          r = t, R = n;
      }
      if (l === void 0) switch (this.getSettings_().endingEnd) {
        case YI:
          o = t, l = 2 * n - i;
          break;
        case fI:
          o = 1, l = n + s[1] - s[0];
          break;
        default:
          o = t - 1, l = i;
      }
      let I = (n - i) * 0.5, a = this.valueSize;
      this._weightPrev = I / (i - R), this._weightNext = I / (l - n), this._offsetPrev = r * a, this._offsetNext = o * a;
    }
    interpolate_(t, i, n, s) {
      let r = this.resultBuffer, o = this.sampleValues, R = this.valueSize, l = t * R, I = l - R, a = this._offsetPrev, m = this._offsetNext, A = this._weightPrev, q = this._weightNext, V = (n - i) / (s - i), c = V * V, J = c * V, p = -A * J + 2 * A * c - A * V, u = (1 + A) * J + (-1.5 - 2 * A) * c + (-0.5 + A) * V + 1, y = (-1 - q) * J + (1.5 + q) * c + 0.5 * V, k = q * J - q * c;
      for (let Z = 0; Z !== R; ++Z) r[Z] = p * o[a + Z] + u * o[I + Z] + y * o[l + Z] + k * o[m + Z];
      return r;
    }
  }, jo = class extends sn {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
    interpolate_(t, i, n, s) {
      let r = this.resultBuffer, o = this.sampleValues, R = this.valueSize, l = t * R, I = l - R, a = (n - i) / (s - i), m = 1 - a;
      for (let A = 0; A !== R; ++A) r[A] = o[I + A] * m + o[l + A] * a;
      return r;
    }
  }, Go = class extends sn {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
    interpolate_(t) {
      return this.copySampleValue_(t - 1);
    }
  }, Mo = class extends sn {
    interpolate_(t, i, n, s) {
      let r = this.resultBuffer, o = this.sampleValues, R = this.valueSize, l = t * R, I = l - R, a = this.inTangents, m = this.outTangents;
      if (!a || !m) {
        let V = (n - i) / (s - i), c = 1 - V;
        for (let J = 0; J !== R; ++J) r[J] = o[I + J] * c + o[l + J] * V;
        return r;
      }
      let A = R * 2, q = t - 1;
      for (let V = 0; V !== R; ++V) {
        let c = o[I + V], J = o[l + V], p = q * A + V * 2, u = m[p], y = m[p + 1], k = t * A + V * 2, Z = a[k], C = a[k + 1], E = rq(n, i, u, Z, s);
        r[V] = Fm(E, c, y, C, J);
      }
      return r;
    }
  };
  function Fm(e, t, i, n, s) {
    let r = 1 - e;
    return r * r * r * t + 3 * r * r * e * i + 3 * r * e * e * n + e * e * e * s;
  }
  function sq(e, t, i, n, s) {
    let r = 1 - e;
    return 3 * r * r * (i - t) + 6 * r * e * (n - i) + 3 * e * e * (s - n);
  }
  function rq(e, t, i, n, s) {
    let r = (e - t) / (s - t);
    for (let o = 0; o < 8; o++) {
      let R = Fm(r, t, i, n, s) - e;
      if (Math.abs(R) < 1e-10) break;
      let l = sq(r, t, i, n, s);
      if (Math.abs(l) < 1e-10) break;
      r = Math.max(0, Math.min(1, r - R / l));
    }
    return r;
  }
  var bi = class {
    constructor(t, i, n, s) {
      if (t === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
      if (i === void 0 || i.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + t);
      this.name = t, this.times = ls(i, this.TimeBufferType), this.values = ls(n, this.ValueBufferType), this.setInterpolation(s || this.DefaultInterpolation);
    }
    static toJSON(t) {
      let i = t.constructor, n;
      if (i.toJSON !== this.toJSON) n = i.toJSON(t);
      else {
        n = { name: t.name, times: ls(t.times, Array), values: ls(t.values, Array) };
        let s = t.getInterpolation();
        s !== t.DefaultInterpolation && (n.interpolation = s), uo(t.settings) && (n.settings = { inTangents: ls(t.settings.inTangents, Array), outTangents: ls(t.settings.outTangents, Array) });
      }
      return n.type = t.ValueTypeName, n;
    }
    InterpolantFactoryMethodDiscrete(t) {
      return new Go(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodLinear(t) {
      return new jo(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodSmooth(t) {
      return new zo(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodBezier(t) {
      let i = new Mo(this.times, this.values, this.getValueSize(), t);
      return this.settings && (i.inTangents = this.settings.inTangents, i.outTangents = this.settings.outTangents), i;
    }
    setInterpolation(t) {
      let i;
      switch (t) {
        case er:
          i = this.InterpolantFactoryMethodDiscrete;
          break;
        case Uo:
          i = this.InterpolantFactoryMethodLinear;
          break;
        case Zo:
          i = this.InterpolantFactoryMethodSmooth;
          break;
        case HI:
          i = this.InterpolantFactoryMethodBezier;
          break;
      }
      if (i === void 0) {
        let n = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
        if (this.createInterpolant === void 0) if (t !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
        else throw new Error(n);
        return Mi("KeyframeTrack:", n), this;
      }
      return this.createInterpolant = i, this;
    }
    getInterpolation() {
      switch (this.createInterpolant) {
        case this.InterpolantFactoryMethodDiscrete:
          return er;
        case this.InterpolantFactoryMethodLinear:
          return Uo;
        case this.InterpolantFactoryMethodSmooth:
          return Zo;
        case this.InterpolantFactoryMethodBezier:
          return HI;
      }
    }
    getValueSize() {
      return this.values.length / this.times.length;
    }
    shift(t) {
      if (t !== 0) {
        let i = this.times;
        for (let n = 0, s = i.length; n !== s; ++n) i[n] += t;
        uo(this.settings) && (Km(this.settings.inTangents, t), Km(this.settings.outTangents, t));
      }
      return this;
    }
    scale(t) {
      if (t !== 1) {
        let i = this.times;
        for (let n = 0, s = i.length; n !== s; ++n) i[n] *= t;
        uo(this.settings) && (Cm(this.settings.inTangents, t), Cm(this.settings.outTangents, t));
      }
      return this;
    }
    trim(t, i) {
      let n = this.times, s = n.length, r = 0, o = s - 1;
      for (; r !== s && n[r] < t; ) ++r;
      for (; o !== -1 && n[o] > i; ) --o;
      if (++o, r !== 0 || o !== s) {
        r >= o && (o = Math.max(o, 1), r = o - 1);
        let R = this.getValueSize();
        this.times = n.slice(r, o), this.values = this.values.slice(r * R, o * R);
      }
      return this;
    }
    validate() {
      let t = true, i = this.getValueSize();
      i - Math.floor(i) !== 0 && (ci("KeyframeTrack: Invalid value size in track.", this), t = false);
      let n = this.times, s = this.values, r = n.length;
      r === 0 && (ci("KeyframeTrack: Track is empty.", this), t = false);
      let o = null;
      for (let R = 0; R !== r; R++) {
        let l = n[R];
        if (typeof l == "number" && isNaN(l)) {
          ci("KeyframeTrack: Time is not a valid number.", this, R, l), t = false;
          break;
        }
        if (o !== null && o > l) {
          ci("KeyframeTrack: Out of order keys.", this, R, l, o), t = false;
          break;
        }
        o = l;
      }
      if (s !== void 0 && HJ(s)) for (let R = 0, l = s.length; R !== l; ++R) {
        let I = s[R];
        if (isNaN(I)) {
          ci("KeyframeTrack: Value is not a valid number.", this, R, I), t = false;
          break;
        }
      }
      return t;
    }
    optimize() {
      let t = this.times.slice(), i = this.values.slice(), n = this.getValueSize(), s = this.getInterpolation() === Zo, r = t.length - 1, o = 1;
      for (let R = 1; R < r; ++R) {
        let l = false, I = t[R], a = t[R + 1];
        if (I !== a && (R !== 1 || I !== t[0])) if (s) l = true;
        else {
          let m = R * n, A = m - n, q = m + n;
          for (let V = 0; V !== n; ++V) {
            let c = i[m + V];
            if (c !== i[A + V] || c !== i[q + V]) {
              l = true;
              break;
            }
          }
        }
        if (l) {
          if (R !== o) {
            t[o] = t[R];
            let m = R * n, A = o * n;
            for (let q = 0; q !== n; ++q) i[A + q] = i[m + q];
          }
          ++o;
        }
      }
      if (r > 0) {
        t[o] = t[r];
        for (let R = r * n, l = o * n, I = 0; I !== n; ++I) i[l + I] = i[R + I];
        ++o;
      }
      return o !== t.length ? (this.times = t.slice(0, o), this.values = i.slice(0, o * n)) : (this.times = t, this.values = i), this;
    }
    clone() {
      let t = this.times.slice(), i = this.values.slice(), n = this.constructor, s = new n(this.name, t, i);
      return s.createInterpolant = this.createInterpolant, uo(this.settings) && (s.settings = { inTangents: this.settings.inTangents.slice(), outTangents: this.settings.outTangents.slice() }), s;
    }
  };
  function Km(e, t) {
    for (let i = 0, n = e.length; i !== n; i += 2) e[i] += t;
  }
  function Cm(e, t) {
    for (let i = 0, n = e.length; i !== n; i += 2) e[i] *= t;
  }
  bi.prototype.ValueTypeName = "";
  bi.prototype.TimeBufferType = Float32Array;
  bi.prototype.ValueBufferType = Float32Array;
  bi.prototype.DefaultInterpolation = Uo;
  var rn = class extends bi {
    constructor(t, i, n) {
      super(t, i, n);
    }
  };
  rn.prototype.ValueTypeName = "bool";
  rn.prototype.ValueBufferType = Array;
  rn.prototype.DefaultInterpolation = er;
  rn.prototype.InterpolantFactoryMethodLinear = void 0;
  rn.prototype.InterpolantFactoryMethodSmooth = void 0;
  var go = class extends bi {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
  };
  go.prototype.ValueTypeName = "color";
  var No = class extends bi {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
  };
  No.prototype.ValueTypeName = "number";
  var Wo = class extends sn {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
    interpolate_(t, i, n, s) {
      let r = this.resultBuffer, o = this.sampleValues, R = this.valueSize, l = (n - i) / (s - i), I = t * R;
      for (let a = I + R; I !== a; I += 4) Oe.slerpFlat(r, 0, o, I - R, o, I, l);
      return r;
    }
  }, Rr = class extends bi {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
    InterpolantFactoryMethodLinear(t) {
      return new Wo(this.times, this.values, this.getValueSize(), t);
    }
  };
  Rr.prototype.ValueTypeName = "quaternion";
  Rr.prototype.InterpolantFactoryMethodSmooth = void 0;
  var on = class extends bi {
    constructor(t, i, n) {
      super(t, i, n);
    }
  };
  on.prototype.ValueTypeName = "string";
  on.prototype.ValueBufferType = Array;
  on.prototype.DefaultInterpolation = er;
  on.prototype.InterpolantFactoryMethodLinear = void 0;
  on.prototype.InterpolantFactoryMethodSmooth = void 0;
  var wo = class extends bi {
    constructor(t, i, n, s) {
      super(t, i, n, s);
    }
  };
  wo.prototype.ValueTypeName = "vector";
  var Bo = class {
    constructor(t, i, n) {
      let s = this, r = false, o = 0, R = 0, l, I = [];
      this.onStart = void 0, this.onLoad = t, this.onProgress = i, this.onError = n, this._abortController = null, this.itemStart = function(a) {
        R++, r === false && s.onStart !== void 0 && s.onStart(a, o, R), r = true;
      }, this.itemEnd = function(a) {
        o++, s.onProgress !== void 0 && s.onProgress(a, o, R), o === R && (r = false, s.onLoad !== void 0 && s.onLoad());
      }, this.itemError = function(a) {
        s.onError !== void 0 && s.onError(a);
      }, this.resolveURL = function(a) {
        return a = a.normalize("NFC"), l ? l(a) : a;
      }, this.setURLModifier = function(a) {
        return l = a, this;
      }, this.addHandler = function(a, m) {
        return I.push(a, m), this;
      }, this.removeHandler = function(a) {
        let m = I.indexOf(a);
        return m !== -1 && I.splice(m, 2), this;
      }, this.getHandler = function(a) {
        for (let m = 0, A = I.length; m < A; m += 2) {
          let q = I[m], V = I[m + 1];
          if (q.global && (q.lastIndex = 0), q.test(a)) return V;
        }
        return null;
      }, this.abort = function() {
        return this.abortController.abort(), this._abortController = null, this;
      };
    }
    get abortController() {
      return this._abortController || (this._abortController = new AbortController()), this._abortController;
    }
  }, Ym = new Bo(), Oo = class {
    constructor(t) {
      this.manager = t !== void 0 ? t : Ym, this.crossOrigin = "anonymous", this.withCredentials = false, this.path = "", this.resourcePath = "", this.requestHeader = {}, this.priority = "auto", this.cache = "default", typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    load() {
    }
    loadAsync(t, i) {
      let n = this;
      return new Promise(function(s, r) {
        n.load(t, s, i, r);
      });
    }
    parse() {
    }
    setCrossOrigin(t) {
      return this.crossOrigin = t, this;
    }
    setWithCredentials(t) {
      return this.withCredentials = t, this;
    }
    setPath(t) {
      return this.path = t, this;
    }
    setResourcePath(t) {
      return this.resourcePath = t, this;
    }
    setRequestHeader(t) {
      return this.requestHeader = t, this;
    }
    setPriority(t) {
      return this.priority = t, this;
    }
    setCache(t) {
      return this.cache = t, this;
    }
    abort() {
      return this;
    }
  };
  Oo.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var Il = "\\[\\]\\.:\\/", oq = new RegExp("[" + Il + "]", "g"), ll = "[^" + Il + "]", Rq = "[^" + Il.replace("\\.", "") + "]", Iq = /((?:WC+[\/:])*)/.source.replace("WC", ll), lq = /(WCOD+)?/.source.replace("WCOD", Rq), aq = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", ll), mq = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", ll), Aq = new RegExp("^" + Iq + lq + aq + mq + "$"), Jq = ["material", "materials", "bones", "map"], bI = class {
    constructor(t, i, n) {
      let s = n || Yt.parseTrackName(i);
      this._targetGroup = t, this._bindings = t.subscribe_(i, s);
    }
    getValue(t, i) {
      this.bind();
      let n = this._targetGroup.nCachedObjects_, s = this._bindings[n];
      s !== void 0 && s.getValue(t, i);
    }
    setValue(t, i) {
      let n = this._bindings;
      for (let s = this._targetGroup.nCachedObjects_, r = n.length; s !== r; ++s) n[s].setValue(t, i);
    }
    bind() {
      let t = this._bindings;
      for (let i = this._targetGroup.nCachedObjects_, n = t.length; i !== n; ++i) t[i].bind();
    }
    unbind() {
      let t = this._bindings;
      for (let i = this._targetGroup.nCachedObjects_, n = t.length; i !== n; ++i) t[i].unbind();
    }
  }, Yt = class e {
    constructor(t, i, n) {
      this.path = i, this.parsedPath = n || e.parseTrackName(i), this.node = e.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
    static create(t, i, n) {
      return t && t.isAnimationObjectGroup ? new e.Composite(t, i, n) : new e(t, i, n);
    }
    static sanitizeNodeName(t) {
      return t.replace(/\s/g, "_").replace(oq, "");
    }
    static parseTrackName(t) {
      let i = Aq.exec(t);
      if (i === null) throw new Error("THREE.PropertyBinding: Cannot parse trackName: " + t);
      let n = { nodeName: i[2], objectName: i[3], objectIndex: i[4], propertyName: i[5], propertyIndex: i[6] }, s = n.nodeName && n.nodeName.lastIndexOf(".");
      if (s !== void 0 && s !== -1) {
        let r = n.nodeName.substring(s + 1);
        Jq.indexOf(r) !== -1 && (n.nodeName = n.nodeName.substring(0, s), n.objectName = r);
      }
      if (n.propertyName === null || n.propertyName.length === 0) throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: " + t);
      return n;
    }
    static findNode(t, i) {
      if (i === void 0 || i === "" || i === "." || i === -1 || i === t.name || i === t.uuid) return t;
      if (t.skeleton) {
        let n = t.skeleton.getBoneByName(i);
        if (n !== void 0) return n;
      }
      if (t.children) {
        let n = function(r) {
          for (let o = 0; o < r.length; o++) {
            let R = r[o];
            if (R.name === i || R.uuid === i) return R;
            let l = n(R.children);
            if (l) return l;
          }
          return null;
        }, s = n(t.children);
        if (s) return s;
      }
      return null;
    }
    _getValue_unavailable() {
    }
    _setValue_unavailable() {
    }
    _getValue_direct(t, i) {
      t[i] = this.targetObject[this.propertyName];
    }
    _getValue_array(t, i) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) t[i++] = n[s];
    }
    _getValue_arrayElement(t, i) {
      t[i] = this.resolvedProperty[this.propertyIndex];
    }
    _getValue_toArray(t, i) {
      this.resolvedProperty.toArray(t, i);
    }
    _setValue_direct(t, i) {
      this.targetObject[this.propertyName] = t[i];
    }
    _setValue_direct_setNeedsUpdate(t, i) {
      this.targetObject[this.propertyName] = t[i], this.targetObject.needsUpdate = true;
    }
    _setValue_direct_setMatrixWorldNeedsUpdate(t, i) {
      this.targetObject[this.propertyName] = t[i], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_array(t, i) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[i++];
    }
    _setValue_array_setNeedsUpdate(t, i) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[i++];
      this.targetObject.needsUpdate = true;
    }
    _setValue_array_setMatrixWorldNeedsUpdate(t, i) {
      let n = this.resolvedProperty;
      for (let s = 0, r = n.length; s !== r; ++s) n[s] = t[i++];
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_arrayElement(t, i) {
      this.resolvedProperty[this.propertyIndex] = t[i];
    }
    _setValue_arrayElement_setNeedsUpdate(t, i) {
      this.resolvedProperty[this.propertyIndex] = t[i], this.targetObject.needsUpdate = true;
    }
    _setValue_arrayElement_setMatrixWorldNeedsUpdate(t, i) {
      this.resolvedProperty[this.propertyIndex] = t[i], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_fromArray(t, i) {
      this.resolvedProperty.fromArray(t, i);
    }
    _setValue_fromArray_setNeedsUpdate(t, i) {
      this.resolvedProperty.fromArray(t, i), this.targetObject.needsUpdate = true;
    }
    _setValue_fromArray_setMatrixWorldNeedsUpdate(t, i) {
      this.resolvedProperty.fromArray(t, i), this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _getValue_unbound(t, i) {
      this.bind(), this.getValue(t, i);
    }
    _setValue_unbound(t, i) {
      this.bind(), this.setValue(t, i);
    }
    bind() {
      let t = this.node, i = this.parsedPath, n = i.objectName, s = i.propertyName, r = i.propertyIndex;
      if (t || (t = e.findNode(this.rootNode, i.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
        Mi("PropertyBinding: No target node found for track: " + this.path + ".");
        return;
      }
      if (n) {
        let I = i.objectIndex;
        switch (n) {
          case "materials":
            if (!t.material) {
              ci("PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!t.material.materials) {
              ci("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
              return;
            }
            t = t.material.materials;
            break;
          case "bones":
            if (!t.skeleton) {
              ci("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
              return;
            }
            t = t.skeleton.bones;
            for (let a = 0; a < t.length; a++) if (t[a].name === I) {
              I = a;
              break;
            }
            break;
          case "map":
            if ("map" in t) {
              t = t.map;
              break;
            }
            if (!t.material) {
              ci("PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!t.material.map) {
              ci("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
              return;
            }
            t = t.material.map;
            break;
          default:
            if (t[n] === void 0) {
              ci("PropertyBinding: Can not bind to objectName of node undefined.", this);
              return;
            }
            t = t[n];
        }
        if (I !== void 0) {
          if (t[I] === void 0) {
            ci("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
            return;
          }
          t = t[I];
        }
      }
      let o = t[s];
      if (o === void 0) {
        let I = i.nodeName;
        ci("PropertyBinding: Trying to update property for track: " + I + "." + s + " but it wasn't found.", t);
        return;
      }
      let R = this.Versioning.None;
      this.targetObject = t, t.isMaterial === true ? R = this.Versioning.NeedsUpdate : t.isObject3D === true && (R = this.Versioning.MatrixWorldNeedsUpdate);
      let l = this.BindingType.Direct;
      if (r !== void 0) {
        if (s === "morphTargetInfluences") {
          if (!t.geometry) {
            ci("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
            return;
          }
          if (!t.geometry.morphAttributes) {
            ci("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
            return;
          }
          t.morphTargetDictionary[r] !== void 0 && (r = t.morphTargetDictionary[r]);
        }
        l = this.BindingType.ArrayElement, this.resolvedProperty = o, this.propertyIndex = r;
      } else o.fromArray !== void 0 && o.toArray !== void 0 ? (l = this.BindingType.HasFromToArray, this.resolvedProperty = o) : Array.isArray(o) ? (l = this.BindingType.EntireArray, this.resolvedProperty = o) : this.propertyName = s;
      this.getValue = this.GetterByBindingType[l], this.setValue = this.SetterByBindingTypeAndVersioning[l][R];
    }
    unbind() {
      this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
  };
  Yt.Composite = bI;
  Yt.prototype.BindingType = { Direct: 0, EntireArray: 1, ArrayElement: 2, HasFromToArray: 3 };
  Yt.prototype.Versioning = { None: 0, NeedsUpdate: 1, MatrixWorldNeedsUpdate: 2 };
  Yt.prototype.GetterByBindingType = [Yt.prototype._getValue_direct, Yt.prototype._getValue_array, Yt.prototype._getValue_arrayElement, Yt.prototype._getValue_toArray];
  Yt.prototype.SetterByBindingTypeAndVersioning = [[Yt.prototype._setValue_direct, Yt.prototype._setValue_direct_setNeedsUpdate, Yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate], [Yt.prototype._setValue_array, Yt.prototype._setValue_array_setNeedsUpdate, Yt.prototype._setValue_array_setMatrixWorldNeedsUpdate], [Yt.prototype._setValue_arrayElement, Yt.prototype._setValue_arrayElement_setNeedsUpdate, Yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate], [Yt.prototype._setValue_fromArray, Yt.prototype._setValue_fromArray_setNeedsUpdate, Yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];
  var lS = new Float32Array(1);
  var XI = class {
    static {
      this.prototype.isMatrix2 = true;
    }
    constructor(t, i, n, s) {
      this.elements = [1, 0, 0, 1], t !== void 0 && this.set(t, i, n, s);
    }
    identity() {
      return this.set(1, 0, 0, 1), this;
    }
    fromArray(t, i = 0) {
      for (let n = 0; n < 4; n++) this.elements[n] = t[n + i];
      return this;
    }
    set(t, i, n, s) {
      let r = this.elements;
      return r[0] = t, r[2] = i, r[1] = n, r[3] = s, this;
    }
  };
  var Tm = new L(), Eo = new L(), as = new L(), ms = new L(), jI = new L(), qq = new L(), cq = new L(), Ir = class {
    constructor(t = new L(), i = new L()) {
      this.start = t, this.end = i;
    }
    set(t, i) {
      return this.start.copy(t), this.end.copy(i), this;
    }
    copy(t) {
      return this.start.copy(t.start), this.end.copy(t.end), this;
    }
    getCenter(t) {
      return t.addVectors(this.start, this.end).multiplyScalar(0.5);
    }
    delta(t) {
      return t.subVectors(this.end, this.start);
    }
    distanceSq() {
      return this.start.distanceToSquared(this.end);
    }
    distance() {
      return this.start.distanceTo(this.end);
    }
    at(t, i) {
      return this.delta(i).multiplyScalar(t).add(this.start);
    }
    closestPointToPointParameter(t, i) {
      Tm.subVectors(t, this.start), Eo.subVectors(this.end, this.start);
      let n = Eo.dot(Eo);
      if (n === 0) return 0;
      let r = Eo.dot(Tm) / n;
      return i && (r = lt(r, 0, 1)), r;
    }
    closestPointToPoint(t, i, n) {
      let s = this.closestPointToPointParameter(t, i);
      return this.delta(n).multiplyScalar(s).add(this.start);
    }
    distanceSqToLine3(t, i = qq, n = cq) {
      let s = 10000000000000001e-32, r, o, R = this.start, l = t.start, I = this.end, a = t.end;
      as.subVectors(I, R), ms.subVectors(a, l), jI.subVectors(R, l);
      let m = as.dot(as), A = ms.dot(ms), q = ms.dot(jI);
      if (m <= s && A <= s) return i.copy(R), n.copy(l), i.distanceToSquared(n);
      if (m <= s) r = 0, o = q / A, o = lt(o, 0, 1);
      else {
        let V = as.dot(jI);
        if (A <= s) o = 0, r = lt(-V / m, 0, 1);
        else {
          let c = as.dot(ms), J = m * A - c * c;
          J !== 0 ? r = lt((c * q - V * A) / J, 0, 1) : r = 0, o = (c * r + q) / A, o < 0 ? (o = 0, r = lt(-V / m, 0, 1)) : o > 1 && (o = 1, r = lt((c - V) / m, 0, 1));
        }
      }
      return i.copy(R).addScaledVector(as, r), n.copy(l).addScaledVector(ms, o), i.distanceToSquared(n);
    }
    applyMatrix4(t) {
      return this.start.applyMatrix4(t), this.end.applyMatrix4(t), this;
    }
    equals(t) {
      return t.start.equals(this.start) && t.end.equals(this.end);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "187" } }));
  typeof window < "u" && (window.__THREE__ ? Mi("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "187");
  var hq = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`, pq = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`, Vq = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`, Sq = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, uq = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`, Eq = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`, Zq = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`, Qq = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`, dq = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`, kq = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`, Uq = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`, yq = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`, Kq = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`, Cq = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`, Tq = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`, zq = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`, jq = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`, Gq = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`, Mq = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`, gq = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`, Nq = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`, Wq = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`, wq = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`, Bq = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`, Oq = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`, xq = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`, Dq = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`, Hq = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`, Fq = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`, Yq = "gl_FragColor = linearToOutputTexel( gl_FragColor );", fq = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`, Pq = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`, vq = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`, Lq = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`, bq = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`, Xq = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`, $q = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`, _q = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`, tc = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`, ic = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`, ec = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`, nc = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`, sc = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`, rc = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`, oc = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`, Rc = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`, Ic = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`, lc = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`, ac = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`, mc = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`, Ac = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`, Jc = `uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`, qc = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`, cc = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`, hc = `#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`, pc = `#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`, Vc = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`, Sc = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, uc = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, Ec = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`, Zc = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`, Qc = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`, dc = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`, kc = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, Uc = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`, yc = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`, Kc = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`, Cc = `#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`, Tc = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, zc = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`, jc = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, Gc = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`, Mc = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`, gc = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Nc = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Wc = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`, wc = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`, Bc = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`, Oc = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`, xc = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`, Dc = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`, Hc = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`, Fc = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`, Yc = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`, fc = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`, Pc = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`, vc = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`, Lc = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`, bc = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`, Xc = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`, $c = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`, _c = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`, th = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`, ih = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`, eh = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`, nh = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`, sh = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`, rh = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`, oh = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`, Rh = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`, Ih = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`, lh = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`, ah = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`, mh = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, Ah = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, Jh = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`, qh = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`, ch = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`, hh = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, ph = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, Vh = `uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Sh = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, uh = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Eh = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`, Zh = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`, Qh = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`, dh = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`, kh = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`, Uh = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, yh = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, Kh = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Ch = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`, Th = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, zh = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, jh = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Gh = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`, Mh = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, gh = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`, Nh = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`, Wh = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, wh = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Bh = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`, Oh = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, xh = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, Dh = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Hh = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`, Fh = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Yh = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, fh = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Ph = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, vh = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, Vt = { alphahash_fragment: hq, alphahash_pars_fragment: pq, alphamap_fragment: Vq, alphamap_pars_fragment: Sq, alphatest_fragment: uq, alphatest_pars_fragment: Eq, aomap_fragment: Zq, aomap_pars_fragment: Qq, batching_pars_vertex: dq, batching_vertex: kq, begin_vertex: Uq, beginnormal_vertex: yq, bsdfs: Kq, iridescence_fragment: Cq, bumpmap_pars_fragment: Tq, clipping_planes_fragment: zq, clipping_planes_pars_fragment: jq, clipping_planes_pars_vertex: Gq, clipping_planes_vertex: Mq, color_fragment: gq, color_pars_fragment: Nq, color_pars_vertex: Wq, color_vertex: wq, common: Bq, defaultnormal_vertex: Oq, displacementmap_pars_vertex: xq, displacementmap_vertex: Dq, emissivemap_fragment: Hq, emissivemap_pars_fragment: Fq, colorspace_fragment: Yq, colorspace_pars_fragment: fq, envmap_fragment: Pq, envmap_common_pars_fragment: vq, envmap_pars_fragment: Lq, envmap_pars_vertex: bq, envmap_physical_pars_fragment: Rc, envmap_vertex: Xq, fog_vertex: $q, fog_pars_vertex: _q, fog_fragment: tc, fog_pars_fragment: ic, gradientmap_pars_fragment: ec, lightmap_pars_fragment: nc, lights_lambert_fragment: sc, lights_lambert_pars_fragment: rc, lights_pars_begin: oc, lights_toon_fragment: Ic, lights_toon_pars_fragment: lc, lights_phong_fragment: ac, lights_phong_pars_fragment: mc, lights_physical_fragment: Ac, lights_physical_pars_fragment: Jc, lights_fragment_begin: qc, lights_fragment_maps: cc, lights_fragment_end: hc, lightprobes_pars_fragment: pc, logdepthbuf_fragment: Vc, logdepthbuf_pars_fragment: Sc, logdepthbuf_pars_vertex: uc, logdepthbuf_vertex: Ec, map_fragment: Zc, map_pars_fragment: Qc, map_particle_fragment: dc, map_particle_pars_fragment: kc, metalnessmap_fragment: Uc, metalnessmap_pars_fragment: yc, morphinstance_vertex: Kc, morphcolor_vertex: Cc, morphnormal_vertex: Tc, morphtarget_pars_vertex: zc, morphtarget_vertex: jc, normal_fragment_begin: Gc, normal_fragment_maps: Mc, normal_pars_fragment: gc, normal_pars_vertex: Nc, normal_vertex: Wc, normalmap_pars_fragment: wc, clearcoat_normal_fragment_begin: Bc, clearcoat_normal_fragment_maps: Oc, clearcoat_pars_fragment: xc, iridescence_pars_fragment: Dc, opaque_fragment: Hc, packing: Fc, premultiplied_alpha_fragment: Yc, project_vertex: fc, dithering_fragment: Pc, dithering_pars_fragment: vc, roughnessmap_fragment: Lc, roughnessmap_pars_fragment: bc, shadowmap_pars_fragment: Xc, shadowmap_pars_vertex: $c, shadowmap_vertex: _c, shadowmask_pars_fragment: th, skinbase_vertex: ih, skinning_pars_vertex: eh, skinning_vertex: nh, skinnormal_vertex: sh, specularmap_fragment: rh, specularmap_pars_fragment: oh, tonemapping_fragment: Rh, tonemapping_pars_fragment: Ih, transmission_fragment: lh, transmission_pars_fragment: ah, uv_pars_fragment: mh, uv_pars_vertex: Ah, uv_vertex: Jh, worldpos_vertex: qh, background_vert: ch, background_frag: hh, backgroundCube_vert: ph, backgroundCube_frag: Vh, cube_vert: Sh, cube_frag: uh, depth_vert: Eh, depth_frag: Zh, distance_vert: Qh, distance_frag: dh, equirect_vert: kh, equirect_frag: Uh, linedashed_vert: yh, linedashed_frag: Kh, meshbasic_vert: Ch, meshbasic_frag: Th, meshlambert_vert: zh, meshlambert_frag: jh, meshmatcap_vert: Gh, meshmatcap_frag: Mh, meshnormal_vert: gh, meshnormal_frag: Nh, meshphong_vert: Wh, meshphong_frag: wh, meshphysical_vert: Bh, meshphysical_frag: Oh, meshtoon_vert: xh, meshtoon_frag: Dh, points_vert: Hh, points_frag: Fh, shadow_vert: Yh, shadow_frag: fh, sprite_vert: Ph, sprite_frag: vh }, P = { common: { diffuse: { value: new hi(16777215) }, opacity: { value: 1 }, map: { value: null }, mapTransform: { value: new Rt() }, alphaMap: { value: null }, alphaMapTransform: { value: new Rt() }, alphaTest: { value: 0 } }, specularmap: { specularMap: { value: null }, specularMapTransform: { value: new Rt() } }, envmap: { envMap: { value: null }, envMapRotation: { value: new Rt() }, reflectivity: { value: 1 }, ior: { value: 1.5 }, refractionRatio: { value: 0.98 }, dfgLUT: { value: null } }, aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new Rt() } }, lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new Rt() } }, bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new Rt() }, bumpScale: { value: 1 } }, normalmap: { normalMap: { value: null }, normalMapTransform: { value: new Rt() }, normalScale: { value: new pe(1, 1) } }, displacementmap: { displacementMap: { value: null }, displacementMapTransform: { value: new Rt() }, displacementScale: { value: 1 }, displacementBias: { value: 0 } }, emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new Rt() } }, metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new Rt() } }, roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new Rt() } }, gradientmap: { gradientMap: { value: null } }, fog: { fogDensity: { value: 25e-5 }, fogNear: { value: 1 }, fogFar: { value: 2e3 }, fogColor: { value: new hi(16777215) } }, lights: { ambientLightColor: { value: [] }, lightProbe: { value: [] }, sunLights: { value: [], properties: { direction: {}, color: {} } }, sunLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, sunShadowMatrix: { value: [] }, sunShadowCascade: { value: [] }, directionalLights: { value: [], properties: { direction: {}, color: {} } }, directionalLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, directionalShadowMatrix: { value: [] }, spotLights: { value: [], properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} } }, spotLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, spotLightMap: { value: [] }, spotLightMatrix: { value: [] }, pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } }, pointLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {}, shadowCameraNear: {}, shadowCameraFar: {} } }, pointShadowMatrix: { value: [] }, hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } }, rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } }, ltc_1: { value: null }, ltc_2: { value: null }, probesSH: { value: [] }, probesMin: { value: [] }, probesMax: { value: [] }, probesResolution: { value: [] } }, points: { diffuse: { value: new hi(16777215) }, opacity: { value: 1 }, size: { value: 1 }, scale: { value: 1 }, map: { value: null }, alphaMap: { value: null }, alphaMapTransform: { value: new Rt() }, alphaTest: { value: 0 }, uvTransform: { value: new Rt() } }, sprite: { diffuse: { value: new hi(16777215) }, opacity: { value: 1 }, center: { value: new pe(0.5, 0.5) }, rotation: { value: 0 }, map: { value: null }, mapTransform: { value: new Rt() }, alphaMap: { value: null }, alphaMapTransform: { value: new Rt() }, alphaTest: { value: 0 } } }, fm = { basic: { uniforms: Wi([P.common, P.specularmap, P.envmap, P.aomap, P.lightmap, P.fog]), vertexShader: Vt.meshbasic_vert, fragmentShader: Vt.meshbasic_frag }, lambert: { uniforms: Wi([P.common, P.specularmap, P.envmap, P.aomap, P.lightmap, P.emissivemap, P.bumpmap, P.normalmap, P.displacementmap, P.fog, P.lights, { emissive: { value: new hi(0) }, envMapIntensity: { value: 1 } }]), vertexShader: Vt.meshlambert_vert, fragmentShader: Vt.meshlambert_frag }, phong: { uniforms: Wi([P.common, P.specularmap, P.envmap, P.aomap, P.lightmap, P.emissivemap, P.bumpmap, P.normalmap, P.displacementmap, P.fog, P.lights, { emissive: { value: new hi(0) }, specular: { value: new hi(1118481) }, shininess: { value: 30 }, envMapIntensity: { value: 1 } }]), vertexShader: Vt.meshphong_vert, fragmentShader: Vt.meshphong_frag }, standard: { uniforms: Wi([P.common, P.envmap, P.aomap, P.lightmap, P.emissivemap, P.bumpmap, P.normalmap, P.displacementmap, P.roughnessmap, P.metalnessmap, P.fog, P.lights, { emissive: { value: new hi(0) }, roughness: { value: 1 }, metalness: { value: 0 }, envMapIntensity: { value: 1 } }]), vertexShader: Vt.meshphysical_vert, fragmentShader: Vt.meshphysical_frag }, toon: { uniforms: Wi([P.common, P.aomap, P.lightmap, P.emissivemap, P.bumpmap, P.normalmap, P.displacementmap, P.gradientmap, P.fog, P.lights, { emissive: { value: new hi(0) } }]), vertexShader: Vt.meshtoon_vert, fragmentShader: Vt.meshtoon_frag }, matcap: { uniforms: Wi([P.common, P.bumpmap, P.normalmap, P.displacementmap, P.fog, { matcap: { value: null } }]), vertexShader: Vt.meshmatcap_vert, fragmentShader: Vt.meshmatcap_frag }, points: { uniforms: Wi([P.points, P.fog]), vertexShader: Vt.points_vert, fragmentShader: Vt.points_frag }, dashed: { uniforms: Wi([P.common, P.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]), vertexShader: Vt.linedashed_vert, fragmentShader: Vt.linedashed_frag }, depth: { uniforms: Wi([P.common, P.displacementmap]), vertexShader: Vt.depth_vert, fragmentShader: Vt.depth_frag }, normal: { uniforms: Wi([P.common, P.bumpmap, P.normalmap, P.displacementmap, { opacity: { value: 1 } }]), vertexShader: Vt.meshnormal_vert, fragmentShader: Vt.meshnormal_frag }, sprite: { uniforms: Wi([P.sprite, P.fog]), vertexShader: Vt.sprite_vert, fragmentShader: Vt.sprite_frag }, background: { uniforms: { uvTransform: { value: new Rt() }, t2D: { value: null }, backgroundIntensity: { value: 1 } }, vertexShader: Vt.background_vert, fragmentShader: Vt.background_frag }, backgroundCube: { uniforms: { envMap: { value: null }, backgroundBlurriness: { value: 0 }, backgroundIntensity: { value: 1 }, backgroundRotation: { value: new Rt() } }, vertexShader: Vt.backgroundCube_vert, fragmentShader: Vt.backgroundCube_frag }, cube: { uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } }, vertexShader: Vt.cube_vert, fragmentShader: Vt.cube_frag }, equirect: { uniforms: { tEquirect: { value: null } }, vertexShader: Vt.equirect_vert, fragmentShader: Vt.equirect_frag }, distance: { uniforms: Wi([P.common, P.displacementmap, { referencePosition: { value: new L() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } }]), vertexShader: Vt.distance_vert, fragmentShader: Vt.distance_frag }, shadow: { uniforms: Wi([P.lights, P.fog, { color: { value: new hi(0) }, opacity: { value: 1 } }]), vertexShader: Vt.shadow_vert, fragmentShader: Vt.shadow_frag } };
  fm.physical = { uniforms: Wi([fm.standard.uniforms, { clearcoat: { value: 0 }, clearcoatMap: { value: null }, clearcoatMapTransform: { value: new Rt() }, clearcoatNormalMap: { value: null }, clearcoatNormalMapTransform: { value: new Rt() }, clearcoatNormalScale: { value: new pe(1, 1) }, clearcoatRoughness: { value: 0 }, clearcoatRoughnessMap: { value: null }, clearcoatRoughnessMapTransform: { value: new Rt() }, diffuseRoughness: { value: 0 }, diffuseRoughnessMap: { value: null }, diffuseRoughnessMapTransform: { value: new Rt() }, dispersion: { value: 0 }, retroreflectivity: { value: 0 }, iridescence: { value: 0 }, iridescenceMap: { value: null }, iridescenceMapTransform: { value: new Rt() }, iridescenceIOR: { value: 1.3 }, iridescenceThicknessMinimum: { value: 100 }, iridescenceThicknessMaximum: { value: 400 }, iridescenceThicknessMap: { value: null }, iridescenceThicknessMapTransform: { value: new Rt() }, sheen: { value: 0 }, sheenColor: { value: new hi(0) }, sheenColorMap: { value: null }, sheenColorMapTransform: { value: new Rt() }, sheenRoughness: { value: 1 }, sheenRoughnessMap: { value: null }, sheenRoughnessMapTransform: { value: new Rt() }, transmission: { value: 0 }, transmissionMap: { value: null }, transmissionMapTransform: { value: new Rt() }, transmissionSamplerSize: { value: new pe() }, transmissionSamplerMap: { value: null }, thickness: { value: 0 }, thicknessMap: { value: null }, thicknessMapTransform: { value: new Rt() }, attenuationDistance: { value: 0 }, attenuationColor: { value: new hi(0) }, specularColor: { value: new hi(1, 1, 1) }, specularColorMap: { value: null }, specularColorMapTransform: { value: new Rt() }, specularIntensity: { value: 1 }, specularIntensityMap: { value: null }, specularIntensityMapTransform: { value: new Rt() }, anisotropyVector: { value: new pe() }, anisotropyMap: { value: null }, anisotropyMapTransform: { value: new Rt() } }]), vertexShader: Vt.meshphysical_vert, fragmentShader: Vt.meshphysical_frag };
  var Lh = new Rt();
  Lh.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
  var Pk = { [$I]: "LINEAR_TONE_MAPPING", [_I]: "REINHARD_TONE_MAPPING", [tl]: "CINEON_TONE_MAPPING", [il]: "ACES_FILMIC_TONE_MAPPING", [nl]: "AGX_TONE_MAPPING", [sl]: "NEUTRAL_TONE_MAPPING", [el]: "CUSTOM_TONE_MAPPING" };
  var vk = new Float32Array(16), Lk = new Float32Array(9), bk = new Float32Array(4);
  var Xk = { [$I]: "Linear", [_I]: "Reinhard", [tl]: "Cineon", [il]: "ACESFilmic", [nl]: "AgX", [sl]: "Neutral", [el]: "Custom" };
  var $k = { [zm]: "SHADOWMAP_TYPE_PCF", [jm]: "SHADOWMAP_TYPE_VSM" };
  var _k = { [Nm]: "ENVMAP_MODE_REFRACTION" };
  var tU = { [Gm]: "ENVMAP_BLENDING_MULTIPLY", [Mm]: "ENVMAP_BLENDING_MIX", [gm]: "ENVMAP_BLENDING_ADD" };
  var bh = new Rt();
  bh.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
  var iU = new Uint16Array([12469, 15057, 12620, 14925, 13266, 14620, 13807, 14376, 14323, 13990, 14545, 13625, 14713, 13328, 14840, 12882, 14931, 12528, 14996, 12233, 15039, 11829, 15066, 11525, 15080, 11295, 15085, 10976, 15082, 10705, 15073, 10495, 13880, 14564, 13898, 14542, 13977, 14430, 14158, 14124, 14393, 13732, 14556, 13410, 14702, 12996, 14814, 12596, 14891, 12291, 14937, 11834, 14957, 11489, 14958, 11194, 14943, 10803, 14921, 10506, 14893, 10278, 14858, 9960, 14484, 14039, 14487, 14025, 14499, 13941, 14524, 13740, 14574, 13468, 14654, 13106, 14743, 12678, 14818, 12344, 14867, 11893, 14889, 11509, 14893, 11180, 14881, 10751, 14852, 10428, 14812, 10128, 14765, 9754, 14712, 9466, 14764, 13480, 14764, 13475, 14766, 13440, 14766, 13347, 14769, 13070, 14786, 12713, 14816, 12387, 14844, 11957, 14860, 11549, 14868, 11215, 14855, 10751, 14825, 10403, 14782, 10044, 14729, 9651, 14666, 9352, 14599, 9029, 14967, 12835, 14966, 12831, 14963, 12804, 14954, 12723, 14936, 12564, 14917, 12347, 14900, 11958, 14886, 11569, 14878, 11247, 14859, 10765, 14828, 10401, 14784, 10011, 14727, 9600, 14660, 9289, 14586, 8893, 14508, 8533, 15111, 12234, 15110, 12234, 15104, 12216, 15092, 12156, 15067, 12010, 15028, 11776, 14981, 11500, 14942, 11205, 14902, 10752, 14861, 10393, 14812, 9991, 14752, 9570, 14682, 9252, 14603, 8808, 14519, 8445, 14431, 8145, 15209, 11449, 15208, 11451, 15202, 11451, 15190, 11438, 15163, 11384, 15117, 11274, 15055, 10979, 14994, 10648, 14932, 10343, 14871, 9936, 14803, 9532, 14729, 9218, 14645, 8742, 14556, 8381, 14461, 8020, 14365, 7603, 15273, 10603, 15272, 10607, 15267, 10619, 15256, 10631, 15231, 10614, 15182, 10535, 15118, 10389, 15042, 10167, 14963, 9787, 14883, 9447, 14800, 9115, 14710, 8665, 14615, 8318, 14514, 7911, 14411, 7507, 14279, 7198, 15314, 9675, 15313, 9683, 15309, 9712, 15298, 9759, 15277, 9797, 15229, 9773, 15166, 9668, 15084, 9487, 14995, 9274, 14898, 8910, 14800, 8539, 14697, 8234, 14590, 7790, 14479, 7409, 14367, 7067, 14178, 6621, 15337, 8619, 15337, 8631, 15333, 8677, 15325, 8769, 15305, 8871, 15264, 8940, 15202, 8909, 15119, 8775, 15022, 8565, 14916, 8328, 14804, 8009, 14688, 7614, 14569, 7287, 14448, 6888, 14321, 6483, 14088, 6171, 15350, 7402, 15350, 7419, 15347, 7480, 15340, 7613, 15322, 7804, 15287, 7973, 15229, 8057, 15148, 8012, 15046, 7846, 14933, 7611, 14810, 7357, 14682, 7069, 14552, 6656, 14421, 6316, 14251, 5948, 14007, 5528, 15356, 5942, 15356, 5977, 15353, 6119, 15348, 6294, 15332, 6551, 15302, 6824, 15249, 7044, 15171, 7122, 15070, 7050, 14949, 6861, 14818, 6611, 14679, 6349, 14538, 6067, 14398, 5651, 14189, 5311, 13935, 4958, 15359, 4123, 15359, 4153, 15356, 4296, 15353, 4646, 15338, 5160, 15311, 5508, 15263, 5829, 15188, 6042, 15088, 6094, 14966, 6001, 14826, 5796, 14678, 5543, 14527, 5287, 14377, 4985, 14133, 4586, 13869, 4257, 15360, 1563, 15360, 1642, 15358, 2076, 15354, 2636, 15341, 3350, 15317, 4019, 15273, 4429, 15203, 4732, 15105, 4911, 14981, 4932, 14836, 4818, 14679, 4621, 14517, 4386, 14359, 4156, 14083, 3795, 13808, 3437, 15360, 122, 15360, 137, 15358, 285, 15355, 636, 15344, 1274, 15322, 2177, 15281, 2765, 15215, 3223, 15120, 3451, 14995, 3569, 14846, 3567, 14681, 3466, 14511, 3305, 14344, 3121, 14037, 2800, 13753, 2467, 15360, 0, 15360, 1, 15359, 21, 15355, 89, 15346, 253, 15325, 479, 15287, 796, 15225, 1148, 15133, 1492, 15008, 1749, 14856, 1882, 14685, 1886, 14506, 1783, 14324, 1608, 13996, 1398, 13702, 1183]);
  var Do = 0, Xh = 1, $h = new L(), Pm = new Ir(), al = new or(), vm = new L(), xo = new rr(), Ho = class {
    constructor() {
      this.tolerance = -1, this.faces = [], this.newFaces = [], this.assigned = new Fo(), this.unassigned = new Fo(), this.vertices = [];
    }
    setFromPoints(t) {
      if (t.length >= 4) {
        this.makeEmpty();
        for (let i = 0, n = t.length; i < n; i++) this.vertices.push(new ml(t[i]));
        this._compute();
      }
      return this;
    }
    setFromObject(t) {
      let i = [];
      return t.updateMatrixWorld(true), t.traverse(function(n) {
        let s = n.geometry;
        if (s !== void 0) {
          let r = s.attributes.position;
          if (r !== void 0) for (let o = 0, R = r.count; o < R; o++) {
            let l = new L();
            l.fromBufferAttribute(r, o).applyMatrix4(n.matrixWorld), i.push(l);
          }
        }
      }), this.setFromPoints(i);
    }
    containsPoint(t) {
      let i = this.faces;
      for (let n = 0, s = i.length; n < s; n++) if (i[n].distanceToPoint(t) > this.tolerance) return false;
      return true;
    }
    intersectRay(t, i) {
      let n = this.faces, s = -1 / 0, r = 1 / 0;
      for (let o = 0, R = n.length; o < R; o++) {
        let l = n[o], I = l.distanceToPoint(t.origin), a = l.normal.dot(t.direction);
        if (I > 0 && a >= 0) return null;
        let m = a !== 0 ? -I / a : 0;
        if (!(m <= 0) && (a > 0 ? r = Math.min(m, r) : s = Math.max(m, s), s > r)) return null;
      }
      return s !== -1 / 0 ? t.at(s, i) : t.at(r, i), i;
    }
    intersectsRay(t) {
      return this.intersectRay(t, $h) !== null;
    }
    makeEmpty() {
      return this.faces = [], this.vertices = [], this;
    }
    _addVertexToFace(t, i) {
      return t.face = i, i.outside === null ? this.assigned.append(t) : this.assigned.insertBefore(i.outside, t), i.outside = t, this;
    }
    _removeVertexFromFace(t, i) {
      return t === i.outside && (t.next !== null && t.next.face === i ? i.outside = t.next : i.outside = null), this.assigned.remove(t), this;
    }
    _removeAllVerticesFromFace(t) {
      if (t.outside !== null) {
        let i = t.outside, n = t.outside;
        for (; n.next !== null && n.next.face === t; ) n = n.next;
        return this.assigned.removeSubList(i, n), i.prev = n.next = null, t.outside = null, i;
      }
    }
    _deleteFaceVertices(t, i) {
      let n = this._removeAllVerticesFromFace(t);
      if (n !== void 0) if (i === void 0) this.unassigned.appendChain(n);
      else {
        let s = n;
        do {
          let r = s.next;
          i.distanceToPoint(s.point) > this.tolerance ? this._addVertexToFace(s, i) : this.unassigned.append(s), s = r;
        } while (s !== null);
      }
      return this;
    }
    _resolveUnassignedPoints(t) {
      if (this.unassigned.isEmpty() === false) {
        let i = this.unassigned.first();
        do {
          let n = i.next, s = this.tolerance, r = null;
          for (let o = 0; o < t.length; o++) {
            let R = t[o];
            if (R.mark === Do) {
              let l = R.distanceToPoint(i.point);
              if (l > s && (s = l, r = R), s > 1e3 * this.tolerance) break;
            }
          }
          r !== null && this._addVertexToFace(i, r), i = n;
        } while (i !== null);
      }
      return this;
    }
    _computeExtremes() {
      let t = new L(), i = new L(), n = [], s = [];
      for (let r = 0; r < 3; r++) n[r] = s[r] = this.vertices[0];
      t.copy(this.vertices[0].point), i.copy(this.vertices[0].point);
      for (let r = 0, o = this.vertices.length; r < o; r++) {
        let R = this.vertices[r], l = R.point;
        for (let I = 0; I < 3; I++) l.getComponent(I) < t.getComponent(I) && (t.setComponent(I, l.getComponent(I)), n[I] = R);
        for (let I = 0; I < 3; I++) l.getComponent(I) > i.getComponent(I) && (i.setComponent(I, l.getComponent(I)), s[I] = R);
      }
      return this.tolerance = 3 * Number.EPSILON * (Math.max(Math.abs(t.x), Math.abs(i.x)) + Math.max(Math.abs(t.y), Math.abs(i.y)) + Math.max(Math.abs(t.z), Math.abs(i.z))), { min: n, max: s };
    }
    _computeInitialHull() {
      let t = this.vertices, i = this._computeExtremes(), n = i.min, s = i.max, r = 0, o = 0;
      for (let A = 0; A < 3; A++) {
        let q = s[A].point.getComponent(A) - n[A].point.getComponent(A);
        q > r && (r = q, o = A);
      }
      let R = n[o], l = s[o], I, a;
      r = 0, Pm.set(R.point, l.point);
      for (let A = 0, q = this.vertices.length; A < q; A++) {
        let V = t[A];
        if (V !== R && V !== l) {
          Pm.closestPointToPoint(V.point, true, vm);
          let c = vm.distanceToSquared(V.point);
          c > r && (r = c, I = V);
        }
      }
      r = -1, al.setFromCoplanarPoints(R.point, l.point, I.point);
      for (let A = 0, q = this.vertices.length; A < q; A++) {
        let V = t[A];
        if (V !== R && V !== l && V !== I) {
          let c = Math.abs(al.distanceToPoint(V.point));
          c > r && (r = c, a = V);
        }
      }
      let m = [];
      if (al.distanceToPoint(a.point) < 0) {
        m.push(Ve.create(R, l, I), Ve.create(a, l, R), Ve.create(a, I, l), Ve.create(a, R, I));
        for (let A = 0; A < 3; A++) {
          let q = (A + 1) % 3;
          m[A + 1].getEdge(2).setTwin(m[0].getEdge(q)), m[A + 1].getEdge(1).setTwin(m[q + 1].getEdge(0));
        }
      } else {
        m.push(Ve.create(R, I, l), Ve.create(a, R, l), Ve.create(a, l, I), Ve.create(a, I, R));
        for (let A = 0; A < 3; A++) {
          let q = (A + 1) % 3;
          m[A + 1].getEdge(2).setTwin(m[0].getEdge((3 - A) % 3)), m[A + 1].getEdge(0).setTwin(m[q + 1].getEdge(1));
        }
      }
      for (let A = 0; A < 4; A++) this.faces.push(m[A]);
      for (let A = 0, q = t.length; A < q; A++) {
        let V = t[A];
        if (V !== R && V !== l && V !== I && V !== a) {
          r = this.tolerance;
          let c = null;
          for (let J = 0; J < 4; J++) {
            let p = this.faces[J].distanceToPoint(V.point);
            p > r && (r = p, c = this.faces[J]);
          }
          c !== null && this._addVertexToFace(V, c);
        }
      }
      return this;
    }
    _reindexFaces() {
      let t = [];
      for (let i = 0; i < this.faces.length; i++) {
        let n = this.faces[i];
        n.mark === Do && t.push(n);
      }
      return this.faces = t, this;
    }
    _nextVertexToAdd() {
      if (this.assigned.isEmpty() === false) {
        let t, i = 0, n = this.assigned.first().face, s = n.outside;
        do {
          let r = n.distanceToPoint(s.point);
          r > i && (i = r, t = s), s = s.next;
        } while (s !== null && s.face === n);
        return t;
      }
    }
    _computeHorizon(t, i, n, s) {
      this._deleteFaceVertices(n), n.mark = Xh;
      let r;
      i === null ? r = i = n.getEdge(0) : r = i.next;
      do {
        let o = r.twin, R = o.face;
        R.mark === Do && (R.distanceToPoint(t) > this.tolerance ? this._computeHorizon(t, o, R, s) : s.push(r)), r = r.next;
      } while (r !== i);
      return this;
    }
    _addAdjoiningFace(t, i) {
      let n = Ve.create(t, i.tail(), i.head());
      return this.faces.push(n), n.getEdge(-1).setTwin(i.twin), n.getEdge(0);
    }
    _addNewFaces(t, i) {
      this.newFaces = [];
      let n = null, s = null;
      for (let r = 0; r < i.length; r++) {
        let o = i[r], R = this._addAdjoiningFace(t, o);
        n === null ? n = R : R.next.setTwin(s), this.newFaces.push(R.face), s = R;
      }
      return n.next.setTwin(s), this;
    }
    _addVertexToHull(t) {
      let i = [];
      return this.unassigned.clear(), this._removeVertexFromFace(t, t.face), this._computeHorizon(t.point, null, t.face, i), this._addNewFaces(t, i), this._resolveUnassignedPoints(this.newFaces), this;
    }
    _cleanup() {
      return this.assigned.clear(), this.unassigned.clear(), this.newFaces = [], this;
    }
    _compute() {
      let t;
      for (this._computeInitialHull(); (t = this._nextVertexToAdd()) !== void 0; ) this._addVertexToHull(t);
      return this._reindexFaces(), this._cleanup(), this;
    }
  }, Ve = class e {
    constructor() {
      this.normal = new L(), this.midpoint = new L(), this.area = 0, this.constant = 0, this.outside = null, this.mark = Do, this.edge = null;
    }
    static create(t, i, n) {
      let s = new e(), r = new lr(t, s), o = new lr(i, s), R = new lr(n, s);
      return r.next = R.prev = o, o.next = r.prev = R, R.next = o.prev = r, s.edge = r, s.compute();
    }
    getEdge(t) {
      let i = this.edge;
      for (; t > 0; ) i = i.next, t--;
      for (; t < 0; ) i = i.prev, t++;
      return i;
    }
    compute() {
      let t = this.edge.tail(), i = this.edge.head(), n = this.edge.next.head();
      return xo.set(t.point, i.point, n.point), xo.getNormal(this.normal), xo.getMidpoint(this.midpoint), this.area = xo.getArea(), this.constant = this.normal.dot(this.midpoint), this;
    }
    distanceToPoint(t) {
      return this.normal.dot(t) - this.constant;
    }
  }, lr = class {
    constructor(t, i) {
      this.vertex = t, this.prev = null, this.next = null, this.twin = null, this.face = i;
    }
    head() {
      return this.vertex;
    }
    tail() {
      return this.prev ? this.prev.vertex : null;
    }
    length() {
      let t = this.head(), i = this.tail();
      return i !== null ? i.point.distanceTo(t.point) : -1;
    }
    lengthSquared() {
      let t = this.head(), i = this.tail();
      return i !== null ? i.point.distanceToSquared(t.point) : -1;
    }
    setTwin(t) {
      return this.twin = t, t.twin = this, this;
    }
  }, ml = class {
    constructor(t) {
      this.point = t, this.prev = null, this.next = null, this.face = null;
    }
  }, Fo = class {
    constructor() {
      this.head = null, this.tail = null;
    }
    first() {
      return this.head;
    }
    last() {
      return this.tail;
    }
    clear() {
      return this.head = this.tail = null, this;
    }
    insertBefore(t, i) {
      return i.prev = t.prev, i.next = t, i.prev === null ? this.head = i : i.prev.next = i, t.prev = i, this;
    }
    insertAfter(t, i) {
      return i.prev = t, i.next = t.next, i.next === null ? this.tail = i : i.next.prev = i, t.next = i, this;
    }
    append(t) {
      return this.head === null ? this.head = t : this.tail.next = t, t.prev = this.tail, t.next = null, this.tail = t, this;
    }
    appendChain(t) {
      for (this.head === null ? this.head = t : this.tail.next = t, t.prev = this.tail; t.next !== null; ) t = t.next;
      return this.tail = t, this;
    }
    remove(t) {
      return t.prev === null ? this.head = t.next : t.prev.next = t.next, t.next === null ? this.tail = t.prev : t.next.prev = t.prev, this;
    }
    removeSubList(t, i) {
      return t.prev === null ? this.head = i.next : t.prev.next = i.next, i.next === null ? this.tail = t.prev : i.next.prev = t.prev, this;
    }
    isEmpty() {
      return this.head === null;
    }
  };
  var hs = Object.freeze([350, 0.135, 0.28, true]), aU = Object.freeze([0, 0, 0, false]);
  function Lm(e, t) {
    let [i, n] = e.levels[4], s = t.byteOffset, r = new Float32Array(t.buffer, s, e.count * 15), o = new Uint32Array(t.buffer, s + 60 * e.count + n * 4, i), R = [];
    for (let q of new Set(o)) t[q * 60 + 15] < 2 || r[q * 15 + 1] < e.h * 0.32 || R.push(new L(r[q * 15], r[q * 15 + 1], r[q * 15 + 2]));
    if (R.length < 4) return null;
    let l = new Ho().setFromPoints(R), I = /* @__PURE__ */ new Set();
    for (let q of l.faces) for (let V = q.edge; I.add(V.head().point), V = V.next, V !== q.edge; ) ;
    if (!I.size) return null;
    let a = new Float32Array(I.size * 3), m = 0, A = 0;
    for (let q of I) a[m++] = q.x, a[m++] = q.y, a[m++] = q.z, A = Math.max(A, q.x * q.x + (q.y - 0.45 * e.h) ** 2 + q.z * q.z);
    return { P: a, r2: A };
  }
  function bm(e, t, i, n, s, r, o, R, l, I, a, m = 0) {
    let A = e.r2 * t.size * t.size, q = r * r - A;
    if (r <= 0 || q <= 0) return 1 / 0;
    let V = i * o[0] + n * o[4] + s * o[8], c = i * o[1] + n * o[5] + s * o[9];
    if (4 * R * R * A * (q + Math.max(V * V, c * c)) < l * l * q * q) return 0;
    let J = t.c * t.size, p = t.s * t.size, u = o[0] * J + o[8] * p, y = o[8] * J - o[0] * p, k = o[4] * t.size, Z = o[1] * J + o[9] * p, C = o[9] * J - o[1] * p, E = o[5] * t.size, U = -o[2] * J - o[10] * p, S = -o[10] * J + o[2] * p, h = -o[6] * t.size, d = 0.45 * t.h, K = V - d * o[4], G = c - d * o[5], T = r + d * o[6], z = 1 / 0, W = -1 / 0, N = 1 / 0, O = -1 / 0, M = e.P;
    for (let x = 0; x < M.length; x += 3) {
      let Y = M[x], X = M[x + 1], st = M[x + 2], tt = 1 / (T + U * Y + h * X + S * st), It = (K + u * Y + k * X + y * st) * tt, Tt = (G + Z * Y + E * X + C * st) * tt;
      It < z && (z = It), It > W && (W = It), Tt < N && (N = Tt), Tt > O && (O = Tt);
    }
    let w = Math.max(0, Math.min(I, W) - Math.max(-I, z)), B = Math.max(0, Math.min(a, O) - Math.max(-a, N));
    return R * Math.sqrt((w + (W - z - w) * m) * (B + (O - N - B) * m));
  }
  function Xm(e, t, i, n) {
    if (!Number.isFinite(i) || n <= i * 0.64) return Math.min(e, t);
    let s = Math.min(1, (n - i * 0.64) / (i * 0.78 - i * 0.64));
    return Math.min(e, Math.max(t, s * s * (3 - 2 * s)));
  }
  var $m = `diagnostic(off, derivative_uniformity);
struct Camera {
 vp:mat4x4f, inv:mat4x4f, sunNear:mat4x4f, sunFar:mat4x4f, prev:mat4x4f,
 eye:vec4f, sun:vec4f, ctl:vec4f, dir:vec4f, wellen:array<vec4f,3>, panorama:vec4f, verfolgung:vec4f
}
@group(0) @binding(0) var<uniform> C:Camera;
@group(0) @binding(1) var sam:sampler;
@group(0) @binding(2) var ground:texture_2d_array<f32>;
@group(0) @binding(3) var moss:texture_2d<f32>;
@group(0) @binding(4) var hoehen:texture_2d<f32>;
struct Species {
 bbox:vec4f,par:vec4f,atlas:vec4f,
 fenster:array<vec4f,144>,ringe:array<vec4f,12>,profil:vec4f
}
@group(1) @binding(0) var<uniform> model:Species;
@group(1) @binding(1) var leaf:texture_2d<f32>;
@group(1) @binding(2) var wood:texture_2d<f32>;
@group(1) @binding(3) var grain:texture_2d<f32>;
@group(1) @binding(4) var farA:texture_2d<f32>;
@group(1) @binding(5) var farB:texture_2d<f32>;
@group(1) @binding(6) var farC:texture_2d<f32>;
const TAU=6.28318530718;
const PI=3.14159265359;
fn noise(p:vec2f)->f32{
 var a=fract(p.xyx*vec3f(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
fn grad(p:vec2f)->f32{
 let i=floor(p); var f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(noise(i),noise(i+vec2f(1,0)),f.x),mix(noise(i+vec2f(0,1)),noise(i+vec2f(1)),f.x),f.y);
}
// World coordinates as whole periods. This is how the structure in the
// Limit range further, up to texture filtering and wind phase into.
fn gitterrauschen(x:vec2f,faktor:f32)->f32{
 let n=max(1.,round(768.*faktor));
 let p=x*(n/768.);
 var t=fract(p);t=t*t*(3.-2.*t);
 let base=floor(p);
 let a=base-floor(base/n)*n;
 let b=a+1.-step(vec2f(n),a+1.)*n;
 return mix(mix(noise(a),noise(vec2f(b.x,a.y)),t.x),mix(noise(vec2f(a.x,b.y)),noise(b),t.x),t.y);
}
fn kartierung(p:vec2f,f:f32,drehen:bool)->vec2f{
 let ab=round(select(vec2f(1.,0.),vec2f(.81,.58),drehen)*f*768.)/768.;
 return vec2f(dot(p,ab),dot(p,vec2f(-ab.y,ab.x)));
}
@group(0) @binding(7) var kronendach:texture_2d<f32>;
@group(0) @binding(6) var relief:texture_2d<f32>;
@group(0) @binding(5) var blau:texture_2d<f32>;
// Complementary coverage for both displays, without diagonal rows.
fn dither(p:vec2f)->f32{
 let i=i32(C.ctl.y)&63;
 let q=(vec2i(p)+vec2i(23,37)*i)&vec2i(63);
 return (textureLoad(blau,q,0).r*255.+.5)/256.;
}
fn rot(p:vec3f,cs:vec2f)->vec3f{return vec3f(p.x*cs.x-p.z*cs.y,p.y,p.z*cs.x+p.x*cs.y);}
fn kanon(p:vec2f)->vec2f{return p-768.*round(p/768.);}
fn luft(v:vec3f)->vec3f{
 let glow=pow(max(0.,dot(v,C.sun.xyz)),4.);
 let horizon=smoothstep(.0,.158,v.y);
 return mix(vec3f(.079,.161,.152),vec3f(.451,.628,.772),horizon)+glow*vec3f(.462,.287,.144);
}
// The same air for the last trunks, the valley floor and the mountain feet.
// The camera only changes the way of view, never the height of a crown.
fn tallicht(dir:vec3f)->vec3f{
 return vec3f(.129,.222,.237)+vec3f(.142,.102,.056)*pow(max(0.,dot(dir,C.sun.xyz)),5.);
}
fn weite()->f32{return 362.+522.*smoothstep(8.,124.,abs(C.eye.y));}
fn wolke(a:vec2f)->f32{
 let m=mat2x2f(vec2f(1.48,-1.34),vec2f(1.34,1.48));
 var p=a+18.6;
 var f=grad(p)*.485;p=m*p+47.8;
 f+=grad(p)*.257;p=m*p-7.9;
 f+=grad(p)*.138;p=m*p+17.1;
 f+=grad(p)*.073;p=m*p-9.71;
 f+=grad(p)*.033;p=m*p+13.5;
 return f+.014*grad(p);
}
@group(1) @binding(15) var cumulus:texture_3d<f32>;
// High veil band, including a three-dimensional cloud layer.
// RG contains humidity and the incident light matching the sun.
fn sky(ray:vec3f)->vec3f{
 let y=max(.001,ray.y);
 let ct=max(0.,dot(ray,C.sun.xyz));
 let gleam=vec3f(1.,.759,.487);
 let dome=mix(vec3f(.841,1.077,1.18),vec3f(.048,.188,.449),pow(smoothstep(-.01,.92,y),.39));
 let blue=dome+gleam*(pow(ct,5.)*.396+pow(ct,52.)*.887+pow(ct,711.)*5.7+smoothstep(.99989,.999966,ct)*31.);
 if(ray.y< -.104){return luft(ray);}
 let proj=ray.xz/sqrt(y*y+.023);
 let veil=smoothstep(.458,.746,wolke(proj*vec2f(3.14,1.51)+vec2f(.0026,-.0017)*C.eye.w))*.332;
 let base=mix(blue,vec3f(1.13,1.18,1.24)+gleam*pow(ct,23.)*.69,veil);
 let wind=vec2f(.00122,.00052)*C.eye.w;
 let uv=proj*.223+wind;
 let w1=wolke(uv*16.72+vec2f(4.7,1.25));
 let w2=wolke(uv*39.44+vec2f(1.33,7.85)+wind*.59);
 let details=vec2f(w1,w2)-.5;
 let origin=vec2f(.467,.328)+proj*(.22-.000148*abs(C.eye.y))+wind+.073*details;
 let delta=proj*.122;
 let fein=.62*w1+.38*w2-.5;
 let spread=pow(ct,7.);
 let disc=pow(ct,103.);
 var light=vec3f(0.);
 var rest=1.;
 let versatz=.293+.414*noise(floor(ray.xz*1292.)+17.2);
 for(var i=0;i<select(14,8,kompakt);i++){
   let t=(f32(i)+versatz)/select(14.,8.,kompakt);
   let sample=textureSampleLevel(cumulus,sam,vec3f(origin+delta*t,t),0.).rg;
   let dichte=smoothstep(.058,.747,sample.x+fein*.49);
   let licht=clamp(sample.y+fein*.39-.059,0.,1.24);
   let wolkenlicht=(.283+.515*t)*vec3f(.536,.715,.983)+gleam*(1.395+.943*spread+2.01*disc)*licht;
   let f=1.-exp(-dichte*(select(.971,1.699,kompakt)/(.414+.671*y)));
   light+=rest*wolkenlicht*f;
   rest*=1.-f;
   if(rest<.015){break;}
 }
 let col=(base*rest+light);
 let luftlicht=mix(vec3f(.69,.901,1.071),col,smoothstep(.012,.316,y)*.82+.18);
 return mix(luft(ray),luftlicht,smoothstep(-.084,.143,ray.y));
}
// Integrated air density along the beam of view. The same point remains
// in the haze of the near-floor layer, even if the camera rises above it.
fn haze(color:vec3f,p:vec3f)->vec3f{
 let v=p-C.eye.xyz;let d=max(.001,length(v));let xz=length(v.xz);
 let y0=abs(C.eye.y);let y1=max(0.,p.y);
 let glow=pow(max(0.,dot(v/d,C.sun.xyz)),5.);
 let sunGlow=vec3f(.215,.15,.082)*glow;
 let nearH=min(y0,y1);let dy=abs(y1-y0);
 let thin=exp(-nearH/20.);
 let layer=thin*select(20.*(1.-exp(-dy/20.))/max(.001,dy),1.-dy/40.,dy<.1);
 let ray=abs(v.y)/d;
 let low=1.-smoothstep(3.,34.,(y0+y1)*.5);
 let base=mix(vec3f(.36,.489,.59),vec3f(.116,.205,.211),low)+sunGlow;
 let backlight=mix(vec3f(.157,.261,.291)+sunGlow,vec3f(.073,.151,.149)+.72*sunGlow,smoothstep(121.,371.,xz));
 let atm=mix(base,backlight,smoothstep(36.,240.,d));
 let oblique=1.-smoothstep(.18,.65,ray);
 let optical=(.000147*d+.00565*d*layer+.000929*xz*oblique)*(.60+.40*smoothstep(0.,120.,d))
      + .00132*max(0.,xz-95.)*smoothstep(73.,386.,xz)*(.53+.47*oblique);
 // Cloud shadows firmly lying on the ground, no camera height switches.
 var tint=color;
 let f=smoothstep(18.,248.,d);
 if(f>0.&&!kompakt){
   let ko=kanon(p.xz);
   let web=gitterrauschen(ko,.0113)+.36*gitterrauschen(ko,.021)+.1*gitterrauschen(ko,.056);
   let cover=smoothstep(.555,1.02,web);
   let variation=mix(vec3f(.788,.874,1.135),vec3f(1.047,.968,.773),smoothstep(.20,.854,gitterrauschen(ko,.0172)));
   tint*=mix(vec3f(1.),variation*mix(1.075,.651,cover),f);
 }
 let weit=weite();
 let offen=smoothstep(19.,82.,y0);
 let h=smoothstep(mix(.562,.704,offen)*weit,.961*weit,xz);
 let uebergang=mix(tallicht(v/d),vec3f(.079,.147,.147)+.763*sunGlow,offen);
 let luftlicht=mix(atm,uebergang,h);
 return mix(luftlicht,tint,exp(-optical)*(1.-h));
}
fn radiance(col:vec3f,N:vec3f,P:vec3f,blatt:f32,ao:f32,rough:f32)->vec3f{
 let E=normalize(C.eye.xyz-P);let L=C.sun.xyz;
 let facing=dot(N,L);let f=clamp(blatt,0.,1.);
 let vis=shadow(P,N*sign(facing));
 let ambient=mix(vec3f(.081,.095,.052),vec3f(.282,.387,.5),N.y*.49+.5);
 let skyFill=.67+.47*smoothstep(1.,17.,P.y);
 let warm=vec3f(1.211,.957,.591);
 let trans=f*(.146+.731*max(-facing,0.)+.36*pow(max(0.,dot(-E,L)),3.));
 let sunlit=warm*(max(0.,facing)*1.51+trans)*vis;
 let h=normalize(L+E);
 let voh=clamp(dot(E,h),0.,1.);
 let fres=.036+.964*pow(1.-voh,5.);
 let alpha2=rough*rough*rough*rough;
 let nh=max(0.,dot(N,h));
 let g=nh*nh*(alpha2-1.)+1.;
 let NdotV=abs(dot(N,E));
 let spec=fres*alpha2/max(.001,PI*g*g)*clamp(facing,0.,1.)/max(.18,4.*NdotV*abs(facing)+rough*.52);
 let glint=vec3f(.49,.62,.672)*pow(1.-NdotV,3.)*pow(max(0.,reflect(-E,N).y),2.)*(1.-rough)*(.06+f*.115);
 let albedo=col*col;
 let radiance=albedo*((ambient*skyFill+vec3f(.043,.056,.019)*f)*ao+sunlit*1.45*mix(.47,1.,ao))+warm*vis*spec*1.67+glint*ao;
 return haze(radiance,P);
}
fn light(col:vec3f,N:vec3f,P:vec3f,blatt:f32,ao:f32)->vec3f{return radiance(col,N,P,blatt,ao,.72-.13*blatt);}
struct V {
 @location(0) p:vec3f,@location(1) n:vec4f,@location(2) color:vec4f,@location(3) uv:vec2f,
 @location(4) delta:vec3f,@location(5) nn:vec4f,@location(6) color2:vec4f,@location(7) st:vec2f,@location(8) extra:vec4f
}
struct Inst { @location(9) loc:vec4f,@location(10) cs:vec4f,@location(11) blend:vec4f }
struct Out {
 @builtin(position) pos:vec4f, @location(0) uv:vec2f,@location(1) n:vec3f,@location(2) rgb:vec3f,
 @location(3) world:vec3f,@location(4) local:vec3f,@location(5) @interpolate(flat) kind:u32,
 @location(6) @interpolate(flat) info:vec4f,@location(7) moos:f32,
 @location(8) @interpolate(flat) detail:f32
}
fn base(v:V,k:f32)->Out{
 var o:Out;
 o.local=v.p+v.delta*k;
 o.uv=mix(v.uv,v.st,k);
 o.rgb=mix(v.color.rgb,v.color2.rgb,k);
 o.n=mix(v.n.xyz,v.nn.xyz,k);
 o.kind=u32(round(v.n.w*127.));
 o.moos=mix(v.extra.b,v.extra.a,k)*2.-1.;
 return o;
}
@vertex fn plant(v:V,i:Inst)->Out{return placed(v,i);}
fn placed(v:V,i:Inst)->Out{
 var o=base(v,i.blend.x);
 o.world=i.loc.xyz+rot(o.local,i.cs.xy)*i.loc.w;
 // On the ground 1:1, without offset in the canopy.
 // extend the transition zone so that the strain does not become overturned.
 let ly=o.local.y*i.loc.w;
 let zone=clamp(model.bbox.y*.23*i.loc.w,.12,2.4);
 if(i.cs.w > -900. && ly<min(12.,max(zone,model.bbox.y*i.loc.w*.85))){
   let delta=untergrund(o.world)-i.cs.w;
   o.world.y+=delta*(1.-smoothstep(.025,max(zone,.08+1.65*delta),ly));
 }
 // When the plant is smaller, the dormant long-distance image begins earlier.
 let d=distance(C.eye.xyz,i.loc.xyz)/min(1.,model.profil.x*max(.78,i.loc.w));
 let wind=select(0.,1.,i.cs.w> -900.)*mix(v.extra.r,v.extra.g,i.blend.x)*2.*(1.-smoothstep(18.,select(54.,42.,model.profil.z>0.),d))*select(0.,1.,o.kind==2u||o.kind==3u);
 let u=kanon(o.world.xz)*(TAU/768.);
 let a=dot(u,vec2f(54.,94.))+C.eye.w*1.59;
 let pulse=sin(a)*.049+sin(dot(u,vec2f(23.,40.))+C.eye.w*1.668)*.071;
 o.world+=vec3f(pulse,.029*cos(dot(u,vec2f(82.,144.))+2.43*C.eye.w),pulse*.35)*wind;
 o.pos=C.vp*vec4f(o.world-C.eye.xyz,1);
 o.info=vec4f(i.cs.xy,i.blend.y,i.cs.z);
 o.detail=(model.atlas.z+i.blend.z)*model.atlas.w;
 o.rgb*=i.cs.z;
 return o;
}
fn localUv(u:vec2f)->vec2f{return vec2f(u.x,1.-u.y);}
struct Surface {albedo:vec3f,n:vec3f,plant:f32,ao:f32,rough:f32}
fn shade(o:Out,mip:f32)->Surface{
 let uv=localUv(o.uv);
 return material(o,mip,false,vec4f(0),dpdx(o.local),dpdy(o.local),dpdx(uv),dpdy(uv));
}
fn material(o:Out,mip:f32,schon:bool,texel:vec4f,dp1:vec3f,dp2:vec3f,tx:vec2f,ty:vec2f)->Surface{
 var s:Surface;
 let n=normalize(o.n+vec3f(.00001));s.n=n;s.ao=1.;s.albedo=o.rgb;s.plant=0.;s.rough=.72;
 if(o.kind==2u){
   var a=texel;
   if(!schon){a=textureSampleBias(leaf,sam,localUv(o.uv),mip);}
   // When filtering the Mip, threads lose their cover earlier than
   // closed leaf surfaces. The lower limit follows the Texel density.
   let fussabdruck=smoothstep(.002,.014,max(length(tx),length(ty)));
   if(a.a<.36-.18*model.profil.y*fussabdruck){discard;}
   let ink=min(a.rgb/max(a.a,.38),vec3f(1));
   let t=smoothstep(.226,.39,ink.r);
   let tone=mix(vec3f(.154,.114,.068),o.rgb*(ink.r*1.38+.39),t);
   if(kompakt&&length(o.world-C.eye.xyz)>11.){
     s.plant=t;s.albedo=tone;s.rough=.66;
     return s;
   }
   let short=1.-smoothstep(1.7,5.6,model.bbox.y);
   let blade=localUv(o.uv);

   let xy=ink.gb-.5;
   let a1=cross(dp2,n);let a2=cross(n,dp1);
   let u=a1*tx.x+a2*ty.x;let v=a1*tx.y+a2*ty.y;
   let frame=(u*xy.x+v*xy.y)*inverseSqrt(max(1.e-16,max(dot(u,u),dot(v,v))));
   let tissue=(grad(blade*vec2f(117.,45.))-.5)*.15+(textureSample(ground,sam,blade*vec2f(3.,.24),7).g-.5)*.35;
   let lime=clamp((o.rgb.g-o.rgb.r)*5.,0.,1.);
   s.albedo=tone*mix(vec3f(1.),vec3f(.922,1.012,.838),lime)*(1.+tissue*short);
   s.plant=t;
   s.rough=.62-.177*short-.126*(ink.r-.5);
   s.n=normalize(n+frame*(1.48+short*.55));
 }else if(o.kind==0u){
   let p=o.local/model.par.x;
   var w=n*n;w=w*w;w/=dot(w,vec3f(1));
   // When recording, the camera is in the model room.
   // has the same bark level as LOD 4.
   let fac=select(0.,1.-smoothstep(3.,16.,distance(C.eye.xyz,o.world)),o.info.w>0.);
   if(kompakt&&length(o.world-C.eye.xyz)>13.){
     let uv=vec2f(p.x+p.z,p.y+.18*p.x);
     let holz=textureSample(wood,sam,uv);
     s.albedo=holz.rgb*o.rgb*vec3f(.932,.963,1.02);
     s.ao=clamp(holz.a*.39+.52,.35,1.);
     return s;
   }
   let base=vec2f(p.x+.717*p.z,p.y+.51*p.z);
   let wet=grad(base*3.23);
   let noiseTex=textureSample(ground,sam,base*.517,7).rgb;
   let pos=p+(noiseTex-.34)*.011;
   let u=pos.xy+vec2f(.012*wet,0);
   let v=pos.zy-vec2f(.018*wet,0);
   let b=vec2f(.8*pos.x+.6*pos.z,.8*pos.z-.6*pos.x);
   let a=textureSample(wood,sam,u)*w.z+textureSample(wood,sam,v)*w.x+textureSample(wood,sam,b)*w.y;
   let g=textureSample(grain,sam,u);let h=textureSample(grain,sam,v);let q=textureSample(grain,sam,b);
   let params=g*w.z+h*w.x+q*w.y;
   let G=g.xy-.5;let H=h.xy-.5;let Q=q.xy-.5;
   let coarse=vec3f(G,0)*w.z+vec3f(0.,H.g,H.r)*w.x+vec3f(Q.r*.8-Q.g*.6,0.,Q.g*.8+Q.r*.6)*w.y;
   let k=textureSample(wood,sam,u*4.75)*w.z+textureSample(wood,sam,v*4.75)*w.x+textureSample(wood,sam,b*4.75)*w.y;
   let grainU=(u+vec2f(.33*pos.z,.091*pos.z))*vec2f(2.4,1.4);
   let grainV=(v-vec2f(.3*pos.x,.125*pos.x))*vec2f(2.4,1.4);
   let N0=textureSample(ground,sam,grainU,8).rg-.5;
   let N1=textureSample(ground,sam,grainV,8).rg-.5;
   let fine=vec3f(N0.x,-N0.y,0)*w.z+vec3f(0,-N1.y,N1.x)*w.x;
   let barkUV=(u+v*vec2f(.77,0.))*vec2f(6.7,4.41);
   let pores=textureSample(ground,sam,barkUV,9).g;
   let fiber=textureSample(ground,sam,barkUV,10).rg-.5;
   let sub=o.local*1.342+(noiseTex-.37)*.19;
   let m0=textureSample(moss,sam,sub.xy);
   let m1=textureSample(moss,sam,sub.zy);
   let m2=textureSample(moss,sam,sub.xz);
   let pile=m0*w.z+m1*w.x+m2*w.y;
   let ly=m0.ba-.5;let lz=m1.ba-.5;let lx=m2.ba-.5;
   let hair=vec3f(ly,0)*w.z+vec3f(0.,lz.y,lz.x)*w.x+vec3f(lx.x,0.,lx.y)*w.y;
   let fabric=noiseTex.g*.38+wet*.35+.153*grad(base*9.5);
   let spur=.56*a.r+.44*k.r-.44;
   let ht=o.local.y+spur*1.12+(fabric-.38)*1.68;
   let damp=1.-smoothstep(.064,1.22,ht);
   let mos=clamp(smoothstep(.395,.66,o.moos*.49+n.y*.255+fabric+damp*.139+spur*.295-.121+(pile.r-.455)*.296+(pile.g-.412)*.126+(1.-params.b)*.102)*model.par.y,0.,1.);
   let mossColor=mix(vec3f(.144,.21,.066),vec3f(.37,.438,.116),smoothstep(.32,.748,pile.g)*smoothstep(.25,.62,pile.r))*(.64+.47*pile.r+.56*pile.g);
   let peel=a.rgb*(.82+.53*k.g)*(.867+.39*fabric)*(.78+.775*pores);
   let rind=mix(peel,mossColor,mos)*vec3f(.94,.991,1.18)*o.rgb*(1.-damp*.19);
   let stains=vec3f(.126,.096,.065)*(.47+fabric+.46*k.g);
   s.albedo=mix(stains,rind,smoothstep(.012,.29,ht+.06));
   let slope=(coarse*(.58+2.59*fac)+(fine*.72+vec3f(fiber.x,-fiber.y,fiber.x*.71)*1.03)*fac)*model.par.w*(1.-.44*mos)+hair*mos*1.17;
   s.n=normalize(n+slope-n*dot(n,slope));
   s.ao=clamp(params.b*(.81+.35*a.a)*(1.-.125*damp)*(1.+mos*.24*(pile.r-.49)),.15,1.);
   s.rough=clamp(params.a+.11*mos-.18*damp,.33,.96);
 }else if(o.kind==1u){
   // The stored tint is a factor for the bark.
   // Also when baking the telegrams, the same remains as at the near branch.
   let uk=o.uv*vec2f(.95,.65)+vec2f(.017,.013)*grad(o.local.xy*.83);
   let a=textureSample(ground,sam,uk,9).rgb;
   let b=textureSample(wood,sam,uk*vec2f(1.39,1.)).rgb;
   let veg=1.-smoothstep(1.18,2.9,model.bbox.y);
   let branch=mix(a,b,.55)*(vec3f(1.10,.968,.855)+.15*(grad(o.local.zy*5.7)-.5));
   s.albedo*=mix(clamp(branch,vec3f(.105),vec3f(.54,.465,.39)),.68+.54*a,veg);
   s.ao=mix(.75,.92,veg);
   s.rough=.89;
 }else{
   let s0=o.uv;
   let half=abs(s0.x-.5);
   let ribs=sin((s0.y-half*.316)*104.+2.*sin(s0.y*11.));
   let mid=1.-smoothstep(.0,.032,half);
   s.albedo*=.875+.065*ribs+mid*.28+.219*grad(o.local.xy*19.);
   s.plant=1.;s.rough=.49;
 }
 s.ao*=.63+.37*smoothstep(.0,.68,o.local.y);
 return s;
}
@fragment fn treeColor(o:Out,@builtin(front_facing) front:bool)->@location(0) vec4f{
 // The direction remains in the follower's eye even when striping leaves
 // leaves and thin branches directly in front of the camera soften the visual axis.
 // Wearing wood, collision, shadows, reflection and ego-view remain.
 if(C.verfolgung.w>.0 && o.kind>=1u){
   let rel=o.world-C.eye.xyz;
   let d=dot(rel,C.verfolgung.xyz);
   if(d>.0 && d<C.verfolgung.w){
     let quer=length(rel-C.verfolgung.xyz*d);
     let r=.069+d*.458/C.verfolgung.w;
     let maske=(1.-smoothstep(.53,1.29,quer/r))*smoothstep(-.032,.096,C.verfolgung.w-d);
     if(maske>.999 || (maske>.0 && dither(o.pos.xy)<maske)){discard;}
   }
 }
 if(C.sun.w>0.&&o.world.y<0.){discard;}
 if(o.info.z>0.&&dither(o.pos.xy)<o.info.z){discard;}
 let s=shade(o,-.51);
 let n=rot(s.n,o.info.xy)*select(1.,-1.,!front&&s.plant>.1);
 return vec4f(radiance(s.albedo,n,o.world,s.plant,s.ao,s.rough),o.detail);
}
@fragment fn depthOnly(o:Out){
 if(o.kind==2u&&textureSampleBias(leaf,sam,localUv(o.uv),-.35).a<.455){discard;}
}
fn basis(a:f32,h:f32)->mat3x3f{
 let x=cos(a);let z=sin(a);let u=cos(h);let v=sin(h);
 return mat3x3f(vec3f(z,0,-x),vec3f(-x*v,u,-z*v),vec3f(x*u,v,z*u));
}
fn size(h:f32)->vec2f{return vec2f(model.bbox.x,model.bbox.x*sin(h)+model.bbox.y*cos(h));}
@vertex fn capture(v:V,@builtin(instance_index) index:u32)->Out{
 let ix=i32(index);
 var l=0;
 for(var j=1;j<8;j++){if(ix>=start[j]){l=j;}}
 let a=TAU*f32(ix-start[l])/f32(count[l]);let h=phi[l]*(PI/180.);
 let axes=basis(a,h);
 var o=base(v,0.);
 let p=transpose(axes)*(o.local-vec3f(0,model.bbox.z,0));
 let view=model.fenster[index];
 let w=1.-p.z*model.atlas.x;
 let q=(view.xy-.5)*w+p.xy*view.zw;
 let cell=vec2f(f32(ix%12),f32(ix/12));
 let xy=((cell+.5)*w+q)/6.*vec2f(1.,-1.)+vec2f(-w,w);
 o.pos=vec4f(xy,.5*w-p.z/model.bbox.w*(1.-.5*model.bbox.w*model.atlas.x),w);
 o.info=vec4f(a,h,0.,0.);o.world=p;
 return o;
}
@fragment fn atlasWald(o:Out)->@location(0) vec4f{
 let s=shade(o,-.79);
 let n=rot(s.n,o.info.xy);
 let vis=waldschatten(o.world,n);
 let d=dot(C.sun.xyz,n);
 let sunlit=1.44*max(0.,d)+s.plant*(.129+.548*max(0.,-d));
 let indirect=mix(vec3f(.091,.173,.129),vec3f(.244,.331,.442),.5+.5*n.y);
 let albedo=s.albedo*s.albedo;
 let c=albedo*(indirect*s.ao+vec3f(1.11,.972,.613)*sunlit*vis);
 return vec4f(sqrt(max(vec3f(.0001),c)),max(0.,o.world.y/92.));
}
struct Copies { @location(0) col:vec4f,@location(1) props:vec4f }
@fragment fn copyImage(o:Out,@builtin(front_facing) front:bool)->Copies{
 let s=shade(o,select(-.8,-.65,model.atlas.x>0.));
 let t=transpose(basis(o.info.x,o.info.y))*s.n;
 let normal=select(t,-t,!front&&s.plant>.1&&model.atlas.x>0.);
 var c:Copies;
 c.col=vec4f(s.albedo*sqrt(s.ao),1.);
 c.props=vec4f(normal.xy*.5+.5,.5+o.world.z/model.bbox.w,s.plant*.8+.17);
 return c;
}
struct FarOut {
 @builtin(position) pos:vec4f,@location(0) q:vec3f,@location(1) @interpolate(flat) loc:vec4f,@location(2) @interpolate(flat) cs:vec4f,
 @location(3) @interpolate(flat) ang:vec4f,@location(4) @interpolate(flat) bands:vec4f
}
// Projection of the case to the camera side plane. Including
// the perspectival supernatant of the outermost leaves, even when flying over.
fn rectangle(h:f32,d:f32)->vec3f{
 let u=cos(h);let v=sin(h);
 var w=0.;var lo=1e6;var hi=-1e6;
 for(var j=0;j<12;j++){
  let b=model.ringe[j];
  if(b.w==0.){continue;}
  let near=max(b.y*v,b.z*v)+b.x*u;
  w=max(w,b.x*d/max(.1*d,d-near));
  let xx=b.x*vec4f(-1.,1.,-1.,1.);
  let yy=b.yyzz;
  let height=(yy*u-xx*v)*d/max(vec4f(.1*d),d-yy*v-xx*u);
  lo=min(lo,min(min(height.x,height.y),min(height.z,height.w)));
  hi=max(hi,max(max(height.x,height.y),max(height.z,height.w)));
 }
 let pad=.012*model.bbox.w;
 return vec3f(w+pad,(hi-lo)*.5+pad,(hi+lo)*.5);
}
fn distant(i:Inst,ix:u32)->FarOut{
 var o:FarOut;
 let c=i.loc.xyz+vec3f(0,model.bbox.z*i.loc.w,0);
 let high=rot(C.eye.xyz-c,vec2f(i.cs.x,-i.cs.y));
 let a=atan2(high.z,select(high.x,.000001,length(high.xz)<.000001))+TAU;
 let h=atan2(high.y,length(high.xz));let t=max(h,0.);
 let gd=min(90.,t*180./PI);
 var lo=0;for(var j=1;j<7;j++){if(gd>phi[j]){lo=j;}}
 let corner=array<vec2f,6>(vec2f(0,0),vec2f(1,0),vec2f(0,1),vec2f(1,0),vec2f(1,1),vec2f(0,1));
 let b=ix/6;
 let v=corner[ix%6];
 let xy=select(v+vec2f(f32(b%2),f32(b/2))-1.,v*2.-1.,i.blend.x>.5);
 var rect=vec3f(size(abs(h)),0);
 if(model.atlas.x>0.||abs(i.blend.x)>1.){rect=rectangle(h,length(high)/i.loc.w);}
 o.q=basis(a,h)*vec3f(rect.xy*xy+vec2f(0,rect.z),0);
 o.pos=C.vp*vec4f(c-C.eye.xyz+rot(o.q,i.cs.xy)*i.loc.w,1);
 o.ang=vec4f(a,h,f32(lo),smoothstep(phi[lo],phi[lo+1],gd));
 o.bands=i.blend;o.loc=vec4f(c,i.loc.w);o.cs=i.cs;
 return o;
}
struct FarPix {@location(0) color:vec4f,@builtin(frag_depth) z:f32}

`;
  var Al = `@group(2) @binding(0) var sh1:texture_depth_2d;
@group(2) @binding(1) var sh2:texture_depth_2d;
@group(2) @binding(2) var cmp:sampler_comparison;
@group(2) @binding(3) var sh3:texture_depth_2d;
// The solar projection is horizontally periodic.
// was drawn into the opposite Texel of the same map.
fn waldschatten(P:vec3f,n:vec3f)->f32{
 let d=distance(C.eye.xyz,P);
 let b=P+n*.046+C.sun.xyz*(.056+.064*smoothstep(45.,160.,d));
 let a=(C.sunNear*vec4f(b,1.)).xyz;
 let u=a.xy*vec2f(.5,-.5)+.5;
 if(d>94.||(textureDimensions(sh1).x<=4096u && d>5.)){return textureSampleCompareLevel(sh1,cmp,u,a.z);}
 let k=(.61+.56*smoothstep(18.,95.,d))/f32(textureDimensions(sh1).x);
 let x=vec2f(k,.47*k);let y=vec2f(-.47*k,k);
 return .25*(textureSampleCompareLevel(sh1,cmp,u+x,a.z)+textureSampleCompareLevel(sh1,cmp,u-x,a.z)+textureSampleCompareLevel(sh1,cmp,u+y,a.z)+textureSampleCompareLevel(sh1,cmp,u-y,a.z));
}
fn shadow(P:vec3f,n:vec3f)->f32{
 let k=waldschatten(P,n);
 if(k<.005){return k;}
 let a=(C.sunFar*vec4f(P+C.sun.xyz*.009,1.)).xyz;
 if(max(abs(a.x),abs(a.y))>1.||a.z<.015){return k;}
 let uv=a.xy*vec2f(.5,-.5)+.5;
 let r=.002+.068*min(1.,a.z);
 let v=vec2f(.316,1.)*r;
 let u=vec2f(1.,-.316)*r;
 let visibility=.25*(textureSampleCompareLevel(sh2,cmp,uv+v,a.z)+textureSampleCompareLevel(sh2,cmp,uv-v,a.z)+textureSampleCompareLevel(sh2,cmp,uv+u,a.z)+textureSampleCompareLevel(sh2,cmp,uv-u,a.z));
 return k*mix(visibility,1.,smoothstep(.056,.53,a.z));
}

`;
  var _m = `// The angles and planes of the four captures within a
// Impostors constant. The depth correction remains individual per fragment.
struct RasterView {
 @builtin(position) pos:vec4f, @location(0) q:vec3f,
 @location(1) @interpolate(flat) loc:vec4f, @location(2) @interpolate(flat) cs:vec4f,
 @location(3) @interpolate(flat) eye:vec3f, @location(4) @interpolate(flat) bands:vec4f,
 @location(5) @interpolate(flat) p0:vec4f, @location(6) @interpolate(flat) p1:vec4f,
 @location(7) @interpolate(flat) p2:vec4f, @location(8) @interpolate(flat) p3:vec4f,
 @location(9) @interpolate(flat) e0:vec2f, @location(10) @interpolate(flat) e1:vec2f,
 @location(11) @interpolate(flat) t0:vec4f,@location(12) @interpolate(flat) t1:vec4f,
 @location(13) @interpolate(flat) t2:vec4f,@location(14) @interpolate(flat) t3:vec4f
}
fn hzPair(f:f32,l:i32,n:i32,j:i32,w:f32)->vec4f{
 let i=(i32(f)+j)%n;
 let a=f32(i)*TAU/f32(n);
 return vec4f(cos(a),sin(a),f32(start[l]+i),w);
}
struct Band {p:vec4f,q:vec4f,e:vec2f}
fn makeBand(az:f32,l:i32,g:f32)->Band{
 let n=count[l];let f=az/TAU*f32(n);
 let t=select(smoothstep(0.,1.,fract(f)),0.,n==1);
 let h=phi[l]*PI/180.;
 return Band(hzPair(f,l,n,0,g*(1.-t)),hzPair(f,l,n,1,g*t),vec2f(cos(h),sin(h)));
}
@vertex fn farReady(i:Inst,@builtin(vertex_index) ix:u32)->RasterView{
 let o=distant(i,ix);
 let a=makeBand(o.ang.x,i32(o.ang.z),1.-o.ang.w);
 let b=makeBand(o.ang.x,i32(o.ang.z)+1,o.ang.w);
 return RasterView(o.pos,o.q,o.loc,o.cs,rot(C.eye.xyz-o.loc.xyz,vec2f(o.cs.x,-o.cs.y))/o.loc.w,o.bands,a.p,a.q,b.p,b.q,a.e,b.e,
 model.fenster[i32(a.p.z)],model.fenster[i32(a.q.z)],model.fenster[i32(b.p.z)],model.fenster[i32(b.q.z)]);
}
@group(1) @binding(7) var abstand:texture_3d<f32>;
// Backward from camera-side entry point to the first occupied
// Cell of LOD-4 geometry. Empty leaf margins are not occupied.
fn ursprung(q:vec3f,strahl:vec3f)->vec2f{
 let sk=vec3f(1.05,1.052,1.05)*21.5/model.bbox.xyx;
 let p=q*sk;
 let a=strahl*sk;
 let l=length(a);
 let d=a/l;
 let inv=select(vec3f(-1),vec3f(1),d>=vec3f(0))/max(abs(d),vec3f(.000001));
 let u=(-24.-p)*inv;let v=(24.-p)*inv;
 let hi=max(u,v);let lo=min(u,v);
 var t=min(hi.x,min(hi.y,hi.z));
 let ende=max(lo.x,max(lo.y,lo.z));
 for(var j=0;j<20&&t>=ende;j++){
  let step=textureSampleLevel(abstand,sam,clamp((p+d*t)/48.+.5,vec3f(.011),vec3f(.989)),0.).r*31.875;
  if(step<1.32){return vec2f((t-.97)/l,1);}
  t-=max(.74,step-.45);
 }
 return vec2f(0);
}
struct Lines {color:vec4f,normal:vec3f,depth:f32,kind:f32}
fn probe(view:vec4f,az:vec4f,el:vec2f,localQ:vec3f,strahl:vec3f,lod:f32,hit:vec2f,res:ptr<function,Lines>){
 let weight=az.w;
 if(weight<.0005){return;}
 let x=az.x;let y=az.y;let u=el.x;let v=el.y;
 let ax=mat3x3f(vec3f(y,0,-x),vec3f(-x*v,u,-y*v),vec3f(x*u,v,y*u));
 let id=i32(az.z);
 let local=transpose(ax)*localQ;
 let offset=transpose(ax)*strahl;
 let cell=vec2f(f32(id%12),f32(id/12));

 let inv=1./max(.25,offset.z);
 let slope=offset.xy*inv;
 let zero=local.xy-slope*local.z;
 // The intersection point on the individual camera beam is placed in the
 // perspective image window projected. With identical cameras
 // The depth dependence of the image coordinates disappears exactly.
 let k=model.atlas.x;
 let base=view.xy+zero*view.zw;
 let delta=(slope+zero*k)*view.zw;
 let initial=mix(0.,local.z+hit.x*offset.z,hit.y);
 let pad=max(.51*model.atlas.y*exp2(ceil(lod)),.005);
 let seed=base+delta*(initial/(1.-initial*k));
 if(any(abs(seed-.5)>vec2f(.572))){return;}
 let uv0=(cell+clamp(seed,vec2f(.018),vec2f(.982)))/12.;
 let stamm=1.-smoothstep(.72,1.08,model.bbox.x/model.bbox.y);
 let tiefeMip=2.-stamm*1.1;
 let coverage=textureSampleLevel(farA,sam,uv0,tiefeMip).a;
 let z0=textureSampleLevel(farC,sam,uv0,tiefeMip);
 let nearZ=select(z0.b-.5*coverage,z0.r-.5,packedBC)*model.bbox.w/max(.038,coverage);
 let agreement=1.-smoothstep(.055,.20,abs(nearZ-initial)/model.bbox.w);
 let confidence=smoothstep(.026,.29,coverage)*mix(1.,.88*agreement,hit.y);
 let first=clamp(mix(initial,nearZ,confidence),-.5*model.bbox.w,.5*model.bbox.w);
 let xy=base+delta*(first/(1.-first*k));
 if(any(abs(xy-.5)>vec2f(.5))){return;}
 let t=xy/model.atlas.y-.5;
 let fractT=fract(t);
 let sharper=(smoothstep(vec2f(.06),vec2f(.94),fractT)-fractT)*model.atlas.y;
 let kSharp=select(0.,.63*(1.-smoothstep(0.,.7,lod)),k>0.);
 let pos=(cell+clamp(xy+sharper*kSharp,vec2f(pad),vec2f(1.-pad)))/12.;
 let col=textureSampleLevel(farA,sam,pos,lod);
 var p=textureSampleLevel(farB,sam,pos,lod).rg;
 var z=textureSampleLevel(farC,sam,pos,lod).rg;
 if(!packedBC){
  p+=(1.-col.a)*.5;
  z=textureSampleLevel(farC,sam,pos,lod).ba+(1.-col.a)*.5;
 }
 let amount=col.a*weight;
 let n=(p-.5)*2./max(.005,col.a);
 (*res).color+=col*weight;(*res).normal+=ax*vec3f(n,sqrt(max(.05,1.-dot(n,n))))*amount;
 let travel=((z.x-.5)*model.bbox.w-local.z*col.a)*inv;
 let diff=abs(travel-hit.x*col.a)/(max(.05,col.a)*model.bbox.w);
 // A branch in an opening is often clearly behind the rough
 // In case of matching rays, the recording depth applies.
 let correction=length(delta)*model.bbox.w;
 let anchor=hit.y*smoothstep(.06,.22,diff)*smoothstep(.035,.22,correction);
 (*res).depth+=mix(travel,hit.x*col.a,anchor)*weight;
 (*res).kind+=((z.y-.5)+.33*col.a)*weight;
}
@group(3) @binding(2) var zuvor:texture_depth_2d;
@fragment fn farLit(o:RasterView)->FarPix{return composite(o);}
fn verdeckt(o:RasterView)->bool{
 // The displacement along the unit beam is limited to one radius.
 let w=1./o.pos.w-.5*model.bbox.w*o.loc.w-.01;
 let prevZ=textureLoad(zuvor,vec2i(o.pos.xy),0);
 return w>.075 && (1.-.075/w)*(1536./1535.925)>prevZ+.000003;
}
@fragment fn farHidden(o:RasterView)->FarPix{
 if(verdeckt(o)){discard;}
 return composite(o);
}
@fragment fn fineLit(o:RasterView)->FarPix{return preciseView(o,dpdx(o.q),dpdy(o.q));}
@fragment fn fineHidden(o:RasterView)->FarPix{
 // Determine derivatives while the 2×2 quad is still complete.
 let dx=dpdx(o.q);let dy=dpdy(o.q);
 if(verdeckt(o)){return FarPix(vec4f(0.),1.);}
 return preciseView(o,dx,dy);
}
fn preciseView(o:RasterView,dx:vec3f,dy:vec3f)->FarPix{
 let cover=o.bands.y*o.bands.w;
 if(cover<1.&&dither(o.pos.xy)>=cover){return FarPix(vec4f(0.),1.);}
 let px=select(-o.bands.x,o.bands.x-1.,o.bands.x>.5);
 let anteil=smoothstep(model.profil.w,model.profil.z,px);
 if(anteil>0.&&(anteil>=1.||dither(o.pos.yx+vec2f(11.,43.))<anteil)){
   // The rough field discards free areas next to the narrow trunks.
   let probeOrt=o;let hub=vec3f(0.);
   if(model.atlas.x>0.&&ursprung(probeOrt.q,normalize(probeOrt.eye.xyz-probeOrt.q)).y==0.){discard;}
   return konturbild(probeOrt,dx,dy,hub);
 }
 var fallback=o;
 if(o.bands.z<0.){fallback.bands.z=clamp(log2(1./(model.atlas.y*px))-.38,0.,3.);}
 return composite(fallback);
}
fn composite(o:RasterView)->FarPix{
 let cover=o.bands.y*o.bands.w;
 if(cover<1.&&dither(o.pos.xy)>=cover){discard;}
 let lod=o.bands.z;
 let strahl=normalize(o.eye-o.q);
 var hit=vec2f(0);
 if(model.atlas.x>0.){
  hit=ursprung(o.q,strahl);
  if(hit.y==0.){discard;}
 }
 var acc:Lines;
 probe(o.t0,o.p0,o.e0,o.q,strahl,lod,hit,&acc);
 probe(o.t1,o.p1,o.e0,o.q,strahl,lod,hit,&acc);
 probe(o.t2,o.p2,o.e1,o.q,strahl,lod,hit,&acc);
 probe(o.t3,o.p3,o.e1,o.q,strahl,lod,hit,&acc);
 let color=acc.color;let normal=acc.normal;let depth=acc.depth;let kind=acc.kind;
 // Leaf gaps should remain open when mixing multiple shots.
 let leaf=smoothstep(.22,.67,kind/max(.01,color.a));
 let woody=1.-leaf;
 let spread=smoothstep(.46,1.05,model.bbox.x/model.bbox.y);
 let threshold=mix(.472,.52,spread)-mix(.13,.015,1.-smoothstep(.72,1.08,model.bbox.x/model.bbox.y))*woody-.075*smoothstep(.8,2.4,lod);
 let alphaTest=select(.276+.19*noise(o.pos.xy),threshold,model.atlas.x>0.);
 if(color.a<alphaTest){discard;}
 let N=rot(normalize(normal+vec3f(.001)),o.cs.xy);
 let offsetZ=clamp(depth/color.a,-.5*model.bbox.w,.5*model.bbox.w);
 let P=o.loc.xyz+rot(o.q+strahl*offsetZ,o.cs.xy)*o.loc.w;
 if(C.sun.w>0. && P.y<0.){discard;}
 let yp=C.vp*vec4f(P-C.eye.xyz,1);
 var y:FarPix;
 y.z=clamp(yp.z/yp.w,0.,1.);
 y.color=vec4f(light(color.rgb*(o.cs.z/color.a),N,P,clamp(kind/color.a/.8,0.,1.),1.),(model.atlas.z+5.)*model.atlas.w);
 return y;
}

`;
  var tA = `// The impostor stays a two-triangle quad. Where blades or
// fronds in the picture still to be dissolved, we determine the first area
// on the current beam and test the real leaf transparency.
@group(1) @binding(8) var<storage,read> knoten:array<vec4u>;
@group(1) @binding(9) var<storage,read> punkte:array<u32>;
fn blattUV(i:u32)->vec2f{return bitcast<vec2f>(vec2u(punkte[i+5],punkte[i+6]));}
fn konturbild(o:RasterView,dx:vec3f,dy:vec3f,hub:vec3f)->FarPix{
 let start=o.q+vec3f(0,model.bbox.z,0);
 let d=o.q-o.eye.xyz;
 let inv=select(vec3f(-1),vec3f(1),d>=vec3f(0))/max(abs(d),vec3f(.0000001));
 var t=1.e7;
 var idx=vec4u(0);
 var bary=vec3f(0);
 var front=false;
 var farbe=vec4f(0.);
 var dxLocal=vec3f(0);var dyLocal=vec3f(0);
 var tx=vec2f(0);var ty=vec2f(0);
 var i=0u;
 let end=knoten[1].w;
 while(i<end){
   let a=knoten[i];let b=knoten[i+1u];
   let s=(bitcast<vec3f>(a.xyz)-start)*inv;
   let e=(bitcast<vec3f>(b.xyz)-start)*inv;
   let lo=min(s,e);let hi=max(s,e);
   let begin=max(lo.x,max(lo.y,lo.z));
   i+=2u;
   if(begin>min(t,min(hi.x,min(hi.y,hi.z)))){i=b.w;continue;}
   if(a.w==0u){continue;}
   while(i<b.w){
     let v0=knoten[i];let v1=knoten[i+1];let v2=knoten[i+2];i+=3u;
     let r=start-bitcast<vec3f>(v0.xyz);let e1=bitcast<vec3f>(v1.xyz);let e2=bitcast<vec3f>(v2.xyz);
     let I=cross(d,e2);let det=dot(e1,I);
     if(abs(det)<1.e-20){continue;}
     let U=dot(r,I)/det;
     if(U<0.||U>1.){continue;}
     let J=cross(e1,d);let V=dot(r,J)/det;
     if(V<0.||U+V>1.){continue;}
     let N=cross(e1,e2);
     let h=dot(N,r)/det;
     if(!(h<t&&h> -1.)){continue;}
     let p=vec4u(v0.w,v1.w,v2.w,punkte[v0.w+3]>>24u);
     if(p.w==2u){
        let e=blattUV(p.x);let f=blattUV(p.y)-e;let g=blattUV(p.z)-e;
        let qx=vec2f(dot(I,dx),dot(J,dx))*((1.+h)/det);
        let qy=vec2f(dot(I,dy),dot(J,dy))*((1.+h)/det);
        let X=(f*qx.x+g*qx.y)*vec2f(1.,-1.);
        let Y=(f*qy.x+g*qy.y)*vec2f(1.,-1.);
        let z=textureSampleGrad(leaf,sam,localUv(e+f*U+g*V),X*.70222,Y*.70222);
        if(z.a<.36-.18*model.profil.y*smoothstep(.002,.014,max(length(X),length(Y)))){continue;}
        farbe=z;tx=X;ty=Y;
        dxLocal=e1*qx.x+e2*qx.y;dyLocal=e1*qy.x+e2*qy.y;
     }
     idx=p;t=h;front=det>0.;bary=vec3f(1.-U-V,U,V);
   }
 }
 if(t>1.e6){discard;}
 let a=idx.x;let b=idx.y;let c=idx.z;
 var p:Out;
 p.kind=idx.w;
 p.local=start+d*t;
 p.world=o.loc.xyz+rot(o.q+d*t+hub,o.cs.xy)*o.loc.w;
 if(C.sun.w>0.&&p.world.y<0.){discard;}
 p.rgb=(mat3x3f(unpack4x8unorm(punkte[a+4]).rgb,unpack4x8unorm(punkte[b+4]).rgb,unpack4x8unorm(punkte[c+4]).rgb)*bary)*o.cs.z;
 p.n=mat3x3f(unpack4x8snorm(punkte[a+3]).xyz,unpack4x8snorm(punkte[b+3]).xyz,unpack4x8snorm(punkte[c+3]).xyz)*bary;
 p.uv=mat3x2f(blattUV(a),blattUV(b),blattUV(c))*bary;
 p.moos=dot(vec3f(unpack4x8unorm(punkte[a+14]).b,unpack4x8unorm(punkte[b+14]).b,unpack4x8unorm(punkte[c+14]).b),bary)*2.-1.;
 p.info.w=1.;
 let s=material(p,-.51,true,farbe,dxLocal,dyLocal,tx,ty);
 let n=rot(s.n,o.cs.xy)*select(1.,-1.,!front&&s.plant>.1);
 let coord=C.vp*vec4f(p.world-C.eye.xyz,1);
 return FarPix(vec4f(radiance(s.albedo,n,p.world,s.plant,s.ao,s.rough),(model.atlas.z+5.)*model.atlas.w),clamp(coord.z/coord.w,0.,1.));
}

`;
  var iA = `// Dieselben Indexlisten liefern pro Dreieck drei baryzentrische
// Coordinates. Position and sliding data remain in their GPU buffers.
@group(3) @binding(0) var<storage,read> raw:array<u32>;
@group(3) @binding(1) var<storage,read> ids:array<u32>;
struct Edge {
 @builtin(position) pos:vec4f,
 @location(0) @interpolate(linear) bary:vec3f,
 @location(1) tint:vec3f,
 @location(2) tex:vec2f,
 @location(3) @interpolate(flat) kind:f32,
 @location(4) @interpolate(flat) blend:f32
}
fn number(i:u32)->f32{return bitcast<f32>(raw[i]);}
fn vector3(i:u32)->vec3f{return vec3f(number(i),number(i+1u),number(i+2u));}
fn edge(v:u32,pos:vec4f,tint:vec3f)->Edge{
 var o:Edge;o.pos=pos;o.tint=tint;
 let b=v%3u;
 o.bary=vec3f(select(0.,1.,b==0u),select(0.,1.,b==1u),select(0.,1.,b==2u));
 return o;
}
@vertex fn wireTree(i:Inst,@builtin(vertex_index) v:u32)->Edge{
 var a:V;
 let z=15u*ids[u32(model.par.z)+v];
 a.p=vector3(z);a.delta=vector3(z+7u);
 a.n=unpack4x8snorm(raw[z+3u]);a.nn=unpack4x8snorm(raw[z+10u]);a.extra=unpack4x8unorm(raw[z+14u]);
 a.uv=vec2f(number(z+5u),number(z+6u));a.st=vec2f(number(z+12u),number(z+13u));
 let p=placed(a,i);
 let hue=select(vec3f(.97,.762,.462),vec3f(.48,.945,.76),p.kind>=2u);
 var o=edge(v,p.pos,hue*(.7+.3*abs(dot(rot(p.n,i.cs.xy),C.sun.xyz))));
 o.tex=localUv(p.uv);o.kind=f32(p.kind);o.blend=i.blend.y;
 return o;
}
@vertex fn wireFar(i:Inst,@builtin(vertex_index) v:u32)->Edge{
 let p=distant(i,v);
 var o=edge(v,p.pos,vec3f(.418,.779,1.));
 let phiIndex=u32(p.ang.z+step(.5,p.ang.w));
 let num=count[phiIndex];
 let id=start[phiIndex]+i32(round(p.ang.x/TAU*f32(num)))%num;
 let az=f32(id-start[phiIndex])*TAU/f32(num);
 let proj=transpose(basis(az,phi[phiIndex]*PI/180.))*p.q;
 let view=model.fenster[id];
 let cell=vec2f(f32(id%12),f32(id/12));
 o.tex=(cell+clamp(view.xy+proj.xy*view.zw,vec2f(.011),vec2f(.989)))/12.;
 o.kind=5.;o.blend=i.blend.y*i.blend.w;
 return o;
}
@vertex fn wireFloor(@builtin(vertex_index) v:u32)->Edge{
 let j=ids[v]*8u;
 let q=vector3(j);let n=vector3(j+3u);
 let tone=select(vec3f(.496,.694,.635),vec3f(.87,.675,.406),number(j+7u)< -8.);
 return edge(v,C.vp*vec4f(q-C.eye.xyz,1),tone*(.55+.45*abs(n.y)));
}
@vertex fn wireRiver(@builtin(vertex_index) v:u32)->Edge{
 return edge(v,C.vp*vec4f(riverPoint(v)-C.eye.xyz,1),vec3f(.236,.696,.99));
}
fn edgeColor(o:Edge)->vec4f{
 let w=max(fwidth(o.bary),vec3f(.000001));
 let q=o.bary/w;
 let h=min(q.x,min(q.y,q.z));
 let width=clamp(C.ctl.w/1080.,.66,1.58);
 let pattern=1.-smoothstep(.06*width,.92*width,h);
 let detail=smoothstep(.72,4.2,1./max(w.x,max(w.y,w.z)));
 let dist=1./max(o.pos.w,.000001);
 // The wire model also remains legible at the top of the trajectory.
 let fog=.84+.16*exp(-dist*.012);
 let bg=vec3f(.045,.127,.144);
 let base=bg+o.tint*mix(.045,.157,detail);
 let l=mix(.22,.91,detail)*pattern;
 return vec4f(mix(vec3f(.108,.214,.23),base+o.tint*l,fog),1.);
}
@fragment fn wireLeaf(o:Edge)->@location(0) vec4f{
 let color=edgeColor(o);
 if(o.kind==5.){
  if(dither(o.pos.xy)>=o.blend){discard;}
  let mask=textureSampleLevel(farA,sam,o.tex,1.).a;
  // Show the contour of the actual plane. Previously, the
  // Alpha test just the outer edges of the wire model.
  let q=o.bary/max(fwidth(o.bary),vec3f(.000001));
  let gap=min(q.x,min(q.y,q.z));
  if(mask<.19 && gap>.75){discard;}
  let fill=mix(vec3f(.025,.083,.101),vec3f(.057,.249,.259),smoothstep(.15,.83,mask));
  let stroke=1.-smoothstep(.1,.89,gap);
  return vec4f(mix(fill,vec3f(.318,.713,.865),stroke*.85),1.);
 }else{
  if(o.blend>0.&&dither(o.pos.xy)<o.blend){discard;}
  if(o.kind==2.&&textureSampleBias(leaf,sam,o.tex,-.51).a<.36){discard;}
 }
 return color;
}
@fragment fn wireBase(o:Edge)->@location(0) vec4f{return edgeColor(o);}
@fragment fn wireSky(o:Screen)->@location(0) vec4f{
 return vec4f(mix(vec3f(.033,.073,.097),vec3f(.108,.214,.23),o.uv.y),1.);
}
@fragment fn handle(o:Screen)->@location(0) vec4f{
 let p=abs(o.pos.xy-vec2f(round(C.dir.w*C.ctl.z),C.ctl.w*.5))/max(.82,C.ctl.w/980.);
 let d=length(p);
 let edge=vec3f(.944,1.,.817);
 if(d<26.2){
  let chev=abs(p.x-12.6+p.y*.95);
  if(d>24.4||(p.y<6.9&&chev<1.79)){return vec4f(edge,1.);}
  return vec4f(.035,.145,.116,1.);
 }
 if(p.x>2.12){discard;}
 return vec4f(select(vec3f(.057,.185,.164),edge,p.x<=1.05),1.);
}
`;
  var eA = `struct SoilOut { @builtin(position) pos:vec4f, @location(0) p:vec3f,@location(1) n:vec3f,@location(2) info:vec2f}
@vertex fn earth(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) info:vec2f,@builtin(instance_index) index:u32)->SoilOut{
 var o:SoilOut;
 let shift=vec3f(f32(index%3u)-1.,0.,f32(index/3u)-1.)*768.;
 o.p=p+shift;o.n=n;o.info=info;
 if(index>=9u){
   let a=index-9u;
   o.p=p+vec3f(f32(a%5u)-2.,0.,f32(a/5u)-2.)*768.;
 }
 if(info.y>21.){
   o.p=p+vec3f(C.eye.x,0.,C.eye.z);
   let h=length(p.xz);
   // The relief ground lies behind the moving forest panorama.
   // Its lower edge extends even when sinking under the firm valley floor.
   o.p.y=mix(-1890.,o.p.y,smoothstep(4380.,5560.,h));
   // Decrease along the same ray of vision receives perspective
   // above the distant clipping plane and the depth order.
   let dist=length(o.p-C.eye.xyz);
   let pos=C.eye.xyz+(o.p-C.eye.xyz)*min(1.,(1125.+dist*.021)/dist);
   o.pos=C.vp*vec4f(pos-C.eye.xyz,1.);
 }else{o.pos=C.vp*vec4f(o.p-C.eye.xyz,1.);}
 return o;
}
fn cordillera(o:SoilOut)->vec3f{
 let v=o.p-C.eye.xyz;
 let dir=normalize(v);
 let h=length(v.xz);
 let f=o.info.x;
 // R diffuse Sonnenbeleuchtung inkl. Gratschatten, G konkav/konvex, B Hangneigung
 let skala=(h-4400.)/8700.;
 let a=v.xz/h*(205.+5042.*skala);
 let grid=(v.xz/h)*(12.+1585.*skala);
 let terrain=textureSample(relief,sam,grid/3200.+.5).rgb;
 let k=grad(a*.049);let m=grad(a*.201+2.7*k);
 let grain=textureSample(ground,sam,a*.026,7).rgb;
 let cover=grad(a*.0022+vec2f(.0029,.0006)*C.eye.w);
 let rock=smoothstep(.35,.76,terrain.b+.18*m+.084*smoothstep(268.,421.,o.p.y));
 let l=mix(max(0.,dot(normalize(o.n),C.sun.xyz)),terrain.r,.889);
 let ao=clamp(.349+1.23*terrain.g,.21,1.42);
 let dry=clamp(.52*cover+.46*k+.134*m,0.,1.);
 let green=mix(vec3f(.011,.045,.034),vec3f(.043,.106,.037),dry);
 let albedo=mix(green,vec3f(.16,.149,.124)*(.83+k),rock);
 let value=albedo*(vec3f(.53,.756,.966)*ao+l*l*vec3f(2.84,2.1,1.296)*(.67+.79*cover))*clamp(1.02+.53*(grain.g-.4)+.48*(m-.5),.67,1.51);
 let deck=grad(vec2f(.002,.003)*a+C.eye.w*.005)+.256*k+.12*m;
 let layer=smoothstep(.689,1.14,deck)*smoothstep(56.,174.,o.p.y)*(1.-smoothstep(173.,377.,o.p.y));
 let back=pow(max(0.,dot(dir,C.sun.xyz)),6.);
 let tint=vec3f(.156,.109,.066)*back;
 let mist=mix(vec3f(.193,.313,.349),vec3f(.318,.484,.600),smoothstep(5700.,12700.,h))+tint;
 let blende=clamp(.679+.207*smoothstep(5000.,13000.,h)+layer*.091,.573,.892);
 let foggy=mix(value,mist,blende);
 let t=smoothstep(4840.,6540.,h);
 let wolken=vec3f(.069,.082,.093)*(layer+.39*smoothstep(.633,.95,deck)*smoothstep(5120.,6680.,h)*(1.-smoothstep(6720.,8730.,h)));
 return mix(tallicht(dir),foggy+wolken,t);
}
// Ground and riverbed between the individual trees. Also made from large
// Height continues the course of the river over the border in both axes.
fn flussFern(p:vec3f)->vec3f{
 let x=kanon(p.xz);
 let k=gitterrauschen(x,.103);
 return haze(mix(vec3f(.024,.067,.067),vec3f(.124,.202,.221),.37+.20*k),p);
}
fn talgrund(p:vec3f)->vec3f{
 let x=kanon(p.xz);
 let u=abs(x.x-flu(-x.y))-breite(-x.y);
 let k=gitterrauschen(x,.18);
 let vis=waldschatten(p,vec3f(0.,1.,0.));
 let farbe=mix(vec3f(.013,.029,.012),vec3f(.04,.081,.017),k)*(.58+vis*.807);
 let dunkel=haze(farbe,p);
 if(u>.84){return dunkel;}
 return mix(flussFern(p),dunkel,smoothstep(-.82,.81,u));
}
@fragment fn atlasBoden(o:SoilOut)->@location(0) vec4f{
 let water=1.-smoothstep(-.17,.23,o.p.y);
 return vec4f(mix(vec3f(.093,.179,.119),vec3f(.166,.287,.28),water),max(0.,o.p.y/92.));
}
@fragment fn earthShadow(o:SoilOut){}
@fragment fn earthColor(o:SoilOut)->@location(0) vec4f{
 if(einzel && o.info.y>10.){return vec4f(mix(vec3f(.073,.046,.037),vec3f(.86,.43,.089),step(.5,fract(5.*o.info.x))),1.);}
 if(o.info.y>21.){return vec4f(cordillera(o),1.);}
 let abstandGrund=distance(o.p.xz,C.eye.xz);
 if(o.info.y>16.){
   if(abstandGrund<304.){discard;}
   return vec4f(talgrund(o.p),1.);
 }
 if(C.ctl.z>1. && abstandGrund>350.){discard;}
 if(abstandGrund>296.){return vec4f(talgrund(o.p),1.);}
 let x=kanon(o.p.xz);
 if(C.sun.w>0.&&o.p.y<.0){discard;}
 let y=vec2f(x.x*.81+x.y*.58,x.y*.81-x.x*.58);
 let wetsoil=1.-smoothstep(-.02,.52,o.p.y);
 // The river bottom reaches to -8.84. Scatter starts below -9.7.
 if(o.info.y< -9.25){
  let n=normalize(o.n);let key=o.info.x;
  let u=(x+o.p.y*vec2f(.38,.78))*.92;
  let grain=textureSample(ground,sam,u*1.44,3).rgb;
  var albedo=mix(vec3f(.194,.081,.028),vec3f(.63,.418,.18),pow(key,1.31));
  if(o.info.x<.19){albedo=vec3f(.198,.229,.071);}
  var N=n;var rough=.61;
  if(o.info.y< -18.){
    let uv=vec2f(o.info.x,o.info.y+24.);
    let w=textureSample(ground,sam,uv,9).rgb;
    let mossSkin=textureSample(ground,sam,u*.64,7).rgb;
    let cover=smoothstep(.19,.978,.29*n.y+grain.g*.625-.014);
    albedo=mix(w*vec3f(.91,.83,.713),mossSkin*vec3f(.455,.529,.36),cover);
    let bump=textureSample(ground,sam,uv,10).rg-.5;
    N=normalize(n+vec3f(bump.x,bump.y,bump.x)*.71);
    rough=.83;
  }else if(o.info.y< -13.){
    let mossSkin=textureSample(ground,sam,u*.78,7).rgb;
    let coat=textureSample(ground,sam,u*1.1,6).xy-.5;
    let cover=smoothstep(.32,.84,.42*n.y+grain.g*.986+.32*key-.047);
    albedo=mix(grain*mix(vec3f(.724,.672,.623),vec3f(1.05,1.092,1.147),key),mossSkin*vec3f(.57,.674,.51),cover*.62);
    albedo*=1.-wetsoil*.39;rough=.79-.56*wetsoil;
    N=normalize(n+vec3f(coat.x,0.,coat.y)*.86);
  }else{
    let l=abs(o.info.y+10.);
    let mid=1.-smoothstep(.0,.015,l);
    albedo*=.57+.94*grain.r+.32*mid;
  }
  return vec4f(radiance(albedo,N,o.p,0.,.78,rough),1.);
 }
 // Multiple scales and rotated samples prevent visible
 // Lines of tiles on the flat model stage, even when flying over.
 if(einzel && o.info.y>.5){
   let n1=grad(y*.207+7.13);
   let n2=grad(x*.137+vec2f(3.49,11.76));
   let n3=grad(y*.053);
   let warp=vec2f(n1-.5,n2-.5);
   let uv=y*.512+warp*.18;
   let b=textureSample(ground,sam,uv,1);
   let a=textureSample(ground,sam,x*.343-warp*.24,0);
   let c=textureSample(ground,sam,x*.164+warp*.095,1);
   let d=textureSample(ground,sam,y*.226+vec2f(.17,.13),2);
   let n=textureSample(ground,sam,uv,5).xy-.5;
   let speck=grad(y*1.72+warp);
   let clump=smoothstep(.12,.78,.62*n1+.27*n2+.11*speck+.34*(c.r-.36));
   let shade=mix(vec3f(.834,.886,.817),vec3f(.95,.90,.86),n3);
   let moss=smoothstep(.408,.854,.42*n2+.31*(1.-n1)+.15*speck+.12*n3);
   let dry=mix(a.rgb,b.rgb,.26+.61*clump);
   let damp=mix(d.rgb*.75,c.rgb,clump);
   let lit=mix(dry,damp,.12+.38*n2)*shade*(.872+.22*n1+.129*speck);
   let tint=mix(lit,lit*vec3f(.59,.929,.54),moss);
   let normal=normalize(o.n+vec3f(.81*n.x+.58*n.y,0.,.58*n.x-.81*n.y)*(.43+.74*clump));
   return vec4f(radiance(tint,normal,o.p,0.,.78+.17*n2,.81-.12*moss),1.);
 }
 let a=textureSample(ground,sam,kartierung(o.p.xz,.376,false),0);
 let b=textureSample(ground,sam,kartierung(o.p.xz,.573,true),1);
 let c=textureSample(ground,sam,kartierung(o.p.xz,.415,true),2);
 let e=textureSample(ground,sam,kartierung(o.p.xz,.293,true),3);
 let z=textureSample(ground,sam,kartierung(o.p.xz,.64,false),4);
 let m=textureSample(ground,sam,kartierung(o.p.xz,.573,true),5).xy-.5;
 let h=textureSample(ground,sam,kartierung(o.p.xz,.64,false),6).xy-.5;
 let clump=gitterrauschen(x,.79);
 let d=abs(o.info.x+.33*(a.r-.4)+.48*(clump-.5));
 let trail=smoothstep(.136,.842+clump*.42,d+.55*(b.g-.32));
 let veg=mix(a.rgb,b.rgb,smoothstep(.17,.79,clump+.46*(b.r-.36)));
 let path=mix(c.rgb,z.rgb,.135+.39*gitterrauschen(x,.29));
 let litter=smoothstep(.25,.76,b.g*.76+.53*clump-.122);
 let earth=mix(path,mix(a.rgb,b.rgb,.81),litter*.81+.079);
 let mud=mix(c.rgb,e.rgb,.46)*(1.-wetsoil*.21);
 let glade=mix(earth*vec3f(1.07,.91,.76),veg,trail);
 let albedo=mix(mud,glade,smoothstep(.064,.692,o.info.y+.58*(a.g-.41)));
 let aux=textureSample(ground,sam,kartierung(o.p.xz,1.73,false),2).rgb;
 let islet=gitterrauschen(x,.183)+gitterrauschen(x,1.052)*.32;
 let mossy=smoothstep(.51,.91,islet+.15*b.r)*trail*smoothstep(.38,2.24,o.info.y);
 let microbes=textureSample(ground,sam,kartierung(o.p.xz,1.84,false)+.03128*aux.gr,7).rgb;
 let bed=albedo*(.699+aux.r*.926)*(.812+.29*clump);
 let l=mix(bed,mix(bed*vec3f(.5,1.1,.62),microbes*vec3f(.48,.69,.38),.53),mossy*.85);
 let bump=mix(h,vec2f(.81*m.x+.58*m.y,.58*m.x-.81*m.y),.82*trail+.18*litter);
 let n=normalize(o.n+vec3f(bump.x,.0,-bump.y)*1.63);
 let wet=max(wetsoil,(1.-trail)*smoothstep(.4,.69,clump-aux.g*.14));
 let farbe=radiance(l*(1.-wet*.17),n,o.p,.0,.68+.28*smoothstep(.08,.51,aux.r),.87-.61*wet);
 if(abstandGrund>202.){return vec4f(mix(farbe,talgrund(o.p),smoothstep(202.,296.,abstandGrund)),1.);}
 return vec4f(farbe,1.);
}
struct Screen { @builtin(position) pos:vec4f,@location(0) uv:vec2f }
@vertex fn screen(@builtin(vertex_index) v:u32)->Screen{
 let uv=vec2f(f32((v<<1u)&2u),f32(v&2u));
 var o:Screen;o.uv=uv;o.pos=vec4f(uv*vec2f(2,-2)+vec2f(-1,1),.999999,1.);return o;
}
fn at(uv:vec2f,z:f32)->vec3f{
 let q=C.inv*vec4f(uv*vec2f(2,-2)+vec2f(-1,1),z,1.);
 return C.eye.xyz+q.xyz/q.w;
}
@fragment fn air(o:Screen)->@location(0) vec4f{return vec4f(sky(normalize(at(o.uv,1.)-C.eye.xyz)),1);}
@group(1) @binding(7) var mirror:texture_2d<f32>;
// Color value and height of the opaque surface before the water pass.
@fragment fn bedCopy(o:Screen)->@location(0) vec4f{
 let coord=vec2i(o.uv*C.ctl.zw);
 let z=textureLoad(zImage,coord,0);
 let y=at(o.uv,z).y;
 let texel=textureLoad(frame,coord,0);
 // For step testing, pass the identification of underwater leaves.
 if(einzel && C.dir.w>0. && abs(texel.a)>=8.){return texel;}
 return vec4f(texel.rgb,clamp(y,-8.,select(8.,128.,kompakt)));
}
fn riverHeight(p:vec2f,t:f32)->f32{
 let a=p.x*3.1+p.y*(159.*TAU/768.)+.86*t;
 let b=p.y*(580.*TAU/768.)-p.x*1.852+1.9*t;
 return .0032*sin(a+.7*sin(.6*b))+.0027*sin(b+sin(p.x*.62+t*.3));
}
fn riverPoint(v:u32)->vec3f{
 let spalten=select(73u,37u,kompakt);
 let uv=vec2f(f32(v%spalten),f32(v/spalten))*select(1.,2.,kompakt);
 let s=uv.y-320.;
 // A solid third-meter grid on the bird.
 // Only the outer lines, already hidden, move.
 let z=floor(C.eye.z*3.)/3.+s*(1./3.+.0000108*pow(max(0.,abs(s)-49.),2.));
 let p=vec2f(flu(-z)+(uv.x-36.)*.484,z);
 let y=riverHeight(kanon(p),C.eye.w);
 return vec3f(p.x,y,p.y);
}
@vertex fn river(@builtin(vertex_index) v:u32)->SoilOut{
 let p=riverPoint(v);var o:SoilOut;o.p=p;o.pos=C.vp*vec4f(p-C.eye.xyz,1);return o;
}
fn ripple(a:vec2f,sp:f32,phase:f32,time:f32)->vec2f{
 let index=floor(a);let p=fract(a)-.5;
 let n=noise(index+phase);
 let t=fract(time*sp+n*18.);
 let d=p+(vec2f(n,noise(index.yx+phase*2.7))-.5)*.51;
 let r=length(d);let shape=clamp(1.-abs(r-t*.314)*16.,0.,1.);
 return d/max(.001,r)*sin((r-t*.314)*125.)*shape*shape*(1.-t)*smoothstep(0.,.16,t)*smoothstep(.77,1.,n);
}
fn microRing(dp:vec2f)->f32{
 return smoothstep(.34,.82,grad(dp*93.1)+.14*sin(length(dp)*108.));
}

struct Wasserfeld {linie:vec4f, punkt:vec2f}
fn flussfeld(p:vec2f,t:f32,d:f32)->Wasserfeld{
 let bank=breite(-p.y)-abs(p.x-flu(-p.y));
 let flow=vec2f((flu(-p.y-.5)-flu(-p.y+.5))*.66,1.);
 let channel=vec2f(p.x-flu(-p.y)*.71,p.y);
 let f1=channel+vec2f(.028,.313)*t;let f2=p+vec2f(-.036,.227)*t;
 let band=grad(f1*.374);
 let a=f1.x*2.87+f1.y*5.69+5.*grad(f1*.985);
 let b=f2.y*13.8-f2.x*5.88+4.*grad(f2*1.221);
 let c=f2.y*32.+f2.x*8.6+7.61*grad(f2*4.);
 let fine=1.-smoothstep(9.,44.,d);
 let littles=vec2f(grad(f2*vec2f(8.9,22.)),grad(f1*vec2f(15.,7.)))-.5;
 let small=vec2f(.008,.015)*sin(c)+littles*.052+ripple(f1*.63,.61,18.3,t)*.118+ripple(f2*.415,.47,8.7,t)*.098;
 let waves=vec2f(.015,.029)*cos(a)+vec2f(-.009,.024)*sin(b)+vec2f(.042,.039)*(grad(f2*vec2f(3.,4.8))-.5);
 // Elongated vortices follow the curved riverbed.
 // Sinus wave over the whole cross section would be from height like
 // a flock of parallel stripes look.
 let strom=vec2f(p.x-flu(-p.y),f1.y);
 let drall=grad(strom*vec2f(.313,.218)+vec2f(.19*band,3.54));
 let faecher=vec2f(strom.x+.188*strom.y,.864*strom.y-.31*strom.x);
 let zug=grad(faecher*vec2f(.757,.248)+vec2f(2.31*drall+band,.44*band-.047*t));
 let bow=(zug-.5)*1.16+(drall-.5)*.81;
 let shoal=(1.-smoothstep(.0,1.45,bank))*(.6+.4*sin(4.3*f2.y+2.1*f2.x));
 var slope=(waves+small*fine)*(.49+.53*band+.61*shoal)+vec2f(.012,.009)*bow+flow*.002;
 let micro=sin(21.*f1.y+sin(f1.x*11.+cos(f1.y*7.4))*2.7+6.*band);
 let caustic=.69*(smoothstep(.79,1.,micro)+.61*smoothstep(.89,.99,cos(14.*f2.x+sin(11.*f2.y)*3.1+4.*band)))*smoothstep(.19,.62,band);
 let suds=smoothstep(.729,.96,grad(f2*7.9)*.69+.38*micro)*shoal*fine*.64;

 return Wasserfeld(vec4f(slope,band,bow),vec2f(caustic,suds));
}
// Steile's field of view: The crown behind the border has a
// Mirroring. The orthocolor and the real height are in the canopy.
// The reflected beam crosses five layers of height.
// Leaves let light through the higher branches and the sky.
fn dachSpiegel(p:vec3f,r:vec3f,grund:vec3f)->vec3f{
 let y=max(.051,r.y);
 let delta=r.xz/y;
 var rest=1.;
 var result=vec3f(0.);
 for(var j=0;j<5;j++){
   let h=5.1+4.41*f32(j);
   let pos=p.xz+delta*h;
   let q=textureSampleLevel(kronendach,sam,pos/768.+.5,clamp(.004*h/y,0.,1.61));
   let ok=.69*smoothstep(-1.6,2.1,q.a*92.-h);
   let streu=clamp(.0029*h/y,.062,.5);
   let col=mix(q.rgb*q.rgb*vec3f(.681,.77,.703),vec3f(.112,.209,.203),streu);
   result+=rest*ok*col;
   rest*=1.-ok;
 }
 return mix(grund,result+rest*grund,smoothstep(.094,.389,y));
}
// Flat view: The shore color along the mirrored beam
// Read from the main view. Alpha is the reconstructed world height.
// Only take the value if it lies on the reflected beam.
fn kurzSpiegel(p:vec3f,r:vec3f,grund:vec3f)->vec3f{
 let v=p-C.eye.xyz;
 let dir=normalize(mix(reflect(normalize(v),vec3f(0.,1.,0.)),r,.79));
 let y=max(.047,dir.y);
 var t=clamp(3.2/y,2.4,29.);
 var sum=vec3f(0.);
 var k=0.;
 for(var i=0;i<4;i++){
    let cp=C.vp*vec4f(v+t*dir,1.);
    let uv=cp.xy/max(.001,cp.w)*vec2f(.5,-.5)+.5;
    let innen=1.-smoothstep(.331,.498,max(abs(uv.x-.5),abs(uv.y-.5)));
    let probe=textureSampleLevel(frame,sam,pixel(uv),0.);
    let fehler=abs(probe.a-t*y);
    let passt=1.-smoothstep(.41,2.3+.33*t*y,fehler);
    let deckung=innen*smoothstep(-.07,.15,probe.a)*mix(.28,.72,passt);
    let gewicht=(1.-k)*deckung;
    k+=gewicht;sum+=probe.rgb*gewicht;
    t=mix(t,clamp(probe.a/y,.24,72.),.75);
 }
 let nah=min(1.,1.-smoothstep(.21,.76,y));
 return dachSpiegel(p,r,grund)*(1.-nah*k)+sum*nah;
}
@fragment fn water(o:SoilOut)->@location(0) vec4f{
 let delta=o.p-C.eye.xyz;let d=length(delta);let dir=delta/d;
 let t=C.eye.w;let p=kanon(o.p.xz);

 var feld=flussfeld(p,t,d);
 if(abs(p.y)>374.){
   let wechsel=.5*smoothstep(374.,384.,abs(p.y));
   let zweites=flussfeld(p-vec2f(0.,sign(p.y)*768.),t,d);
   feld.linie=mix(feld.linie,zweites.linie,wechsel);
   feld.punkt=mix(feld.punkt,zweites.punkt,wechsel);
 }
 var slope=feld.linie.xy;
 let band=feld.linie.z;
 let bow=feld.linie.w;
 let suds=feld.punkt.y;
 var sprudel=0.;
 if(C.wellen[0].w>0.){
   for(var j=0;j<3;j++){
     let w=C.wellen[j];
     let dp=o.p.xz-w.xy+vec2f(.0,.13*w.z);
     let radial=length(dp);
     let phase=radial-(.014+1.23*w.z)*(.53+.47*w.w);
     let ridge=(1.-smoothstep(.0,.163+w.z*.16,abs(phase)));
     let power=w.w*ridge*(1.-smoothstep(.062,2.52,w.z));
     slope+=dp/max(.002,radial)*sin(phase*(61.-9.*w.z))*.16*power;
     sprudel+=power*max(0.,microRing(dp))*exp(-w.z*3.48);
   }
 }
 let n=normalize(vec3f(slope.x,1.,slope.y));
 let v=clamp(-dot(n,dir),.001,1.);
 let f=.037+.963*pow(1.-v,4.87);
 let r=reflect(dir,n);
 let uv=o.pos.xy/C.ctl.zw;
 let base=textureLoad(frame,vec2i(o.pos.xy),0);
 if(einzel && C.dir.w>0. && abs(base.a)>=8.){return base;}
 let path=clamp(-base.w/max(.092,-dir.y),0.,3.4);
 let bent=textureSampleLevel(frame,sam,pixel(uv+slope*vec2f(.32,.43)*min(1.3,path)/(.55+.16*d)),0.);
 let under=select(bent,base,bent.a>.002);
 let depth=clamp(-under.w/max(.085,-dir.y),0.,4.);
 let vis=shadow(o.p,vec3f(0.,1.,0.));

 let caustic=feld.punkt.x*vis;
 let absorption=exp(-vec3f(3.46,1.65,1.89)*depth*select(1.,.26,tauchend));
 let scatter=mix(vec3f(.006,.026,.026),vec3f(.018,.096,.073),.19+.44*band+.32*vis)*(.565+.77*vis+.171*bow);
 let substrate=under.rgb*vec3f(.796,.945,.815)*(.9+.52*vis+caustic);
 let body=mix(haze(scatter,o.p),substrate,absorption);
 let reflected=textureSampleLevel(mirror,sam,pixel(uv+slope*vec2f(.31,.52)*smoothstep(.025,.51,path)/(1.+d*.015)),0.).rgb;
 let approx=mix(vec3f(.022,.061,.052),luft(r),smoothstep(.021,.76,r.y));
 var source=reflected;
 if(C.dir.w<0.){
   var fern=approx;
   if(C.eye.y<91.){
     let steigt=smoothstep(42.,91.,C.eye.y);
     fern=mix(kurzSpiegel(o.p,r,approx),approx,steigt);
   }
   source=mix(reflected,fern,-C.dir.w);
 }
 let reflection=source*vec3f(.911,.998,1.)/(1.+source*.33);
 let glint=pow(max(0.,dot(r,C.sun.xyz)),1536.)*vis;
 let spark=3.6*pow(max(0.,dot(r,C.sun.xyz)),188.)*vis;
 let edge=1.-smoothstep(.01,.11,path);
 let color=mix(body,reflection,min(.98,f+.157*(1.-v)+.052)*select(1.,.43,tauchend))+(glint*11.+spark*.15)*vec3f(1.,.876,.55);
 let col=mix(mix(color,base.rgb,.68*edge),vec3f(.451,.526,.492)*(.66+vis),min(1.,suds+sprudel));
 return vec4f(mix(col,flussFern(o.p),smoothstep(149.,299.,length(delta.xz))),1.);
}
@group(1) @binding(8) var frame:texture_2d<f32>;
@group(1) @binding(9) var zImage:texture_depth_2d;
@group(1) @binding(10) var old:texture_2d<f32>;
@group(1) @binding(11) var mist:texture_2d<f32>;
fn pixel(uv:vec2f)->vec2f{return clamp(uv,vec2f(.001),vec2f(.999));}
// Point pairs in opposite directions appreciate the local cover of the sky.
fn contact(uv:vec2f,p:vec3f,phase:f32)->f32{
 let d=distance(C.eye.xyz,p);if(d>34.){return 1.;}
 let scale=clamp(.24/d,.0037,.091);
 let va=normalize(C.eye.xyz-p);
 var occ=0.;
 for(var i=0;i<6;i++){
  let a=(f32(i)+phase)*.5235988;
  let step=vec2f(cos(a)*C.ctl.w/C.ctl.z,sin(a))*scale*(.071+.884*pow(fract(f32(i)*.613+.29*phase),2.));
  var level=0.;
  for(var j=-1;j<2;j+=2){
    let u=pixel(uv+step*f32(j));
    let coord=vec2i(u*C.ctl.zw);
    let sz=textureLoad(zImage,coord,0);
    let here=at((vec2f(coord)+.5)/C.ctl.zw,sz);
    let h=here-p;
    let r=length(h);
    level+=(dot(h,va)/max(.002,r))*(1.-smoothstep(.07,.62,r));
  }
  occ+=clamp(level-.097,0.,1.24);
 }
 return 1.-min(.46,occ*.191)*(1.-smoothstep(8.,34.,d));
}
@fragment fn scatter(o:Screen)->@location(0) vec4f{
 // The AO runs on a third of the resolution.
 // its neighbours must go through the respective pixel centers, including
 // if the width or height of the image are not exactly divisible by three.
 let coord=vec2i(o.uv*C.ctl.zw);
 let mitte=(vec2f(coord)+.5)/C.ctl.zw;
 let depth=textureLoad(zImage,coord,0);
 let delta=at(mitte,depth)-C.eye.xyz;
 let dir=normalize(delta);
 let m=min(41.,length(delta));let phase=noise(o.pos.xy+C.ctl.y);
 let halo=pow(max(dot(dir,C.sun.xyz),0.),4.);
 var ray=0.;
 for(var i=0;i<select(14,8,kompakt);i++){
   let d=(f32(i)+phase)*m/select(14.,8.,kompakt);
   let p=C.eye.xyz+dir*d;
   let a=(C.sunNear*vec4f(p,1)).xyz;
   let k=textureSampleCompareLevel(sh1,cmp,a.xy*vec2f(.5,-.5)+.5,a.z);
   ray+=k*(1.-smoothstep(5.,21.,p.y))*(1.-d*.012);
 }
 return vec4f(vec3f(1.,.823,.485)*(ray*select(1.,1.75,kompakt)*m*(.000081+.00065*halo)),contact(mitte,C.eye.xyz+delta,phase));
}
@fragment fn taa(o:Screen)->@location(0) vec4f{
 let z=textureLoad(zImage,vec2i(o.pos.xy),0);
 let world=at(o.uv,z);
 let v=C.prev*vec4f(world-C.eye.xyz,1.);
 let uv=v.xy/v.w*vec2f(.5,-.5)+.5;
 let basisfarbe=textureLoad(frame,vec2i(o.pos.xy),0);
 let center=basisfarbe.rgb;
 let veil=textureSample(mist,sam,pixel(o.uv));let fog=veil.rgb;
 let past=textureSample(old,sam,pixel(uv));
 var lo=center;var hi=center;
 for(var j=0;j<4;j++){
  let step=array<vec2i,4>(vec2i(-1,0),vec2i(1,0),vec2i(0,-1),vec2i(0,1));
  let a=textureLoad(frame,vec2i(o.pos.xy)+step[j],0).rgb;
  lo=min(lo,a);hi=max(hi,a);
 }
 let good=all(uv>=vec2f(.002))&&all(uv<=vec2f(.998))&&v.w>0.&&C.ctl.y>0.;
 let t=select(0.,mix(.77,.21,smoothstep(.013,.1,abs(past.a-v.w)/max(.4,v.w))),good);
 // The wings move independently of the camera. Their outlines
 // should not leave an old spring position in the case of a slip.
 let result=mix(center*veil.a+fog,clamp(past.rgb,lo*veil.a+fog-.012,hi*veil.a+fog+.012),select(t,min(t,.18),basisfarbe.a==2.));
 return vec4f(result,select(distance(C.eye.xyz,world),dot(world-C.eye.xyz,C.dir.xyz),highFlight||einzel));
}
// The colour remains smoothed over time. The identification is from the
// current, deep-tested fragment, also in leaf gaps and on the shore.
@group(1) @binding(12) var finalBild:texture_2d<f32>;
@group(1) @binding(13) var kennung:texture_2d<f32>;
@group(1) @binding(14) var dunstwald:texture_2d<f32>;
// No position in the plane and no time in the projection.
// A constant ray of sight keeps every tree in the same place,
// also after a tile change or an entire crossing of the valley.
const schichten=array<f32,16>(709.,779.,859.,951.,1059.,1183.,1336.,1525.,1754.,2045.,2416.,2898.,3516.,4310.,5320.,6640.);
fn panorama(xy:vec2f,vorn:vec4f)->vec3f{
 let grenze=weite();
 if(C.panorama.w<.5||C.eye.y<6.||vorn.a<.379*grenze){return vorn.rgb;}
 let ndc=vec2f(2.*xy.x-1.,1.-2.*xy.y)-C.panorama.xy;
 let r=normalize((C.inv*vec4f(ndc,.5,1.)).xyz);
 let l=max(.00001,length(r.xz));
 let steigung=r.y/l;
 if(steigung>.153||steigung<-.294){return vorn.rgb;}
 let xz=vorn.a*l/max(.1,dot(r,C.dir.xyz));
 let sichtbar=smoothstep(.68*grenze,.911*grenze,xz)*smoothstep(6.,35.,C.eye.y);
 if(sichtbar<=.0){return vorn.rgb;}
 let az=atan2(r.x,-r.z)/TAU;
 let auge=C.eye.y;
 let front=clamp((auge-22.)/709.,.041,.213);
 let nah=1.-smoothstep(.836*front,1.19*front,-steigung);
 let licht=pow(max(0.,dot(r,C.sun.xyz)),5.);
 var sum=vec3f(0.);
 var deckung=0.;
 for(var i=0u;i<16u;i++){
   let d=schichten[i];
   let h=auge+steigung*d;
   let oben=86.+.0315*d;
   if(h>=oben-1.){continue;}
   let v=clamp((oben-h)/(oben+19.),.026,.974);
   let a=textureSampleLevel(dunstwald,sam,vec2f(az,(f32(i)+v)/16.),C.panorama.z);
   if(a.a<.001){continue;}
   let farbe=a.rgb/max(a.a,.04);
   let weit=.62*smoothstep(681.,3540.,d)+.38*smoothstep(1450.,6820.,d);
   let dunst=mix(vec3f(.052,.098,.125),vec3f(.145,.228,.260),weit)+vec3f(.167,.129,.072)*licht;
   let albedo=farbe*farbe*vec3f(.38,.477,.438)+vec3f(.011,.013,.008);
   let w=(1.-deckung)*a.a;
   let ton=dunst+albedo*(.669-.497*weit);
   sum+=ton*w;
   deckung+=w;
   if(deckung>.998){break;}
 }
 let hinten=sum+vorn.rgb*(1.-deckung);
 return mix(vorn.rgb,hinten,sichtbar*nah);
}
@fragment fn grade(o:Screen)->@location(0) vec4f{
 let xy=o.uv;
 let probe=textureLoad(finalBild,vec2i(o.pos.xy),0);
 var col=probe.rgb;
 var glow=vec3f(0);
 for(var j=0;j<select(6,3,kompakt);j++){
  let a=f32(j)*TAU/select(6.,3.,kompakt);
  let v=vec2f(cos(a),sin(a));
  glow+=max(vec3f(0),textureSample(finalBild,sam,pixel(xy+v*vec2f(.003,.005))).rgb-.43);
  glow+=max(vec3f(0),textureSample(finalBild,sam,pixel(xy+v*vec2f(.008,.014))).rgb-.59)*.66;
 }
 col+=glow*select(.0076,.0152,kompakt);
 let pix=vec2i(o.pos.xy);
 let blur=(textureLoad(finalBild,pix+vec2i(1,0),0).rgb+textureLoad(finalBild,pix-vec2i(1,0),0).rgb+textureLoad(finalBild,pix+vec2i(0,1),0).rgb+textureLoad(finalBild,pix-vec2i(0,1),0).rgb)*.25;
 col+=clamp((col-blur)*.29,-.026*vec3f(1),.027*vec3f(1));
 col=panorama(xy,vec4f(col,probe.a));
 let k=length((xy-.5)*vec2f(1.,.88));
 col*=C.ctl.x*(1.-.44*k*k);
 let a=max(vec3f(.0001),col);
 var res=clamp(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),vec3f(0.),vec3f(1.));
 res=mix(res,vec3f(dot(res,vec3f(.26,.64,.10))),.134);
 res=pow(res,vec3f(.466))*.99+vec3f(.004,.012,.014);
 let grain=(noise(o.pos.xy+C.ctl.y)-.5)*.011;
 var bild=res+grain;
 if(C.dir.w>0.){
   let id=textureLoad(kennung,pix,0).a;
   let gruppe=floor(.5*C.dir.w);
   let alpha=C.dir.w-2.*gruppe;
   if(abs(id)>=8. && (gruppe==0. || (id>0.)==(gruppe==1.))){
     let stufe=u32(abs(id))%8u;
     bild=mix(bild,stufen[stufe],alpha);
   }
 }
 return vec4f(bild,1.);
}
`;
  var nA = `
@group(0) @binding(0) var farbe: texture_2d<f32>;
@group(0) @binding(1) var richtung: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> blocks: array<vec4u>;
var<private> c:array<vec4f,16>;
var<private> n:array<vec4f,16>;

// BC4. The bigger end is first, then there are eight entries.
// One BC5 block contains two independent BC4 blocks.
fn kanal(k:u32, unten:vec4f, oben:vec4f)->vec2u {
 let a=u32(oben[k]);
 let b=u32(unten[k]);
 var low=a|(b<<8u);
 var high=0u;
 let schritt=7.0/max(1.0,oben[k]-unten[k]);
 for(var i=0u;i<16u;i++){
  let t=u32(round((oben[k]-n[i][k])*schritt));
  let j=select(select(t+1u,1u,t==7u),0u,t==0u);
  let p=16u+i*3u;
  if(p<32u){low=low|(j<<p);}
  if(p>=32u){high=high|(j<<(p-32u));}
  else if(p==31u){high=high|(j>>1u);}
 }
 return vec2u(low,high);
}
// BC7 mode 6. One P-bit per endpoint, 16 interpolated RGBA tones.
// The first Texel has only three index bits. Is its fourth bit
// the two end points and the index direction are swapped.
fn endpunkt(x:vec4f)->vec4u {
 let a=clamp(x,vec4f(0),vec4f(255));
 let e=clamp(round(a*.5),vec4f(0),vec4f(127))*2.;
 let o=clamp(round((a-1.)*.5),vec4f(0),vec4f(127))*2.+1.;
 return vec4u(select(e,o,dot(a-e,a-e)>dot(a-o,a-o)));
}
fn rgb(start:vec4f, ende:vec4f)->vec4u {
 var a=start;
 var b=ende;
 // Smallest squares on the combination of the two colors.
 let v=b-a;
 let inv=1.0/max(dot(v,v),.001);
 var xx=0.; var xy=0.; var yy=0.;
 var links=vec4f(0); var rechts=vec4f(0);
 for(var i=0u;i<16u;i++){
  let t=round(clamp(dot(c[i]-a,v)*inv,0.,1.)*15.)*(1./15.);
  let r=1.-t;
  xx+=r*r; xy+=t*r; yy+=t*t;
  links+=r*c[i]; rechts+=t*c[i];
 }
 let det=xx*yy-xy*xy;
 if(det>.0001){
  a=(links*yy-rechts*xy)/det;
  b=(rechts*xx-links*xy)/det;
 }
 var p=endpunkt(a);
 var q=endpunkt(b);
 let da=c[0]-vec4f(p);let db=c[0]-vec4f(q);
 if(dot(da,da)>dot(db,db)){let alt=p;p=q;q=alt;}
 let z=vec4f(q)-vec4f(p);
 let s=15./max(.001,dot(z,z));
 let rot=(p.r>>1u)|((q.r>>1u)<<7u);
 let gruen=(p.g>>1u)|((q.g>>1u)<<7u);
 let blau=(p.b>>1u)|((q.b>>1u)<<7u);
 let alpha=(p.a>>1u)|((q.a>>1u)<<7u);
 let x=64u|(rot<<7u)|(gruen<<21u);
 let y=(gruen>>11u)|(blau<<3u)|(alpha<<17u)|((p.r&1u)<<31u);
 var u=(q.r&1u)|(min(7u,u32(round(max(0.,dot(c[0]-vec4f(p),z)*s))))<<1u);
 var w=0u;
 for(var i=1u;i<16u;i++){
  let j=u32(round(clamp(dot(c[i]-vec4f(p),z)*s,0.,15.)));
  if(i<8u){u=u|(j<<(i*4u));}
  else{w=w|(j<<((i-8u)*4u));}
 }
 return vec4u(x,y,u,w);
}
@compute @workgroup_size(8,8,1)
fn packen(@builtin(global_invocation_id) id:vec3u){
 let dim=textureDimensions(farbe,0).x/4u;
 if(id.x>=dim||id.y>=dim){return;}
 let zeile=(dim+15u)&0xfffffff0u;
 let index=id.y*zeile+id.x;
 let offset=zeile*dim;
 var a=vec4f(255);var b=vec4f(0);
 var lo=vec4f(255);var hi=vec4f(0);
 for(var i=0u;i<16u;i++){
  let p=vec2i(id.xy*4u+vec2u(i%4u,i/4u));
  let f=textureLoad(farbe,p,0);
  let t=textureLoad(richtung,p,0);
  c[i]=f*255.;
  n[i]=round(clamp(t+(1.-f.a)*.5,vec4f(0),vec4f(1))*255.);
  a=min(a,c[i]); b=max(b,c[i]);
  lo=min(lo,n[i]);hi=max(hi,n[i]);
 }
 blocks[index]=rgb(a,b);
 blocks[index+offset]=vec4u(kanal(0u,lo,hi),kanal(1u,lo,hi));
 blocks[index+offset*2u]=vec4u(kanal(2u,lo,hi),kanal(3u,lo,hi));
}`;
  var { abs: ar, min: Ar, max: Gn, sin: Jl, cos: Yo, hypot: fo, sqrt: ql, tan: Po, PI: sA, log2: mr } = Math, Se = (...e) => new L(...e), cl = (e, t) => new se().lookAt(e, t, Se(0, 1, 0)).setPosition(e).invert(), re = () => new se(), op = (e) => Uint8Array.fromBase64 ? Uint8Array.fromBase64(e) : Uint8Array.from(atob(e), (t) => t.charCodeAt(0));
  function rA(e) {
    let t = op(e), i = new Blob([t]);
    return t.buffer.transfer?.(0), i;
  }
  var hl = async (e) => ArrayBuffer.isView(e) ? e : new Uint8Array(await new Response(rA(e).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), Rp = (e) => createImageBitmap(typeof e == "string" ? rA(e.slice(e.indexOf(",") + 1)) : ArrayBuffer.isView(e) ? new Blob([e]) : e, { premultiplyAlpha: "none", colorSpaceConversion: "none" }), xe = (e, t = 0, i = 1) => Gn(t, Ar(e, i)), gi = (e, t, i) => {
    let n = xe((i - e) / (t - e));
    return n * n * (3 - 2 * n);
  };
  async function oA(e, t) {
    let { daten: i, arten: n, wald: s, sonne: r, netz: o, profil: R, shaderNetz: l, pflanze: I, aussen: a, ordne: m, imNahfeld: A, kontakte: q, feld: V, status: c = () => {
    }, flug: J = null, solo: p = null } = t, u, y, k, Z = false, C = () => {
      Z || (Z = true, y?.unconfigure(), u?.destroy());
    };
    try {
      let st = function(Q) {
        let D = X.get(Q);
        return D || (D = Q.createView(), X.set(Q, D)), D;
      }, ai = function(Q, D, H, b = [], v = [Hi], it = 1) {
        let at = u.createPipelineLayout({ bindGroupLayouts: [wt, ...H] });
        return u.createRenderPipelineAsync({ label: D, layout: at, vertex: { module: Tt, entryPoint: Q, buffers: b }, fragment: { module: Tt, entryPoint: D, targets: v.map((_) => ({ format: _ })) }, primitive: { topology: "triangle-list" }, ...it ? { depthStencil: { format: "depth24plus", depthWriteEnabled: it === 1, depthCompare: it === 3 ? "always" : it === 2 ? "less-equal" : "less" } } : {} });
      }, oe = function(Q, D) {
        for (let H = 0; H < D.depthOrArrayLayers; H++) for (let b = 1; b < D.mipLevelCount; b++) {
          let v = Q.beginRenderPass({ colorAttachments: [Cs(Ks(D, b, H))] });
          v.setPipeline(na), v.setBindGroup(0, tt(PA, [Ks(D, b - 1, H), ti])), v.draw(3), v.end();
        }
      }, Wr = function(Q, D, H = 0) {
        N.writeTexture({ texture: Q, origin: [0, 0, H] }, D, { bytesPerRow: 4 * Q.width }, [Q.width, Q.height]);
      }, _A = function(Q) {
        if (ii?.px === Q) return;
        if (ii) {
          for (let v of ii.targets) v.destroy();
          ii.z.destroy(), ii.tmp?.destroy();
        }
        let D = Q * 12, H = D / 4, b = [0, 1].map(() => x(D, D, "rgba8unorm", 4));
        ii = { px: Q, targets: b, z: x(D, D, "depth24plus"), tmp: K ? Y(Math.ceil(H / 16) * 256 * H * 3, w.STORAGE | w.COPY_SRC) : null };
      }, la = function(Q) {
        return u.createTexture({ dimension: "3d", size: [Q, Q, Q], format: "r8unorm", usage: B.COPY_DST | B.TEXTURE_BINDING });
      }, HR = function(Q, D, H, b, v = 0, it = null) {
        let at = Po(H * 0.5), _ = at * b, Ot = fo(_, 1), Bt = fo(at, 1), zt = 0, ei = 0, yt = 0, Ut = 0, Si = 0, ui = 0, Ft = 0, Jt = 0, Kt = 0, Pt = 0, Ci = 0, xi = 0, ze = 0, _n = 0, Bs = 0, Le = 0, Os = 0, Ct = 0, ts = 317 + (J ? gi(25, 295, Math.abs(Q.y)) : 0) * 466, Zn = Gn(ts, 362 + 522 * gi(8, 124, ar(Q.y))), XR = (145 + 0.96 * ar(Q.y)) ** 2, xs = !v && J && it ? aJ(Q, D, it, _, at, Ot, Bt, Zn + 48) : null, Xr = Math.atan(Math.tan(H * 0.5) * fo(1, b)), $r = Yo(Xr), Ds = Jl(Xr), Hs = [], Qn = [0, 0, 0, 0, 0, 0];
        for (let mt of n) {
          let je = function(xt, Ji, to, Fs, ct) {
            let Ni = dn[xt], Dt = Ni.data, vt = Ni.anz++ * 12;
            vt >= Dt.length && (Dt = new Float32Array(Dt.length * 2), Dt.set(Ni.data), Ni.data = Dt), Dt[vt++] = Zi, Dt[vt++] = Ji.y, Dt[vt++] = pt, Dt[vt++] = Ji.size, Dt[vt++] = Ji.c, Dt[vt++] = Ji.s, Dt[vt++] = Ji.farbe, Dt[vt++] = Ji.erde, Dt[vt++] = to, Dt[vt++] = Fs, Dt[vt++] = ct, Dt[vt++] = v ? 1 : Ji.sicht;
          };
          if (!v && (ma() && mt.unten || Ai.keineRosen && mt.schwimmt) || v === 3 && !mt.bo) continue;
          let dn = Ja[mt.index], jt = OR * (DR && mt.krone ? xe((mt.levels[4][0] / 13500) ** DR, 0.62, 1.52) : 1), Ti = jt * (1 - xR), Ei = jt * (1 + xR);
          for (let xt of dn) xt.anz = xt.vorne = 0;
          let Zi, pt, kn = mt.bo && xs, _r = kn ? null : v || !mt.unten ? mt.group : A(mt, Q, IJ);
          for (let xt = 0; xt < (kn ? xs.length : 1); xt++) {
            let Ji = kn ? xs[xt] : null, to = Ji ? Ji.liste[mt.index] : _r;
            for (let Fs = 0; Fs < to.length; Fs++) {
              let ct = to[Fs];
              Zi = Ji ? ct.x + Ji.x : v ? ct.x : di(ct.x, Q.x), pt = Ji ? ct.z + Ji.z : v ? ct.z : di(ct.z, Q.z);
              let Ni = Zi - Q.x, Dt = ct.y + ct.h * 0.45 - Q.y, vt = pt - Q.z, Fi = ct.h * 0.61 + ct.r * 0.59, io = Ni * Ni + Dt * Dt + vt * vt;
              if (v) {
                if (!mt.bo && (v === 4 || mt.h < 1.46)) continue;
                let Qi = v === 4 ? ct.x : ct.x - (ct.y + ct.h * 0.5) * E.x / E.y, le = v === 4 ? ct.z : ct.z - (ct.y + ct.h * 0.5) * E.z / E.y, ue = Math.abs(Qi) + Fi + 3 > 384 ? -Math.sign(Qi) * 768 : 0, Ys = Math.abs(le) + Fi + 3 > 384 ? -Math.sign(le) * 768 : 0;
                je(4, ct, 0, 0, 0), ue && (Zi += ue, je(4, ct, 0, 0, 0), Zi -= ue), Ys && (pt += Ys, je(4, ct, 0, 0, 0), ue && (Zi += ue, je(4, ct, 0, 0, 0)));
                continue;
              }
              let eo = mt.bo ? Zn + Fi : mt.unten ? 1 / 0 : 356;
              if ((mt.bo ? Ni * Ni + vt * vt : io) > eo * eo) continue;
              let is = ql(io), be = Ni * D.x + Dt * D.y + vt * D.z;
              if (!p && io > Fi * Fi && (be < -Fi || be < $r * ql(io - Fi * Fi) - Ds * Fi)) continue;
              let $R = false;
              if (J && it) {
                let Qi = ar(Ni * it[0] + Dt * it[4] + vt * it[8]), le = ar(Ni * it[1] + Dt * it[5] + vt * it[9]);
                if (Qi > _ * be + Ot * Fi || le > at * be + Bt * Fi) continue;
                $R = be > 0 && Qi <= _ * be && le <= at * be, mt.bo && $R && (ct.rand ? Ut++ : yt++);
              }
              ze++, ct.sicht = p || mt.bo || mt.unten ? 1 : 1 - gi(eo * 0.78, eo, is);
              let Qa = mt.fern * Gn(0.78, ct.size), Ie = ql(Ni * Ni + vt * vt + Gn(0, ar(Dt) - ct.h * 0.45) ** 2) / Qa;
              Aa && Ie < 42 && (Ie = mt.istBaum ?? mt.bo ? Am(Ie, Q, ct, mt.nahform, Zi, pt) : am(Ie, Qa));
              let Xe = Ie < 7.2 ? 0 : Ie < 15 ? 1 : Ie < 25 ? 2 : Ie < 38 ? 3 : 4, _t = gi(42, 60.4, Ie);
              if (_t > 0 && mt.krone && OR > 0 && is < (ts + Fi) * 0.78) {
                let Qi = -Dt / is, ue = 1 - gi(0.65, 0.96, -D.y) * (1 - gi(0.57, 0.93, Qi)), Ys = WR ? (0.22 + 0.78 * gi(4, 23, Q.y - ct.y)) * ue * (1 - 0.46 * gi(0.81, 0.99, Qi)) : 0, da = 1 + WR * Ys, _R = da * bm(mt.krone, ct, Ni, Dt, vt, be, it, xr, (_t < 1 ? 0.2 * Ti : Ti) / da, _, at, Ys);
                if (_R > 0.2 * Ti) {
                  let pJ = _t < 1 ? gi(42 + 7.5 * gi(0.2 * Ti, 0.56 * Ti, _R), 60.4, Ie) : 1, VJ = Ar(pJ, 1 - gi(Ti, Ei, _R)), ka = Xm(_t, VJ, ts + Fi, is);
                  ka < _t && (ui++, _t = ka);
                }
              }
              if (mt.unten && _t >= 1) {
                ze--;
                continue;
              }
              if (mt.unten && Kt++, mt.schwimmt && (Jt++, _t = 0), ua && mt.bo && !ct.rand && (_t = 0), p && (p.fest != null && (_t = p.fest === 5 ? 1 : 0, Xe = Ar(4, p.fest)), p.stufe = _t === 1 ? 5 : Xe, p.fernanteil = _t, p.gleiten = 0), mt.bo && (_t > 0 && _t < 1 && Ft++, ct.rand ? Os++ : (_n++, _t > 0 && Bs++, _t >= 1 && (Le++, $R && Si++), Ct += (_t < 1 ? mt.levels[Xe][0] / 3 : 0) + (_t > 0 ? Ke / 3 : 0))), _t < 1) {
                let Qi = Xe === 4 ? 0 : gi([2.6, 7.2, 15, 25][Xe], [7.2, 15, 25, 38][Xe], Ie);
                p && (p.fest != null && (Qi = p.mix ?? 0), p.gleiten = Qi), je(Xe, ct, Qi, 1 - (1 - _t) * ct.sicht, Xe);
              }
              if (_t > 0 && !mt.unten) {
                let Qi = Gn(ct.r * 2, ct.h) * xr / Gn(1e-3, is), le = mt.fein && Qi > mt.fein * Xs && !Ai.nurAtlas;
                if (le && zt++, is > 320 && ei++, je(le ? 6 : 5, ct, le ? Ke === 6 ? 1 + Qi : -Qi : +(Ke === 6), _t, xe(mr(mt.px / Qi) - 0.38, 0, 3)), xi++, Ji && Ji.d <= XR) {
                  let ue = dn[le ? 6 : 5];
                  ue.vorne = ue.anz;
                }
              }
            }
          }
          for (let xt of dn) if (xt.anz) {
            if (mt.bo && (Qn[xt.l] += xt.anz), xt.anz * 12 > xt.data.length || 12 * (Pt + xt.anz) > Or.length) throw Error("Visibility buffer full · " + mt.id + " · " + xt.l);
            xt.start = Pt, Or.set(xt.data.subarray(0, xt.anz * 12), Pt * 12), Pt += xt.anz, Hs.push(xt), Ci += xt.anz * (xt.l === 5 ? Ke / 3 : mt.levels[xt.l][0] / 3);
          }
        }
        return N.writeBuffer(BR, 0, Or, 0, Pt * 12), { batches: Hs, rosen: Jt, fein: zt, weite: ei, unten3D: Kt, gehalten: ui, gleit: Ft, total: Ci, fern: xi, anzahl: ze, levels: Qn, kern: _n, doppel: Bs, pur: Le, randN: Os, kernTri: Ct, imBild: yt, rahmen: Ut, rein: Si };
      }, Dr = function(Q, D, H, b = false, v = 0, it = 1, at = null, _ = 0) {
        Q.setBindGroup(0, D.group), b || Q.setBindGroup(2, Vn);
        for (let Ot = v; Ot <= (b ? 0 : it); Ot++) {
          Q.setPipeline(b ? DA : Ot ? at ? yR : UR : ys), at && Q.setBindGroup(3, at), Q.setVertexBuffer(1 - Ot, BR);
          let Bt = false;
          for (let zt of H) {
            let { l: ei, a: yt, anz: Ut, start: Si } = zt;
            if (ei === 5 == !!Ot && !(Ot && _ && (_ === 1 ? Ut = zt.vorne : (Ut -= zt.vorne, Si += zt.vorne), !Ut))) {
              if (Q.setBindGroup(1, yt.grp), Ot) {
                let ui = zt.fein && D !== Gs;
                ui !== Bt && (Bt = ui, Q.setPipeline(Bt ? at ? ia : ta : at ? yR : UR)), Q.draw(Ke, Ut, 0, Si);
                continue;
              }
              Q.setVertexBuffer(0, yt.geo, 0, yt.base), Q.setIndexBuffer(yt.geo, "uint32", yt.base), Q.drawIndexed(yt.levels[ei][0], Ut, yt.levels[ei][1], 0, Si);
            }
          }
        }
      }, AJ = function(Q, D) {
        for (let v of ca) v.destroy();
        e.width = Q, e.height = D;
        function H(v = Hi, it = 1) {
          return x(Math.ceil(Q / it), Math.ceil(D / it), v);
        }
        let b = (v = 1) => x(Math.ceil(Q / v), Math.ceil(D / v), "depth24plus", 1, 1, B.RENDER_ATTACHMENT | B.TEXTURE_BINDING | B.COPY_SRC);
        te = x(Q, D, Hi, 1, 1, B.RENDER_ATTACHMENT | B.TEXTURE_BINDING | B.COPY_SRC), Yr = H(), En = b(), fr = H(Hi, 2), Pr = b(2), vr = H(Hi, 3), Ns = H("depth24plus"), Ws = H("depth24plus", 2), Xn?.resize(En, Pr, [ye, Gs]), FR = tt(gr, [Ns], 2), YR = tt(gr, [Ws], 2), ws = [H(), H()], ca = [Ns, Ws, te, Yr, En, fr, Pr, vr, ...ws], ha = tt(Ii, [fr, Yr], 7), fR = tt(hn, [te, En], 8), pa = ws.map((v) => tt(jr, [te, En, v, vr], 8)), Va = ws.map((v) => tt(Us, [v, te, zR], 12)), Te = null, $n = 0, Ce = 0;
      }, cJ = function(Q, D, H = 0, b = true) {
        Sa !== Q.cut && (Ce = 0, Te = null, Sa = Q.cut);
        let v = e.width, it = e.height, at = v / it, { y: _, yaw: Ot, pitch: Bt } = Q, zt = Q.probeX ?? ut(Q.x), ei = Q.probeZ ?? ut(Q.z), yt = Q.x - zt, Ut = Q.z - ei;
        Te && (PR !== yt || vR !== Ut) && Te.multiply(re().makeTranslation(yt - PR, 0, Ut - vR)), PR = yt, vR = Ut;
        let Si = { ...Q, x: zt, z: ei, ara: Q.ara ? { ...Q.ara, x: Q.ara.x - yt, z: Q.ara.z - Ut } : null }, ui = Se(zt, _, ei), Ft = Se(Jl(Ot) * Yo(Bt), Jl(Bt), -Yo(Ot) * Yo(Bt)), Jt = Q.near ?? 0.075, Kt = Q.far ?? 1536, Pt = (Q.fov || 62) * sA / 180, Ci = Jt * Po(Pt * 0.5);
        xr = it / (2 * Po(Pt * 0.5));
        let xi = re().makePerspective(-Ci * at, Ci * at, Ci, -Ci, Jt, Kt, zn), [ze, _n] = JJ[Ce % 8];
        xi.elements[8] = (ze - 0.5) * 1.6 / v, xi.elements[9] = (_n - 0.5) * 1.6 / it, gs[0] = xi.elements[8], gs[1] = xi.elements[9], gs[2] = xe(mr(8192 / (sA * it * xi.elements[5])) - 0.521, 0, 2), gs[3] = Ai.ohnePanorama ? 0 : 1;
        let Bs = Q.view ? re().fromArray(Q.view) : J || p ? re().makeRotationZ(-(Q.bank || 0)).multiply(re().makeRotationX(-Bt)).multiply(re().makeRotationY(Ot)).multiply(re().makeTranslation(-zt, -_, -ei)) : cl(ui, ui.clone().add(Ft)), Le = xi.multiply(Bs), Os = (Q.exp || 1) * (0.99 + 0.72 * (1 - gi(2, 20, Q.agl ?? _)));
        Ke = Ai.acht ? 24 : 6, Xn?.config(xr, Ke, Ai);
        let Ct = HR(ui, Ft, Pt, at, 0, Bs.elements), Re = u.createCommandEncoder(), ts = 0, Zn = Math.abs(zt) < 354 && _ > 0 && Bt < Math.atan(Math.hypot(at, 1) * Po(Pt * 0.5)) + 0.07, XR = Q.spareSpiegel ? 1 : 0, xs = xe(D - Za, 0, 0.082);
        LR = xe(LR + xs * (XR ? 3.1 : -2.1)), Za = D;
        let Xr = Ai.hoherSpiegel ? gi(22, 44, _) : gi(16, 30, _), $r = z || Ai.ohneSpiegel ? 1 : Ai.immerSpiegel ? 0 : Gn(Xr, gi(46, 97, Math.abs(zt)), LR), Ds = Zn && $r < 1;
        if (Lr) {
          let jt = Si.ara ?? { x: zt, y: _, z: ei }, Ti = Se(jt.x, jt.y, jt.z);
          h.makeOrthographic(-0.83, 0.83, 0.83, -0.83, 0.1, 142, zn).multiply(cl(Ti.clone().addScaledVector(E, 2), Ti)), Ln(Ms, h);
          let Ei = Re.beginRenderPass({ colorAttachments: [], depthStencilAttachment: Ts(GR) });
          Lr.schatten(Ei, Si, Ms), Ei.end();
        }
        MR(ye, Le, ui, D, Te || Le, Le, v, it, Os, Ce, Ft, wR || -$r, Q);
        function Hs(jt, Ti, Ei, Zi = false) {
          let pt = Re.beginRenderPass({ colorAttachments: [Cs(st(Ti))], depthStencilAttachment: Ts(Ei) });
          pt.setBindGroup(0, jt.group), pt.setBindGroup(2, Vn);
          let je = !p && un && NR && Ct.fern > 1300 && !Ai.eineMaske, kn = !p && un && NR && Ct.levels[4] + Ct.levels[3] > 0;
          function _r() {
            return pt.end(), Re.copyTextureToTexture({ texture: Ei }, { texture: Zi ? Ws : Ns }, [Ei.width, Ei.height]), pt = Re.beginRenderPass({ colorAttachments: [{ view: st(Ti), loadOp: "load", storeOp: "store" }], depthStencilAttachment: { view: st(Ei), depthLoadOp: "load", depthStoreOp: "store" } }), Zi ? YR : FR;
          }
          kn && Dr(pt, jt, Ct.batches, false, 0, 0);
          let xt = kn ? _r() : null;
          if (Dr(pt, jt, Ct.batches, false, kn ? 1 : 0, 1, xt, je ? 1 : 0), je) {
            let Ji = _r();
            Dr(pt, jt, Ct.batches, false, 1, 1, Ji, 2);
          }
          Ai.ohneBoden || (pt.setPipeline(Mr), pt.setBindGroup(1, XA), pt.setVertexBuffer(0, wr), pt.setIndexBuffer(Br, "uint32"), ts += qo(pt, ui, Ft, Pt, at, Zi ? 1 : 0)), Xn && !ma() && !Ai.ohneFernkraut && (pt.end(), Xn.scanView(Re, Ei, Zi, Ai.offen), un && !Ai.offen && Re.copyTextureToTexture({ texture: Ei }, { texture: Zi ? Ws : Ns }, [Ei.width, Ei.height]), pt = Re.beginRenderPass({ colorAttachments: [{ view: st(Ti), loadOp: "load", storeOp: "store" }], depthStencilAttachment: { view: st(Ei), depthLoadOp: "load", depthStoreOp: "store" } }), pt.setBindGroup(0, jt.group), pt.setBindGroup(2, Vn), un && !Ai.offen && pt.setBindGroup(3, Zi ? YR : FR), Xn.paint(pt, un && !Ai.offen ? yR : UR, un && !Ai.offen ? ia : ta)), Lr && Ea && Q.ara && Q.sek != null && (Zi || !Q.ego) && Lr(pt, Si, jt), pt.setPipeline(dR), pt.setBindGroup(1, ZR), pt.draw(3), qJ(pt, Si, jt), pt.end();
        }
        if (Ds) {
          let jt = Le.clone().scale(Se(1, -1, 1));
          MR(Gs, jt, Se(zt, -_, ei), D, jt, jt, v, it, Os, Ce, Ft), Hs(Gs, fr, Pr, true);
        }
        Hs(ye, te, En);
        function Qn(jt, Ti, Ei, Zi = false) {
          let pt = Re.beginRenderPass({ colorAttachments: [Cs(Ti === _l ? jt.createView() : st(jt))] });
          pt.setPipeline(Ti), pt.setBindGroup(0, ye.group), pt.setBindGroup(1, Ei), Zi && pt.setBindGroup(2, Vn), pt.draw(3), pt.end();
        }
        if (Zn) {
          Qn(Yr, fA, fR);
          let jt = Re.beginRenderPass({ colorAttachments: [{ view: st(te), loadOp: "load", storeOp: "store" }], depthStencilAttachment: { view: st(En), depthLoadOp: "load", depthStoreOp: "store" } });
          jt.setPipeline(kR), jt.setBindGroup(0, ye.group), jt.setBindGroup(1, ha), jt.setBindGroup(2, Vn), jt.setIndexBuffer(mJ, "uint16"), jt.drawIndexed(Fr), jt.end();
        }
        Qn(vr, FA, fR, true), Qn(ws[1 - $n], YA, pa[$n]), $n = 1 - $n;
        let mt = y.getCurrentTexture();
        Qn(mt, _l, Va[$n]), N.submit([Re.finish()]), Ce++, Te = Le;
        let dn = ts;
        return { fein: Ct.fein, weite: Ct.weite, rosen: Ct.rosen, unten3D: Ct.unten3D, ecken: Ke, gehalten: Ct.gehalten, gleit: Ct.gleit, imBild: Ct.imBild, rahmen: Ct.rahmen, rein: Ct.rein, kern: Ct.kern, doppel: Ct.doppel, pur: Ct.pur, randN: Ct.randN, kernTri: Ct.kernTri, tri: Ct.total, levels: Ct.levels, extra: H > 0 ? Ct.total + dn / 3 + (Zn ? Fr / 3 : 0) : 0, fern: Ct.fern, n: Ct.anzahl, draws: Ct.batches.length, full: (Ds ? 2 : 1) * Ct.total + dn / 3 + (Zn ? Fr / 3 : 0), mirror: Ds };
      }, E = Se(...r).normalize(), U = (Q, D, H, b = false) => {
        let v = Se(Q, p ? n[0].h * 0.47 : 8, D);
        return re().makeOrthographic(-H, H, H, -H, 1, b ? 1801 : 480, zn).multiply(cl(v.clone().addScaledVector(E, b ? 901 : 230), v));
      }, S = re().set(2 / 768, -2 / 768 * E.x / E.y, 0, 0, 0, 2 / 768 * E.z / E.y, -2 / 768, 0, 0, -1 / 160, 0, 0.8, 0, 0, 0, 1), h = re();
      if (!navigator.gpu) throw Error("WebGPU unavailable. Use Chrome or Edge with hardware acceleration enabled.");
      let d = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!d) throw Error("No WebGPU adapter available.");
      let K = d.features.has("texture-compression-bc") && t.kompression !== false && !new URLSearchParams(location.search).has("rgba"), G = d.info || {}, T = new URLSearchParams(location.search), z = T.has("spar") || !T.has("voll") && G.vendor === "intel", W = z ? 4096 : 8192;
      u = await d.requestDevice({ requiredFeatures: K ? ["texture-compression-bc"] : [] });
      let N = u.queue, O = (Q) => {
        Z || k || (k = String(Q), p || t.fehlermeldung?.(k), c(0, "Graphics error · " + k.slice(0, 480)), t.fehler?.(k), console.error(k));
      };
      u.addEventListener("uncapturederror", (Q) => O(Q.error.message)), u.lost.then((Q) => {
        Q.reason !== "destroyed" && O("WebGPU " + Q.message);
      }), y = e.getContext("webgpu");
      let M = navigator.gpu.getPreferredCanvasFormat();
      y.configure({ device: u, format: M, alphaMode: "opaque", usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
      let w = GPUBufferUsage, B = GPUTextureUsage, x = (Q, D, H = "rgba8unorm", b = 1, v = 1, it = B.RENDER_ATTACHMENT | B.TEXTURE_BINDING | B.COPY_DST) => u.createTexture({ size: { width: Q, height: D, depthOrArrayLayers: v }, format: H, mipLevelCount: b, usage: it }), Y = (Q, D) => {
        let H = u.createBuffer({ size: Q.byteLength || Q, usage: D | w.COPY_DST });
        return Q.byteLength && N.writeBuffer(H, 0, Q), H;
      }, X = /* @__PURE__ */ new WeakMap(), tt = (Q, D, H = 0) => u.createBindGroup({ layout: Q, entries: D.map((b, v) => ({ binding: H + v, resource: b instanceof GPUBuffer ? { buffer: b } : b instanceof GPUTexture ? st(b) : b })) }), It = async (Q) => {
        let D = u.createShaderModule({ code: Q }), H = (await D.getCompilationInfo()).messages.filter((b) => b.type === "error");
        if (H.length) throw Error(H.map((b) => b.lineNum + " " + b.message).join(`
`).slice(0, 1050));
        return D;
      }, Tt = await It($m + `
` + Al + `
` + Jm + `
` + lm + `
` + l + `
` + _m + `
` + tA + `
` + eA + `
` + iA + `
const kompakt:bool=` + z + "; const packedBC:bool=" + K + "; const highFlight:bool=" + !!J + "; const einzel:bool=" + !!p + "; const tauchend:bool=" + !!p?.tauchend + ";"), ti = u.createSampler({ addressModeU: "repeat", addressModeV: "repeat", minFilter: "linear", magFilter: "linear", mipmapFilter: "linear" }), ft = u.createSampler({ addressModeU: "repeat", addressModeV: "repeat", compare: "less-equal", minFilter: "linear", magFilter: "linear" }), dt = (Q, D = 0) => u.createBindGroupLayout({ entries: Q.map((H, b) => ({ binding: b + D, visibility: H === "u" || H === "p" || H === "s" ? 3 : H === "h" ? 1 : 2, ...H === "b" ? { buffer: { type: "read-only-storage" } } : H === "u" ? { buffer: {} } : H === "s" || H === "c" ? { sampler: { type: H === "c" ? "comparison" : "filtering" } } : { texture: { sampleType: H === "h" ? "unfilterable-float" : H === "d" ? "depth" : "float", viewDimension: H === "a" ? "2d-array" : H === "v" ? "3d" : "2d" } } })) }), wt = dt(["u", "s", "a", "f", "h", "f", "f", "p"]), Et = dt(["u", "f", "f", "f", "f", "f", "f", "v", "b", "b"]), kt = dt(["d", "d", "c", "d"]), ke = dt(["v"], 15), Vi = u.createTexture({ dimension: "3d", size: [192, 192, 36], format: "rg8unorm", usage: B.COPY_DST | B.TEXTURE_BINDING });
      N.writeTexture({ texture: Vi }, $a, { bytesPerRow: 384, rowsPerImage: 192 }, [192, 192, 36]);
      let ZR = tt(ke, [Vi], 15), Ii = dt(["f", "f"], 7), hn = dt(["f", "d"], 8), jr = dt(["f", "d", "f", "f"], 8), Us = dt(["f", "f", "f"], 12), _i = dt([]), Gr = u.createBindGroupLayout({ entries: [0, 1].map((Q) => ({ binding: Q, visibility: 1, buffer: { type: "read-only-storage" } })) }), Yn = { arrayStride: 32, attributes: ["float32x3", "float32x3", "float32x2"].map((Q, D) => ({ format: Q, shaderLocation: D, offset: 12 * D })) }, fn = { arrayStride: 60, attributes: ["float32x3", "snorm8x4", "unorm8x4", "float32x2", "float32x3", "snorm8x4", "unorm8x4", "float32x2", "unorm8x4"].map((Q, D) => ({ format: Q, shaderLocation: D, offset: [0, 12, 16, 20, 28, 40, 44, 48, 56][D] })) }, Ue = { arrayStride: 48, stepMode: "instance", attributes: [0, 1, 2].map((Q) => ({ format: "float32x4", offset: Q * 16, shaderLocation: Q + 9 })) }, Hi = "rgba16float", QR = await ai("earth", "earthShadow", [], [Yn], []), [ys, Mr, dR, kR, DA, HA, FA, YA, _l, fA] = await Promise.all([ai("plant", "treeColor", [Et, kt], [fn, Ue]), ai("earth", "earthColor", [_i, kt], [Yn]), ai("screen", "air", [ke], [], [Hi], 2), ai("river", "water", [Ii, kt]), ai("plant", "depthOnly", [Et], [fn, Ue], []), ai("capture", "copyImage", [Et], [fn], ["rgba8unorm", "rgba8unorm"]), ai("screen", "scatter", [hn, kt], [], [Hi], 0), ai("screen", "taa", [jr], [], [Hi], 0), ai("screen", "grade", [Us], [], [M], 0), ai("screen", "bedCopy", [hn], [], [Hi], 0)]), gr = dt(["d"], 2), UR = await ai("farReady", "farLit", [Et, kt], [Ue]), yR = await ai("farReady", "farHidden", [Et, kt, gr], [Ue]), ta = await ai("farReady", "fineLit", [Et, kt], [Ue]), ia = await ai("farReady", "fineHidden", [Et, kt, gr], [Ue]), ea = await It(`
 @group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var s:sampler;
 struct F{@builtin(position) pos:vec4f,@location(0) uv:vec2f}
 @vertex fn v(@builtin(vertex_index) n:u32)->F{let uv=vec2f(f32((n<<1u)&2u),f32(n&2u));return F(vec4f(uv*vec2f(2,-2)+vec2f(-1,1),0,1),uv);}
 @fragment fn f(v:F)->@location(0) vec4f{return textureSample(a,s,v.uv);}`), na = u.createRenderPipeline({ layout: "auto", vertex: { module: ea, entryPoint: "v" }, fragment: { module: ea, entryPoint: "f", targets: [{ format: "rgba8unorm" }] } }), PA = na.getBindGroupLayout(0), Ks = (Q, D = 0, H = 0) => Q.createView({ dimension: "2d", baseMipLevel: D, mipLevelCount: 1, baseArrayLayer: H, arrayLayerCount: 1 }), Cs = (Q) => ({ view: Q, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }), Ts = (Q) => ({ view: st(Q), depthLoadOp: "clear", depthClearValue: 1, depthStoreOp: "store" }), Nr = t.kachel ?? 1024, KR = x(Nr, Nr, "rgba8unorm", Math.log2(Nr), 11), CR = x(256, 256, "rgba8unorm", 7);
      async function Pn(Q, D, H = 0, b = false, v = null) {
        let it = await Rp(D);
        v && v(it), N.copyExternalImageToTexture({ source: it }, { texture: Q, origin: [0, 0, H], premultipliedAlpha: b }, [it.width, it.height]), it.close();
      }
      c(0.02, "Lighting and forest floor");
      let zs = await i("boden");
      for (let [Q, D] of zs.bilder.entries()) await Pn(KR, D, Q);
      Wr(CR, await hl(zs.moos));
      let TR = x(3200, 3200, "rgba8unorm", 10);
      await Pn(TR, _a);
      let zR = x(8192, 1536, "rgba8unorm", 3);
      await Pn(zR, tm, 0, true);
      let js = u.createCommandEncoder();
      oe(js, KR), oe(js, CR), oe(js, TR), oe(js, zR), N.submit([js.finish()]), I();
      let [sa, vA] = o(z), ve = R(sa), ra = x(ve.w, ve.h, "r32float", 1, 1, B.TEXTURE_BINDING | B.COPY_DST);
      N.writeTexture({ texture: ra }, ve.data, { bytesPerRow: 4 * ve.w }, [ve.w, ve.h]);
      let oa = x(64, 64, "r8unorm", 1, 1, B.TEXTURE_BINDING | B.COPY_DST);
      N.writeTexture({ texture: oa }, Im(), { bytesPerRow: 64 }, [64, 64]);
      let pn = x(3072, 3072, "rgba8unorm", 10), vn = () => {
        let Q = Y(464, w.UNIFORM);
        return { u: Q, group: tt(wt, [Q, ti, KR, CR, ra, oa, TR, pn]) };
      }, ye = vn(), Gs = vn(), jR = vn(), LA = vn(), $p = vn(), Ra = x(W, W, "depth24plus"), GR = x(512, 512, "depth24plus"), bA = GR, Ms = vn(), Vn = tt(kt, [Ra, GR, ft, bA]), XA = tt(_i, []), $A = new Float32Array(116), gs = new Float32Array(4), MR = (Q, D, H, b, v, it, at, _, Ot, Bt, zt, ei = 0, yt = null) => {
        let Ut = $A;
        if (Ut.fill(0, 96), Ut.set(gs, 108), yt?.ara && !yt.ego && yt.y < 64) {
          let Ft = yt.ara, Jt = Ft.x - yt.x, Kt = Ft.y - yt.y, Pt = Ft.z - yt.z, Ci = fo(Jt, Kt, Pt);
          Ci > 0.35 && Ci < 5.4 && Ut.set([Jt / Ci, Kt / Ci, Pt / Ci, Ci], 112);
        }
        let Si = re().makeTranslation(H.x, H.y, H.z), ui = D.clone().multiply(Si);
        if (Ut.set(ui.elements), Ut.set(ui.clone().invert().elements, 16), Ut.set(S.elements, 32), Ut.set(h.elements, 48), Ut.set(v.clone().multiply(Si).elements, 64), Ut.set([H.x, H.y, H.z, b, E.x, E.y, E.z, Q === Gs ? 1 : 0, Ot, Bt, at, _, zt.x, zt.y, zt.z, ei], 80), yt?.wellen?.length) for (let Ft = 0; Ft < yt.wellen.length; Ft++) {
          let Jt = yt.wellen[Ft], Kt = yt.sek - Jt.zeit;
          Kt < 2.63 && Ut.set([di(Jt.x, H.x), di(Jt.z, H.z), Kt, Jt.staerke], 96 + 4 * Ft);
        }
        N.writeBuffer(Q.u, 0, Ut);
      }, Ln = (Q, D) => MR(Q, D, Se(0, 0, 0), 0, D, D, 1, 1, 1, 0, E);
      Ln(Ms, U(0, -26, 713, true)), Ln(ye, S), Ln(jR, S), Ln(LA, h);
      let wr = Y(sa, w.VERTEX | w.STORAGE), Br = Y(vA, w.INDEX | w.STORAGE), _p = tt(Gr, [wr, Br]), Ia = K ? await u.createComputePipelineAsync({ layout: "auto", compute: { module: await It(nA), entryPoint: "packen" } }) : null, ii, bn = x(1, 1);
      Wr(bn, new Uint8Array([128, 121, 96, 255]));
      let tJ = la(1), gR = 0, aa = 0;
      async function iJ(Q) {
        let D = await i(Q.id), H = await hl(D.mesh);
        Q.bo && (Q.krone = Lm(Q, H), Q.nahform = mm(Q, H)), Q.geo = Y(H, w.VERTEX | w.INDEX | w.STORAGE), Q.raw = tt(Gr, [Q.geo, Q.geo]), Q.base = Q.count * 60;
        let b = Q.bo ? la(48) : tJ, v = x(Q.w, Q.w, "rgba8unorm", Ar(10, 1 + Math.floor(mr(Q.w))));
        await Pn(v, D.leaf, 0, true, (Jt) => {
          Q.bo && N.writeTexture({ texture: b }, Rm(Q, H, Jt), { bytesPerRow: 48, rowsPerImage: 48 }, [48, 48, 48]);
          let Kt = new OffscreenCanvas(512, 512), Pt = Kt.getContext("2d", { willReadFrequently: true });
          Pt.imageSmoothingQuality = "high", Pt.drawImage(Jt, 0, 0, 512, 512), Pa(Q, H, Pt.getImageData(0, 0, 512, 512));
        });
        let it = u.createCommandEncoder();
        oe(it, v);
        let at = bn, _ = bn;
        if (D.klassisch) {
          let Jt = Nr;
          at = x(Jt, Jt, "rgba8unorm", mr(Jt)), _ = x(Jt, Jt, "rgba8unorm", mr(Jt)), await Pn(at, zs.bilder[9]), await Pn(_, zs.bilder[10]), oe(it, at), oe(it, _);
        } else if (D.bark) {
          let Jt = await hl(D.bark), Kt = Q.texel, Pt = 4 * Kt * Kt;
          at = x(Kt, Kt, "rgba8unorm", Math.log2(Kt)), _ = x(Kt, Kt, "rgba8unorm", Math.log2(Kt)), Wr(at, Jt.subarray(0, Pt)), Wr(_, Jt.subarray(Pt)), oe(it, at), oe(it, _), typeof D.bark == "string" && Jt.buffer.transfer?.(0);
        }
        let Ot = Q.rad < 6 ? 192 : Q.rad > 11 ? 320 : 256, Bt = Q.bo ? K ? Ot : 160 : K ? 128 : 96;
        _A(Bt), Q.px = Bt;
        let zt = Bt * 12;
        Q.fein = nm(Q);
        let ei = Q.fein ? sm(Q, H) : null, yt = ei ? Y(ei, w.STORAGE) : Q.geo;
        aa += ei?.byteLength ?? 0;
        let Ut = qm(Q, H, Bt);
        typeof D.mesh == "string" && H.buffer.transfer?.(0), Ut[Ut.length - 2] = Q.fein, Ut[Ut.length - 1] = Q.fein * Xs;
        let Si = Y(Ut, w.UNIFORM), ui = K ? ["bc7-rgba-unorm", "bc5-rg-unorm", "bc5-rg-unorm"].map((Jt) => x(zt, zt, Jt, 4, 1, B.TEXTURE_BINDING | B.COPY_DST)) : [...ii.targets, ii.targets[1]];
        Q.grp = tt(Et, [Si, v, at, _, ...ui, b, yt, Q.geo]);
        let Ft = it.beginRenderPass({ colorAttachments: ii.targets.map((Jt) => Cs(Ks(Jt))), depthStencilAttachment: Ts(ii.z) });
        Ft.setPipeline(HA), Ft.setBindGroup(0, ye.group), Ft.setBindGroup(1, K ? Q.grp : tt(Et, [Si, v, at, _, bn, bn, bn, b, yt, Q.geo])), Ft.setVertexBuffer(0, Q.geo, 0, Q.base), Ft.setIndexBuffer(Q.geo, "uint32", Q.base), Ft.drawIndexed(Q.levels[4][0], 144, Q.levels[4][1]), Ft.end();
        for (let Jt of ii.targets) oe(it, Jt);
        if (K) for (let Jt = 0; Jt < 4; Jt++) {
          let Kt = zt >> Jt, Pt = Math.ceil(Kt / 64) * 256, Ci = tt(Ia.getBindGroupLayout(0), [...ii.targets.map((ze) => Ks(ze, Jt)), ii.tmp]), xi = it.beginComputePass();
          xi.setPipeline(Ia), xi.setBindGroup(0, Ci), xi.dispatchWorkgroups(Math.ceil(Kt / 32), Math.ceil(Kt / 32)), xi.end(), ui.forEach((ze, _n) => it.copyBufferToTexture({ buffer: ii.tmp, bytesPerRow: Pt, offset: _n * Pt * Kt / 4 }, { texture: ze, mipLevel: Jt }, [Kt, Kt])), gR += Kt * Kt * 3;
        }
        else gR += zt * zt * 8 * 1.328125;
        if (N.submit([it.finish()]), await N.onSubmittedWorkDone(), K || (ii.z.destroy(), ii = null), k) throw Error(k);
      }
      for (let Q of n) c(0.07 + Q.index / n.length * 0.81, "Plants and impostors · " + (Q.index + 1) + " / " + n.length), await iJ(Q);
      if (ii) {
        ii.z.destroy(), ii.tmp.destroy();
        for (let Q of ii.targets) Q.destroy();
        ii = null;
      }
      zs = null, c(0.9, "Canopy shadows");
      let eJ = s.length, nJ = n.filter((Q) => Q.bo).reduce((Q, D) => Q + D.group.length, 0), sJ = n.map((Q) => [Q.id, Q.group.length]), rJ = 0, oJ = 0;
      ve.verankern(s, n);
      let RJ = q?.(n, s), IJ = [];
      for (let Q of n) Q.unten = !p && !Q.bo && !Q.schwimmt, Q.unten && m(Q);
      let Xn = p ? null : await om({ d: u, q: N, arten: n, shader: It, buf: Y, bind: tt, kompakt: z }), Ai = {}, Ke = 6, ma = () => Ai.keinKlein, lJ = Math.max(5e4, Math.floor(s.length * 0.53)), NR = hs[3], Aa = !!p || !!J?.verbunden, WR = p || J?.verbunden ? 1 : 0, wR = 0, Or = new Float32Array(lJ * 24), BR = Y(Or.byteLength, w.VERTEX), [OR, xR, DR] = hs, aJ = Ga(n), Ja = n.map((Q) => Array.from({ length: Q.fein && !Q.unten ? 7 : 6 }, (D, H) => ({ l: Ar(5, H), fein: H === 6, a: Q, start: 0, anz: 0, data: new Float32Array(12 * (H === 4 ? Math.ceil(Q.group.length * 1.48) + 30 : H >= 5 && Q.bo ? Q.group.length * 2 : 128)) }))), xr = 900;
      {
        let Q = HR(Se(0, 0, 0), E, 1, 1, 1), D = u.createCommandEncoder(), H = D.beginRenderPass({ colorAttachments: [], depthStencilAttachment: Ts(Ra) });
        if (H.setPipeline(QR), H.setBindGroup(0, jR.group), H.setVertexBuffer(0, wr), H.setIndexBuffer(Br, "uint32"), qo(H, null, null, 0, 0, 2), Dr(H, jR, Q.batches, true), H.end(), N.submit([D.finish()]), await N.onSubmittedWorkDone(), k) throw Error(k);
      }
      {
        let [Q, D] = await Promise.all([ai("plant", "atlasWald", [Et, kt], [fn, Ue], ["rgba8unorm"]), ai("earth", "atlasBoden", [], [Yn], ["rgba8unorm"])]), H = HR(Se(0, 0, 0), E, 1, 1, 4), b = x(pn.width, pn.height, "rgba8unorm", 1, 1, B.RENDER_ATTACHMENT | B.COPY_SRC), v = x(pn.width, pn.height, "depth24plus", 1, 1, B.RENDER_ATTACHMENT), it = re().set(2 / 768, 0, 0, 0, 0, 0, -2 / 768, 0, 0, -1 / 115, 0, 0.94, 0, 0, 0, 1);
        Ln(Ms, it);
        let at = u.createCommandEncoder(), _ = at.beginRenderPass({ colorAttachments: [Cs(Ks(b))], depthStencilAttachment: Ts(v) });
        _.setPipeline(D), _.setBindGroup(0, Ms.group), _.setVertexBuffer(0, wr), _.setIndexBuffer(Br, "uint32"), qo(_, null, null, 0, 0, 2), _.setPipeline(Q), _.setBindGroup(2, Vn), _.setVertexBuffer(1, BR);
        for (let { l: Ot, a: Bt, anz: zt, start: ei } of H.batches) _.setBindGroup(1, Bt.grp), _.setVertexBuffer(0, Bt.geo, 0, Bt.base), _.setIndexBuffer(Bt.geo, "uint32", Bt.base), _.drawIndexed(Bt.levels[Ot][0], zt, Bt.levels[Ot][1], 0, ei);
        _.end(), at.copyTextureToTexture({ texture: b }, { texture: pn }, [b.width, b.height]), oe(at, pn), N.submit([at.finish()]), b.destroy(), v.destroy();
      }
      let Hr = z ? 36 : 72, qa = z ? 320 : 640, Fr = Hr * qa * 6, Sn = new Uint16Array(Fr);
      for (let Q = 0, D = 0; Q < qa; Q++) for (let H = 0; H < Hr; H++) {
        let b = H + Q * (Hr + 1), v = b + Hr + 1;
        Sn[D++] = b, Sn[D++] = b + 1, Sn[D++] = v, Sn[D++] = b + 1, Sn[D++] = v + 1, Sn[D++] = v;
      }
      let mJ = Y(Sn, w.INDEX), Ns, Ws, FR, YR, un = true, ca = [], te, Yr, En, fr, Pr, ws, vr, ha, fR, pa, Va, $n = 0, Ce = 0, Te = null, JJ = [[0.5, 1 / 3], [0.25, 2 / 3], [0.75, 1 / 9], [0.125, 4 / 9], [0.625, 7 / 9], [0.375, 2 / 9], [0.875, 5 / 9], [0.063, 8 / 9]], Lr = J?.tier ? await J.tier({ d: u, q: N, global: wt, main: ye, shader: It, hdr: Hi, schatten: Al, shadow: kt, shadowsGroup: Vn }) : null, qJ = await em({ d: u, q: N, global: wt, main: ye, shader: It, hdr: Hi });
      for (let Q of n) if (Q.unten) {
        let D = Ja[Q.index][4];
        D.data.length > 12 * 512 && (D.data.buffer.transfer?.(0), D.data = new Float32Array(12 * 512));
      }
      let Sa = -9, ua = false, Ea = true, PR = 0, vR = 0, LR = 0, Za = -1, br = u.createBuffer({ size: 8, usage: w.MAP_READ | w.COPY_DST }), bR = false;
      async function hJ(Q, D) {
        if (!(bR || !wR)) {
          bR = true;
          try {
            let H = xe(Math.floor(Q * te.width), 0, te.width - 1), b = xe(Math.floor(D * te.height), 0, te.height - 1), v = u.createCommandEncoder();
            v.copyTextureToBuffer({ texture: te, origin: [H, b, 0] }, { buffer: br }, [1, 1, 1]), N.submit([v.finish()]), await br.mapAsync(GPUMapMode.READ);
            let it = new Uint16Array(br.getMappedRange())[3];
            br.unmap();
            let at = (1024 + (it & 1023)) * 2 ** ((it >> 10 & 31) - 25);
            if (at < 8) return null;
            let _ = n[(at >> 3) - 1], Ot = at & 7;
            return !_ || Ot > 5 ? null : { id: _.id, baum: _.istBaum ?? ho(_.id), art: _.name || co[_.id]?.[1] || _.id, nr: co[_.id]?.[0], stufe: Ot, dreiecke: Ot === 5 ? Ke / 3 : _.levels[Ot][0] / 3 };
          } finally {
            bR = false;
          }
        }
      }
      return { draw: cJ, resize: AJ, dispose: C, counts: Xn?.counts, nachbarn: RJ, feld: V, grund: ve.hoehe, probe: hJ, ebene: (Q = 0, D = 0) => {
        wR = D > 0 ? 2 * Q + xe(D) : 0;
      }, qualitaet: (Q = true, D = 1) => {
        Aa = Q, WR = D, Te = null, Ce = 0;
      }, filter: (Q) => {
        Ai = Q || {};
      }, schwelle: (Q = hs[0], D = hs[1], H = hs[2], b = Q > 0, v = true) => {
        un = v, NR = b, OR = Q, xR = D, DR = H, Te = null, Ce = 0;
      }, modus: (Q = false, D = true) => {
        ua = Q, Ea = D, Te = null, Ce = 0;
      }, done: () => N.onSubmittedWorkDone(), meta: { kompakt: z, bytesKontur: aa, kontur: n.map((Q) => Q.fein), zellen: n.map((Q) => Q.px), vendor: G.vendor, arch: G.architecture, adapter: G.description, bc: K, bytesAtlas: gR, bytesFeld: 48 ** 3 * n.filter((Q) => Q.bo).length, trees: nJ, arten: sJ, pflanzen: eJ, rand: rJ, extraWald: oJ, gesamt: s.length, rosen: n.find((Q) => Q.schwimmt)?.group.length ?? 0, bestand: n.map((Q) => [Q.id, Q.group.length]) } };
    } catch (E) {
      throw C(), E;
    }
  }
  var { cos: Gt, sin: ot, abs: LU, PI: si, min: hr, max: cr, hypot: RA, sqrt: Ip, floor: lp, ceil: ap, exp: bU, pow: XU, round: vo } = Math, De = [0.834, 0.086, 0.049], Jr = [0.973, 0.141, 0.064], IA = [0.89, 0.108, 0.038], ps = [0.503, 0.032, 0.066], mp = [0.986, 0.634, 0.065], Lo = [0.019, 0.464, 0.757], He = [0.028, 0.23, 0.601], qr = [0.025, 0.104, 0.286], Ap = [0.941, 0.824, 0.664], Jp = [0.067, 0.057, 0.061];
  var lA = [0.311, 0.286, 0.274], qp = [0.113, 0.095, 0.092], wi = (e, t) => [e[0] * t, e[1] * t, e[2] * t], mi = (e, t, i) => [nt(e[0], t[0], i), nt(e[1], t[1], i), nt(e[2], t[2], i)];
  function Vs(e, t) {
    let i = F(t) * (e.length - 1), n = hr(e.length - 2, lp(i)), s = i - n, r = e[cr(0, n - 1)], o = e[n], R = e[n + 1], l = e[hr(n + 2, e.length - 1)];
    return o.map((I, a) => I + 0.5 * s * (R[a] - r[a] + s * (2 * r[a] - 5 * I + 4 * R[a] - l[a] + s * (3 * (I - R[a]) + l[a] - r[a]))));
  }
  function aA(e = true) {
    let t = [], i = [], n = [], s = Cn(19483), r = (J, p, u, y, k, Z) => {
      let C = k[p * Z] - k[J * Z], E = k[p * Z + 1] - k[J * Z + 1], U = k[p * Z + 2] - k[J * Z + 2], S = k[y * Z] - k[u * Z], h = k[y * Z + 1] - k[u * Z + 1], d = k[y * Z + 2] - k[u * Z + 2], K = E * d - U * h, G = U * S - C * d, T = C * h - E * S, z = RA(K, G, T);
      return z < 1e-14 ? [0, 1, 0] : [K / z, G / z, T / z];
    };
    function o(J, p, u, y, k = 0, Z = false) {
      let C = t.length / 11, E = s();
      e || (J = cr(Z ? 7 : 2, vo(J * 0.61)), p = cr(2, vo(p * 0.58)));
      let U = J + 1;
      for (let S = 0; S <= p; S++) for (let h = 0; h <= J; h++) {
        let [d, K, G, T, z = k, W = E, N = null] = y(h / J, S / p, E);
        if (t.push(d, K, G, u, ...T, h / J, S / p, z, W), n.push(...N || [d, K, G], 0, 0, 0, 0, 0, 0), !h || !S) continue;
        let O = C + S * U + h;
        i.push(O - U - 1, O - U, O, O - U - 1, O, O - 1);
      }
      for (let S = 0; S <= p; S++) for (let h = 0; h <= J; h++) {
        let d = C + S * U + h, K = d + (S ? S === p ? -1 : 0 : 1) * U, G = K - (h ? 1 : Z ? 1 - J : 0), T = K + (h < J ? 1 : Z ? 1 - J : 0), z = d - (S ? U : 0), W = d + (S < p ? U : 0), N = r(G, T, z, W, t, 11), O = u >= 1 && u < 3 ? r(G, T, z, W, n, 9) : N;
        for (let M = 0; M < 3; M++) n[d * 9 + 3 + M] = N[M], n[d * 9 + 6 + M] = O[M];
      }
    }
    function R(J, p, u, y, k, Z, C, E = 0, U = 20, S = 0, h = 0) {
      o(U, ap(U * 0.57), S, (d, K) => {
        let G = qt * d, T = (K - 0.5) * si, z = y * Gt(G) * Gt(T), W = Z * ot(G) * Gt(T), N = k * ot(T);
        return [J + z, p + N + W * E, u + W, wi(C, 0.92 + 0.08 * ot(T))];
      }, h, true);
    }
    let l = [[0.141, 0.036, 2e-3, 1e-3], [0.117, 0.027, 0.049, 0.048], [0.077, 9e-3, 0.071, 0.074], [0.031, -4e-3, 0.079, 0.087], [-0.022, -7e-3, 0.077, 0.081], [-0.077, -4e-3, 0.066, 0.063], [-0.117, 4e-3, 0.055, 0.048], [-0.163, 6e-3, 0.043, 0.036], [-0.206, 7e-3, 0.029, 0.022], [-0.226, 8e-3, 3e-3, 3e-3]], I = [[0.181, 0.05, 0.01, 0.01], [0.148, 0.048, 0.045, 0.052], [0.12, 0.039, 0.056, 0.063], [0.091, 0.028, 0.061, 0.067], [0.067, 0.021, 0.063, 0.065], [0.031, 0.014, 0.042, 0.044]], a = (J, p, u, y = 0) => {
      let [k, Z, C, E] = Vs(J, u), U = Gt(p);
      return [(C + y) * ot(p) * (1 - 0.041 * U), Z + (E + y) * U, k];
    };
    for (let [J, p, u, y] of [[0, l, 18, 33], [10, I, 8, 27]]) {
      let k = (Z, C) => {
        let E = mi(De, Jr, 0.67 * (0.6 + 0.4 * Gt(Z)) * (1 - g(0.1, 0.82, C)));
        return J === 10 ? E : mi(mi(E, ps, 0.32 * g(0.44, 0.8, C)), Lo, g(0.535, 0.72, C) * g(-0.41, 0.2, Gt(Z)));
      };
      o(46, 27, J, (Z, C) => [...a(p, qt * Z, C), wi(k(qt * Z, C), 0.675)], 0, true);
      for (let Z = 0; Z < u; Z++) {
        let C = (Z + 0.26) / u, E = vo(y * hr(1, Vs(p, C)[2] / 0.056 + 0.14));
        for (let U = 0; U < E; U++) {
          let S = qt * (U + 0.48 * (Z % 2) + 0.18 * (s() - 0.5)) / E;
          if (J === 0 && C < 0.22 && Gt(S) > 0.26 || J === 10 && C > 0.67 && Gt(S) < 0.46) continue;
          let h = qt / E, d = C - 0.017 * s(), K = (1.68 + 0.46 * s()) / u, G = 0.945 + 0.111 * s(), T = 0.35 * ot(S) + 0.21 * s() - 0.102;
          o(4, 5, J, (z, W, N) => {
            let O = z * 2 - 1, M = d + K * W, w = (0.904 + 0.119 * ot(W * si)) * (1 - 0.561 * g(0.745, 1, W)), B = S + h * (0.86 * O * w + T * W), x = 26e-5 + (189e-5 + 79e-5 * N) * ot(2.17 * W) * (0.81 + 0.19 * (1 - O * O)), Y = wi(k(B, M), G * (0.729 + 0.298 * g(0.04, 0.8, W)) * (1 - 0.089 * O * O));
            return [...a(p, B, F(M), x), Y, 1.14];
          });
        }
      }
    }
    let m = [[0.085, 0.047, 1e-3, 1e-3], [0.095, 0.053, 0.036, 0.04], [0.117, 0.057, 0.054, 0.056], [0.147, 0.059, 0.059, 0.061], [0.172, 0.057, 0.0555, 0.0565], [0.194, 0.052, 0.045, 0.048], [0.209, 0.046, 0.023, 0.029], [0.215, 0.041, 2e-3, 2e-3]];
    function A(J, p, u = 0) {
      let [y, k, Z, C] = Vs(m, p);
      return [(Z + u) * ot(J) * (1 + 0.17 * Gt(J) ** 2), k + (C + u) * Gt(J), y];
    }
    let q = (J, p) => {
      let u = (p - 0.168) / 0.044, y = (J - 0.055 - 0.141 * (p - 0.168)) / 0.0364;
      return u * u + y * y - 0.254 * u + 0.163 * u * y + 0.084 * y - 0.19 * u * y * y;
    };
    o(70, 43, 3, (J, p) => [...A(J * qt, p), wi(Jr, 0.887 + 0.11 * Gt(J * qt))], 0, true);
    for (let J = 0; J < 13; J++) {
      let p = 0.84 - (J + 0.48) / 16, u = vo(37 * hr(1, Vs(m, p)[2] / 0.047));
      for (let y = 0; y < u; y++) {
        let k = qt * (y + J % 2 * 0.5 + (s() - 0.5) * 0.136) / u, Z = 0.099 + 0.037 * s(), C = p + 0.014 * s(), [, E, U] = A(k, p);
        if (q(E, U) < 0.72 || U > 0.177 && E < 0.047) continue;
        let S = 0.938 + 0.122 * s();
        o(4, 4, 8, (h, d) => {
          let K = h * 2 - 1, G = k + qt / u * (0.848 * K * (1 - 0.853 * g(0.55, 1, d)) + 0.225 * ot(k) * d), T = F(C - Z * d), z = A(G, T), W = 189e-5 * ot(d * 2.26) * (0.98 - 0.23 * K * K) * g(0.969, 1.32, q(z[1], z[2]));
          return [...A(G, T, W - 14e-5), wi(Jr, S * (0.854 + 0.16 * d - 0.063 * K * K)), 1.22];
        });
      }
    }
    let V = [[0.18, 0.094, 0.184, 0.037, 0.021], [0.2, 0.094, 0.198, 0.032, 0.0335], [0.224, 0.09, 0.212, 0.031, 0.0343], [0.244, 0.081, 0.226, 0.036, 0.0302], [0.257, 0.064, 0.235, 0.039, 0.0241], [0.262, 0.044, 0.242, 0.031, 0.0173], [0.259, 0.023, 0.245, 0.018, 0.0101], [0.25, 4e-3, 0.244, 4e-3, 4e-3], [0.241, -6e-3, 0.2405, -6e-3, 32e-5]], c = [[0.169, 0.041, 0.165, 0.021, 0.017], [0.189, 0.043, 0.186, 4e-3, 0.028], [0.209, 0.037, 0.207, 6e-4, 0.03], [0.224, 0.035, 0.223, 7e-3, 0.0247], [0.236, 0.037, 0.233, 0.018, 0.0153], [0.24, 0.036, 0.239, 0.032, 2e-3]];
    for (let [J, p] of [[9, V], [6, c]]) o(38, 32, J, (u, y) => {
      let [k, Z, C, E, U] = Vs(p, y), S = u * qt, h = 0.5 + 0.5 * Gt(S), d = U * ot(S) * (1 - 0.068 * Gt(S)), K = nt(C, k, h), G = nt(E, Z, h), T = g(0.418, 0.257, y + 0.031 * Gt(S * 3)) * g(0.77, 0.513, h + 0.154 * y + 0.048 * Gt(4 * S)), z = J === 9 ? mi(wi(Ap, 0.766 + 0.192 * h + 0.076 * ot(y * 4.8)), [0.097, 0.071, 0.068], cr(T, g(0.66, 0.897, y))) : mi([0.052, 0.039, 0.045], [0.185, 0.151, 0.133], (1 - h) * 0.62 + 0.13 * y);
      return [d, G, K, z, 2];
    }, 2, true);
    R(0, 0.034, 0.201, 0.026, 8e-3, 0.033, [0.163, 0.041, 0.052], 0.092, 16, 6, 2);
    for (let J of [-1, 1]) {
      let k = function(S, h, d) {
        let K = h * Gt(S), G = h * ot(S) * 0.899;
        return [J * (p[0] + d - K * y - G * u), p[1] + G + u * d, p[2] + K + y * d];
      }, Z = function(S, h) {
        let d = -S - 0.106;
        return 0.016 - 0.051 * d - 0.117 * d * d - 3.54 * h * h;
      }, E = function(S, h, d) {
        let [K, G, T, z] = Vs(C, S), W = h * 1.216, N = Gt(W), O = ot(W), M = 1 - g(0.64, 1, S), B = T * (0.47 + 0.53 * M) * (1 - 0.75 * (1 - N)) + d * N, x = g(0.142, 0.239, -K), Y = g(0.212, 0.356, -K), X = F(0.5 + 0.445 * h), st = 0.049 - 0.02 * Y - (0.037 - 4e-3 * Y) * X ** 1.16 + 0.18 * d, tt = Z(K, st) + 105e-5 + (0.016 - 0.0145 * Y) * X ** 0.84 + (0.78 - 0.59 * Y) * d - 35e-4 * (1 - g(0.12, 0.436, X));
        return [J * nt(B, st, x), nt(G + (z + d) * O, tt, x), K];
      }, U = function(S, h, d, K, G, T, z, W, N, O, M, w = false) {
        let B = RA(K - S, T - d), x = -(T - d) / B, Y = (K - S) / B, [X, st, tt, It, Tt, ti] = M, ft = 0.881 + 0.197 * s(), dt = 0.214 * (s() - 0.45), wt = s() - 0.5;
        o(w ? 6 : 5, w ? 16 : 9, 1, (ke, Vi, ZR) => {
          let Ii = ke * 2 - 1, hn = w && K > 0.316, jr = 1 - (hn ? 0.53 : w ? 0.224 : 0.17) * g(hn ? 0.611 : 0.665, 1, Vi), Us = (0.789 + 0.211 * ot(Vi * si) ** 0.676) * jr, _i = Vi * (1 - (hn ? 0.069 : w ? 0.077 : 0.137) * Ii * Ii * hr(1, z / 0.031) * (0.92 + dt) + 0.027 * wt * Ii), Gr = w ? 1 + 0.154 * Ii : 1, Yn = z * Us * Gr * Ii + z * (dt + 0.14 * Vi) * ot(si * Vi), fn = nt(S, K, _i) + x * Yn, Ue = nt(d, T, _i) + Y * Yn, Hi = nt(h, G, _i) + O * 4 * _i * (1 - _i) + z * (0.119 * (1 - Ii * Ii) - Ii * (0.139 + wt * 0.086)), ai = N ? mi(W, N, g(w ? 0.62 : 0.814 + wt * 0.162, 0.995, Vi)) : W, QR = wi(ai, ft * (0.612 + 0.419 * g(0, 0.791, Vi)) * (1 - 0.112 * Ii * Ii - 0.046 * Ii)), ys = nt(X, st, _i) + (0.023 * wt + 0.061 * dt) * Vi - 6e-3 * Ii * Ii * ot(Vi * si) + 2e-3 * dt, Mr = nt(tt, It, _i) + Ii * Us * Tt + (0.089 * wt - 0.15) * ot(si * Vi) + 0.067 * wt * Vi, dR = g(0.69, 0.968, Mr) * (1 - g(0.286, 0.45, ys)), kR = ti + 22e-4 * ot(si * _i) + (125e-5 - 44e-5 * ys) * (1 - Ii * Ii) - Ii * 133e-5 - 226e-5 * (1 - _i) - (W[0] < 0.3 ? 0.023 : 7e-3) * dR;
          return [J * fn, Hi, Ue, QR, 1, ZR, E(ys, Mr, kR)];
        });
      }, p = [0.056, 0.065, 0.1688], u = 0.089, y = 0.235;
      o(40, 11, 7, (S, h) => {
        let d = qt * S, K = ot(d), G = nt(734e-5, 0.0125, h), T = 37e-5 + 95e-5 * ot(si * h) - 37e-4 * h * h, z = mi([0.276, 0.216, 0.188], [0.868, 0.749, 0.656], g(0.036, 0.58, h));
        return [...k(d, G, T + 32e-5 * K), wi(z, 0.895 + 0.114 * K), 2];
      }, 2, true), o(48, 13, 7, (S, h) => {
        let d = S * qt, K = 811e-5 * h, G = 356e-5 * Ip(cr(0.026, 1 - 0.917 * h * h));
        return [...k(d, K, G), [0.71, 0.56, 0.337], 3];
      }, 3, true), R(0.0224 * J, 0.0833, 0.205, 33e-4, 21e-4, 45e-4, [0.546, 0.368, 0.244], -0.22, 16, 3, 2), R(0.0236 * J, 0.0845, 0.206, 186e-5, 126e-5, 26e-4, Jp, -0.22, 14, 3, 2), R(0.033 * J, -0.043, -0.063, 0.021, 0.027, 0.049, ps, 0.19, 18);
      for (let S = 0; S < 4; S++) for (let h = 0; h < 8; h++) {
        let d = (h / 8 + 0.067 * (S % 2)) * qt, K = 0.837 + 0.155 * s();
        o(4, 4, 0, (G, T) => {
          let z = G * 2 - 1, W = d + 0.598 * z * (1 - 0.72 * g(0.69, 1, T)), N = (S + T * 1.76) / 5.63, O = 0.0245 + 57e-4 * ot(si * N) + 2e-3 * ot(si * T) - 0.013 * N * N;
          return [J * (0.032 + Gt(W) * O), -0.04 - 0.049 * N, -0.059 + 0.023 * N + O * ot(W) * 1.23, wi(mi(De, ps, 0.357 + N * 0.395), K * (0.84 + 0.172 * T - 0.088 * z * z)), 1.14];
        });
      }
      o(14, 22, 4, (S, h) => {
        let d = qt * S, K = 0.0119 - 51e-4 * h + 72e-5 * Gt(h * qt * 12) + 31e-4 * g(0.82, 1, h);
        return [J * (0.029 + 8e-3 * h + K * Gt(d)), -0.045 - 0.091 * h, -0.056 + 0.056 * h - 0.013 * ot(si * h) + K * ot(d), wi(lA, 0.947 + 0.153 * Gt(h * qt * 12)), h];
      }, 0, true);
      for (let S = 0; S < 4; S++) {
        let h = S < 2 ? 1 : -1, d = S % 2 * 2 - 1, K = S === 1 || S === 2 ? 0.055 : 0.044;
        o(10, 27, 5, (G, T) => {
          let z = qt * G, W = 0.87 + 0.13 * Gt(T * qt * (S === 1 ? 4 : 3)), N = (658e-5 - 286e-5 * T) * W * (1 - 0.963 * g(0.73, 1, T)) + 45e-5 * (1 - g(0.759, 0.844, T)) * ot(T * qt * 11), O = T * (1 - 0.204 * g(0.77, 1, T)), M = -0.135 + 39e-4 * ot(T * si) - 0.033 * T * T - 0.013 * g(0.77, 1, T) - 94e-4 * g(0.761, 1, T);
          return [J * (0.037 + d * O * 0.021 + N * Gt(z)), M + N * ot(z), h * K * O, T > 0.746 ? mi(qp, [0.275, 0.237, 0.19], T * 0.41) : wi(lA, W * (0.892 + 0.145 * ot(64 * T))), T, 4 * (J > 0 ? 1 : 0) + S];
        }, 0, true);
      }
      for (let S = 0; S < 5; S++) for (let h = 0; h < 6; h++) {
        let d = h / 5, K = 0.122 + S * 0.069, G = 0.843 + 0.135 * s(), T = 0.274 + 0.908 * d + 0.048 * s();
        o(5, 6, 0, (z, W) => {
          let N = 2 * z - 1, O = K + 0.148 * W - 9e-3 * N * N, M = J * (T + 0.17 * W + N * 0.206 * (1 - 0.542 * g(0.612, 1, W))), [w, B, x] = a(l, M, O, 58e-4 * g(0.04, 0.65, W) * (1 - 0.244 * N * N));
          return [w, B, x, wi(mi(De, ps, 0.21 * g(0.23, 0.49, O)), G * (0.844 + 0.21 * W - 0.077 * N * N)), 1.18];
        });
      }
      for (let S = 5; S >= 0; S--) {
        let h = S / 5, d = -0.097 - h * 0.02, K = -0.616 + 0.312 * h ** 1.78, G = [De, IA, [0.83, 0.038, 0.057], [0.72, 0.083, 0.086], Lo, He][S], T = s();
        o(6, 23, J < 0 ? 2.16 : 2, (z, W, N) => {
          let O = 2 * z - 1, M = 1 - 0.74 * g(0.836, 1, W), w = W * (1 - 0.02 * O * O), B = nt(d, K, w) + 3e-3 * T * w, x = nt(6e-3 + S * 573e-5, 92e-4 + 0.052 * h, w) + O * (0.0218 - 2e-3 * h) * (0.821 + 0.179 * ot(W * si)) * M, Y = Z(B, x) - 121e-5 * S + 92e-5 * (1 - O * O) - 44e-5 * O + 46e-5 * T, X = 47e-4 + 514e-5 * S + 13e-4 * w + O * (0.0149 - 16e-4 * h) * M, st = Z(B, X) - 118e-5 * S + 67e-5 * (1 - O * O) - 37e-5 * O + 26e-5 * T, tt = mi(G, h < 0.73 ? He : qr, g(0.807 - 0.32 * h, 0.996 - 0.14 * h, W));
          return [J * x, Y, B, wi(tt, 0.643 + 0.26 * W + 0.108 * T - 0.095 * O * O), 1, N, [J * X, st, B]];
        });
        for (let [z, W] of [[0.316, 0], [0.231, 1]]) o(5, 9, J < 0 ? 2.16 : 2, (N, O, M) => {
          let w = N * 2 - 1, B = 0.0128 * (1 - 0.615 * g(0.62, 1, O)), x = -0.098 - (z - 0.098 - h * (W ? 0.042 : 0.069)) * O + 0.0106 * w * w * O, Y = S * 632e-5 + 2e-3 + 2e-3 * O + B * w, X = Z(x, Y) + 14e-4 + 0.027 * (1 - g(0.132, 0.267, -x)) + 5e-3 * W - 45e-5 * S - 93e-5 * w + 94e-5 * (1 - w * w);
          return [J * Y, X, x, wi(mi(W ? Lo : He, He, O * 0.59), 0.804 + 0.223 * O - 0.1 * w * w), 1, M, [J * Y, X, x]];
        });
      }
      let C = [[0.071, 0.029, 0.049, 0.015], [0.049, 0.022, 0.069, 0.043], [0.024, 0.018, 0.079, 0.062], [-0.016, 0.016, 0.0795, 0.066], [-0.058, 0.014, 0.074, 0.061], [-0.099, 0.013, 0.067, 0.054], [-0.134, 0.015, 0.063, 0.049], [-0.167, 0.013, 0.056, 0.044], [-0.203, 0.011, 0.048, 0.036], [-0.248, 9e-3, 0.038, 0.024], [-0.295, 4e-3, 0.03, 0.016], [-0.344, -1e-3, 0.018, 0.011]];
      for (let S of [false, true]) o(31, 13, 1, (h, d, K) => {
        let G = 0.034 + 0.319 * h, T = 0.147 - 0.071 * h ** 4, z = S ? 1 - d : d, W = 0.067 + 0.023 * h - 0.019 * ot(h * si) - T * z, N = 0.022 + (S ? -0.016 : 0.012) * ot(si * z) ** 0.54 - 9e-3 * h - 0.014 * z, O = E(0.072 + 0.525 * h, 0.878 - 1.797 * z, S ? -0.017 : -0.011), M = mi(De, He, g(0.27, 0.58, z));
        return [J * G, N, W, S ? ps : M, 0, K, O];
      });
      for (let S = 0; S < 21; S++) {
        let h = S / 20;
        U(0.042 + 0.28 * h, 0.017, 0.068 - 0.014 * ot(si * h), 0.072 + 0.319 * h, -2e-3, -0.107 + 0.124 * h ** 4, 0.0215, De, ps, -0.017, [0.09, 0.414 + 0.06 * h, 0.94 - 1.85 * h, 0.92 - 1.82 * h, 0.148, -0.011]);
      }
      for (let S = 0; S < 10; S++) {
        let h = S / 9, d = 0.317 + 0.334 * h - 0.074 * h ** 6;
        U(0.191 + 0.138 * h, 0.015 + 4e-3 * h, 0.029 + 0.069 * h, d, 2e-3 - 0.015 * h, -0.195 + 0.227 * h ** 1.79 + 3e-3 * ot(33 * h), 0.0402 - 0.016 * h, mi(He, qr, h * 0.57), qr, 91e-4, [0.28 - 0.056 * h, 0.775 + 0.248 * h - 0.032 * h ** 6, -0.07 - 0.69 * h, 0.773 - 1.147 * h, 0.299 - 0.038 * h, 38e-4 + 1e-3 * h], true);
      }
      for (let S = 0; S < 13; S++) {
        let h = S / 12;
        U(0.034 + 0.183 * h, 0.016, 0.03, 0.059 + 0.258 * h, -0.012, -0.157 - 0.046 * ot(si * 0.765 * h) + 27e-4 * Gt(h * 43), 0.031, mi(Lo, He, 0.295 + 0.512 * h), qr, 0.015, [0.212 + 0.04 * h, 0.619 + 0.093 * h + 0.018 * Gt(h * si), 1.02 - 1.81 * h, 0.978 - 1.826 * h, 0.218, 64e-4], true);
      }
      for (let S = 0; S < 19; S++) {
        let h = S / 18, d = 54e-4 * Gt(48 * h), K = h * h;
        U(0.038 + h * 0.29, 0.031, 0.064, 0.067 + h * 0.421, 0.017, -0.119 + 0.131 * h ** 4, 0.0275, mi([0.035, 0.575, 0.818], He, 0.23 * h), [0.031, 0.312, 0.652], 0.021, [0.142 + 0.026 * h, 0.557 + 0.108 * h - 0.059 * K + 0.018 * ot(6.7 * h) + d, 1.02 - 1.926 * h, 1.046 - 2.018 * h, 0.168, 82e-4]), U(0.041 + h * 0.288, 0.039, 0.068, 0.062 + h * 0.35, 0.034, -0.087 + 0.116 * h ** 4 + d, 0.0273, mi([0.985, 0.77, 0.038], mp, 0.41 + 0.373 * Gt(14 * h)), [0.24, 0.583, 0.125], 0.016, [0.095 + 0.071 * h, 0.48 + 0.115 * h - 0.059 * K + 0.031 * ot(6.4 * h) + d, 0.957 - 1.846 * h, 1.066 - 2.115 * h, 0.166, 0.0106]), U(0.032 + h * 0.274, 0.046, 0.092 - 0.014 * ot(si * h), 0.058 + 0.314 * h, 0.046, -0.033 + 0.079 * h ** 3 + 3e-3 * ot(33 * h), 0.023, mi(IA, De, 0.45 + 0.25 * Gt(28 * h)), [0.774, 0.058, 0.043], 0.015, [0.055 + 0.034 * h, 0.354 + 0.067 * h - 0.071 * K + 0.037 * Gt(5.8 * h) + d, 1.011 - 1.874 * h, 1.049 - 2.128 * h, 0.178, 0.0127]);
      }
      for (let S = 0; S < 16; S++) {
        let h = S / 15;
        U(0.027 + h * 0.248, 0.043, 0.088 - 0.013 * ot(si * h), 0.036 + 0.271 * h, 0.051, 3e-3 + 0.055 * h ** 3, 0.021, De, Jr, 0.012, [0.017 + 0.042 * h, 0.257 + 0.087 * h + 0.011 * ot(31 * h), 0.93 - 1.892 * h, 1.002 - 2.05 * h, 0.171, 0.0148]);
      }
      for (let S = 0; S < 13; S++) {
        let h = S / 12;
        U(0.034 + h * 0.186, 0.044, 0.089 - 0.012 * ot(si * h), 0.044 + 0.226 * h, 0.049, 0.018 + 0.039 * h ** 3, 0.0176, Jr, De, 0.011, [0.019 + 0.021 * h, 0.176 + 0.066 * h, 0.68 - 1.376 * h, 0.93 - 1.904 * h, 0.18, 0.0156]);
      }
      for (let S = 0; S < 6; S++) o(6, 15, J < 0 ? 2.16 : 2, (h, d, K) => {
        let G = 1 - 2 * h, T = F((S + 0.42 + 0.863 * G) / 6), z = 0.139 + d * (0.191 + 9e-3 * T - 9e-3 * G * G), W = g(0.199, 0.343, z), N = 0.044 - 0.013 * W - (0.031 - 9e-3 * W) * T ** 1.53, O = Z(-z, N) - 51e-4 + (0.0195 - 0.01 * W) * T + 73e-5 * (1 - G * G) - 64e-5 * G, M = 0.031 - 0.012 * d - 0.016 * T, w = -0.126 - 0.109 * d + 0.012 * G * G * d, B = wi(mi(qr, He, 0.23 + 0.68 * T), 0.73 + 0.19 * d + 0.12 * K - 0.087 * G * G);
        return [J * M, Z(w, M) + 16e-4 - 0.012 * (1 - T), w, B, 1, K, [J * N, O, -z]];
      });
    }
    return [new Float32Array(t), new Uint32Array(i), new Float32Array(n)];
  }
  var { abs: Ss, min: pl, max: Rn, exp: bo, cos: cp, tan: hp, sin: iy } = Math;
  function Mn(e, t, i) {
    return Ss(t) < 0.997 ? 0 : (t * e > 0 ? e : 0) + Math.sign(t) * i;
  }
  var Vl = 0.52;
  function mA(e, t, i) {
    let n = !!(t.tasten & 1), s = !!(t.tasten & 2);
    if (e.tasteX = n ? Mn(e.tasteX || 0, t.x, i) : 0, e.tasteY = s ? Mn(e.tasteY || 0, t.y, i) : 0, !(n || s)) return t;
    let r = F(t.anlauf || Vl, 0.26, 0.84);
    function o(R) {
      let l = F(Ss(R) / r);
      return Math.sign(R) * l * (1.053 + l * (0.894 - 0.947 * l));
    }
    return { ...t, x: n ? o(e.tasteX) : t.x, y: s ? o(e.tasteY) : t.y };
  }
  function pr(e, t, i, n) {
    return e * (1 - (1 - n) * g(0.86, 0.997, Ss(e)) * i * (1 - g(0.023, 0.322, Ss(t))));
  }
  function Vr(e, t, i, n) {
    let s = e.roll - t, r = e.pitch - i, o = Ss(t) < 0.063 || e.roll * t < 0 ? 22 : 14.8, R = Ss(i) < 0.065 || e.pitch * i < 0 ? 23.4 : 15.4, l = e.rate + o * s, I = e.steig + R * r, a = bo(-o * n), m = bo(-R * n), A = (s + l * n) * a - s, q = (r + I * n) * m - r;
    e.rate = F((e.rate - o * n * l) * a, -5.24, 5.24), e.steig = F((e.steig - R * n * I) * m, -3.18, 3.18), e.roll = F(e.roll + F(A, -5.24 * n, 5.24 * n), -1.23, 1.23), e.pitch = F(e.pitch + F(q, -3.18 * n, 3.18 * n), -1.16, 0.83);
    let V = F(e.rate * 0.052, -0.217, 0.217), c = F(e.roll + V, pl(e.roll, t), Rn(e.roll, t)), J = F(9.81 * hp(c) / Rn(5, e.v * cp(e.pitch)), -2.36, 2.36);
    return e.yaw += n * J, J;
  }
  function Sl(e, t, i, n, s, r, o) {
    let R = t === 2 ? 1.09 : t ? 0.784 : 0, l = i === 3 ? 0.71 : i === 2 ? 0.41 : i ? 0.216 : 0, I = t === 2 ? 1.16 : t ? 0.81 : 0;
    if (t) e.druck += r, e.laub = pl(1, e.laub + r * (R + l * 0.23)), e.v = Rn(3.69, e.v - r * (I * 8.15 + l * 3.1));
    else if (e.druck = Rn(0, e.druck - r * 1.72), i) {
      let A = 0.09 + 0.32 * l;
      e.laub < A ? e.laub = pl(A, e.laub + r * l) : e.laub = Rn(A, e.laub - r * (o ? 0.96 : 0.61)), e.v = Rn(4.14, e.v - r * l * 4.28);
    } else e.laub = Rn(0, e.laub - r * (o ? 1.36 : 0.77));
    let a = F(0.17 * I + 0.11 * l + e.laub * 0.85);
    e.stress += (a - e.stress) * (1 - bo(-(a > e.stress ? 13 : 8) * r));
    let m = F(n - s, -1, 1) * (0.106 + l * 0.24);
    return e.reaktion += (m - e.reaktion) * (1 - bo(-(i ? 17 : 7) * r)), e.falten = Rn(e.falten - r * 2.7, i ? 0.77 : t ? 0.67 : 0), e.laub >= 1 && e.druck > 0.71 && t !== 0;
  }
  var { abs: Mt, min: gn, max: Wt, sqrt: Jy, sin: et, cos: Qt, atan2: Zl, hypot: $o, tan: qy, atan: cy, PI: Xo } = Math, In = 1 / 120, Ql = 40 / 3.6, Nn = 0.139, dl = 9.81;
  function ln(e) {
    return Wt(0, ht(e.x, -e.z));
  }
  function kl(e = zi[0]) {
    return { x: e.x, y: e.y + Nn, z: e.z, yaw: e.yaw, pitch: 0, haltung: 0.86, roll: 0, rate: 0, steig: 0, modus: "sitz", sitz: e, alter: 1, zeit: 0, distanz: 0, v: 0, phase: 0.68, kraft: 0, falt: 1, bremse: 0, eng: 0, fuss: 1, griff: 1, blick: 0, neigen: 0, schnabel: 0, drehen: 0, sprung: 0, boden: e.boden ? 1 : 0, stress: 0, ruhe: 1, scan: 0, ruf: -10, risiko: 0, nah: 0, autoX: 0, autoY: 0, fluegel: 0, strauch: 0, laub: 0, druck: 0, falten: 0, halteX: 0, halteY: 0, tasteX: 0, tasteY: 0, tipp: null, wunsch: null, wellen: [], blattflug: [], schlag: 0, richtung: e.yaw, fall: 0, zaehler: 0, reaktion: 0, impuls: 0, erdung: 0, takt: 0, vorschub: 0 };
  }
  function us(e, t) {
    Object.assign(e, { ...t, grund: null, ausblick: null, wellen: [], blattflug: [], modus: "flug", sitz: null, alter: 1, v: t.v ?? Ql, pitch: t.pitch ?? 0, haltung: t.pitch ?? 0.075, ruhe: 0, griff: 0, bremse: 0, fuss: 0, boden: 0, falt: 0, roll: 0, kraft: 0.76, vorschub: 0, rate: 0, steig: 0, reaktion: 0, schutzzeit: 0, abflugEng: false, sprung: 0, drehen: 0, takt: 3.47, eng: 0, stress: 0, laub: 0, druck: 0, falten: 0, halteX: 0, halteY: 0, tasteX: 0, tasteY: 0, erdung: 0, scan: 0, autoX: 0, autoY: 0, risiko: 0, nah: 0, tipp: null, wunsch: null }), qe(e);
  }
  function Er(e, t) {
    e.modus = t, e.alter = 0;
  }
  function JA(e, t) {
    return (0.482 + t * 0.71) * (1 - g(0.092, 0.704, e)) + 0.044 + t * g(0.1, 0.62, e);
  }
  function qA(e, t) {
    qe(e);
    let i = e.sitz, n = { yaw: t, steig: 0, cost: 1e6 }, s = i.id >= 0 ? 9 : 42;
    for (let r = 0; r < s; r++) {
      let o = Math.ceil(r / 2) * (r % 2 ? 1 : -1) * (i.id >= 0 ? 0.211 : 0.1496), R = t + o, l = et(R), I = -Qt(R);
      for (let a of [0, 0.287, -0.293, 0.56, -0.535, 0.849]) {
        if (i.boden && a < 0) continue;
        let m = 0, A = e.y - 0.017, q = 0, V = 0.068 * Mt(o) + 0.3 * Mt(a);
        if (!(V > n.cost)) {
          for (let c = 0; c < 55; c++) {
            q += 0.028;
            let J = JA(q, a), p = 0.028 * (3.12 + 7.13 * (1 - Math.exp(-q * 2.83)));
            m += p * Qt(J), A += p * et(J);
            let u = e.x + m * l, y = e.z + m * I;
            if (A - Wt(0, ht(u, -y)) < 0.103) {
              V += 68 * (1.9 - q);
              break;
            }
            let Z = Lt(u, A + 0.017, y, 0.104, i.id >= 0 && q < 0.265 ? i.id : null);
            if (Z && (V += (Z === 3 ? 19 : Z === 2 ? 6 : 1.75) * (1.68 - q), V > n.cost)) break;
            if (c % 3 === 0 && q > 0.09) {
              let E = Wt(Lt(u + 0.338 * I, A, y - 0.338 * l, 0.077), Lt(u - 0.338 * I, A, y + 0.338 * l, 0.077));
              V += E * 0.181 * (1.56 - q);
            }
            if (V > n.cost) break;
          }
          if (V < n.cost && (n.cost = V, n.yaw = R, n.steig = a), V === 0) return n;
        }
      }
    }
    return n;
  }
  var pp = () => {
  }, Vp = { x: 0, y: 0 };
  function Sp(e) {
    let t = e.sitz;
    if (!t || t.id !== -1 || t.frei || e.alter < 0.081) return;
    let i = e.ausblick;
    if (!i) {
      if (t.nr >= 54) return;
      t.nr ??= 0;
      let s = t.nr++, r = Math.floor(s / 6), o = t.yaw + Math.ceil(r / 2) * (r % 2 ? 1 : -1) * 0.706, R = s === 0 ? qA(e, e.yaw) : { yaw: o, steig: [0, 0.66, -0.41, 0.295, 0.846, -0.169][s % 6], cost: 1.6 }, l = { ...e, wellen: [], blattflug: [], ausblick: null };
      hA(l, R), i = e.ausblick = { q: l, plan: R, i: 0, gut: 0 };
    }
    let n = i.q;
    for (let s = 0; s < 40 && (Ul(n, Vp, In, pp), !(n.modus === "sturz" || (i.gut += n.stress < 0.17 ? 1 : 0.86, ++i.i === 256))); s++) ;
    (i.i === 256 || n.modus === "sturz") && (i.gut > (t.horizont ?? 0) && (t.plan = i.plan, t.horizont = i.gut), i.gut > 254 && (t.frei = true), e.ausblick = null);
  }
  function cA(e, t, i = e.yaw) {
    if (e.modus !== "sitz") return;
    let n = e.sitz.plan ?? qA(e, i);
    hA(e, n);
  }
  function hA(e, t) {
    e.ausblick = null, Er(e, "start"), e.turn = ki(t.yaw - e.yaw), e.richtung = e.yaw + e.turn, e.starthoehe = t.steig, e.drehzeit = Math.min(0.57, Mt(e.turn) * 0.186), e.abflugEng = t.cost > 0.85 && e.sitz.id < 0, e.startHaltung = e.haltung, e.phase = -3.48, e.takt = 5.28, e.vorschub = 0, e.scan = 0, e.tipp = null, e.stress = 0, e.erdung = 0, e.druck = e.falten = e.laub = 0, e.neigen = 0, e.reaktion = 0, e.abflugzeit = 0, e.schutzzeit = 0, e.rate = e.steig = e.halteX = e.halteY = e.tasteX = e.tasteY = 0, e.starthand = false;
  }
  function pA(e, t) {
    e.zeit - e.ruf < 2.2 || (e.ruf = e.zeit, t("ruf"));
  }
  function ur(e, t, i, n, s) {
    e.kraft = rt(e.kraft, i, 12, t);
    let r = e.phase;
    e.takt = rt(e.takt || n, n, 14.4, t), e.phase += t * qt * e.takt, e.kraft > 0.26 && e.falt < 0.52 && Math.floor((r - 1.77) / qt) !== Math.floor((e.phase - 1.77) / qt) && (s("schlag", e.kraft), e.schlag++), e.phase > qt * 1024 && (e.phase -= qt * 1024);
  }
  function up(e, t) {
    let i = e.zeit, n = e.alter, s = 0.627 * i + 0.056 * et(i * 0.838), r = Math.floor(s), o = (l) => 0.479 * et(l * 3.93 + 0.47) + 0.342 * et(l * 1.93 - 0.48), R = nt(o(r), o(r + 1), g(0.713, 0.828, s - r)) + 0.049 * et(1.98 * i);
    e.blick = rt(e.blick, F(R, -0.91, 0.91) * g(0.29, 0.91, n), 19, t), e.neigen = rt(e.neigen, -0.042 + 0.091 * et(2.15 * i) + 0.071 * e.schnabel - 0.068 * Mt(e.blick), 8, t), n < 0.52 && (e.takt *= Math.exp(-t * 12.7), e.phase += qt * e.takt * t), e.haltung = rt(e.haltung, (e.boden ? 0.479 : 0.868) + 0.024 * et(i * 3.71) - 0.143 * Math.exp(-n * 6) * et(n * 21), 9, t), e.falt = rt(e.falt, 1, 7.8, t), e.ruhe = rt(e.ruhe, 1, 12, t), e.kraft = rt(e.kraft, 0, 8, t), e.bremse = rt(e.bremse, 0, 8, t), e.fuss = 1, e.griff = g(4e-3, 0.091, n), e.v = 0, e.y = e.sitz.y + Nn - 0.025 * et(F(n / 0.217) * Xo) * Math.exp(-n * 3), e.roll = rt(e.roll, 0, 11, t), e.drehen = rt(e.drehen, 0, 11, t), e.sprung = 0, e.eng = 0;
  }
  function Ep(e, t, i, n) {
    let s = e.sitz, r = e.alter - e.drehzeit, o = g(0.015, 0.194, r);
    if (r <= 0.17 && (e.yaw = e.richtung - e.turn * (1 - g(0, 0.116 + e.drehzeit, e.alter))), r < 0) {
      e.blick = F(e.turn * 0.27, -0.82, 0.82), e.neigen = -0.089, e.haltung = (s.boden ? 0.479 : 0.868) - 0.055 * et(Xo * e.alter / e.drehzeit);
      return;
    }
    r >= 0.102 && r - t < 0.102 && i("abstoss"), e.falt = 1 - o, e.griff = 1 - g(0.111, 0.162, r), e.fuss = 1 - g(0.158, 0.496, r), e.ruhe = 1 - g(0.118, 0.264, r), e.bremse = 0, e.blick = rt(e.blick, 0, 12, t), e.sprung = g(0.125, 0.295, r), e.boden = s.boden ? 1 - g(0.118, 0.472, r) : 0, e.eng = e.abflugEng ? 0.69 * g(0.114, 0.334, r) : 0;
    let R = nt(e.drehzeit > 0 ? s.boden ? 0.479 : 0.868 : e.startHaltung, 0.298, g(0, 0.177, r));
    if (e.haltung = R + 0.126 * et(Xo * g(0.15, 0.568, r)), ur(e, t, nt(0.421, 1.1, o), 5.28 - 0.937 * g(0.212, 0.716, r), i), r < 0.135) {
      e.y = s.y + Nn - 0.031 * et(Xo * r / 0.169), e.v = 0;
      return;
    }
    let l = r - 0.135;
    e.v = (3.12 + 7.13 * (1 - Math.exp(-l * 2.83))) * (e.abflugEng ? 0.724 : 1);
    let I = JA(l, e.starthoehe);
    if (r > 0.17) {
      let A = g(0.17, 0.447, r);
      e.halteX = Mn(e.halteX, n.x, t), e.halteY = Mn(e.halteY, n.y, t);
      let q = n.tasten & 1 ? n.x : pr(n.x, e.halteX, n.manuellX ?? 1, 0.683), V = n.tasten & 2 ? n.y : pr(n.y, e.halteY, n.manuellY ?? 1, 0.446);
      e.starthand ||= Mt(V) > 6e-3, e.starthand || (e.pitch = I);
      let c = e.starthand ? nt(I, V * (V > 0 ? 0.791 : 0.964), A) : I, J = Vr(e, A * q * 1.034, c, t);
      e.drehen = rt(e.drehen, F(J * 0.72 + 0.13 * e.rate, -1, 1), 10, t);
    } else e.pitch = I;
    let a = e.v * t, m = Qt(e.pitch);
    if (e.x += et(e.yaw) * a * m, e.z -= Qt(e.yaw) * a * m, e.y += a * et(e.pitch), e.distanz += a, r > 0.338 && (e.haltung = nt(e.haltung, e.pitch + 0.098, g(0.338, 0.73, r)), Lt(e.x, e.y, e.z, 0.048) === 3)) {
      Sr(e, "Wood", i);
      return;
    }
    if (r > 0.23 && e.y - ln(e) < 0.098) {
      Sr(e, ht(e.x, -e.z) < 0 ? "Water" : "Ground", i);
      return;
    }
    r > 0.772 && (Er(e, "flug"), e.scan = 0, e.sitz = null, e.boden = 0, e.schutzzeit = e.starthand ? 0 : e.abflugEng ? 1.21 : 0.83);
  }
  function ul(e, t, i, n) {
    let s = e.yaw + t, r = F(e.pitch + i, -1.16, 1.16), o = et(s) * Qt(r), R = et(r), l = -Qt(s) * Qt(r), I = F(e.v * 0.84, 4.2, 12.7), a = n ? 0.87 : 0.65, m = 0;
    for (let A = a; A < I; A += n ? 1.06 : 0.72) {
      let q = e.x + o * A, V = e.y + R * A, c = e.z + l * A;
      if (V - Wt(0, ht(q, -c)) < 0.46) return Wt(m, 1.19 - 0.71 * A / I);
      let p = Lt(q, V, c, 0.19);
      if (p > 0 && (m = Wt(m, (p === 3 ? 1.37 : p === 2 ? 1.13 : 0.94) * (1 - 0.73 * A / I)), p >= 2 || m > 0.61)) return m;
    }
    return m;
  }
  var Zp = [[0, 0], [0, 0.8], [0, 1], [0, -0.8], [0, -1], [-1, 0], [1, 0], [-0.56, 0.23], [0.56, 0.23], [-0.84, 0.77], [0.84, 0.77], [-1, 1], [1, 1], [-0.91, -0.76], [0.91, -0.76], [0, 0.39], [0, -0.39]];
  function Qp(e, t, i, n, s, r) {
    let o = 0.225 * Mt(i) + 0.312 * Mt(n) + 0.096 * Mt(s - i) + 0.082 * Mt(r - n), R = e.x, l = e.y, I = e.z, a = e.yaw, m = e.roll, A = e.v, q = e.rate, V = e.pitch, c = e.steig, J = F(t.x + i * (1 - 0.77 * Mt(t.x)), -1, 1), p = F(t.y + n * (1 - 0.77 * Mt(t.y)), -1, 1), u = J * (t.bremsen ? 1.13 : 1.034), y = p * (p > 0 ? 0.791 : 0.964), k = { yaw: a, roll: m, rate: q, pitch: V, steig: c, v: A }, Z = 0.065, C = 0;
    for (let E = 0; E < 18; E++) {
      let U = y - 0.132 * e.stress;
      k.v = A, Vr(k, u, U, Z * 0.5), Vr(k, u, U, Z * 0.5), m = k.roll, a = k.yaw, V = k.pitch;
      let S = (t.schnell ? 14.62 : Ql) - 0.49 * Mt(m) - (t.bremsen ? 5.8 : 2.72 * g(0.62, 0.95, e.risiko));
      A = F(A + Z * (F((S - A) * 1.44, -7.9, 6.19) - dl * 0.694 * et(V)), 4.28, 21.85);
      let h = A * Z, d = et(a) * Qt(V) * h, K = et(V) * h, G = -Qt(a) * Qt(V) * h;
      R += d, l += K, I += G;
      let T = 1 - E / 21, z = l - Wt(0, ht(R, -I));
      if (z < 0.248) return o + 18 * T;
      z < 0.64 && (o += 0.35 * T);
      let W = Wt(Lt(R, l, I, 0.139), Lt(R - 0.5 * d, l - 0.5 * K, I - 0.5 * G, 0.106));
      if (W === 3) return o + 17 * T;
      if (W) {
        if (C += (W === 2 ? 1.28 : 1) * h, o += (W === 2 ? 2.36 : 1.48) * T, C > 1.16) return o + 10 * T;
      } else E > 2 && E % 3 === 0 && Lt(R, l, I, 0.342) && (o += 0.194 * T);
    }
    return o;
  }
  function dp(e, t) {
    let i = e.autoX, n = e.autoY;
    if (e.autoX = 0, e.autoY = 0, e.risiko = 0, e.nah = 0, e.y - ln(e) > 57) return;
    e.risiko = ul(e, 0, 0, false);
    let s = ul(e, -0.155, 0, true), r = ul(e, 0.155, 0, true);
    if (e.nah = Wt(s, r), t.schutz === false) return;
    if (e.risiko < 0.085) {
      e.autoX = F((s - r) * 0.31, -0.23, 0.23);
      return;
    }
    let o = 1 / 0, R = 0, l = 0;
    for (let [I, a] of Zp) {
      let m = Qp(e, t, I, a, i, n);
      if (m < o && (o = m, R = I, l = a), m < 0.061) break;
    }
    e.autoX = R, e.autoY = l;
  }
  function Sr(e, t, i) {
    e.modus !== "sturz" && (Er(e, "sturz"), e.grund = t, e.fall = gn(0, e.v * et(e.pitch)), e.stress = 1, e.impuls = (e.roll > 0 ? 1 : -1) * 3.95, e.v *= t === "Wood" ? 0.16 : 0.53, e.tipp = null, e.wunsch = null, i("sturz", t));
  }
  function VA(e, t, i, n) {
    e.wellen ??= [], e.wellen.unshift({ x: t, z: i, zeit: e.zeit, staerke: n }), e.wellen.length > 3 && e.wellen.pop();
  }
  function AA(e, t, i, n) {
    let s = e.phase - 0.085 * t * e.drehen, r = 0.093 + 0.788 * et(s + 0.153 * Qt(s)) * e.kraft + 0.021 * et(4.21 * e.zeit + t) + 0.073 * t * e.drehen + 0.13 * e.bremse, o = r + 0.108 + 0.179 * e.kraft * Qt(s - 0.26) + 0.23 * e.eng, R = r - 0.202 - 0.618 * e.kraft * Qt(s - 0.29) - 0.115 * e.eng, l = g(-0.24, 0.67, Qt(s - 0.13)) * e.kraft, I = Qt(e.yaw), a = et(e.yaw), m = et(e.roll), A = Qt(e.roll), q = e.haltung, V = Qt(q), c = et(q), J = Qt(r), p = et(r), u = Qt(o), y = et(o), k = 0;
    for (let Z = 0; Z < 2; Z++) {
      let C = Z ? 0.563 : 0.317, E = Z ? -0.011 : 0.028, U = Z ? 0.013 : 6e-3, S = g(0.096, 0.547, C), h = (0.095 + 0.59 * l - 0.134 * e.kraft * Qt(s)) * S - 0.144 * e.bremse, d = Qt(h), K = et(h), G = gn(0.133, C - 0.192), T = Wt(0, C - 0.325), z = E * d + U * K, W = 0.034 + 0.158 * J + G * u + T * Qt(R) - z * p - 0.046 * S * l, N = 0.158 * p + G * y + T * et(R) + z * J, O = U * d - E * K - 0.081 * S * l - 0.013 * S * e.kraft * et(s - 0.46), M = (-0.13 * e.sprung + 0.145 * e.bremse) * S, w = Qt(M), B = et(M), x = g(0.035, 0.46, C);
      W = t * nt(W, W * (0.99 - 0.6 * x) + 9e-3, e.eng);
      let Y = (O * B + N * w) * (1 - 0.25 * e.eng) - 0.011 * e.kraft * et(e.phase - 0.71) + 6e-3 * et(3.9 * e.zeit), X = O * w - N * B - x * 0.238 * e.eng, st = A * Y - m * W, tt = V * X - c * st, It = A * W + m * Y, Tt = e.x + It * I + tt * a, ti = e.z + It * a - tt * I, ft = e.y + st * V + X * c, dt = Lt(Tt, ft, ti, Z ? 0.047 : 0.064);
      dt > 0 && (e.tx = Tt, e.ty = ft, e.tz = ti), k = Wt(k, dt), ft < 6e-3 && i < 0 && e.y > 0.103 && e.kraft > 0.08 && e.zeit - (e.wellen[0]?.zeit ?? -1) > 0.165 && ht(Tt, -ti) < -0.025 && (VA(e, Tt, ti, 0.387), e.v = Wt(4.45, e.v * 0.968), e.steig = Wt(0.162, e.steig), n("streifenWasser", t));
    }
    return k;
  }
  function kp(e, t, i, n) {
    let s = ht(e.x, -e.z), r = e.y - Wt(0, s);
    if (r < 0.098) {
      Sr(e, s < 0 ? "Water" : "Ground", i);
      return;
    }
    if (r > 52) {
      Sl(e, 0, 0, 0, 0, t, n);
      return;
    }
    let o = Lt(e.x, e.y, e.z, 0.063);
    if (o === 3) {
      if (Lt(e.x, e.y, e.z, 0.024) === 3) {
        Sr(e, "Wood", i);
        return;
      }
      o = 2;
    }
    let R = AA(e, 1, s, i), l = AA(e, -1, s, i), I = Wt(l, R);
    (o || I) && e.zeit - e.strauch > 0.26 && (e.strauch = e.zeit, i("streifen", o ? 1 : 0.61), (o === 1 || I === 1) && (e.blattflug.unshift({ x: o === 1 ? e.x : e.tx, y: o === 1 ? e.y : e.ty, z: o === 1 ? e.z : e.tz, s: e.zeit, yaw: e.yaw, v: e.v, stark: o === 1 }), e.blattflug.length > 3 && e.blattflug.pop())), Sl(e, o, I, l, R, t, n) && Sr(e, "Leaves", i);
  }
  function Up(e, t, i) {
    let n = e.alter;
    e.fall = Wt(-15.8, e.fall - dl * t), e.v = rt(e.v, 0, 1.89, t);
    let s = e.x + et(e.yaw) * t * e.v, r = e.z - Qt(e.yaw) * t * e.v, o = ht(s, -r), R = Wt(0, o) + 0.085, l = e.y + e.fall * t;
    if (e.x = s, e.z = r, e.y = Wt(R, l), l <= R && !e.erdung && (e.erdung = e.zeit, e.fall = 0, e.v = 0, o <= 0 && VA(e, s, r, 1), i(o <= 0 ? "wasser" : "aufprall")), e.erdung) {
      let I = e.zeit - e.erdung, a = o <= 0, m = g(0, 0.52, I);
      e.fall = 0, e.y = R + (a ? -0.031 + 0.014 * Qt(11 * I) : 0.056 * m), e.roll = rt(e.roll, 0.084 * et(17 * I) * Math.exp(-3.2 * I), 8.47, t), e.haltung = rt(e.haltung, a ? 0.186 + 0.072 * et(14 * I) : 0.619, 7.56, t), e.boden = rt(e.boden, a ? 0.175 : 1, 7, t), e.neigen = rt(e.neigen, 0.17, 7, t), e.eng = rt(e.eng, a ? 0.22 : 0.78, 6.6, t), e.falt = rt(e.falt, a ? 0.271 + 0.41 * m : 0.93, 6, t), e.fuss = rt(e.fuss, 1, 7.11, t), ur(e, t, (a ? 0.88 : 0.51) * (1 - g(0.16, 0.88, I)), 4.65, i);
    } else e.roll += e.impuls * t * (1 - g(0.17, 0.61, n)), e.haltung = rt(e.haltung, -0.83, 6.7, t), e.eng = rt(e.eng, 0.84, 4.1, t), e.falt = rt(e.falt, 0.53, 5, t), ur(e, t, 0.54 * (1 - g(0.19, 0.81, n)), 4.27, i);
  }
  function yp(e, t, i, n) {
    e.scan <= 0 && (dp(e, t), e.scan = 0.063), e.scan -= i;
    let s = t.schutz === false ? 0 : 1, r = e.y - ln(e);
    e.halteX = Mn(e.halteX, t.x, i), e.halteY = Mn(e.halteY, t.y, i);
    let o = t.tasten & 1 ? t.x : pr(t.x, e.halteX, t.manuellX ?? 1, 0.683), R = t.tasten & 2 ? t.y : pr(t.y, e.halteY, t.manuellY ?? 1, 0.446), l = F(o + e.autoX * s * (1 - 0.77 * Mt(t.x)) + e.reaktion * (1 - Mt(t.x)), -1, 1), I = F(R + e.autoY * s * (1 - 0.77 * Mt(t.y)), -1, 1), a = l * (t.bremsen ? 1.13 : 1.034), m = g(139, 171, e.y), A = s * (1 - g(0.37, 1.59, r)) * (1 - Wt(0, -t.y) * 0.71), q = I * (I > 0 ? 0.791 : 0.964), V = F(((e.schutzzeit ?? 0) - e.alter) * 3) * (1 - Mt(t.y)), c = r + gn(0, 0.224 * e.v * et(e.pitch)), J = s * (1 - g(0.26, 1.06, c)) * (1 - 0.16 * Wt(0, -t.y)), p = nt(q, e.starthoehe ?? 0, V) + A * 0.467 - 0.857 * m - 0.132 * e.stress, u = F(nt(p, Wt(0.374, p), J), -1.15, 0.84), y = Vr(e, a, u, i), k = t.bremsen ? 1 : s * Wt(0.47 * g(0.62, 0.95, e.risiko), e.abflugEng ? 0.75 * (1 - g(0.12, 0.86, e.alter)) : 0), Z = (t.schnell ? 14.62 : Ql) - 0.49 * Mt(e.roll) - 5.8 * k, C = F((Z - e.v) * 1.44, -7.9, 6.19) - dl * 0.694 * et(e.pitch);
    e.v = F(e.v + C * i, 4.28, 21.85);
    let E = e.v * i, U = Qt(e.pitch);
    e.x += E * U * et(e.yaw), e.y += E * et(e.pitch), e.z -= E * U * Qt(e.yaw), e.distanz += E;
    let S = g(0.118, 0.468, -e.pitch) * (1 - 0.54 * k), h = g(0.04, 0.67, e.pitch), d = et(1.33 * e.zeit + 0.34 * et(2.6 * e.zeit));
    e.sprung = rt(e.sprung, h * 0.43, 5.3, i);
    let K = t.schnell && !t.bremsen ? 1 : 0, G = 0.762 + 0.116 * k + 0.242 * h + 0.091 * Mt(e.roll) + 0.041 * d + 0.124 * K, T = 1 - g(5.18, 10.38, e.v), z = 3.47 + 0.235 * K * (1 - T) + T * 1.67 + h * 0.436 + 0.312 * k + 0.137 * Mt(e.roll) + 0.103 * et(1.72 * e.zeit) + 0.064 * d;
    ur(e, i, F(G * (1 - 0.99 * S), 0.02, 1.09), z * (1 - 0.59 * S), n), e.drehen = rt(e.drehen, F(y * 0.72 + 0.13 * e.rate, -1, 1), 10, i), e.eng = rt(e.eng, F(Wt(e.falten, t.bremsen ? 0.531 : 0, Wt(e.nah, e.risiko * 0.43, e.abflugEng ? 1 - g(0.59, 1.21, e.alter) : 0) * 0.74 + e.stress * 0.58)), 16, i), e.neigen = rt(e.neigen, e.pitch * 0.38 - 0.046, 9, i), e.blick = rt(e.blick, l * 0.29 - 0.081 * e.rate, 9, i), e.haltung = rt(e.haltung, e.pitch + 0.043 + 0.228 * k + 0.033 * Mt(e.roll), 9.2, i), e.bremse = rt(e.bremse, 0.62 * k + 0.143 * Mt(e.roll), 7.4, i), e.fuss = rt(e.fuss, 0, 10, i), e.falt = rt(e.falt, 0, 13, i), kp(e, i, n, K);
  }
  function SA(e, t) {
    let i = 1 - t, n = t * t * (3 - 2 * t), s = t * i * i, r = -t * t * i;
    return { x: e.x + n * e.dx + s * e.tx + r * e.ux, y: e.y + n * e.dy + s * e.ty + r * e.uy + e.wolbung * 16 * t * t * i * i, z: e.z + n * e.dz + s * e.tz + r * e.uz };
  }
  function El(e, t, i = true) {
    let n = t.x - e.x, s = t.y + Nn - e.y, r = t.z - e.z, o = $o(n, r), R = $o(o, s), l = Zl(n, -r), I = ki(l - e.yaw);
    if (R > 18.8 || o < Wt(0.87, 0.147 * e.v) || Mt(I) > 1.21 || Mt(s) > 5.35 || Mt(s) > o * 0.82 + 0.6) return null;
    let a = F(1.59 * R / Wt(e.v, 5), 0.64, 3.8), m = gn(1.53 * o, e.v * a), A = gn(1.35, R * 0.26), q = { x: e.x, y: e.y, z: e.z, dx: n, dy: s, dz: r, dauer: a, zeit: 0, s: t, dist: R, tx: m * Qt(e.pitch) * et(e.yaw), ty: F(m * et(e.pitch), -4.1, 4.1), tz: -m * Qt(e.pitch) * Qt(e.yaw), ux: A * et(l), uy: -0.48 - 0.163 * Mt(s), uz: -A * Qt(l), wolbung: gn(0.63, R * 0.056), richtung: l, wert: R + Mt(I) * 3.11 + Mt(s) * 0.39 };
    if (i) {
      let V = Wt(9, Math.ceil(R / 0.226));
      for (let c = 1; c <= V; c++) {
        let J = c / V, p = SA(q, J);
        if (p.y < Wt(0, ht(p.x, -p.z)) + 0.114 || J < 0.94 && Lt(p.x, p.y + 0.057, p.z, 0.074, t.id >= 0 ? t.id : null) || J > 0.72 && Lt(p.x, p.y + 0.29, p.z, 0.121)) return null;
      }
    }
    return q;
  }
  function Zr(e, t = null, i = false) {
    qe(e);
    let n = mo(e, 19.5), s = null, r = 1 / 0;
    for (let o of n) {
      if (t != null && t !== o.id) continue;
      let R = El(e, o, false);
      if (!R) continue;
      let l = R.wert - (o.id >= 0 ? 5.7 : 0);
      if (l < r) {
        let I = El(e, o);
        I && (s = I, r = l);
      }
    }
    if (s || t != null || i || e.y - ln(e) > 5.34) return s;
    for (let o of [0, 0.21, -0.21, 0.39, -0.39, 0.56, -0.56]) for (let R of [1, 0.75, 1.3, 0.49, 1.56]) {
      let l = F(e.v * 0.89, 4.65, 11.86) * R, I = e.x + et(o + e.yaw) * l, a = e.z - Qt(o + e.yaw) * l, m = ht(I, -a);
      if (m < 0.143 || Ui(I, -a) < 0.37 || Mt(ht(I + 0.19, -a) - ht(I - 0.19, -a)) > 0.16 || Mt(ht(I, -a + 0.19) - ht(I, -a - 0.19)) > 0.16 || Lt(I, m + 0.22, a, 0.23)) continue;
      let A = El(e, { x: I, y: m, z: a, boden: true, id: -2, yaw: e.yaw });
      if (A) return A;
    }
    return null;
  }
  function Qr(e, t, i = null) {
    if (e.modus !== "flug") return false;
    let n = Zr(e, i);
    return n ? (n.vorher = { bremse: e.bremse, haltung: e.haltung, sprung: e.sprung, kraft: e.kraft }, e.wunsch = n, e.tipp = null, Er(e, "anflug"), t("anflug", n.s), true) : false;
  }
  function Kp(e, t, i) {
    let n = e.wunsch, s = F(e.alter / n.dauer), r = SA(n, s), o = r.x - e.x, R = r.y - e.y, l = r.z - e.z, I = $o(o, R, l);
    if (e.v = I / t, e.distanz += I, I > 1e-4) {
      let J = Zl(o, -l);
      e.yaw += ki(J - e.yaw) * gn(1, t * 13), e.pitch = rt(e.pitch, Zl(R, $o(o, l)), 9, t);
    }
    Object.assign(e, r);
    let a = g(0.55, 0.966, s), m = g(0.642, 0.949, s), A = g(0.37, 0.89, s), q = g(0, 0.203, e.alter), V = n.vorher;
    e.bremse = nt(V.bremse, A, q), e.sprung = V.sprung * (1 - q), e.eng = rt(e.eng, 0, 9, t), e.fuss = m, e.griff = 0, e.boden = n.s.boden ? m : 0, e.vorschub = 0.079 * g(0.52, 0.793, s) * (1 - g(0.803, 1, s)), e.haltung = nt(V.haltung, nt(e.pitch + 0.092, n.s.boden ? 0.514 : 0.804, a), q), e.roll = rt(e.roll, 0, 8, t), e.drehen = rt(e.drehen, 0, 9, t), e.falt = 0.09 * a, e.blick = rt(e.blick, 0, 10, t), e.neigen = rt(e.neigen, -0.183, 8, t);
    let c = 1 - g(5.6, 10.42, e.v);
    ur(e, t, nt(V.kraft, 0.656 + 0.34 * A, q), 3.57 + 1.559 * c + 0.442 * A, i), s >= 1 && (e.sitz = { ...n.s, yaw: e.yaw }, e.x = n.s.x, e.y = n.s.y + Nn, e.z = n.s.z, e.v = 0, e.pitch = 0, e.rate = e.steig = 0, e.wunsch = null, Er(e, "sitz"), e.stress = 0, e.druck = e.falten = e.laub = 0, i("sitz", e.sitz));
  }
  function Ul(e, t, i, n) {
    e.alter += i, e.zeit += i, e.zaehler++;
    let s = e.zeit - e.ruf;
    e.schnabel = g(0.039, 0.219, s) * (1 - g(0.562, 0.905, s)) * (0.791 + 0.179 * et(s * 20.8)), qe(e), e.modus === "sitz" ? (up(e, i), Sp(e)) : e.modus === "start" ? Ep(e, i, n, t) : e.modus === "anflug" ? Kp(e, i, n) : e.modus === "sturz" ? Up(e, i, n) : yp(e, t, i, n);
  }
  var uA = `struct Camera {vp:mat4x4f, inv:mat4x4f, sunNear:mat4x4f, sunFar:mat4x4f, prev:mat4x4f,eye:vec4f, sun:vec4f, ctl:vec4f, dir:vec4f}
@group(0) @binding(0) var<uniform> C:Camera;
@group(0) @binding(4) var hoehen:texture_2d<f32>;
const TAU=6.28318530718;
struct Pose {flug:mat4x4f, zustand:vec4f,fluegel:vec4f,fuss:vec4f,kopf:vec4f,luft:vec4f,ast:vec4f,kontakt:vec4f,lage:vec4f,zehe:array<vec4f,8>}
@group(1) @binding(0) var<uniform> A:Pose;
struct Vogel { @builtin(position) pos:vec4f, @location(0) ort:vec3f,@location(1) farbe:vec3f,@location(2) feder:vec4f,@location(3) lokal:vec4f,@location(4) normal:vec3f }
fn winkel(a:f32)->vec2f{return vec2f(cos(a),sin(a));}
fn kreis(p:vec2f,a:f32)->vec2f{let w=winkel(a);return p*w.x+vec2f(-p.y,p.x)*w.y;}
fn heben(p:vec3f,a:f32)->vec3f{let q=kreis(p.zy,a);return vec3f(p.x,q.y,q.x);}
fn drehen(p:vec3f,a:f32)->vec3f{let q=kreis(p.zx,a);return vec3f(q.y,p.y,q.x);}
@vertex fn fliegen(@location(0) local:vec4f,@location(1) material:vec3f,@location(2) uv:vec4f,@location(3) angelegt:vec3f,@location(4) normal:vec3f,@location(5) ruhend:vec3f)->Vogel{
 let phase=A.zustand.x;
 let kraft=A.zustand.y;
 let s=A.zustand.z;
 let bank=A.zustand.w;
 let falt=A.fluegel.x;
 let bremse=A.fluegel.y;
 let tuck=A.fluegel.z;
 let pitch=A.fluegel.w;
 let sprung=A.luft.x;
 let ruhe=A.luft.w;
 let seite=sign(local.x);
 var p=local.xyz;
 var nn=normal;
 let typ=i32(local.w);
 if(typ==1){
   // Setback shorter and more strongly angled. The outer swings
   // follow the shoulder delayed and wind around the wing axis.
   let x=abs(p.x);
   let turn=seite*A.kopf.w;
   let t=phase-.085*turn;
   let up=smoothstep(-.24,.67,cos(t-.13));
   let lift=sin(t+.153*cos(t));
   let hub=.093+.788*lift*kraft+.021*sin(4.21*s+seite)+.073*turn+.13*bremse;
   let arm=hub+.108+.179*kraft*cos(t-.26)+.23*tuck;
   let hand=hub-.202-.618*kraft*cos(t-.29)-.115*tuck;
   let innen=min(.158,max(0.,x-.034));
   let mitte=clamp(x-.192,0.,.133);
   let finger=max(x-.325,0.);
   let b=winkel(hub)*innen+winkel(arm)*mitte+winkel(hand)*finger;
   let twist=smoothstep(.096,.547,x);
   let rueck=kraft*up;
   let feder=uv.x*uv.x*.0034*sin(t*2.+7.*uv.w)*twist*uv.z;
   let schwung=-.081*twist*rueck-.013*twist*kraft*sin(t-.46);
   let profil=kreis(vec2f(p.z,p.y),(.095+.59*rueck-.134*kraft*cos(t))*twist-.144*bremse);
   let zug=.046*twist*rueck;
   p=vec3f(seite*(min(x,.034)+b.x-profil.y*sin(hub)-zug),b.y+profil.y*cos(hub)+feder,profil.x+schwung);
   // The inclined body rotates the impact plane.
   // the tip lands further forward, in the brake flight the area reaches up.
   p=heben(p,(-.13*sprung+.145*bremse)*twist);
   let zurueck=smoothstep(.035,.46,x);
   let nah=vec3f(seite*(abs(p.x)*(.99-.6*zurueck)+.009),p.y*.75,p.z-zurueck*.238);
   p=mix(p,nah,tuck);
   // The hand part first folds back. The shoulder lies down
   // at the end. The hand-modelled resting state has its own
   // Tangent base and is independent of the last stroke phase.
   let reihe=smoothstep(.071,.49,x);
   let k=clamp(falt+.58*reihe*falt*(1.-falt),0.,1.);
   let aufweg=4.*k*(1.-k);
   let faltbogen=vec3f(seite*.023,-.023,-.079)*aufweg*reihe;
   p=mix(p,angelegt,k)+faltbogen;
   let a=mix(mix(hub,arm,smoothstep(.156,.222,x)),hand,smoothstep(.29,.384,x));
   let nt=heben(nn,(.095+.59*rueck-.134*kraft*cos(t))*twist-.144*bremse);
   nn=mix(vec3f(kreis(nt.xy,seite*a),nt.z),ruhend,k);
 }
 if(typ==2){
   let v=smoothstep(.101,.634,-p.z);
   // The free spread of subjects is based on a common
   // arched surface. Each spring retains its own position.
   let spreiz=.967+1.53*bremse+.045*cos(phase-.76)*kraft;
   p.y+=v*(.011*sin(3.76*s)+.016*kraft*sin(phase-.73)-.122*bremse-.018*sprung);
   p.x*=spreiz;
   p.x+=v*(.012*sin(2.4*s)+.079*A.kopf.w);
   p.y-=.39*p.x*bank;
   p=mix(p,angelegt,falt);
   nn=mix(vec3f(nn.x/spreiz,nn.yz),ruhend,falt);
 }
 // On the ground, the tail is flatter.
 // Folded hand swings are then lying further up on the back.
 if(typ==2||typ==1){
   let gelenk=vec3f(.0,.0,-.057);
   let auf=A.lage.x*smoothstep(.075,.177,-p.z)*select(1.,falt,typ==1);
   p=heben(p-gelenk,-auf)+gelenk;
   nn=heben(nn,-auf);
   let boden=A.luft.y*select(1.,falt,typ==1);
   p.y+=boden*.525*max(.0,-p.z-.083);
 }
 if(typ==3||typ==6||typ==7||typ==8||typ==9||typ==10){
   if(typ==6){p=vec3f(0.,.036,.189)+heben(p-vec3f(0.,.036,.189),-.59*A.kopf.y);nn=heben(nn,-.59*A.kopf.y);}
   if(typ==7){p.y=.065+(p.y-.065)*(1.-.981*A.kopf.z);p.x-=seite*.0039*A.kopf.z;}
   let d=vec3f(0.,.043,.114);
   let q=drehen(heben(p-d,A.fuss.w),A.fuss.z);
   let dreher=vec3f(kreis(q.xy,A.kopf.x),q.z);
   let gebogen=dreher+d;
   let teil=select(1.,.6*smoothstep(.024,.158,p.z),typ==10);
   let schaedel=drehen(heben(nn,A.fuss.w),A.fuss.z);
   nn=mix(nn,vec3f(kreis(schaedel.xy,A.kopf.x),schaedel.z),teil);
   p=mix(p,gebogen,teil);
 }
 if(typ==4||typ==5){
   // In flight, the legs lie on. Only immediately before the branch reach
   // the front and rear toes on opposite sides.
   let ende=select(uv.z,1.,typ==5);
   let griff=A.fuss.y;
   let ausgestreckt=A.fuss.x;
   var offen=local.xyz;
   // At sinking after putting on the runs spring.
   // Remains at the branch surface, even before the jump.
   offen.y+=A.luft.z;
   let radius=max(.043,A.kontakt.x);
   if(typ==5){
     // The preformed gripping arch to the concrete local surface
     // The top of the toes remains visible.
     let t=uv.z;
     let spitze=smoothstep(.77,1.,t);
     offen.y+=.033*t*t+.013*spitze-.0038*griff*spitze+.0076*t*t*(1.-griff);
     offen.z*=1.24-.24*griff;
   }
   let seitlich=dot(offen.xz,A.ast.zw);
   let hoehe=sqrt(max(.072*radius*radius,radius*radius-seitlich*seitlich))-radius;
   let neigung=dot(A.ast.xy,offen.xz);
   var auflage=neigung+hoehe*(.31+.69*griff);
   if(A.lage.y>.5){
     let nr=select(select(0u,4u,seite>0.),u32(uv.w+.5),typ==5);
     let werte=A.zehe[min(7u,nr)];
     let t=select(.0,min(2.999,uv.z*3.48),typ==5);
     let i=u32(t);
     let y=mix(werte[i],werte[i+1u],fract(t));
     auflage=mix(werte.x,y,.26+.74*griff);
   }
   offen.y+=A.kontakt.z*auflage;
   offen.z+=A.kontakt.y;
   var ziel=heben(offen,-pitch);
   ziel=vec3f(kreis(ziel.xy,bank),ziel.z);
   let kompakt=vec3f(seite*.031+.72*(local.x-seite*.037),-.049+.42*(local.y+.138),-.125+local.z*.54);
   p=mix(p,mix(kompakt,ziel,ausgestreckt),ende);
   let nm=heben(nn,-pitch);nn=mix(nn,vec3f(kreis(nm.xy,bank),nm.z),ausgestreckt);
 }
 let atem=.0038*ruhe*sin(3.71*s+.32);
 if(typ!=4&&typ!=5){p.y+=atem*smoothstep(-.06,.06,p.y);}
 p.y+=(-.011*kraft*sin(phase-.71)+.006*sin(3.9*s))*(1.-ruhe);
 var w=(A.flug*vec4f(p,1.)).xyz;
 // All corrections use the same triangle net as the landscape.
 // At steep places, a feather gives way over several centimeters softly.
 if(A.luft.y>.001){
   let h=untergrund(w);
   if(typ==1||typ==2){
     let grenze=h+.012+.008*(1.-abs(uv.x*2.-1.));
     let einzug=.034*max(0.,1.-abs(w.y-grenze)/.034);
     w.y=max(w.y,grenze)+einzug*einzug/.136;
   }
   if(typ==4||typ==5){
     let anteil=select(uv.z,1.,typ==5)*A.kontakt.z*A.luft.y;
     w.y+=clamp(h-A.kontakt.w,-.047,.047)*anteil;
   }
 }
 return Vogel(C.vp*vec4f(w-C.eye.xyz,1),w,material,uv,local,(A.flug*vec4f(nn,0.)).xyz);
}
fn variabel(p:vec3f)->f32{
 let a=fract(p*vec3f(.1031,.103,.0973));
 let v=a+dot(a,a.yzx+33.33);
 return fract((v.x+v.z)*v.y);
}
// Color gradients, spring branches and the iridescent back of the swingarms.
@fragment fn farbe(o:Vogel,@builtin(front_facing) front:bool)->@location(0) vec4f{
 let e=normalize(C.eye.xyz-o.ort);
 let nor=normalize(cross(dpdx(o.ort),dpdy(o.ort)));
 let flach=faceForward(nor,-e,nor);
 let typ=i32(o.lokal.w+.5);
 let weich=normalize(o.normal+vec3f(.00001));
 let glatte=faceForward(weich,-e,weich);
 let uv=o.feder;
 let schwinge=typ==1||typ==2;
 let seide=select(0.,1.,typ!=4&&typ!=5&&uv.z>.955&&uv.z<1.46);
 let eis=typ==7&&uv.z>2.65;
 let decke=select(.075,.263,schwinge);
 let n=normalize(mix(glatte,flach,select(decke,.019,typ==7||typ==9||typ==6)));
 let l=max(0.,dot(n,C.sun.xyz));
 let f=abs(uv.x*2.-1.);
 let breit=fwidth(uv.x);
 let laenge=fwidth(uv.y);
 let kiel=1.-smoothstep(.005,.032+breit,f);
 let fein=1.-smoothstep(.024,.179,breit);
 let nah=1.-smoothstep(.56,2.4,distance(o.ort,C.eye.xyz));
 let lokal=o.lokal.xyz;
 let q=lokal*vec3f(1300.,1380.,1520.);
 let korn=variabel(floor(q))-.5;
 let linie=uv.y*mix(46.,229.,select(0.,1.,schwinge))-f*(6.+5.9*uv.y)+uv.w*27.;
 let spur=sin(linie+sin(uv.y*9.+uv.w*33.)+.47*korn)*.77+.34*sin(linie*1.41+4.9);
 let bart=1.+(.048+.163*seide)*korn*nah+seide*fein*(.153*spur*(1.-smoothstep(.015,.064,laenge))+.177*kiel-.136*f*f-.078*smoothstep(.886,.998,uv.y));
 let sun=shadow(o.ort,n);
 let blick=clamp(dot(n,e),0.,1.);
 let spiegel=normalize(e+C.sun.xyz);
 let spek=pow(max(0.,dot(n,spiegel)),28.);
 let iriz=.0123*pow(1.-blick,2.27);
 let through=seide*max(0.,dot(-n,C.sun.xyz))*.36;
 let k=clamp(n.y*.52+.485,0.,1.);
 let extra=.097+.073*(1.-smoothstep(3.,16.,o.ort.y));
 let ambient=mix(vec3f(.082,.069,.047),vec3f(.473,.515,.661),k)+vec3f(.869,.644,.44)*extra;
 let illum=ambient+(1.45*l+through)*sun*vec3f(1.235,.938,.63);
 let kehle=smoothstep(.077,.204,lokal.z)*(1.-smoothstep(-.052,.051,lokal.y));
 let mitte=1.-smoothstep(.021,.161,abs(lokal.z-.002));
 let mantle=1.-smoothstep(.053,.102,abs(lokal.x));
 let falte=(.062+.132*mantle)*mitte*(1.-smoothstep(-.011,.052,lokal.y));
 let achsel=select(0.,smoothstep(.034,.076,abs(lokal.x))*mitte*A.fluegel.x,typ==0||typ==10);
 let mask=1.-.422*kehle-falte-.113*(1.-smoothstep(.02,.104,lokal.y))*mantle-.337*achsel;
 // tail feathers cross the middle. The winding belongs to the spring,
 // also where the flag extends to the opposite side.
 let rechts=select(lokal.x>0.,o.lokal.w<2.08,typ==2);
 let ventral=select(0.,1.,schwinge&&((front!=(C.sun.w>.5))==rechts));
 let unterseite=ventral*select(1.-smoothstep(.26,.82,A.fluegel.x),1.,typ==2);
 let rot=vec3f(.647,.069,.042)*(.68+.301*uv.y+.159*uv.w);
 let buerzel=select(0.,1.,typ==0)*(1.-smoothstep(-.019,.009,lokal.y))*(1.-smoothstep(-.141,-.102,lokal.z));
 var pigment=mix(o.farbe,rot,max(unterseite,buerzel));
 // A skin surface above the arch. The thin red rows of feathers
 // run out with the cheek shape and evade the lid.
 let w=(lokal.z-.168)/.044;
 let y=(lokal.y-.055-.141*(lokal.z-.168))/.0364;
 let kontur=w*w+y*y-.254*w+.163*w*y+.084*y-.19*w*y*y;
 let auge=length((lokal.zy-vec2f(.1688,.065))/.013);
 let rand=max(.017,fwidth(kontur)*.593);
 let h=(1.-smoothstep(.983-rand,1.021+rand,kontur+.075*korn*nah+.017*sin(107.*y+5.8*w)))*smoothstep(.016,.039,abs(lokal.x));
 let falz=25.9*(y+.081-.243*w*w+.018*sin(3.7*w))+.16*sin(13.*w)+.43*korn;
 let falzbreit=fwidth(falz);
 let strich=smoothstep(.876,.972,cos(falz))*(1.-smoothstep(.57,3.47,falzbreit));
 let haut=vec3f(.921,.864,.801)*(.955+.042*w+.044*y+.062*korn+.016*sin(67.*auge+.77*korn)*nah);
 let wangen=mix(haut,vec3f(.577,.213,.145),strich*smoothstep(.978,1.51,auge)*smoothstep(.0,.34,-y)*(.299+.29*korn)*(1.-smoothstep(.49,.957,abs(w))));
 if((typ==3&&uv.z<1.5)||typ==8){
   let randrot=1.-.181*exp(-abs(kontur-1.)*7.);
   pigment=mix(pigment*randrot,wangen*(.76+.24*smoothstep(.71,1.57,auge)),h);
 }
 let gold=unterseite*vec3f(.182,.068,.011)*(.26+.74*sun)*(.44+.56*f)*pow(1.-blick,1.52);
 let glanz=vec3f(.76,.879,1.)*(sun*spek*(.019+.019*seide)+iriz);
 var col=pigment*pigment*illum*bart*mask+gold+glanz;
 if(typ==9||typ==6){
    let ritze=.935+(.061*korn+.021*sin(287.*uv.y+1.43*cos(16.*uv.x)+.91*korn))*nah;
    col=pigment*pigment*illum*ritze+.081*vec3f(.83,.88,1.)*spek*(.37+sun)+.023*vec3f(.83,.93,1.)*pow(1.-blick,3.);
 }
 if(eis){
    let z=uv.y;
    let iris=vec3f(.887,.716,.376)*(.89+.061*cos(uv.x*301.+.42*sin(16.*z))+.063*korn);
    let farbe=mix(vec3f(.066,.054,.041),iris,smoothstep(.491,.529,z)*(1.-smoothstep(.86,.992,z)));
    let schimmer=clamp(.061+.21*n.y,.0,.29);
    let licht=pow(max(0.,dot(n,normalize(e+vec3f(.21,.917,-.34)))),320.);
    let augenblick=length(vec2f(cos(uv.x*TAU),sin(uv.x*TAU))*z-vec2f(.209,.267));
    let punkt=1.-smoothstep(.084,.166,augenblick);
    col=farbe*farbe*illum+vec3f(.337,.496,.6)*schimmer*schimmer+vec3f(.055,.078,.096)*pow(1.-blick,4.)+vec3f(.987,1.,1.)*(licht*.782+sun*spek*spek*spek*.92+punkt*.877);
 }
 return vec4f(mix(col,vec3f(.23,.374,.442),1.-exp(-.0022*distance(C.eye.xyz,o.ort))),2.);
}
`;
  var { sin: dr, cos: kr, abs: Tp, PI: EA } = Math;
  function zp(e, t) {
    let i = e.yaw, n = e.haltung ?? e.pitch ?? 0, s = e.roll ?? 0, r = e.sitz || e.wunsch?.s, o = r?.astform, R = e.modus === "anflug" ? g(0.696, 0.966, e.alter / e.wunsch.dauer) : e.modus === "start" ? 1 - g(0.01, 0.78, e.sprung ?? 0) : 1, l = new Float32Array(32), I = wa(r, i, l), a = I === null ? n : n - R * Math.max(0, n - Math.max(0.378, 0.46 + 0.61 * I)), m = I === null ? 0 : R * Math.max(0, a - I + 0.133), A = new L(dr(i) * kr(a), dr(a), -kr(i) * kr(a)), q = new L(kr(i), 0, dr(i)).applyAxisAngle(A, s), V = q.clone().cross(A).normalize(), c = (e.blick ?? 0) + 0.022 * dr(4.19 * t), J = 1 - g(0.013, 0.079, Tp((t + 1.6) % 4.897 - 2.329)), p = o?.sx ?? 0, u = o?.sz ?? 0, y = o?.rx ?? 0, k = o?.rz ?? 0, Z = kr(i), C = dr(i), E = [Z * p + C * u, C * p - Z * u, Z * y + C * k, C * y - Z * k], U = e.modus === "anflug" ? g(0.84, 1, e.alter / e.wunsch.dauer) : e.modus === "start" ? 1 - (e.sprung ?? 0) : 1;
    return new Float32Array([...q, 0, ...V, 0, ...A, 0, e.x, e.y, e.z, 1, e.phase ?? t * 2 * EA * 3.48, e.kraft ?? 0.8, t, s, e.falt ?? 0, e.bremse ?? 0, e.eng ?? 0, a, e.fuss ?? 0, e.griff ?? 0, c, -F(a * 0.786, -0.71, 1.12) + (e.neigen ?? 0), 0.822 * s, e.schnabel ?? 0, J, e.drehen ?? 0, e.sprung ?? 0, e.boden ?? 0, e.sitz ? F(e.sitz.y + Nn - e.y, 0, 0.033) : 0, e.ruhe ?? 0, ...E, o?.r ?? 0, e.vorschub ?? 0, U, r?.y ?? 0, m, I === null ? 0 : 1, R, 0, ...l]);
  }
  async function ZA({ d: e, q: t, global: i, main: n, shader: s, hdr: r, schatten: o, shadow: R, shadowsGroup: l }) {
    let I = GPUBufferUsage, a = await s(uA + `
` + o + `
` + Ps);
    function m(U, S) {
      let h = e.createBuffer({ size: Math.ceil(U.byteLength / 4) * 4, usage: S | I.COPY_DST });
      return t.writeBuffer(h, 0, U), h;
    }
    let A = m(new Float32Array(80), I.UNIFORM);
    function q(U) {
      let [S, h, d] = aA(U);
      return { v: m(S, I.VERTEX), l: m(d, I.VERTEX), i: m(h, I.INDEX), n: h.length };
    }
    let V = q(true), c = q(false), J = [{ arrayStride: 44, attributes: [{ shaderLocation: 0, offset: 0, format: "float32x4" }, { shaderLocation: 1, offset: 16, format: "float32x3" }, { shaderLocation: 2, offset: 28, format: "float32x4" }] }, { arrayStride: 36, attributes: [3, 4, 5].map((U, S) => ({ shaderLocation: U, offset: 12 * S, format: "float32x3" })) }];
    function p(U, S) {
      U.setVertexBuffer(0, S.v), U.setVertexBuffer(1, S.l), U.setIndexBuffer(S.i, "uint32"), U.drawIndexed(S.n);
    }
    let u = false, y = e.createBindGroupLayout({ entries: [{ binding: 0, visibility: 3, buffer: {} }] }), k = e.createBindGroup({ layout: y, entries: [{ binding: 0, resource: { buffer: A } }] }), Z = await e.createRenderPipelineAsync({ layout: e.createPipelineLayout({ bindGroupLayouts: [i, y, R] }), vertex: { module: a, entryPoint: "fliegen", buffers: J }, fragment: { module: a, entryPoint: "farbe", targets: [{ format: r }] }, primitive: { topology: "triangle-list" }, depthStencil: { format: "depth24plus", depthWriteEnabled: true, depthCompare: "less" } });
    function C(U, S, h = n) {
      if (!S.ara) return;
      U.setPipeline(Z), U.setBindGroup(0, h.group), U.setBindGroup(1, k), U.setBindGroup(2, l);
      let d = S.ara;
      h === n && (u = Math.hypot(S.x - d.x, S.y - d.y, S.z - d.z) * Math.tan(S.fov * EA / 360) < (u ? 1.13 : 0.99)), p(U, h === n && u ? V : c);
    }
    let E = await e.createRenderPipelineAsync({ layout: e.createPipelineLayout({ bindGroupLayouts: [i, y] }), vertex: { module: a, entryPoint: "fliegen", buffers: J }, primitive: { topology: "triangle-list" }, depthStencil: { format: "depth24plus", depthWriteEnabled: true, depthCompare: "less" } });
    return C.schatten = (U, S, h) => {
      S.ara && (t.writeBuffer(A, 0, zp(S.ara, S.sek)), U.setPipeline(E), U.setBindGroup(0, h.group), U.setBindGroup(1, k), p(U, c));
    }, C;
  }
  var jp = (e) => new Promise((t, i) => {
    let n = document.createElement("script");
    n.src = "Data/" + ({"kapok":"kapok","wuergfeige":"strangler-fig","mahagoni":"mahogany","paranuss":"brazil-nut","bretter":"buttress-tree","capirona":"capirona","kautschuk":"rubber-tree","gumbolimbo":"gumbo-limbo","jequitiba":"jequitiba","jatoba":"jatoba","buriti":"buriti","socratea":"stilt-palm","huasai":"huasai","cetico":"cetico","acai":"acai","kakao":"cacao","inga":"ice-cream-bean","ameisenbaum":"ant-tree","bambuspalme":"bamboo-palm","wildbanane":"wild-banana","monstera":"monstera","rostrata":"hanging-heliconia","helikonie":"heliconia","blattpfeffer":"mexican-pepperleaf","anthurie":"anthurium","schwertfarn":"sword-fern","einblatt":"peace-lily","mangrovenfarn":"mangrove-fern","taro":"taro","rosettenfarn":"rosette-fern","bahiagras":"bahiagrass","victoria":"amazon-water-lily","boden":"ground"})[e] + ".js", n.onerror = () => i(Error("The file Data/" + ({"kapok":"kapok","wuergfeige":"strangler-fig","mahagoni":"mahogany","paranuss":"brazil-nut","bretter":"buttress-tree","capirona":"capirona","kautschuk":"rubber-tree","gumbolimbo":"gumbo-limbo","jequitiba":"jequitiba","jatoba":"jatoba","buriti":"buriti","socratea":"stilt-palm","huasai":"huasai","cetico":"cetico","acai":"acai","kakao":"cacao","inga":"ice-cream-bean","ameisenbaum":"ant-tree","bambuspalme":"bamboo-palm","wildbanane":"wild-banana","monstera":"monstera","rostrata":"hanging-heliconia","helikonie":"heliconia","blattpfeffer":"mexican-pepperleaf","anthurie":"anthurium","schwertfarn":"sword-fern","einblatt":"peace-lily","mangrovenfarn":"mangrove-fern","taro":"taro","rosettenfarn":"rosette-fern","bahiagras":"bahiagrass","victoria":"amazon-water-lily","boden":"ground"})[e] + ".js is missing. Extract the entire folder.")), window.walddaten = (s) => {
      n.remove(), window.walddaten = null, t(s);
    }, document.head.append(n);
  });
  async function QA(e, t, i) {
    return await oA(e, { fehler: i, status: t, flug: { tier: ZA, verbunden: true }, daten: jp, arten: Ae, wald: Kn, pflanze: xa, sonne: eI, netz: Xa, profil: sI, shaderNetz: Ps, ordne: Da, imNahfeld: Ha });
  }
  var Gp = Nt, { abs: Ny, min: Wy, max: dA, hypot: kA, sin: _o, cos: yl } = Math, ri = Cn(1275861), tR = class {
    constructor() {
      this.buffer = {}, this.bett = {}, this.an = true, this.laut = 0.72, this.paused = true, this.lastRuf = -5, this.n = 0, this.clip = 0, this.quelle = null, this.naechster = 1.86, this.uhr = 0;
    }
    async bereit(t = false) {
      if (!this.ctx) {
        this.ctx = new AudioContext({ latencyHint: "interactive" });
        let i = this.ctx;
        this.mix = i.createGain(), this.master = i.createGain(), this.dyn = i.createDynamicsCompressor(), Object.assign(this.dyn.threshold, { value: -10 }), this.dyn.knee.value = 9, this.dyn.ratio.value = 5, this.dyn.attack.value = 8e-3, this.dyn.release.value = 0.23, this.mix.connect(this.dyn), this.dyn.connect(this.master), this.master.connect(i.destination), this.master.gain.value = 0, this.stereo = i.createConvolver();
        let s = i.createBuffer(2, Math.floor(i.sampleRate * 1.19), i.sampleRate);
        for (let o = 0; o < 2; o++) {
          let R = s.getChannelData(o);
          for (let l = 0; l < s.length; l++) {
            let I = l / i.sampleRate;
            R[l] = (ri() * 2 - 1) * Math.exp(-I * 5.7) * g(0.016, 0.043, I);
          }
        }
        this.stereo.buffer = s;
        let r = i.createBiquadFilter();
        r.type = "lowpass", r.frequency.value = 5900, this.stereo.connect(r), r.connect(this.mix), this.ready = Promise.all(Object.entries(Gp).map(async ([o, R]) => {
          let l = Uint8Array.fromBase64 ? Uint8Array.fromBase64(R) : Uint8Array.from(atob(R), (V) => V.charCodeAt(0)), I = this.buffer[o] = await i.decodeAudioData(l.buffer);
          if (!["wald", "ufer", "wind"].includes(o)) return;
          let a = i.createGain(), m = i.createStereoPanner(), A = i.createBiquadFilter();
          A.frequency.value = 15300, A.Q.value = 0.23;
          let q = i.createBufferSource();
          q.buffer = I, q.loop = true, a.gain.value = 0, q.connect(A), A.connect(m), m.connect(a), a.connect(this.mix), q.start(0, ri() * I.duration), this.bett[o] = { gain: a, pan: m, eq: A, source: q };
        }));
      }
      if (t) return this.ready;
      await this.ctx.resume(), await this.ready, this.regle();
    }
    regle() {
      this.ctx && this.master.gain.setTargetAtTime(this.an && !this.paused ? this.laut : 0, this.ctx.currentTime, 0.075);
    }
    play(t, i, n = 1, s = 0, r = 0.14, o = 0, R = 0) {
      if (!this.ctx || !this.buffer[t] || !this.an || this.paused) return;
      let l = this.ctx, I = l.createBufferSource(), a = l.createGain(), m = l.createStereoPanner();
      if (I.buffer = this.buffer[t], I.playbackRate.value = n, m.pan.value = s, a.gain.value = i, I.connect(m), m.connect(a), a.connect(this.mix), r > 0) {
        let q = l.createGain();
        q.gain.value = r, a.connect(q), q.connect(this.stereo);
      }
      let A = l.currentTime + o;
      return I.start(A), R && (a.gain.setValueAtTime(i, A), a.gain.exponentialRampToValueAtTime(1e-4, A + R), I.stop(A + R + 0.01)), { s: I, g: a, a: m };
    }
    glocke(t, i, n) {
      if (!this.ctx || !this.an || this.paused) return;
      let s = this.ctx, r = s.currentTime + i;
      for (let [o, R, l] of [[1, 1, 0.97], [2.003, 0.24, 0.62], [3.99, 0.066, 0.36]]) {
        let I = s.createOscillator(), a = s.createGain(), m = s.createGain();
        I.type = "sine", I.frequency.setValueAtTime(t * o, r), a.gain.setValueAtTime(0, r), a.gain.linearRampToValueAtTime(R * n, r + 0.014), a.gain.exponentialRampToValueAtTime(1e-5, r + l), m.gain.value = 0.29, I.connect(a), a.connect(this.mix), a.connect(m), m.connect(this.stereo), I.start(r), I.stop(r + l + 0.01);
      }
    }
    ereignis(t, i) {
      if (t === "schlag") {
        let n = (this.n + 1 + (ri() < 0.31 ? 1 : 0)) % 4;
        this.n = n;
        let s = (0.96 + 0.12 * ri()) * (this.clip ? 0.894 : 1);
        this.play("fluegel" + n, 0.124 * i * (n === 3 ? 0.67 : 1), s, 0.064 * _o(this.n * 21), 0.074);
      }
      t === "abstoss" && this.play("ast", 0.218, 1.14, 0, 0.19), t === "sitz" && (this.play(i.boden ? "laub0" : "ast", 0.393, 0.91, 0, 0.21), this.play("fluegel1", 0.145, 0.68, 0, 0.19, 0.04)), t === "ruf" && (this.play(ri() > 0.62 ? "ruf2" : "ruf0", 0.526, 0.934 + ri() * 0.12, 0.01, 0.36), this.play("ruf1", 0.163, 1.03, -0.57 + ri() * 1.14, 0.59, 1.72)), t === "wasser" && this.play("wasser", 0.77, 0.973, 0, 0.19), t === "streifenWasser" && this.play("spritzer", 0.443, 1.02 + 0.17 * ri(), i * 0.37, 0.12), t === "streifen" && this.play("laub" + [0, 2, 3][Math.floor(ri() * 3)], 0.316 * i, 0.92 + ri() * 0.58, (ri() - 0.5) * 0.8, 0.18), t === "sturz" && (i !== "Water" && this.play("laub1", 0.718, 0.739, 0, 0.31), this.play("ruf1", 0.23, 1.057, 0.05, 0.41)), t === "aufprall" && this.play("ast", 0.388, 0.573, 0.06, 0.12), t === "feder" && (this.glocke([659.255, 739.99, 880, 987.77, 1108.73][i % 5], 0, 0.068), this.glocke(1318.51, 0.059, 0.022)), (t === "kapitel" || t === "ziel") && ([440, 659.255, 880, 1108.73, 1318.51].slice(0, t === "ziel" ? 5 : 3).forEach((n, s) => this.glocke(n, 0.21 + s * 0.159, 0.063)), this.play("ruf2", 0.219, 0.94, -0.4, 0.51, 0.86));
    }
    bild(t, i) {
      if (!this.ctx || this.paused || !this.an) return;
      let n = this.ctx.currentTime, s = t.y - dA(0, ht(t.x, -t.z)), r = g(3, 19, t.v), o = ut(ni(-t.z) - t.x), R = kA(dA(0, Ui(t.x, -t.z)), t.y), l = F(o * 0.078 * yl(i.yaw), -0.67, 0.67), I = g(9, 53, s), a = (m, A, q, V, c) => {
        let J = this.bett[m];
        J && (J.gain.gain.setTargetAtTime(A, n, 0.29), J.pan.pan.setTargetAtTime(q, n, 0.21), J.eq.frequency.setTargetAtTime(V, n, 0.32), J.source.playbackRate.setTargetAtTime(c, n, 0.26));
      };
      if (a("wald", (0.889 - 0.54 * r) * (1 - 0.86 * I), 0.17 * _o(0.23 * t.zeit), 16900 - I * 10900, 1), a("ufer", (0.086 + 0.64 / (1 + R * 0.183)) * (1 - g(21, 89, R)), l, 14500 - 10600 * g(1, 35, R), 0.91), a("wind", 0.053 + 0.61 * r + 0.163 * I + 0.226 * t.stress, F(-t.roll * 0.34, -0.6, 0.6), 721 + r * 5646 + 2516 * I, 0.81 + 0.32 * r), n > this.lastRuf && I < 0.87 && (this.play("ruf1", 0.074, 0.89 + ri() * 0.16, _o(0.51 * n) * 0.79, 0.57), this.lastRuf = n + 18 + ri() * 29), t.zeit < this.uhr - 0.5 && (this.naechster = t.zeit + 2.7, this.quelle = null), this.uhr = t.zeit, t.zeit >= this.naechster && I < 0.811) {
        let m = !!this.antwort;
        m || (this.seite = ri() < 0.52 ? -1 : 1);
        let A = i.yaw + (m ? -1 : 1) * this.seite * (0.57 + 0.89 * ri()), q = m ? "antwort" : ri() < 0.5 ? "rufwald0" : "rufwald1", V = 18 + 13 * ri(), c = this.play(q, 0.115, 0.872 + 0.22 * ri(), Math.sin(A - i.yaw), 0.36);
        this.quelle = { x: t.x + Math.sin(A) * V, z: t.z - yl(A) * V, y: 13.6 + 0.5 * ht(t.x, -t.z), signal: c, ende: t.zeit + 2.6 }, this.antwort = !m && ri() < 0.72, this.naechster = t.zeit + (this.antwort ? 2.16 + 1.43 * ri() : 5.7 + 6.84 * ri());
      }
      if (this.quelle?.signal && this.quelle.ende > t.zeit) {
        let m = this.quelle, A = ut(m.x - t.x), q = ut(m.z - t.z), V = kA(A, m.y - t.y, q);
        m.signal.a.pan.setTargetAtTime(F((A * yl(i.yaw) + q * _o(i.yaw)) / Math.max(0.4, V), -0.967, 0.967), n, 0.084), m.signal.g.gain.setTargetAtTime(0.246 / (1 + 241e-5 * V * V), n, 0.063);
      }
      this.clip = I > 0.82;
    }
  };
  var { sin: UA, cos: Kl, hypot: Cl, floor: Ly, max: an, min: yA, atan2: mn, abs: Bi, PI: by } = Math, Wn = (e, t) => Cl(e.x - t.x, e.y - t.y, e.z - t.z), Tl = ["River gold", "Above the canopy", "Homeward bound"], eR = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0") + "," + Math.floor(e * 10) % 10, Mp = [[2, [[17, 5.3], [36, 3.8, 0.7], [58, 2.4, -1.7], [77, 3.6, 0.41], [98, 4.7, 1.3], [122, 6.1, -0.7], [141, 5.8, -1.2], [156, 5.14, 0]]], [5, [[194, 9], [213, 18], [236, 29], [259, 42, -5], [284, 49, -18], [309, 52, -29], [334, 48, -18], [360, 46, -7], [383, 40, -0.7], [401, 28], [417, 16], [432, 7.3]]], [0, [[471, 5.5], [492, 4.3], [513, 3.1], [535, 7.4], [556, 15], [579, 24], [601, 36, 1], [624, 46, 12], [647, 47, 24], [670, 44, 21], [692, 39, 7], [712, 26], [729, 12], [746, 6.4]]]];
  function gp() {
    return Mp.map(([e, t], i) => {
      let n = zi[e], s = { ...n, z: n.z - (n.z > 2 || e === 0 ? 768 : 0), ast: true }, r = t.map(([o, R, l = 0], I) => ({ x: ni(o) + l, y: R, z: -o, ast: false, n: I }));
      return { name: Tl[i], ast: s, federn: r };
    });
  }
  function iR(e, t) {
    return { ...t, x: di(t.x, e.x), z: di(t.z, e.z) };
  }
  var wn = class {
    constructor({ spiel: t = true, hilfe: i = true, emit: n = () => {
    }, kapitel: s = 0 } = {}) {
      this.kurs = gp(), this.spiel = t, this.hilfe = i, this.emitTon = n, this.emit = this.ereignis.bind(this), this.v = kl(zi[[0, 2, 5][s]]), s === 2 && (this.v.sitz = { ...this.v.sitz, z: this.v.z - 768 }, this.v.z -= 768), this.zeit = 0, this.punkte = 0, this.an = 0, this.index = s, this.n = 0, this.stuerze = 0, this.kette = 0, this.hoch = 0, this.strecke = 0, this.best = 0, this.timer = 0, this.leucht = 0, this.fund = null, this.warte = false, this.fertig = false, this.flugzeit = 0, this.text = "", this.dauer = -1, this.bonus = 0, this.gebremst = false, this.versuch = 0, this.autoland = false, this.schnitt = 0, this.letzterSitz = this.v.sitz, this.lotse = false, this.funde = /* @__PURE__ */ new Set(), this.runde = false, this.sicher = null, this.spur = [], this.rueckflug = null, this.angle = 0, this.landewunsch = 0, this.tief = false, this.rekord = 0, this.linie = 0, this.hochSeit = 0, this.gesamt = 0, this.abstand = 25, this.gilt = false, this.messung = { abfluege: 0, landungen: 0, ast: 0, boden: 0, rufe: 0, max: 0 }, this.anpassen();
    }
    anpassen() {
      let t = this.v, i = this.kurs[this.index];
      if (this.ziel = this.spiel ? iR(t, i.federn[this.n] ?? i.ast) : null, this.lotse && !this.spiel) {
        let n = 1 / 0;
        for (let s of zi) {
          if (this.funde.has(s.id)) continue;
          let r = iR(t, s), o = Wn(r, t), R = Bi(ki(mn(r.x - t.x, t.z - r.z) - t.yaw)), l = o < 13 && (s.id === t.sitz?.id || R > 1.3), I = o + 25 * R + (l && this.funde.size < 7 ? 175 : 0);
          I < n && (n = I, this.ziel = { ...r, ast: true });
        }
      }
      this.folge = this.ziel && !this.ziel.ast ? iR(t, i.federn[this.n + 1] ?? i.ast) : null, this.ende = i.federn.length;
    }
    tiefflug(t) {
      this.spiel || (this.linie > 0 && this.abschluss(false), this.tief = t, this.gilt = false, t && (this.lotse = false, this.ziel = null, this.anpassen()), this.tipp(t ? "Stay within 2.5 m of the river surface" : "Low flight ended", 2.8));
    }
    abschluss(t = true) {
      let i = Math.floor(this.linie);
      this.gilt = false, this.linie = this.hochSeit = 0, this.abstand = 25;
      let n = i > this.rekord;
      n && (this.rekord = i, this.emitTon("bestweite", i)), t && i >= 3 && this.tipp((n ? "New record" : "Low flight") + " · " + i + " m", 2);
    }
    flusslauf(t) {
      let i = this.v;
      if (i.modus !== "flug") {
        this.linie && this.abschluss(false);
        return;
      }
      if (this.gilt = i.y <= 2.5 && i.y >= 0.1 && ht(i.x, -i.z) < -0.024, !this.gilt) {
        this.hochSeit += t, this.linie && this.hochSeit > 0.83 && this.abschluss();
        return;
      }
      this.hochSeit = 0, this.linie += t * i.v * Kl(i.pitch), this.linie >= this.abstand && (this.tipp(this.abstand + " m  ·  Keep going", 1.17), this.emitTon("feder", Math.min(11, Math.floor(this.abstand / 25))), this.abstand = this.abstand === 25 ? 50 : this.abstand + 50);
    }
    erkunden(t) {
      this.spiel || (t && this.tief && this.tiefflug(false), t && this.runde && (this.funde.clear(), this.runde = false), this.lotse = t, this.anpassen(), this.tipp(t ? "Land on all eight river perches" : "Guidance off · Free flight", 2.2));
    }
    tipp(t, i = 2) {
      this.text = t, this.dauer = this.zeit + i;
    }
    zielast() {
      let t = this.v, i = this.ziel;
      if (!i?.ast) return null;
      let n = Wn(i, t);
      return n > F(3.2 * t.v + 14, 21, 54) || n > 22 && (Bi(ki(mn(i.x - t.x, t.z - i.z) - t.yaw)) > 1.23 || Bi(i.y - t.y) > n * 0.68) ? null : i.id;
    }
    aktion() {
      let t = this.v;
      if (!this.fertig) if (t.modus === "sitz") {
        this.warte && (this.index++, this.n = 0, this.warte = false, this.anpassen()), this.an = 1, this.landewunsch = 0, this.dauer = -1;
        let i = this.ziel && this.spiel ? mn(this.ziel.x - t.x, t.z - this.ziel.z) : t.yaw;
        cA(t, this.emit, i);
      } else if (t.modus === "flug") {
        let i = this.zielast();
        if (this.landewunsch > this.zeit) {
          this.landewunsch = 0, this.tipp("Landing canceled", 1);
          return;
        }
        if (Qr(t, this.emit, i)) {
          this.landewunsch = 0;
          return;
        }
        this.landewunsch = this.zeit + 4.5, this.landeId = i, this.tipp(i != null ? "Turn toward the branch and slow down" : "Find a clear branch or dry ground", 2.2);
      } else t.modus === "anflug" && t.alter < t.wunsch.dauer * 0.83 ? (us(t, { x: t.x, y: t.y, z: t.z, yaw: t.yaw, pitch: F(t.pitch, -0.39, 0.31), v: an(6.7, t.v) }), this.tipp("Going around", 1.3), this.landewunsch = 0) : t.modus === "sturz" && t.alter > 0.56 && this.zurueck(true);
    }
    rufen() {
      pA(this.v, this.emit);
    }
    ereignis(t, i) {
      this.emitTon(t, i);
      let n = this.v;
      if (t === "sturz" && (this.spiel || (this.rueckflug = this.spur.find((s) => this.zeit - s.t >= 2.8 && this.zeit - s.t <= 18) ?? null), this.stuerze++, this.kette = 0, this.landewunsch = 0, this.tipp(i === "Leaves" ? "Lost lift in the foliage" : i === "Wood" ? "Hit a branch or trunk" : i === "Water" ? "Touched the water" : "Hit the ground", 2.1)), t === "anflug" && (this.landewunsch = 0, this.tipp(i.boden ? "Ground landing" : "Branch landing", 1.3)), t === "ruf" && this.messung.rufe++, t === "abstoss" && this.messung.abfluege++, t === "sitz") if (this.messung.landungen++, this.messung[i.boden ? "boden" : "ast"]++, this.letzterSitz = i, this.sicher = null, this.an = 0, this.spur.length = 0, this.rueckflug = null, this.spiel && this.ziel.ast && i.id === this.ziel.id) this.gebremst = false, this.punkte += 350, this.landewunsch = 0, this.dauer = -1, this.index === this.kurs.length - 1 ? (this.fertig = true, this.emitTon("ziel")) : (this.warte = true, this.emitTon("kapitel"));
      else if (!this.spiel && i.id >= 0 && this.lotse) {
        let s = !this.funde.has(i.id);
        this.funde.add(i.id), this.funde.size === zi.length ? (this.runde = true, this.lotse = false, this.emitTon("ziel"), this.tipp("All eight river perches discovered", 5.5)) : (s && this.emitTon("kapitel"), this.tipp(s ? "New river perch · " + this.funde.size + " of 8" : "You have already visited this perch", 2.36)), this.anpassen();
      } else this.tipp(i.boden ? "Landed on the ground" : "Safely perched", 2.5);
    }
    sammle() {
      let t = this.v;
      this.fund = this.ziel, this.leucht = this.zeit + 1.14, this.n++, this.kette++, this.hoch = an(this.hoch, this.kette), this.bonus = 100 + yA(5, this.kette - 1) * 15, this.punkte += this.bonus, this.versuch = 0, this.emitTon("feder", this.n - 1), this.anpassen();
      let i = { x: t.x, y: t.y, z: t.z, v: yA(11, t.v), pitch: t.pitch, yaw: t.yaw }, n = mn(this.ziel.x - t.x, t.z - this.ziel.z);
      i.yaw = n;
      let s = 3.1;
      Lt(t.x + UA(n) * s, t.y, t.z - Kl(n) * s, 0.27) || (this.sicher = i), this.ziel.ast ? this.tipp("One more branch landing", 1.7) : this.dauer = -1;
    }
    speichere() {
      let t = this.v;
      if (!(t.alter < 0.8 || t.laub > 2e-3 || t.risiko > 0.02 || Bi(t.roll) > 0.68 || Bi(t.pitch) > 0.47)) {
        if (t.y < 62) {
          let i = UA(t.yaw), n = -Kl(t.yaw);
          for (let s = 0; s <= 38; s++) {
            let r = t.x + i * s * 0.5, o = t.z + n * s * 0.5;
            if (t.y - an(0, ht(r, -o)) < 0.96 || Lt(r, t.y, o, 0.377)) return;
            for (let R of [-0.429, 0.429]) if (Lt(r + R * n, t.y, o - R * i, 0.28)) return;
          }
        }
        this.spur.unshift({ x: t.x, y: t.y, z: t.z, yaw: t.yaw, pitch: 0, v: 7.82, t: this.zeit }), this.spur.length > 35 && this.spur.pop();
      }
    }
    zurueck(t = false) {
      this.tief && this.linie && this.abschluss(false);
      let i = this.v, n = i.zeit, s = i.distanz, r = kl(this.letzterSitz);
      r.zeit = n, r.distanz = s, this.v = r, this.landewunsch = 0, this.schnitt++, this.dauer = -1;
      let o = !this.spiel && t && this.rueckflug;
      this.rueckflug = null, this.spur.length = 0, o ? (us(r, o), this.an = 1, this.tipp("Back in the air", 1.45)) : this.spiel && this.sicher && !this.warte && !this.fertig ? (us(r, this.sicher), this.an = 1) : this.an = 0, this.anpassen();
    }
    naechsterStart() {
      let t = this.v, i = 1 / 0, n = null;
      for (let s of zi) {
        let r = iR(t, s), o = Wn(t, r);
        o < i && (i = o, n = r);
      }
      this.letzterSitz = n, this.sicher = null, this.zurueck();
    }
    schritt(t, i = In) {
      let n = this.v;
      if (this.zeit += i, this.an && !this.fertig && n.modus !== "sturz" && (this.flugzeit += i), n.modus === "sturz" && n.alter > 1.82) {
        this.zurueck(true);
        return;
      }
      this.ziel && (Bi(this.ziel.x - n.x) > 768 / 2 || Bi(this.ziel.z - n.z) > 768 / 2) && this.anpassen();
      let s = this.steuerung(mA(n, t, i)), r = n.distanz;
      if (Ul(n, s, i, this.emit), this.tief && this.flusslauf(i), this.strecke += n.distanz - r, this.messung.max = an(this.messung.max, n.y), n.modus === "flug" && (!this.spiel && n.zaehler % 68 === 0 && this.speichere(), this.ziel && !this.ziel.ast && Wn(this.ziel, n) < (this.hilfe ? 3.5 : 2.99) && this.sammle(), n.zaehler % 14 === 0)) {
        let o = this.zielast(), R = this.landewunsch > this.zeit;
        if (n.tipp = Zr(n, R ? this.landeId ?? o : o, !R), n.tipp && (R || this.hilfe && o != null && n.tipp.dist <= 13.42)) {
          let l = n.tipp.s;
          this.landewunsch = 0, Qr(n, this.emit, l.id >= 0 ? l.id : null);
        }
      }
    }
    steuerung(t) {
      let i = this.v, n = this.ziel;
      if (!this.hilfe || !n || i.modus !== "flug") return t;
      let s = Wn(i, n), r = this.folge, o = n.x - i.x, R = i.z - n.z, l = Bi(ki(mn(o, R) - i.yaw)), I = Bi(mn(n.y - i.y, an(1, Cl(o, R))) - i.pitch), a = r ? F((11 - s) / 10, 0, 0.91) * (1 - g(0.32, 0.68, an(l, I))) : 0, m = n.x + (r ? r.x - n.x : 0) * a * 0.52, A = n.y + (r ? r.y - n.y : 0) * a * 0.52, q = n.z + (r ? r.z - n.z : 0) * a * 0.52, V = mn(m - i.x, i.z - q), c = Cl(m - i.x, i.z - q), J = ki(V - i.yaw), p = mn(A + (n.ast ? 0.32 : 0) - i.y, an(4.14, c)), u = F(J * 2.88 - 0.48 * i.roll, -1, 1), y = F(p * 1.94 - 0.483 * i.pitch + 0.043 * Bi(i.roll), -0.94, 0.997);
      return { ...t, manuellX: Bi(t.x), manuellY: Bi(t.y), x: F(t.x + u * (1 - Bi(t.x)), -1, 1), y: F(t.y + y * (1 - Bi(t.y)), -1, 1), bremsen: t.bremsen || Bi(J) > 1.05 || n.ast && s < 18 || s < 14 && an(l, I) > 0.62 };
    }
  };
  var { cos: Oi, sin: Xi, tan: zl, abs: nR, atan: KA, atan2: Np, hypot: Wp, min: wp, max: An, PI: jl } = Math;
  function Bp(e, t) {
    if (e.id >= 0) return { winkel: -1.67, hoch: 0.142 };
    let i = 1e6, n, r = !!e.boden ? 0.395 : 0.154;
    qe(e);
    for (let o of [-1.64, -1.23, -1.93, -0.9, 1.58, 1.13, 1.98, 0.93]) for (let R of [r, r + 0.27, r + 0.48]) {
      let l = -Xi(t + o) * Oi(R), I = Oi(t + o) * Oi(R), a = nR(o + 1.64) * 0.21 + (R - r) * 1.58;
      for (let m = 0; m < 10 && a < i; m++) {
        let A = 0.241 + m * 0.161, q = e.x + A * l, V = e.z + A * I, c = e.y + 0.135 + A * Xi(R);
        if (c < An(0, ht(q, -V)) + 0.13) a += 25;
        else {
          let J = Lt(q, c, V, 0.097);
          a += J > 1 ? 6 : J;
        }
      }
      if (a < i && (n = { winkel: o, hoch: R }, i = a), a === 0) return n;
    }
    return n;
  }
  var Bn = class {
    constructor() {
      this.cut = 0, this.index = 0, this.bogen = 0, this.hoch = 0, this.letzter = -1, this.alt = 0, this.sicht = 1, this.zeit = 0, this.basisY = 0, this.zoom = 1, this.blickAktiv = false, this.los = 0, this.ruecklauf = false, this.stabil = true;
    }
    wechsel() {
      this.index = (this.index + 1) % 3, this.zentriere(), this.index !== 1 && (this.cut++, this.letzter = -1);
    }
    abheben(t) {
      this.zentriere(), (!this.vonAst || nR(ki(t.richtung - this.vonAst.yaw)) > 1.18) && (this.vonAst = null, this.letzter = -1);
    }
    zentriere() {
      this.bogen = this.hoch = this.los = 0, this.blickAktiv = this.ruecklauf = false;
    }
    zoome(t) {
      this.zoom = F(this.zoom * Math.exp(t * 104e-5), 0.73, 1.66);
    }
    umsehen(t) {
      this.blickAktiv && !t && (this.los = 0.086, this.ruecklauf = true), this.blickAktiv = t, t && (this.ruecklauf = false);
    }
    schwenk(t, i) {
      this.bogen = ki(this.bogen + t), this.hoch = F(this.hoch + i, -1.17, 1.14);
    }
    folge(t, i, n = false, s = 16 / 9, r = t.v) {
      let o = this.zeit += i, R = this.letzter !== t.schnitt;
      R && (this.cut++, this.letzter = t.schnitt);
      let l = r.modus === "anflug", I = r.modus === "sitz", a = r.modus === "start", m = r.modus === "sturz";
      if (this.ruecklauf && !this.blickAktiv && !I && (this.los -= i, this.los <= 0)) {
        let Et = 1 - Math.exp(-i * 8.98);
        this.bogen -= F(ki(this.bogen) * Et, -5.27 * i, 5.27 * i), this.hoch -= F(this.hoch * Et, -3.58 * i, 3.58 * i), nR(this.bogen) + nR(this.hoch) < 1e-3 && this.zentriere();
      }
      let A = I && !n ? g(0.23, 2.56, r.alter) : 0, q = g(2, 26, r.y - ht(r.x, -r.z)), V = g(9.4, 19, r.v), c = this.index === 1, J = this.index === 2 && !n && !m && (!a || r.sprung > 0.91) && !I, p = n || I, u = l ? g(0.42, 1, r.alter / r.wunsch.dauer) : 0;
      l && this.plan !== r.wunsch && r.alter >= 0.26 * r.wunsch.dauer && (this.plan = r.wunsch, this.blick = Bp(r.wunsch.s, r.wunsch.richtung)), l || I || (this.blick = null);
      let y = t.hilfe || r.sitz?.id < 0 ? this.blick?.winkel ?? -1.67 : -0.59, k = this.blick?.hoch ?? 0.136, Z = 0, C = n ? -2.216 + 0.102 * Xi(0.117 * o) : l ? Z * u : p ? nt(Z, y, A) : 0, U = (a && !t.hilfe ? r.richtung + ki(r.yaw - r.richtung) * g(0.12, 0.25, r.alter - r.drehzeit) : r.yaw) + this.bogen + C, S = n ? 0.128 + 0.061 * Xi(0.17 * o) : p ? k - 0.021 * (1 - A) : m ? 0.43 : l ? nt(0.242, k, u) : 0.238 - 0.887 * r.pitch * (a && !t.hilfe ? g(0.23, 0.77, r.alter - r.drehzeit) : 1) + 0.067 * q, h = F(S + this.hoch, -1.36, 1.38), d = I && !n && !r.sitz?.boden ? g(-0.27, 0.97, Oi(U - r.yaw)) * A : 0, K = n ? 1.27 : this.zoom * (p ? nt(1.79, 1.36, A) + 0.192 * d : l ? 2.12 - 0.33 * u : m ? 2.55 : c ? 1.694 : 2.69 + 0.294 * V), G = n ? 37 : p ? nt(47, 39, A) : l ? 54 - 6 * u : m ? 58 : c ? 56 : 60 + 4.4 * V, T = (Et, kt, ke) => R ? kt : rt(Et, kt, ke, i);
      if (R && (this.yaw = U), this.yaw += ki(U - this.yaw) * (1 - Math.exp(-(a ? t.hilfe ? 8.2 : 21 : l ? 9.8 : p && !this.blickAktiv ? 6.1 : 20) * i)), this.beta = T(this.beta, h, a ? 8.44 : p ? 8.51 : 14.7), this.rad = T(this.rad, K, 3.55), this.fov = T(this.fov, G, 3.58), this.seite = T(this.seite, n && s > 1.09 ? -0.194 : 0, 3.38), this.unten = T(this.unten, n ? s < 1.09 ? -0.126 : -0.053 : p ? -0.056 - 0.087 * d : l ? 0.073 - 0.12 * u : m ? 0.01 : c ? 0.108 : 0.134, 7.58), this.bank = T(this.bank, m || this.stabil ? 0 : r.roll * (J ? 0.31 : 0.144), 5.24), this.agl = T(this.agl, r.y - An(0, ht(r.x, -r.z)), 1.74), this.basisY = T(this.basisY, r.y, 47), a && !R && this.vonAst) {
        let Et = this.vonAst, kt = r.alter;
        this.yaw = Et.yaw + ki(U - Et.yaw) * g(0, t.hilfe ? 0.764 : 0.43, kt), this.seite = nt(Et.seite, 0, g(0, 0.405, kt)), this.rad = nt(Et.rad, K, g(0, 0.52, kt)), this.fov = nt(Et.fov, G, g(0, 0.388, kt)), this.unten = nt(Et.unten, c ? 0.108 : 0.134, g(0, t.hilfe ? 0.76 : 0.41, kt));
      } else p && !R || n ? this.vonAst = { yaw: this.yaw, seite: this.seite, unten: this.unten, rad: this.rad, fov: this.fov } : this.vonAst = null;
      J !== this.ego && (this.ego = J, this.cut++);
      let z = this.cut, W = this.fov + An(0, (1.27 - s) * 21), N = { ara: r, wellen: r.wellen, blattflug: r.blattflug, cut: z, fov: W, bank: this.bank, agl: this.agl, exp: n ? 0.94 : 1, sek: r.zeit };
      if (J) return { ...N, x: r.x + 0.222 * Xi(r.yaw), y: r.y + 0.103, z: r.z - 0.222 * Oi(r.yaw), yaw: r.yaw + this.bogen, pitch: F(r.pitch - this.hoch, -1.42, 1.42), fov: 74, ego: true };
      let O = this.rad, M = Xi(this.yaw), w = -Oi(this.yaw), B = -M * Oi(this.beta), x = -w * Oi(this.beta), Y = Xi(this.beta);
      qe(r);
      let X = O;
      for (let Et = 0.53; Et < O; Et += 0.135) {
        let kt = r.x + B * Et, ke = r.z + x * Et, Vi = this.basisY + Y * Et;
        if (Vi < An(0, ht(kt, -ke)) + 0.153 || Lt(kt, Vi, ke, 0.056) >= (p && r.sitz?.id < 0 ? 1 : p ? 2 : 3)) {
          X = An(0.67, Et - 0.14);
          break;
        }
      }
      this.sicht = R ? X : T(this.sicht, X, X < this.sicht ? 27 : 4.31);
      let st = wp(X + 0.164, this.sicht), tt = r.x + B * st, It = r.z + x * st, Tt = An(this.basisY + Y * st, An(0, ht(tt, -It)) + 0.144), ti = p ? 0 : g(1.51, 0.74, st), ft = W + (c ? 13 : 15) * ti, dt = Np(r.y - Tt, Oi(this.beta) * st) + KA(2 * nt(this.unten, -0.014, ti) * zl(ft * jl / 360)), wt = this.yaw + KA(2 * this.seite * s * zl(W * jl / 360));
      return { ...N, x: tt, y: Tt, z: It, yaw: wt, pitch: F(dt, -1.459, 1.459), fov: ft };
    }
  };
  function sR(e, t, i, n) {
    let s = t.x - e.x, r = t.y - e.y, o = t.z - e.z, R = Wp(s, r, o), l = Oi(e.yaw) * s + Xi(e.yaw) * o, I = Xi(e.yaw) * s - Oi(e.yaw) * o, a = Oi(e.pitch) * r - Xi(e.pitch) * I, m = Xi(e.pitch) * r + Oi(e.pitch) * I, A = n / (2 * zl(jl * e.fov / 360) * An(0.062, m));
    return { x: i * 0.5 + (l * Oi(e.bank) + a * Xi(e.bank)) * A, y: n * 0.5 - (a * Oi(e.bank) - l * Xi(e.bank)) * A, tiefe: m, scale: A, d: R };
  }
  var { cos: CA, sin: Gl, abs: Fe, min: Qe, max: pi, sqrt: wl, round: qn, atan2: rR, hypot: vl, PI: JK } = Math, { clamp: de, S: Bl, winkel: Ol } = so, f = (e) => document.getElementById(e);
  function IR(e, t) {
    let i = String(t), n = e.firstChild;
    n?.nodeType === 3 && n === e.lastChild ? n.data !== i && (n.data = i) : e.textContent !== i && (e.textContent = i);
  }
  var Ht = (e, t) => IR(f(e), t), xl = (e, t) => {
    let i = e.querySelector("use");
    i.getAttribute("href") !== "#" + t && i.setAttribute("href", "#" + t);
  }, Op = matchMedia("(pointer:coarse)"), Ki = f("welt"), $i = new tR(), TA = new URLSearchParams(location.search), Ll = TA.has("test"), zA = Ll || TA.has("messung"), Pe = () => {
    try {
      localStorage.setItem("RioVerde.Ara.1", JSON.stringify($));
    } catch {
    }
  }, $ = { show: false, qualitaet: "auto", laut: 0.72, ton: true, schutz: true, invert: false, stabil: true, zentral: true, anlauf: Vl, sens: 1, weite: 0, rekord: 0, punkte: 0 };
  try {
    Object.assign($, JSON.parse(localStorage.getItem("RioVerde.Ara.1") || "{}"));
  } catch {
  }
  var $t, gt = "laden", lR = "menu", j, St, Dn = false, Dl = "rennen", AR = false, Hn = false;
  var Hl = 0, Es = 0, Ur = 0, xp = 0, xn = 0;
  var Ye = 0, oi = null, Fl = false, Zs = 0, Qs = 0, pR = 0, Ml = 0, Yl = 0, cn = true, Dp = 0, yr = 0, bl = null;
  var jA = 0, fe = /* @__PURE__ */ new Set(), li = [];
  var aR = [];
  function JR(e) {
    if (!Dn) {
      Dn = true, window.fehler = String(e?.message || e), console.error(e), document.body.dataset.phase = "laden";
      for (let t of ["modal", "seite"]) f(t).hidden = true;
      Ht("status", window.fehler), Ht("anteil", ""), f("nochmal").hidden = false, f("nochmal").onclick = () => location.reload();
    }
  }
  function VR() {
    $i.an = $.ton, $i.laut = $.laut, $i.paused = gt !== "flug", $i.regle(), xl(f("sound"), $i.an && $i.laut > 0 ? "ton" : "still"), f("sound").setAttribute("aria-pressed", String($i.an));
  }
  function SR() {
    $.ton && $i.bereit().catch((e) => {
      $.ton = false, VR(), j?.tipp("No audio device available"), console.warn(e);
    });
  }
  function Fn(e) {
    gt = e, document.body.dataset.phase = e, f("modal").hidden = !["pause", "ende"].includes(e), f("pausemenue").hidden = e !== "pause", f("ende").hidden = e !== "ende", f("seite").hidden = e !== "seite", document.body.classList.toggle("aus", e === "flug" && Hn), document.activeElement instanceof HTMLElement && document.activeElement.blur(), fe.clear(), Zs = Qs = 0, $l(), VR(), Ur = 0, Es = 0, BA();
  }
  function Tr() {
    St = new Bn(), j = new wn({ spiel: false, hilfe: false, emit: (e, t) => $i.ereignis(e, t) }), j.v.alter = 3, Hn = false, uR(false), jA = 0, yr = 0, Ht("bester", $.rekord ? "Personal best  ·  " + eR($.rekord) + "  ·  " + $.punkte + " Points" : ""), f("schwarz").style.opacity = 0, Fn("menu");
  }
  function uR(e) {
    Fl = e, f("fps").hidden = !($.show || Fl);
  }
  function Hp(e, t) {
    if (e === "bestweite") {
      t > $.weite && ($.weite = t, Pe());
      return;
    }
    $i.ereignis(e, t);
  }
  function GA(e) {
    !j || j.spiel || (j.tiefflug(e), f("tief").checked = e, f("kurs").checked = j.lotse);
  }
  function Jn(e, t = false) {
    Dl = e;
    let i = j;
    j = new wn({ spiel: e !== "frei", hilfe: e === "schule", emit: Hp }), j.rekord = $.weite, t && i && (j.v = i.v, j.letzterSitz = j.v.sitz, j.anpassen()), AR = j.hilfe, Hn = false, yr = 0, gt === "menu" && !t && St ? (j.v.blick = i.v.blick, j.v.neigen = i.v.neigen) : (St = new Bn(), St.cut = ++jA + 16, St.folge(j, 1e-3, false, innerWidth / innerHeight)), St.zentriere(), f("schwarz").style.opacity = 0, Fn("flug"), SR(), Dp = j.zeit, t || (j.aktion(), j.hilfe || St.abheben(j.v)), pR = performance.now();
  }
  function ds() {
    if (gt === "pause") {
      Fn("flug"), SR();
      return;
    }
    gt === "flug" && Fn("pause");
  }
  function oR(e = false) {
    if (!$t || gt === "seite") return;
    lR = gt, Fn("seite"), f("wissenstext").hidden = !e, f("inhalt").hidden = e, Ht("ueberschrift", e ? "The scarlet macaw" : "Flight options");
    let t = lR !== "menu" && !j?.spiel;
    f("flusstaste").hidden = !t, f("tief").checked = !!j?.tief, f("kurs").checked = t ? j.lotse : !!j?.hilfe, f("kurs").disabled = lR === "menu" || j?.fertig, Ht("kursname", t ? "Show river perches" : "Race assist"), Ht("kurstext", t ? "Follow the marker to the next unvisited river perch. Visit all eight in any order." : "The macaw follows the feathers and lands at the end of each leg. You can steer at any time. Only unassisted races qualify for a best time."), f("seite").querySelector(".blatt").scrollTop = 0, f("schliessen").focus({ preventScroll: true });
  }
  function mR() {
    Fn(lR), gt === "flug" && SR();
  }
  function MA(e) {
    if (!(!j || j.fertig)) {
      if (!j.spiel) {
        j.erkunden(e), f("kurs").checked = j.lotse, f("tief").checked = j.tief;
        return;
      }
      j.hilfe = e, AR ||= e, f("kurs").checked = e, j.tipp(e ? "Assist on · Steer at any time" : "Assist off · You are in control", 2.24);
    }
  }
  function gA() {
    $.ton = !$.ton, $.ton && $.laut < 0.01 && ($.laut = 0.72, f("laut").value = $.laut), VR(), SR(), Pe();
  }
  function NA() {
    document.fullscreenElement ? document.exitFullscreen().catch(() => {
    }) : document.documentElement.requestFullscreen().catch(() => j?.tipp("Press F11 for fullscreen"));
  }
  function Fp() {
    let e = !AR && (!$.rekord || $.rekord > j.flugzeit);
    e && ($.rekord = j.flugzeit, $.punkte = j.punkte, Pe()), Ht("res", AR ? "You know the route. Try flying it on your own." : e ? "New record on the river course." : "You finished all three legs."), f("werte").replaceChildren();
    for (let [t, i] of [["Flight time", eR(j.flugzeit)], ["Points", j.punkte], ["Crashes", j.stuerze]]) {
      let n = document.createElement("div"), s = document.createElement("b");
      n.className = "zahl", s.textContent = t, n.textContent = i, n.append(s), f("werte").append(n);
    }
    Fn("ende");
  }
  function Xl() {
    gt !== "flug" || j.fertig || (j.aktion(), j.v.modus === "start" && !j.hilfe ? St.abheben(j.v) : St.zentriere(), pR = performance.now());
  }
  function qR(e) {
    if (e === "Escape") {
      gt === "seite" ? mR() : gt === "ende" ? Tr() : ds();
      return;
    }
    if (e === "KeyP") {
      ds();
      return;
    }
    if (e === "KeyM") {
      gA();
      return;
    }
    if (e === "F3") {
      $.show = !$.show, uR(false), Pe(), f("zeigeFps").checked = $.show;
      return;
    }
    if (gt === "menu" && e === "Enter") return Jn("rennen");
    gt === "flug" && (pR = performance.now(), e === "Space" && Xl(), e === "KeyR" && j.rufen(), e === "KeyG" && GA(!j.tief), e === "KeyQ" && (St.zentriere(), St.zoom = 1), e === "KeyC" && (St.wechsel(), j.tipp(["Chase camera", "Close follow", "First person"][St.index], 1.3)), e === "KeyH" && (Hn = !Hn, document.body.classList.toggle("aus", Hn)), e === "KeyF" && MA(j.spiel ? !j.hilfe : !j.lotse), e === "Backspace" && !j.fertig && (j.zurueck(), St.zentriere()), e === "KeyV" && NA());
  }
  function $l() {
    oi = null, f("lenker").hidden = true, St?.umsehen(false), !$.zentral && St && (St.ruecklauf = false);
  }
  function Yp() {
    let e = f("lenker"), t = e.firstElementChild;
    Ki.addEventListener("contextmenu", (i) => i.preventDefault()), Ki.addEventListener("pointerdown", (i) => {
      if (gt !== "flug" || oi || i.button > 2) return;
      let n = i.pointerType === "touch" || i.button !== 0 || j.v.modus === "sitz" || j.v.modus === "anflug", s = de(Qe(innerHeight, innerWidth) * 0.129 / $.sens, 45, 190);
      if (Ki.setPointerCapture(i.pointerId), oi = { x: i.clientX, y: i.clientY, id: i.pointerId, blick: n, r: s, dx: 0, dy: 0 }, n) {
        St.umsehen(true);
        return;
      }
      St.zentriere(), e.style.cssText = "left:" + oi.x + "px;top:" + oi.y + "px;width:" + 2 * s + "px;height:" + 2 * s + "px", t.style.transform = "translate(-50%,-50%)", e.hidden = false;
    }), Ki.addEventListener("pointermove", (i) => {
      if (!oi || oi.id !== i.pointerId) return;
      let n = i.clientX - oi.x, s = i.clientY - oi.y;
      if (oi.blick) {
        let r = $.sens * 3.91 / pi(440, innerHeight);
        St.schwenk(n * r, s * r), oi.x = i.clientX, oi.y = i.clientY;
      } else {
        let r = oi.r, o = vl(n, s), R = de((o / r - 0.042) / 0.958) / pi(1e-3, o);
        oi.dx = n * R, oi.dy = -s * R, t.style.transform = "translate(-50%,-50%) translate(" + oi.dx * r + "px," + -oi.dy * r + "px)";
      }
    });
    for (let i of ["pointerup", "pointercancel", "lostpointercapture"]) Ki.addEventListener(i, (n) => {
      oi?.id === n.pointerId && $l();
    });
    Ki.addEventListener("wheel", (i) => {
      gt !== "flug" || i.ctrlKey || (i.preventDefault(), St.zoome(de(i.deltaY * (i.deltaMode === 1 ? 32 : 1), -230, 230)));
    }, { passive: false }), Ki.addEventListener("dblclick", () => St.zentriere());
  }
  function fp() {
    let e = { blickhilfe: () => qR("KeyQ"), rennen: () => Jn("rennen"), frei: () => Jn("frei"), schule: () => Jn("schule"), sound: gA, full: NA, optionen: () => oR(), steuerung: () => oR(), wissen: () => oR(true), pausieren: ds, weiter: ds, setup: () => oR(), heim: Tr, zurueck: Tr, reset: () => {
      j.zurueck(), St.zentriere(), ds();
    }, neustart: () => Jn(Dl), aktion: Xl, schliessen: mR, fertig: mR, wieder: () => Jn(Dl), weiterfrei: () => Jn("frei", true) };
    for (let [r, o] of Object.entries(e)) f(r).onclick = () => {
      o(), f(r).blur();
    };
    f("seite").addEventListener("pointerdown", (r) => {
      r.target === f("seite") && mR();
    }), f("kurs").onchange = (r) => MA(r.target.checked), f("tief").onchange = (r) => GA(r.target.checked), f("anlauf").value = $.anlauf, f("anlauf").onchange = (r) => {
      $.anlauf = +r.target.value, Pe();
    }, f("sens").value = $.sens, f("sens").oninput = (r) => {
      $.sens = +r.target.value, Pe();
    };
    for (let [r, o] of [["schutz", "schutz"], ["invert", "invert"], ["stabil", "stabil"], ["zentral", "zentral"], ["zeigeFps", "show"]]) {
      let R = f(r);
      R.checked = $[o], R.onchange = () => {
        $[o] = R.checked, uR(false), Pe();
      };
    }
    f("laut").value = $.laut, f("laut").oninput = (r) => {
      $.laut = +r.target.value, $.ton = $.laut > 0, VR(), Pe();
    }, f("qualitaet").value = $.qualitaet, f("qualitaet").onchange = (r) => {
      $.qualitaet = r.target.value, wA(), Pe();
    }, document.addEventListener("keydown", (r) => {
      r.metaKey || r.altKey || r.ctrlKey || gt === "seite" && r.code !== "Escape" || document.activeElement?.tagName === "BUTTON" && (r.code === "Enter" || r.code === "Space") || ((["Space", "Backspace", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "F3"].includes(r.code) || r.ctrlKey && gt === "flug") && r.preventDefault(), !r.repeat && !fe.has(r.code) && qR(r.code), fe.add(r.code));
    }), document.addEventListener("keyup", (r) => fe.delete(r.code));
    let t = () => {
      fe.clear(), $l(), Zs = Qs = 0, gt === "flug" && !Ll && ds();
    };
    window.addEventListener("blur", t), document.addEventListener("visibilitychange", () => {
      document.hidden && t();
    }), window.addEventListener("resize", () => {
      cn = true;
    }), Yp();
    let i = f("stick"), n = i.firstElementChild;
    function s(r) {
      let o = i.getBoundingClientRect(), R = r.clientX - o.x - o.width / 2, l = r.clientY - o.y - o.height / 2, I = pi(32, vl(R, l));
      Zs = R / I, Qs = -l / I, n.style.transform = "translate(" + 32 * Zs + "px," + -32 * Qs + "px)";
    }
    i.onpointerdown = (r) => {
      i.setPointerCapture(r.pointerId), s(r);
    }, i.onpointermove = (r) => {
      i.hasPointerCapture(r.pointerId) && s(r);
    }, i.onlostpointercapture = () => {
      Zs = Qs = 0, n.style.transform = "none";
    };
    for (let [r, o] of [["kraft", "ShiftLeft"], ["bremse", "KeyB"]]) f(r).onpointerdown = (R) => {
      fe.add(o), f(r).setPointerCapture(R.pointerId);
    }, f(r).onlostpointercapture = () => fe.delete(o);
  }
  function WA(e) {
    let t = (a) => fe.has(a), i = Number(t("KeyD") || t("ArrowRight")) - Number(t("KeyA") || t("ArrowLeft")), n = Number(t("KeyW") || t("ArrowUp")) - Number(t("KeyS") || t("ArrowDown")), s = t("ShiftLeft") || t("ShiftRight"), r = t("KeyB") || t("KeyX"), o = Zs, R = Qs, l = false, I = navigator.getGamepads?.().find((a) => a?.connected);
    if (I) {
      let a = (c) => Math.sign(c) * pi(0, (Fe(c) - 0.134) / 0.866), m = (c) => I.buttons[c]?.pressed;
      o ||= a(I.axes[0] || 0), R ||= -a(I.axes[1] || 0);
      let A = a(I.axes[2] || 0), q = a(I.axes[3] || 0);
      l = !!(A || q), l && St.schwenk(A * e * 2.7, q * e * 1.7), s ||= m(7), r ||= m(6);
      let V = 0;
      for (let [c, J] of [[0, "Space"], [1, "KeyR"], [3, "KeyC"], [9, "KeyP"], [2, "KeyF"], [4, "KeyG"], [11, "KeyQ"]]) m(c) && (V |= 1 << c, Ml & 1 << c || qR(J));
      Ml = V;
    } else Ml = 0;
    return St.umsehen(!!oi?.blick || l), $.zentral || (St.ruecklauf = false), { tasten: (i ? 1 : 0) | (n ? 2 : 0), anlauf: $.anlauf, x: i || oi?.dx || o, y: (n || oi?.dy || R) * ($.invert ? -1 : 1), schnell: s, bremsen: r, schutz: $.schutz };
  }
  function gl(e, t, i) {
    e.style.transform = "translate3d(" + Math.round(t) + "px," + Math.round(i) + "px,0)";
  }
  function fl(e) {
    let t = j.v, i = innerWidth, n = innerHeight, s = j.ziel, r = t.modus === "sturz", o = t.modus === "sitz", R = t.modus === "anflug", l = j.kurs[j.index], I = f("ziel"), a = f("sitzmarker");
    if (f("linie").hidden = !j.tief, f("tiefInfo").hidden = j.spiel, f("tafel").hidden = !j.spiel, j.spiel) Ht("etappe", "Leg 0" + (j.index + 1) + " / 03"), Ht("ort", l.name), Ht("uhr", eR(j.flugzeit)), Ht("federn", j.n + " / " + j.ende), Ht("punkte", j.punkte + " pts");
    else if (j.tief) {
      let Z = f("linie");
      Ht("etappe", "Low flight  ·  Best distance " + pi(j.rekord, Math.floor(j.linie)) + " m"), Ht("ort", Math.floor(j.linie) + " m"), IR(Z.firstElementChild, j.gilt ? "Along the river · " + j.abstand + " m ahead" : j.linie ? "Return to the river" : "Within 2.5 m of the water"), Z.style.setProperty("--stand", String(j.gilt ? j.linie / j.abstand : j.linie ? de(1 - j.hochSeit / 0.83) : 0)), Z.classList.toggle("aktiv", j.gilt);
    } else Ht("etappe", "Free flight  ·  " + (j.strecke / 1e3).toFixed(2) + " km"), Ht("ort", j.lotse ? "River perches " + j.funde.size + " / 8" : t.y - ln(t) > 35 ? "Above the canopy" : Ui(t.x, -t.z) < 1.9 ? "Río Verde" : "Rainforest");
    Ht("fhinweis", j.spiel ? "Flight assist" : "River perches");
    let m = f("blickhilfe");
    m.hidden = !St || t.modus !== "flug" || Fe(St.bogen) + Fe(St.hoch) < 0.29, m.hidden || (m.firstElementChild.style.transform = "rotate(" + Ol(t.yaw - e.yaw) + "rad)");
    let A = j.spiel ? j.ende : j.lotse ? zi.length : 0;
    if (f("spur").childElementCount !== A) {
      f("spur").replaceChildren();
      for (let Z = 0; Z < A; Z++) f("spur").append(document.createElement("i"));
    }
    for (let Z = 0; Z < A; Z++) f("spur").children[Z].classList.toggle("voll", j.spiel ? Z < j.n : j.funde.has(Z));
    let q = { sitz: t.boden ? "Ground" : "Perched", sturz: "Crash", flug: t.kraft < 0.26 ? "Gliding" : t.pitch > 0.24 ? "Climbing" : t.v > 13.3 ? "Powered flight" : "Cruising", anflug: "Approach", start: "Start" }[t.modus];
    if (Ht("flugart", q + (j.spiel && j.hilfe ? "  ·  Flight assist" : "")), Ht("tempo", qn(t.v * 3.6)), Ht("hoehe", pi(0, t.y - ln(t)).toFixed(1)), I.hidden = !s || r || R || j.warte || j.fertig, !I.hidden) {
      let Z = sR(e, s, i, n), C = Z.x - i / 2, E = Z.y - n / 2, U = Wn(t, s), S = Z.tiefe < 0.16 || Fe(C) > i * 0.456 || Fe(E) > n * 0.384, h = f("zielicon");
      if (S) {
        let G = Ol(rR(s.x - e.x, e.z - s.z) - e.yaw), T = rR(s.y - e.y, vl(s.x - e.x, s.z - e.z)), z = Z.tiefe < 0.16 ? rR(e.pitch - T, G) + e.bank : rR(E, C), W = Qe(n * 0.31, i < 721 ? 120 : 105), N = Qe(n * 0.37, i < 721 ? 156 : 153), O = Qe((i / 2 - 58) / pi(0.01, Fe(CA(z))), (n / 2 - (Gl(z) < 0 ? W : N)) / pi(0.01, Fe(Gl(z)))), M = i * 0.5 + CA(z) * O, w = j.dauer > j.zeit && Fe(M - i * 0.5) < 232;
        gl(I, M, Qe(n * 0.5 + Gl(z) * O, n - (w ? Qe(n * 0.38, n * 0.13 + 108) : N))), xl(h, "pfeil"), h.style.transform = "rotate(" + z + "rad)";
      } else {
        xl(h, s.ast ? "ast" : "feder"), h.style.transform = "none";
        let G = j.dauer > j.zeit && Fe(Z.x - i * 0.5) < 232;
        gl(I, Z.x, de(Z.y - pi(62, Z.scale * 0.79), 92, n - Qe(n * 0.38, G ? n * 0.13 + 108 : 147)));
      }
      I.style.opacity = S || s.ast ? "1" : String(0.999 * Bl(4, 8.5, U));
      let d = I.lastElementChild, K = (s.ast ? "Perch · " : "") + qn(U) + " m";
      IR(d, K);
    }
    if (a.hidden = !(t.tipp && t.modus === "flug" && !s?.ast), !a.hidden) {
      let Z = sR(e, t.tipp.s, i, n);
      Z.tiefe <= 0 || Z.y < 62 || Z.y > n - 65 || Z.x < 42 || Z.x > i - 42 ? a.hidden = true : gl(a, Z.x, Z.y - 28);
    }
    let V = f("bonus"), c = j.leucht - j.zeit;
    V.hidden = c <= 0, c > 0 && (Ht("bonus", "+ " + j.bonus), V.style.transform = "translate(-50%," + (c - 1) * 53 + "px)", V.style.opacity = String(Bl(0.01, 0.49, c)));
    let J = f("warnung"), p = t.laub > 0.13;
    if (J.hidden = t.modus !== "flug" || !p && t.risiko < 0.61, !J.hidden) {
      let Z = J.lastElementChild, C = qn(de(1 - t.laub) * 100);
      Z.hidden = !p, p && (Z.firstElementChild.style.transform = "scaleX(" + de(1 - t.laub) + ")"), IR(J.firstElementChild, p ? "Lift " + C + " %  ·  " + (t.druck > 0.03 ? "Find a gap" : "Use boost") : $.schutz ? "Evasive maneuver" : "Obstacle ahead");
    }
    let u = f("nachricht");
    u.hidden = j.dauer <= j.zeit || j.warte || j.fertig, u.hidden || Ht("nachricht", j.text);
    let y = f("fortschritt");
    y.hidden = !j.warte && !j.fertig, !y.hidden && y.dataset.index !== String(j.index) && (y.dataset.index = String(j.index), y.querySelector(".kicker").textContent = "Branch landing  ·  +350", y.querySelector("h2").textContent = l.name + " geschafft", y.querySelector("p").textContent = j.fertig ? "Welcome home." : "Next up “" + Tl[j.index + 1] + "”.");
    let k = o ? j.warte ? "Next leg" : "Take off" : r ? j.rueckflug ? "Resume in the air" : j.spiel && j.sicher ? "Return to the last feather" : "Return to the last landing spot" : R ? "Go around" : j.landewunsch > j.zeit ? "Stop looking for a landing spot" : t.tipp ? t.tipp.s.boden ? "Land on the ground" : "Land on the branch" : j.zielast() != null ? "Prepare to land" : !j.spiel && j.zeit < 6 && t.y - ln(t) < 9 && !j.tief && t.laub < 0.09 || Op.matches ? "Find a landing spot" : "";
    (R && t.alter > t.wunsch.dauer * 0.83 || r && t.alter < 0.58 || j.fertig) && (k = ""), f("aktion").hidden = !k, k && f("aktion").lastElementChild.textContent !== k && (f("aktion").lastElementChild.textContent = k), f("hilfe").hidden = j.zeit > 12 && performance.now() - pR > 3800 || r || j.warte;
  }
  var zr = [960, 1152, 1280, 1440, 1600, 1728, 1920, 2240, 2560], Ri = 5, Pl = -1e3, On = 5, Nl = false, ks = 0;
  function wA() {
    Ri = { auto: On, schnell: 2, mittel: 3, hoch: 8 }[$.qualitaet] ?? 5, cn = true, xn = 0;
  }
  function ER() {
    let e = pi(160, innerWidth), t = pi(120, innerHeight), i = zr[Ri] ** 2 * 9 / 16, n = Qe(devicePixelRatio || 1, wl(i / (e * t)), zr[Ri] * 1.17 / e), s = 2 * qn(e * n * 0.5), r = 2 * qn(t * n * 0.5);
    (Ki.width !== s || Ki.height !== r) && $t.resize(s, r), Ht("system", "WebGPU · " + $t.meta.vendor.toUpperCase() + ($t.meta.kompakt ? " · Compact · " : " · ") + s + " × " + r + " internal · " + $t.meta.trees.toLocaleString("en-US") + " trees per tile"), cn = false, Pl = performance.now(), BA();
  }
  function BA() {
    li.length = 0, xn = 0, xp = 0, Yl = 0;
  }
  function Pp(e, t) {
    for (li.push(e); li.length > 2 && li[1] < e - 1e3; ) li.shift();
    if (t > 0 && zA && gt === "flug" && (aR.length > 12e4 && aR.splice(0, 6e4), aR.push([e, t, j.zeit, j.v.x, j.v.y, j.v.z, Ki.width, Ki.height, bl?.full ?? 0])), $.qualitaet === "auto" && Ri > ks && li.length >= 5 && e - Pl >= 174) {
      let o = li.length, R = 0, l = 0;
      for (let I = o - 4; I < o; I++) {
        let a = li[I] - li[I - 1];
        a > 25.04 && R++, l += Qe(40, a);
      }
      if (R >= 3 && l > 92) {
        Ri = pi(Ri <= 0 ? ks : 0, Ri - (l >= 110 ? 3 : 2)), cn = true, xn = 0;
        return;
      }
    }
    if (li.length < 3 || e - Yl < 240 || (Yl = e, Ye = (li.length - 1) * 1e3 / pi(1, e - li[0]), ($.show || Fl) && Ht("fps", qn(Ye) + " FPS  ·  " + (1e3 / Ye).toFixed(1) + " ms"), $.qualitaet !== "auto" || e - Pl < 480 || e - li[0] < 338)) return;
    let i = li.length - 2;
    for (; i > 0 && li[i] > e - 320; ) i--;
    let n = (li.length - i - 1) * 1e3 / pi(1, e - li[i]), s = 0;
    for (let o = 1; o < li.length; o++) li[o] - li[o - 1] > 25.04 && s++;
    let r = Ri > 2 && s >= ($t.meta.kompakt ? 3 : 4);
    (Ri > 0 ? Ye < 51 || n < 45 || r : Ye < 44 || n < 42) && Ri > ks ? (Ri = pi(Ri <= 0 ? ks : 0, Ri - (n < 37 || Ye < 40 ? 2 : 1)), cn = true, xn = 0) : (Ri < 0 ? s < 5 && Ye > 55 && n > 55 : !s && Ye >= ($t.meta.kompakt ? 70 : 72) && n >= 63 && Ri < 5) ? ++xn >= (Ri < 0 ? 9 : 21) && (xn = 0, Ri++, cn = true) : xn = 0;
  }
  var OA = ["x", "y", "z", "yaw", "pitch", "haltung", "roll", "v", "phase", "kraft", "falt", "bremse", "eng", "fuss", "griff", "vorschub", "blick", "neigen", "schnabel", "drehen", "sprung", "boden", "stress", "ruhe", "zeit", "alter"], xA = null, Kr = {}, Wl = {};
  function vp(e) {
    xA = e, Kr.modus = e.modus;
    for (let t of OA) Kr[t] = e[t];
  }
  function Lp(e) {
    if (xA !== e || Kr.modus !== e.modus) return e;
    let t = de(Es / In);
    Object.assign(Wl, e);
    for (let i of OA) {
      let n = e[i] - Kr[i];
      Wl[i] = Kr[i] + (i === "phase" ? Ol(n) : n) * t;
    }
    return Wl;
  }
  function cR(e, t = null, i = true) {
    cn && ER();
    let n = gt === "menu", s = j.v, r = t ?? WA(e);
    if (gt === "flug" || n) {
      for (Es += e; Es + 1e-10 >= In; ) Es < 2 * In && vp(j.v), j.schritt(n ? { x: 0, y: 0 } : r), Es -= In;
      Hl += e;
    }
    let o = j.v;
    j.fertig && !yr && (yr = j.zeit + 2.35), j.fertig && j.zeit > yr && gt === "flug" && Fp(), St.stabil = $.stabil;
    let R = St.folge(j, e, n, innerWidth / innerHeight, Lp(o));
    !n && j.spiel && !j.warte && !j.fertig && (R.ziel = j.ziel, R.folge = j.folge, R.fund = j.fund, R.leucht = de(j.leucht - j.zeit)), $.qualitaet !== "auto" || Ri >= 4 ? Nl = false : Ri <= 2 && (Nl = true), R.spareSpiegel = Nl;
    let l = $t.draw(R, Hl);
    if (gt === "flug") {
      let I = o.modus === "sturz" ? Bl(1.13, 1.743, o.alter) : St.letzter > 0 ? pi(0, Number(f("schwarz").style.opacity) - e * 2.9) : 0;
      f("schwarz").style.opacity = String(I), !Hn && i && fl(R), $i.bild(o, R);
    }
    return bl = l, { cam: R, info: l };
  }
  var RR = 0;
  function hR(e) {
    if (!Dn) try {
      let t = Ur ? pi(0, e - Ur) : 0;
      if ($t.meta.kompakt && Ur && (t < 9.47 || RR >= 3) && (gt === "flug" || gt === "menu")) {
        requestAnimationFrame(hR);
        return;
      }
      if (Ur = e, gt === "menu" || gt === "flug") {
        let i = Qe(0.082, t * 1e-3);
        Pp(e, t), cR(i), $t.meta.kompakt && (RR++, $t.done().then(() => {
          RR--;
        }, (n) => {
          RR--, Dn || JR(n);
        }));
      } else cn ? (ER(), cR(0)) : gt === "pause" && WA(0);
      requestAnimationFrame(hR);
    } catch (t) {
      JR(t);
    }
  }
  function Cr(e, t) {
    Ht("status", t), Ht("anteil", qn(e * 100) + " %"), f("bar").style.width = qn(e * 100) + "%";
  }
  async function bp() {
    let e = new wn({ spiel: true, hilfe: true });
    j = e, document.body.dataset.vorflug = "an";
    let t = new Bn();
    e.aktion();
    let i = { x: 0, y: 0 };
    for (let R = 0; R < 136; R++) e.schritt(i);
    let n = () => {
      e.schritt(i);
      let R = t.folge(e, 1 / 120, false, innerWidth / innerHeight);
      return R.ziel = e.ziel, R.folge = e.folge, R.fund = e.fund, R.leucht = 1, R.cut = -17, $t.draw(R, 0.17 + e.zeit), R;
    };
    for (let R = 0; R < 5; R++) fl(n());
    await $t.done();
    let s = async () => {
      fl(n()), await new Promise((R) => requestAnimationFrame(() => requestAnimationFrame(R)));
    };
    for (let R = 0; R < 27; R++) e.schritt(i);
    await s(), e.sammle(), e.tipp("Preparing flight"), await s(), e.spiel = false, e.ziel = null, e.folge = null, e.fund = null, e.leucht = 0, e.dauer = -1, await s(), e.spiel = true, e.anpassen(), await $t.done(), Cr(0.969, "Preparing distant views");
    for (let R = 0; R < 6; R++) {
      let l = { x: -106 + R * 0.33, y: 145, z: -159, yaw: 0, pitch: -0.119, fov: 62, cut: -19 };
      $t.draw(l, 0.34 + R / 60);
    }
    await $t.done(), Cr(0.978, "Setting graphics quality");
    let r = [];
    for (let R = 0; R < 3; R++) {
      let l = performance.now();
      for (let I = 0; I < 6; I++) n();
      await $t.done(), r.push((performance.now() - l) / 6);
    }
    let o = r.sort((R, l) => R - l)[1];
    if ($.qualitaet === "auto") {
      let R = Ki.width, l = Ki.height, a = wl(R * l * (16 / 9)) * de(wl(11.9 / pi(1, o - 3)), 0.49, 1);
      for (On = 5; On > 0 && o > 16.2 && zr[On] > a + 28; ) On--;
      Ri !== On && (Ri = On, ER());
    }
    $t.meta.kalibrierung = { ms: o, breite: Ki.width, hoehe: Ki.height }, delete document.body.dataset.vorflug;
  }
  async function Xp() {
    let e = $i.bereit(true).catch((t) => {
      $.ton = false, console.warn(t);
    });
    if ($t = await QA(Ki, Cr, JR), $t.meta.kompakt && (zr = [576, 640, 704, 768, 864, 960, 1104, 1280, 1600], ks = -1, zr[ks] = 496), !Dn && (Cr(0.96, "Preparing flight"), wA(), ER(), await Promise.all([bp(), e]), !Dn)) {
      j = new wn({ spiel: false, hilfe: false }), St = new Bn();
      for (let t = 0; t < 8; t++) $t.draw(St.folge(j, 0.016, true, innerWidth / innerHeight), t * 0.016);
      if (await $t.done(), !Dn) {
        Cr(1, "Ready"), fp(), Tr();
        for (let t = 0; t < 3; t++) cR(0.016);
        zA && (window.Ara = { g: $t, c: Ki, ton: $i, tal: so, arten: Ae, sitze: zi, dichte: RI, opts: $, messung: aR, keys: fe, beginn: Jn, menu: Tr, akt: Xl, taste: qR, bild: cR, diag: uR, frame: hR, frei: us, landeplatz: Zr, landen: Qr, treffer: Lt, bereite: qe, landungen: mo, projekt: sR, get m() {
          return j;
        }, get cam() {
          return St;
        }, get phase() {
          return gt;
        }, get fps() {
          return Ye;
        }, get info() {
          return bl;
        }, get zeit() {
          return Hl;
        } }), Ll || requestAnimationFrame(hR);
      }
    }
  }
  Xp().catch(JR);
})();
