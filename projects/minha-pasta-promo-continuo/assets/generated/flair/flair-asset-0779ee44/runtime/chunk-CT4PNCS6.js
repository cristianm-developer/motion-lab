import {
  PATH,
  glsl
} from "./chunk-HPX22YMY.js";

// src/vector/hershey.ts
var HERSHEY_SANS = [
  "JZ",
  "MWRFRT RRYQZR[SZRY",
  "JZNFNM RVFVM",
  "H]SBLb RYBRb RLOZO RKUYU",
  "H\\PBP_ RTBT_ RYIWGTFPFMGKIKKLMMNOOUQWRXSYUYXWZT[P[MZKX",
  "F^[FI[ RNFPHPJOLMMKMIKIIJGLFNFPGSHVHYG[F RWTUUTWTYV[X[ZZ[X[VYTWT",
  "E_\\O\\N[MZMYNXPVUTXRZP[L[JZIYHWHUISJRQNRMSKSIRGPFNGMIMKNNPQUXWZY[[[\\Z\\Y",
  "MWRHQGRFSGSIRKQL",
  "KYVBTDRGPKOPOTPYR]T`Vb",
  "KYNBPDRGTKUPUTTYR]P`Nb",
  "JZRLRX RMOWU RWOMU",
  "E_RIR[ RIR[R",
  "NVSWRXQWRVSWSYQ[",
  "E_IR[R",
  "NVRVQWRXSWRV",
  "G][BIb",
  "H\\QFNGLJKOKRLWNZQ[S[VZXWYRYOXJVGSFQF",
  "H\\NJPISFS[",
  "H\\LKLJMHNGPFTFVGWHXJXLWNUQK[Y[",
  "H\\MFXFRNUNWOXPYSYUXXVZS[P[MZLYKW",
  "H\\UFKTZT RUFU[",
  "H\\WFMFLOMNPMSMVNXPYSYUXXVZS[P[MZLYKW",
  "H\\XIWGTFRFOGMJLOLTMXOZR[S[VZXXYUYTXQVOSNRNOOMQLT",
  "H\\YFO[ RKFYF",
  "H\\PFMGLILKMMONSOVPXRYTYWXYWZT[P[MZLYKWKTLRNPQOUNWMXKXIWGTFPF",
  "H\\XMWPURRSQSNRLPKMKLLINGQFRFUGWIXMXRWWUZR[P[MZLX",
  "NVROQPRQSPRO RRVQWRXSWRV",
  "NVROQPRQSPRO RSWRXQWRVSWSYQ[",
  "F^ZIJRZ[",
  "E_IO[O RIU[U",
  "F^JIZRJ[",
  "I[LKLJMHNGPFTFVGWHXJXLWNVORQRT RRYQZR[SZRY",
  "E`WNVLTKQKOLNMMPMSNUPVSVUUVS RQKOMNPNSOUPV RWKVSVUXVZV\\T]Q]O\\L[JYHWGTFQFNGLHJJILHOHRIUJWLYNZQ[T[WZYYZX RXKWSWUXV",
  "I[RFJ[ RRFZ[ RMTWT",
  "G\\KFK[ RKFTFWGXHYJYLXNWOTP RKPTPWQXRYTYWXYWZT[K[",
  "H]ZKYIWGUFQFOGMILKKNKSLVMXOZQ[U[WZYXZV",
  "G\\KFK[ RKFRFUGWIXKYNYSXVWXUZR[K[",
  "H[LFL[ RLFYF RLPTP RL[Y[",
  "HZLFL[ RLFYF RLPTP",
  "H]ZKYIWGUFQFOGMILKKNKSLVMXOZQ[U[WZYXZVZS RUSZS",
  "G]KFK[ RYFY[ RKPYP",
  "NVRFR[",
  "JZVFVVUYTZR[P[NZMYLVLT",
  "G\\KFK[ RYFKT RPOY[",
  "HYLFL[ RL[X[",
  "F^JFJ[ RJFR[ RZFR[ RZFZ[",
  "G]KFK[ RKFY[ RYFY[",
  "G]PFNGLIKKJNJSKVLXNZP[T[VZXXYVZSZNYKXIVGTFPF",
  "G\\KFK[ RKFTFWGXHYJYMXOWPTQKQ",
  "G]PFNGLIKKJNJSKVLXNZP[T[VZXXYVZSZNYKXIVGTFPF RSWY]",
  "G\\KFK[ RKFTFWGXHYJYLXNWOTPKP RRPY[",
  "H\\YIWGTFPFMGKIKKLMMNOOUQWRXSYUYXWZT[P[MZKX",
  "JZRFR[ RKFYF",
  "G]KFKULXNZQ[S[VZXXYUYF",
  "I[JFR[ RZFR[",
  "F^HFM[ RRFM[ RRFW[ R\\FW[",
  "H\\KFY[ RYFK[",
  "I[JFRPR[ RZFRP",
  "H\\YFK[ RKFYF RK[Y[",
  "KYOBOb RPBPb ROBVB RObVb",
  "KYKFY^",
  "KYTBTb RUBUb RNBUB RNbUb",
  "JZRDJR RRDZR",
  "I[Ib[b",
  "NVSKQMQORPSORNQO",
  "I\\XMX[ RXPVNTMQMONMPLSLUMXOZQ[T[VZXX",
  "H[LFL[ RLPNNPMSMUNWPXSXUWXUZS[P[NZLX",
  "I[XPVNTMQMONMPLSLUMXOZQ[T[VZXX",
  "I\\XFX[ RXPVNTMQMONMPLSLUMXOZQ[T[VZXX",
  "I[LSXSXQWOVNTMQMONMPLSLUMXOZQ[T[VZXX",
  "MYWFUFSGRJR[ ROMVM",
  "I\\XMX]W`VaTbQbOa RXPVNTMQMONMPLSLUMXOZQ[T[VZXX",
  "I\\MFM[ RMQPNRMUMWNXQX[",
  "NVQFRGSFREQF RRMR[",
  "MWRFSGTFSERF RSMS^RaPbNb",
  "IZMFM[ RWMMW RQSX[",
  "NVRFR[",
  "CaGMG[ RGQJNLMOMQNRQR[ RRQUNWMZM\\N]Q][",
  "I\\MMM[ RMQPNRMUMWNXQX[",
  "I\\QMONMPLSLUMXOZQ[T[VZXXYUYSXPVNTMQM",
  "H[LMLb RLPNNPMSMUNWPXSXUWXUZS[P[NZLX",
  "I\\XMXb RXPVNTMQMONMPLSLUMXOZQ[T[VZXX",
  "KXOMO[ ROSPPRNTMWM",
  "J[XPWNTMQMNNMPNRPSUTWUXWXXWZT[Q[NZMX",
  "MYRFRWSZU[W[ ROMVM",
  "I\\MMMWNZP[S[UZXW RXMX[",
  "JZLMR[ RXMR[",
  "G]JMN[ RRMN[ RRMV[ RZMV[",
  "J[MMX[ RXMM[",
  "JZLMR[ RXMR[P_NaLbKb",
  "J[XMM[ RMMXM RM[X[",
  "KYTBRCQDPFPHQJRKSMSOQQ RRCQEQGRISJTLTNSPORSTTVTXSZR[Q]Q_Ra RQSSUSWRYQZP\\P^Q`RaTb",
  "NVRBRb",
  "KYPBRCSDTFTHSJRKQMQOSQ RRCSESGRIQJPLPNQPURQTPVPXQZR[S]S_Ra RSSQUQWRYSZT\\T^S`RaPb",
  "F^IUISJPLONOPPTSVTXTZS[Q RISJQLPNPPQTTVUXUZT[Q[O"
];
var HERSHEY_SCRIPT = [
  "JZ",
  "MXUFTGRS RUGRS RUFVGRS RPYOZP[QZPY",
  "I[PFNM RQFNM RYFWM RZFWM",
  "H]SBLb RYBRb RLOZO RKUYU",
  "H]TBL_ RYBQ_ RZJYKZL[K[JZHYGVFRFOGMIMKNMONVRXT RMKOMVQWRXTXWWYVZS[O[LZKYJWJVKULVKW",
  "F^[FI[ RNFPHPJOLMMKMIKIIJGLFNFPGSHVHYG[F RWTUUTWTYV[X[ZZ[X[VYTWT",
  "E_\\N[O\\P]O]N\\M[MYNWPRXPZN[K[HZGXGVHTISKRPPROTMUKUITGRFPGOIOLPRQUSXUZW[Y[ZYZX RK[IZHXHVITJSPP ROLPQQTSWUYWZYZZY",
  "MXUHTGUFVGVHUJSL",
  "KZZBVESHQKOONTNXO]P`Qb RVESIQMPPOUOZP_Qb",
  "JYSBTDUGVLVPUUSYQ\\N_Jb RSBTEUJUOTTSWQ[N_",
  "J[TFTR ROIYO RYIOO",
  "E_RIR[ RIR[R",
  "MXP[OZPYQZQ[P]N_",
  "E_IR[R",
  "MWRYQZR[SZRY",
  "G]_BEb",
  "H]TFQGOIMLLOKSKVLYMZO[Q[TZVXXUYRZNZKYHXGVFTF RTFRGPINLMOLSLVMYO[ RQ[SZUXWUXRYNYKXHVF",
  "H]TJO[ RVFP[ RVFSIPKNL RUIQKNL",
  "H]OJPKOLNKNJOHPGSFVFYGZIZKYMWOTQPSMUKWI[ RVFXGYIYKXMVOPS RJYKXMXRZUZWYXW RMXR[U[WZXW",
  "H]OJPKOLNKNJOHPGSFVFYGZIZKYMVOSP RVFXGYIYKXMVO RQPSPVQWRXTXWWYVZS[O[LZKYJWJVKULVKW RSPUQVRWTWWVYUZS[",
  "H]XGR[ RYFS[ RYFJUZU",
  "H]QFLP RQF[F RQGVG[F RLPMOPNSNVOWPXRXUWXUZR[O[LZKYJWJVKULVKW RSNUOVPWRWUVXTZR[",
  "H]YIXJYKZJZIYGWFTFQGOIMLLOKSKWLYMZO[R[UZWXXVXSWQVPTOQOOPMRLT RTFRGPINLMOLSLXMZ RR[TZVXWVWRVP",
  "H]NFLL R[FZIXLSRQUPWO[ RXLRRPUOWN[ RMIPFRFWI RNHPGRGWIYIZH[F",
  "H]SFPGOHNJNMOOQPTPXOYNZLZIYGVFSF RSFQGPHOJOMPOQP RTPWOXNYLYIXGVF RQPMQKSJUJXKZN[R[VZWYXWXTWRVQTP RQPNQLSKUKXLZN[ RR[UZVYWWWSVQ",
  "H]YMXOVQTRQROQNPMNMKNIPGSFVFXGYHZJZNYRXUVXTZQ[N[LZKXKWLVMWLX ROQNONKOIQGSF RXGYIYNXRWUUXSZQ[",
  "MXSMRNSOTNSM RPYOZP[QZ",
  "MXSMRNSOTNSM RP[OZPYQZQ[P]N_",
  "F^ZIJRZ[",
  "E_IO[O RIU[U",
  "F^JIZRJ[",
  "H]OJPKOLNKNJOHPGSFWFZG[I[KZMYNSPQQQSRTTT RWFYGZIZKYMXNVO RPYOZP[QZPY",
  "E`WNVLTKQKOLNMMPMSNUPVSVUUVS RQKOMNPNSOUPV RWKVSVUXVZV\\T]Q]O\\L[JYHWGTFQFNGLHJJILHOHRIUJWLYNZQ[T[WZYYZX RXKWSWUXV",
  "G[G[IZLWOSSLVFV[UXSUQSNQLQKRKTLVNXQZT[Y[",
  "F]SHTITLSPRSQUOXMZK[J[IZIWJRKOLMNJPHRGUFXFZG[I[KZMYNWOTP RSPTPWQXRYTYWXYWZU[R[PZOX",
  "H\\TLTMUNWNYMZKZIYGWFTFQGOIMLLNKRKVLYMZO[Q[TZVXWV",
  "G^TFRGQIPMOSNVMXKZI[G[FZFXGWIWKXMZP[S[VZXXZT[O[KZHYGWFTFRHRJSMUPWRZT\\U",
  "H\\VJVKWLYLZKZIYGVFRFOGNINLONPOSPPPMQLRKTKWLYMZP[S[VZXXYV",
  "H\\RLPLNKMINGQFTFXG[G]F RXGVNTTRXPZN[L[JZIXIVJULUNV RQPZP",
  "G^G[IZMVPQQNRJRGQFPFOGNINLONQOUOXNYMZKZQYVXXVZS[O[LZJXIVIT",
  "F^MMKLJJJIKGMFNFPGQIQKPONULYJ[H[GZGX RMRVOXN[L]J^H^G]F\\FZHXLVRUWUZV[W[YZZY\\V",
  "IZWVUTSQROQLQIRGSFUFVGWIWLVQTVSXQZO[M[KZJXJVKUMUOV",
  "JYT^R[PVOPOJPGRFTFUGVJVMURR[PaOdNfLgKfKdLaN^P\\SZWX",
  "F^MMKLJJJIKGMFNFPGQIQKPONULYJ[H[GZGX R^I^G]F\\FZGXIVLTNROPO RROSQSXTZU[V[XZYY[V",
  "I\\MRORSQVOXMYKYHXFVFUGTISNRSQVPXNZL[J[IZIXJWLWNXQZT[V[YZ[X",
  "@aEMCLBJBICGEFFFHGIIIKHPGTE[ RGTJLLHMGOFPFRGSISKRPQTO[ RQTTLVHWGYFZF\\G]I]K\\PZWZZ[[\\[^Z_YaV",
  "E]JMHLGJGIHGJFKFMGNINKMPLTJ[ RLTOLQHRGTFVFXGYIYKXPVWVZW[X[ZZ[Y]V",
  "H]TFQGOIMLLNKRKVLYMZO[Q[TZVXXUYSZOZKYHXGVFTFRHRKSNUQWSZU\\V",
  "F_SHTITLSPRSQUOXMZK[J[IZIWJRKOLMNJPHRGUFZF\\G]H^J^M]O\\PZQWQUPTO",
  "H^ULTNSOQPOPNNNLOIQGTFWFYGZIZMYPWSSWPYNZK[I[HZHXIWKWMXPZS[V[YZ[X",
  "F_SHTITLSPRSQUOXMZK[J[IZIWJRKOLMNJPHRGUFYF[G\\H]J]M\\O[PYQVQSPTQUSUXVZX[ZZ[Y]V",
  "H\\H[JZLXOTQQSMTJTGSFRFQGPIPKQMSOVQXSYUYWXYWZT[P[MZKXJVJT",
  "H[RLPLNKMINGQFTFXG[G]F RXGVNTTRXPZN[L[JZIXIVJULUNV",
  "E]JMHLGJGIHGJFKFMGNINKMOLRKVKXLZN[P[RZSYUUXMZF RXMWQVWVZW[X[ZZ[Y]V",
  "F]KMILHJHIIGKFLFNGOIOKNOMRLVLYM[O[QZTWVTXPYMZIZGYFXFWGVIVKWNYP[Q",
  "C_HMFLEJEIFGHFIFKGLILLK[ RUFK[ RUFS[ RaF_G\\JYNVTS[",
  "F^NLLLKKKILGNFPFRGSISLQUQXRZT[V[XZYXYVXUVU R]I]G\\FZFXGVITLPUNXLZJ[H[GZGX",
  "F]KMILHJHIIGKFLFNGOIOKNOMRLVLXMZN[P[RZTXVUWSYM R[FYMVWT]RbPfNgMfMdNaP^S[VY[V",
  "H]ULTNSOQPOPNNNLOIQGTFWFYGZIZMYPWTTWPZN[K[JZJXKWNWPXQYR[R^QaPcNfLgKfKdLaN^Q[TYZV",
  "KYOBOb RPBPb ROBVB RObVb",
  "KYKFY^",
  "KYTBTb RUBUb RNBUB RNbUb",
  "JZPLRITL RMORJWO RRJR[",
  "JZJ]Z]",
  "MXVFTHSJSKTLUKTJ",
  "L\\UUTSRRPRNSMTLVLXMZO[Q[SZTXVRUWUZV[W[YZZY\\V",
  "M[MVOSRNSLTITGSFQGPIOMNTNZO[P[RZTXUUURVVWWYW[V",
  "MXTTTSSRQROSNTMVMXNZP[S[VYXV",
  "L\\UUTSRRPRNSMTLVLXMZO[Q[SZTXZF RVRUWUZV[W[YZZY\\V",
  "NXOYQXRWSUSSRRQROSNUNXOZQ[S[UZVYXV",
  "OWOVSQUNVLWIWGVFTGSIQQNZKaJdJfKgMfNcOZP[R[TZUYWV",
  "L[UUTSRRPRNSMTLVLXMZO[Q[SZTY RVRTYPdOfMgLfLdMaP^S\\U[XY[V",
  "M\\MVOSRNSLTITGSFQGPIOMNSM[ RM[NXOVQSSRURVSVUUXUZV[W[YZZY\\V",
  "PWSMSNTNTMSM RPVRRPXPZQ[R[TZUYWV",
  "PWSMSNTNTMSM RPVRRLdKfIgHfHdIaL^O\\Q[TYWV",
  "M[MVOSRNSLTITGSFQGPIOMNSM[ RM[NXOVQSSRURVSVUTVQV RQVSWTZU[V[XZYY[V",
  "OWOVQSTNULVIVGUFSGRIQMPTPZQ[R[TZUYWV",
  "E^EVGSIRJSJTIXH[ RIXJVLSNRPRQSQTPXO[ RPXQVSSURWRXSXUWXWZX[Y[[Z\\Y^V",
  "J\\JVLSNROSOTNXM[ RNXOVQSSRURVSVUUXUZV[W[YZZY\\V",
  "LZRRPRNSMTLVLXMZO[Q[SZTYUWUUTSRRQSQURWTXWXYWZV",
  "KZKVMSNQMUGg RMUNSPRRRTSUUUWTYSZQ[ RMZO[R[UZWYZV",
  "L[UUTSRRPRNSMTLVLXMZO[Q[SZ RVRUUSZPaOdOfPgRfScS\\U[XY[V",
  "MZMVOSPQPSSSTTTVSYSZT[U[WZXYZV",
  "NYNVPSQQQSSVTXTZR[ RNZP[T[VZWYYV",
  "OXOVQSSO RVFPXPZQ[S[UZVYXV RPNWN",
  "L[LVNRLXLZM[O[QZSXUU RVRTXTZU[V[XZYY[V",
  "L[LVNRMWMZN[O[RZTXUUUR RURVVWWYW[V",
  "I^LRJTIWIYJ[L[NZPX RRRPXPZQ[S[UZWXXUXR RXRYVZW\\W^V",
  "JZJVLSNRPRQSQZR[U[XYZV RWSVRTRSSOZN[L[KZ",
  "L[LVNRLXLZM[O[QZSXUU RVRPdOfMgLfLdMaP^S\\U[XY[V",
  "LZLVNSPRRRTTTVSXQZN[P\\Q^QaPdOfMgLfLdMaP^S\\WYZV",
  "KYTBRCQDPFPHQJRKSMSOQQ RRCQEQGRISJTLTNSPORSTTVTXSZR[Q]Q_Ra RQSSUSWRYQZP\\P^Q`RaTb",
  "NVRBRb",
  "KYPBRCSDTFTHSJRKQMQOSQ RRCSESGRIQJPLPNQPURQTPVPXQZR[S]S_Ra RSSQUQWRYSZT\\T^S`RaPb",
  "F^IUISJPLONOPPTSVTXTZS[Q RISJQLPNPPQTTVUXUZT[Q[O"
];

// src/vector/handwriting.ts
var HANDWRITING_FONTS = ["script", "sans"];
var CAP = 21;
var TOP = -12;
var R = "R".charCodeAt(0);
var decoded = /* @__PURE__ */ new Map();
function glyphs(font) {
  const cached = decoded.get(font);
  if (cached) return cached;
  const list = (font === "sans" ? HERSHEY_SANS : HERSHEY_SCRIPT).map((data) => {
    const strokes = [];
    let stroke = [];
    for (let i = 2; i + 1 < data.length; i += 2) {
      if (data[i] === " " && data[i + 1] === "R") {
        if (stroke.length) strokes.push(stroke);
        stroke = [];
        continue;
      }
      stroke.push([data.charCodeAt(i) - R, data.charCodeAt(i + 1) - R]);
    }
    if (stroke.length) strokes.push(stroke);
    return { left: data.charCodeAt(0) - R, right: data.charCodeAt(1) - R, strokes };
  });
  decoded.set(font, list);
  return list;
}
function sharp(a, b, c) {
  const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
  const lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
  return lu === 0 || lv === 0 || (u[0] * v[0] + u[1] * v[1]) / (lu * lv) < Math.cos(100 * Math.PI / 180);
}
function curves(pts, r) {
  const out = [];
  const corner = pts.map((p, i) => i === 0 || i === pts.length - 1 || sharp(pts[i - 1], p, pts[i + 1]));
  for (let i = 0; i + 1 < pts.length; i++) {
    const p1 = pts[i], p2 = pts[i + 1];
    const p0 = corner[i] ? p1 : pts[i - 1];
    const p3 = corner[i + 1] ? p2 : pts[i + 2];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    out.push(`C ${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`);
  }
  return out;
}
function textPathProblem(text) {
  if (typeof text !== "string" || text.trim() === "") return "needs some words to write";
  const missing = [...new Set([...text].filter((c) => c !== "\n" && (c < " " || c > "~")))];
  if (missing.length) {
    const shown = missing.slice(0, 5).map((c) => JSON.stringify(c)).join(", ");
    return `can only write printable ASCII letters, digits and punctuation (and line breaks), not ${shown}${missing.length > 5 ? ` and ${missing.length - 5} more` : ""}`;
  }
  return null;
}
function textPath(text, options = {}) {
  const problem = textPathProblem(text);
  if (problem) throw new RangeError(`textPath ${problem}.`);
  const font = options.font ?? "script";
  const size = options.size ?? 32;
  const scale = size / CAP;
  const extra = (options.spacing ?? 0) * size;
  const join = options.join ?? font === "script";
  const gap = 0.35 * size;
  const set = glyphs(font);
  const lines = text.split("\n").map((line) => {
    const placed = [];
    let x = 0;
    for (const c of line) {
      const glyph = set[c.charCodeAt(0) - 32];
      placed.push({ glyph, x: x - glyph.left * scale });
      x += (glyph.right - glyph.left) * scale + extra;
    }
    return { placed, width: Math.max(0, x - extra) };
  });
  const widest = Math.max(...lines.map((l) => l.width));
  const r = (v) => String(Math.round(v * 10) / 10);
  const parts = [];
  let pen = null;
  lines.forEach((line, n) => {
    const shift = options.align === "center" ? (widest - line.width) / 2 : options.align === "right" ? widest - line.width : 0;
    const top = n * (options.lineHeight ?? 1.6) * size;
    pen = null;
    for (const { glyph, x } of line.placed) {
      if (!glyph.strokes.length) {
        pen = null;
        continue;
      }
      glyph.strokes.forEach((stroke, k) => {
        const pts = stroke.map(([gx, gy]) => [shift + x + gx * scale, top + (gy - TOP) * scale]);
        const [px, py] = pts[0];
        const near = k === 0 && join && pen && Math.hypot(px - pen[0], py - pen[1]) < gap;
        parts.push(`${near ? "L" : "M"} ${r(px)} ${r(py)}`);
        parts.push(...options.smooth === false ? pts.slice(1).map(([qx, qy]) => `L ${r(qx)} ${r(qy)}`) : curves(pts, r));
        pen = pts[pts.length - 1];
      });
    }
  });
  return parts.join(" ");
}

// src/catalog/shaders/paths.ts
var SQUIGGLE = "M 40 50 C 43 56 47 76 59 87 C 70 98 89 108 108 115 C 127 121 151 125 171 126 C 191 127 213 124 228 120 C 242 116 254 108 258 101 C 262 95 259 86 252 80 C 244 73 228 67 211 64 C 194 62 170 61 150 64 C 130 67 106 73 89 81 C 72 89 56 101 48 113 C 41 124 38 139 42 151 C 46 163 58 176 72 186 C 87 195 109 204 129 208 C 149 213 173 214 192 213 C 211 213 230 208 241 203 C 253 197 260 189 260 182 C 260 175 253 167 241 161 C 230 156 211 151 192 150 C 173 149 149 151 129 156 C 109 160 87 169 72 178 C 58 188 46 201 42 213 C 38 225 41 240 48 251 C 56 263 72 275 89 283 C 106 291 130 297 150 300 C 170 303 194 302 211 299 C 228 297 244 290 252 284 C 259 278 262 269 258 263 C 254 256 242 248 228 244 C 213 240 191 237 171 238 C 151 239 127 243 108 249 C 89 256 70 266 59 277 C 47 288 40 302 40 314 C 40 326 47 340 59 351 C 70 362 89 372 108 378 C 127 385 151 389 171 390 C 191 391 213 388 228 384 C 242 380 254 372 258 365 C 262 359 259 350 252 343 C 244 337 228 331 211 328 C 194 326 160 328 150 328";
function tubeSource(title, d) {
  return glsl(
    `// ${title}: each pass of the path near a pixel drawn as a lit, see-through tube, earlier passes first.
uniform sampler2D uPath;  // @control path default="${d.path}" label="${d.pathLabel}"
uniform vec3 uColorA;     // @control color default=#E8283C label="Start colour"
uniform vec3 uColorB;     // @control color default=#FF7A45 label="Middle colour"
uniform vec3 uColorC;     // @control color default=#FFC53D label="End colour"
uniform vec3 uBackground; // @control color default=#140B08 label="Background"
uniform float uThickness; // @control min=1 max=30 default=${d.thickness} label="Thickness (%)"
uniform float uUnit;      // @control min=0 max=16384 default=0 label="Size unit (px, 0 = frame's shorter side)"
uniform float uProgress;  // @control min=0 max=1 default=1 label="Drawn"
uniform float uDrawOn;    // @control min=0 max=10 default=${d.drawOn} label="Draw-on time (s)"
uniform float uOpacity;   // @control min=0 max=1 default=${d.opacity} label="Body opacity"
uniform float uRim;       // @control min=0 max=2 default=1 label="Edge light"
uniform float uGlow;      // @control min=0 max=2 default=${d.glow} label="Glow"
uniform float uFlow;      // @control min=0 max=2 default=0.4 label="Shimmer speed"
uniform bool uDownFrame;  // @control default=false label="Colour down the frame"`,
    PATH,
    `vec3 tubeTint(float t) {
  t = clamp(t, 0.0, 1.0);
  return t < 0.5 ? mix(uColorA, uColorB, t * 2.0) : mix(uColorB, uColorC, t * 2.0 - 1.0);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  // Thickness is a share of uUnit px when set (a paint brush's scale), else of the frame's shorter side.
  float r = 0.5 * uThickness / 100.0 * (uUnit > 0.0 ? uUnit : min(iResolution.x, iResolution.y));
  float total = pathLength(uPath);
  float drawn = uDrawOn > 0.0 ? min(uProgress, iTime / uDrawOn) : uProgress;
  float reach = r * (1.0 + 2.0 * min(uGlow, 1.0));
  vec4 hits[4];
  int n = pathHits(uPath, fragCoord, reach, 2.5 * r, 0.0, total * clamp(drawn, 0.0, 1.0), hits);
  // Earliest first, so later passes lie on top.
  for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3 - i; j++) {
      if (j + 1 < n && hits[j].y > hits[j + 1].y) {
        vec4 s = hits[j];
        hits[j] = hits[j + 1];
        hits[j + 1] = s;
      }
    }
  }
  vec3 col = uBackground;
  float frameT = 1.0 - fragCoord.y / iResolution.y;
  for (int i = 0; i < 4; i++) {
    if (i >= n) break;
    vec4 h = hits[i];
    float x = h.x / r;
    vec3 tint = tubeTint(uDownFrame ? frameT : h.y / max(total, 1.0));
    // Light spilling round the tube.
    col += tint * uGlow * 0.35 * exp(-2.5 * max(x - 1.0, 0.0)) * (1.0 - smoothstep(0.0, 1.0, 1.0 - x));
    if (x >= 1.0) continue;
    float across = x * h.z;
    float nz = sqrt(max(1.0 - x * x, 0.0));
    float fresnel = pow(1.0 - nz, 2.0);
    // A highlight running along one edge, and a slow glint travelling down the tube.
    float spec = pow(max(0.0, 1.0 - abs(across - 0.5) / 0.22), 3.0);
    float glint = pow(0.5 + 0.5 * sin((h.y - iTime * uFlow * r * 4.0) / (r * 3.0)), 12.0);
    // Dark, tinted glass in the middle; saturated light gathering towards the edges, then a thin bright lip.
    vec3 body = tint * (0.08 + 0.3 * nz * nz);
    vec3 edge = tint * uRim * (1.6 * fresnel + 0.9 * pow(x, 10.0));
    vec3 tube = body + edge + mix(tint, vec3(1.0), 0.5) * (0.45 * spec + 0.3 * glint * nz) * uRim;
    float a = mix(uOpacity, 1.0, fresnel) * smoothstep(r, r - 1.5, h.x);
    col = mix(col, tube, a);
  }
  fragColor = vec4(col, 1.0);
}`
  );
}
var glassTube = {
  kind: "shader",
  id: "glass-tube",
  name: "Glass tube",
  description: "A thick, see-through tube of glowing glass drawing itself along any path, with bright edges, a soft core and overlaps that show through each other, coloured from one end to the other.",
  category: "path",
  tags: ["background", "path", "line", "draw", "tube", "glass", "glow", "squiggle", "ribbon", "wallpaper"],
  build: 2.5,
  source: tubeSource("Glass tube", { path: SQUIGGLE, pathLabel: "Path", thickness: 13, drawOn: 2.5, opacity: 0.45, glow: 0.6 }),
  presets: [
    { name: "Neon", values: { uColorA: [0.1, 0.9, 1], uColorB: [0.55, 0.3, 1], uColorC: [1, 0.25, 0.75], uBackground: [0.02, 0.01, 0.06], uOpacity: 0.25, uGlow: 1.2 } },
    { name: "Chrome", values: { uColorA: [0.75, 0.78, 0.85], uColorB: [0.95, 0.96, 1], uColorC: [0.6, 0.65, 0.75], uBackground: [0.06, 0.07, 0.09], uOpacity: 0.9, uGlow: 0.2 } },
    { name: "Light", values: { uBackground: [0.96, 0.95, 0.94], uGlow: 0.2, uOpacity: 0.6 } },
    { name: "Static", values: { uDrawOn: 0, uFlow: 0 } }
  ]
};
var glassWriting = {
  kind: "shader",
  id: "glass-writing",
  name: "Glass writing",
  description: 'Words written on in one glowing glass stroke, letter by letter as a pen would, in joined-up script or print; give the path words as {"text": \u2026} or any path.',
  category: "path",
  tags: ["title", "path", "handwriting", "signature", "writing", "draw", "tube", "glass", "glow", "neon"],
  build: 3,
  source: tubeSource("Glass writing", { path: textPath("Hello"), pathLabel: "Words (path)", thickness: 3.5, drawOn: 3, opacity: 0.8, glow: 0.8 }),
  presets: [
    { name: "Neon sign", values: { uColorA: [1, 0.2, 0.6], uColorB: [1, 0.35, 0.8], uColorC: [0.6, 0.4, 1], uBackground: [0.03, 0.01, 0.05], uOpacity: 0.85, uGlow: 1.4 } },
    { name: "Print", values: { uPath: textPath("Hello", { font: "sans" }) } },
    { name: "Gold", values: { uColorA: [1, 0.75, 0.3], uColorB: [1, 0.9, 0.55], uColorC: [0.9, 0.65, 0.25], uBackground: [0.05, 0.04, 0.03], uGlow: 0.5 } }
  ]
};
var pathShaders = [glassTube, glassWriting];

export {
  HANDWRITING_FONTS,
  textPathProblem,
  textPath,
  glassTube,
  glassWriting,
  pathShaders
};
//# sourceMappingURL=chunk-CT4PNCS6.js.map