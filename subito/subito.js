// Avvisi immediati per le richieste di seguirsi e le risposte ai commenti. L'app chiama qui appena uno chiede, accetta o risponde; se qualcosa non va ci pensa più tardi aggiorna/avvisi.py --segui.
// Non ha chiavi per leggere Firestore: usa il gettone di chi chiama, quindi vede solo quello che le regole permettono a lui.
//   POST /io             chi chiama ha cambiato i suoi avvisi: si rilegge "avvisi/{lui}" e se ne tiene copia (60 giorni)
//   POST /nuova {id}     id = "{chi segue}_{seguito}": se chi chiama ha davvero chiesto o accettato, parte l'avviso all'altro
//   POST /risposta {id}  id = commento appena scritto da chi chiama: parte l'avviso a chi viene risposto (o a chi ha scritto la recensione o l'articolo) e a chi ha scritto più su nella stessa conversazione
//   POST /bot {...}      solo GitHub (avvisi.yml su main): porta la chiave degli avvisi, chiede cosa è già stato detto, toglie gli account spariti
const DB = "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents/";
const GH = "https://token.actions.githubusercontent.com", REPO = "1509192336", FILE = "lucathewallband-a11y/jerks/.github/workflows/avvisi.yml@refs/heads/main";
// Alcuni Chrome non usano fcm.googleapis.com ma jmt17.google.com (29 dic 2026): senza, quei telefoni venivano scartati.
const SERVIZI = /^https:\/\/(fcm\.googleapis\.com|jmt\d+\.google\.com|[\w.-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)\/\S+$/;
const DALLE = 9, ALLE = 22, GIORNO = 86400, UID = /^[\w-]{1,64}$/;
const te = new TextEncoder(), td = new TextDecoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deb = s => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const unisci = (...L) => { const o = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of L) { o.set(x, i); i += x.length } return o };
class No extends Error { constructor(s, m) { super(m); this.s = s } }

const da = v => { const [k, x] = Object.entries(v)[0]; return k === "mapValue" ? Object.fromEntries(Object.entries(x.fields || {}).map(([a, b]) => [a, da(b)])) : k === "arrayValue" ? (x.values || []).map(da) : k === "integerValue" ? +x : x };
const leggi = async (env, g, via, campi = "") => {
  const r = await fetch((env.DB || DB) + via + campi, { headers: { Authorization: "Bearer " + g } });
  if (r.status === 404) return null;
  if (!r.ok) throw new No(r.status === 401 || r.status === 403 ? 403 : 502, "firestore");
  return da({ mapValue: await r.json() });
};
// Il codice utente è scritto nel gettone; che il gettone sia vero lo dice Firestore, che altrimenti rifiuta la lettura.
const chi = r => {
  const g = (r.headers.get("Authorization") || "").replace(/^Bearer /, "");
  try { const u = JSON.parse(td.decode(deb(g.split(".")[1]))).user_id; if (UID.test(u)) return [g, u] } catch { }
  throw new No(401, "gettone");
};
const impronta = async s => "k" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(s)))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");

// ---------- Avvisi web: RFC 8291 per cifrare, RFC 8292 per firmare ----------
const hkdf = async (sale, segreto, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sale, info }, await crypto.subtle.importKey("raw", segreto, "HKDF", false, ["deriveBits"]), n * 8));
export const cifra = async (corpo, sua, auth, mia, sale) => {
  const EC = { name: "ECDH", namedCurve: "P-256" };
  mia ||= await crypto.subtle.generateKey(EC, true, ["deriveBits"]);
  sale ||= crypto.getRandomValues(new Uint8Array(16));
  const io = new Uint8Array(await crypto.subtle.exportKey("raw", mia.publicKey));
  const comune = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", sua, EC, false, []) }, mia.privateKey, 256));
  const ikm = await hkdf(auth, comune, unisci(te.encode("WebPush: info\0"), sua, io), 32);
  const k = await crypto.subtle.importKey("raw", await hkdf(sale, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(sale, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  return unisci(sale, new Uint8Array([0, 0, 16, 0, io.length]), io, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, unisci(corpo, new Uint8Array([2])))));
};
const manda = async (env, chiave, d, messaggio, ttl) => {
  if (!SERVIZI.test(d.e) && !(env.SERVIZIO_FINTO && d.e.startsWith(env.SERVIZIO_FINTO))) return "ko";   // sconosciuto: non si manda, ma il telefono resta
  const k = await crypto.subtle.importKey("pkcs8", deb(chiave), { name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]), j = await crypto.subtle.exportKey("jwk", k);
  const t = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + "." + b64(te.encode(JSON.stringify({ aud: new URL(d.e).origin, exp: Math.floor(Date.now() / 1000) + 6 * 3600, sub: "mailto:drp.italia.app@gmail.com" })));
  const firma = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, te.encode(t));
  let corpo; try { corpo = await cifra(te.encode(JSON.stringify(messaggio)), deb(d.p), deb(d.a)) } catch { return "via" }
  const r = await fetch(d.e, { method: "POST", redirect: "manual", body: corpo, headers: {
    TTL: String(ttl), Urgency: "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
    Authorization: `vapid t=${t}.${b64(firma)}, k=${b64(unisci(new Uint8Array([4]), deb(j.x), deb(j.y)))}` } }).catch(() => null);
  return r && r.ok ? "ok" : r && (r.status === 404 || r.status === 410) ? "via" : "ko";
};

// ---------- Le quattro porte ----------
// Chi ha bloccato u: lo può leggere solo lui, quindi si prende nota qui, quando chiama lui
const bloccati = async (env, g, u) => {
  const r = await fetch((env.DB || DB).slice(0, -1) + ":runQuery", { method: "POST", headers: { Authorization: "Bearer " + g }, body: JSON.stringify({ structuredQuery: {
    from: [{ collectionId: "blocchi" }], where: { fieldFilter: { field: { fieldPath: "u" }, op: "EQUAL", value: { stringValue: u } } }, limit: 500 } }) });
  if (!r.ok) throw new No(502, "firestore");
  return (await r.json()).filter(x => x.document).map(x => da({ mapValue: x.document }).b);
};
const io = async (env, r) => {
  const [g, u] = chi(r), x = await leggi(env, g, "avvisi/" + u);
  if (!x || !Object.keys(x.d || {}).length) { await env.KV.delete("s:" + u); return { tenuto: 0 } }
  await env.KV.put("s:" + u, JSON.stringify({ k: x.k, d: x.d, b: await bloccati(env, g, u) }), { expirationTtl: 60 * GIORNO });
  return { tenuto: 1 };
};
const nuova = async (env, r) => {
  const [g, u] = chi(r), { id } = await r.json();
  if (typeof id !== "string" || !/^[\w-]{3,129}$/.test(id)) throw new No(400, "id");
  const x = await leggi(env, g, "follow/" + id);
  if (!x || id !== x.f + "_" + x.o) throw new No(404, "richiesta");
  const tipo = u === x.f && x.s === 0 ? "r" : u === x.o && x.s === 1 ? "a" : null;
  if (!tipo) throw new No(403, "non tua");
  const m = tipo === "r" ? n => ({ t: n + " vuole seguirti", b: "Apri il Diary per rispondere.", u: "#diary" }) : n => ({ t: n + " ti ha accettato", b: "Ora vi seguite a vicenda.", u: "#diary" });
  return avvisa(env, g, u, tipo === "r" ? x.o : x.f, `${tipo}|${x.f}|${x.o}`, m);
};
const risposta = async (env, r) => {
  const [g, u] = chi(r), { id } = await r.json();
  if (typeof id !== "string" || !/^\d{13}-[a-z0-9]{8}$/.test(id)) throw new No(400, "id");
  const x = await leggi(env, g, "commenti/" + id);
  if (!x) throw new No(404, "commento");
  if (x.u !== u || !(x.r || x.a)) throw new No(403, "non tua");
  if (Math.abs(Date.now() - Date.parse(x.t)) > 36e5) throw new No(403, "vecchia");
  const b = x.x.replace(/\s+/g, " ").slice(0, 200), dove = "#c-" + id;   // l'app apre il post e porta a quel commento
  const fatto = x.r ? " ti ha risposto" : x.k[0] === "c" ? " ha commentato la tua recensione" : " ha commentato il tuo articolo";
  const esito = x.a && x.a !== u ? (await avvisa(env, g, u, x.a, "m|" + id, n => ({ t: n.slice(0, 40) + fatto, b, u: dove }))).esito : "nessuno";
  // Risposta a una risposta: si risale la conversazione (al massimo 8 gradini) e si avvisa anche chi ha scritto più su, una volta a testa
  const su = new Set();
  for (let r = x.r, n = 0; r && n < 8; n++) { const p = await leggi(env, g, "commenti/" + r); if (!p) break; if (p.u !== u && p.u !== x.a) su.add(p.u); r = p.r }
  const altri = await Promise.all([...su].slice(0, 5).map(a => avvisa(env, g, u, a, `m|${id}|${a}`, n => ({ t: n.slice(0, 40) + " ha risposto sotto a un tuo commento", b, u: dove }), true)));
  return { esito, altri: altri.map(x => x.esito) };
};
// L'avviso ad a da parte di u, una volta sola per cosa. m = dal nickname al messaggio. sicuro = nessuna regola ha già controllato i blocchi
const avvisa = async (env, g, u, a, cosa, m, sicuro) => {
  const ora = env.ORA ? +env.ORA : +new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(new Date());
  if (ora < DALLE || ora >= ALLE) return { esito: "notte" };   // ci pensa GitHub al mattino
  const k = await impronta(cosa);
  const [detto, suoi, chiave] = await Promise.all([env.KV.get("d:" + k), env.KV.get("s:" + a, "json"), env.KV.get("chiave")]);
  if (detto) return { esito: "già detto" };
  if (!suoi || !chiave || !suoi.k.includes("a")) return { esito: "dopo" };
  if (sicuro && !suoi.b) return { esito: "dopo" };   // blocchi non ancora noti: ci pensa GitHub, che li legge
  if (sicuro && suoi.b.includes(u)) return { esito: "bloccato" };
  const p = await leggi(env, g, "profiles/" + u, "?mask.fieldPaths=n"), M = m(p && p.n || "Qualcuno");
  M.t = M.t.slice(0, 80);
  const T = Object.entries(suoi.d).slice(0, 5), E = await Promise.all(T.map(([, d]) => manda(env, chiave, d, M, (ALLE - ora) * 3600)));
  if (E.includes("via")) await env.KV.put("s:" + a, JSON.stringify({ ...suoi, d: Object.fromEntries(T.filter((_, i) => E[i] !== "via")) }), { expirationTtl: 60 * GIORNO });
  if (!E.includes("ok")) return { esito: "dopo" };
  await env.KV.put("d:" + k, "1", { expirationTtl: GIORNO });
  return { esito: "mandato" };
};
const bot = async (env, r) => {
  const g = (r.headers.get("Authorization") || "").replace(/^Bearer /, "").split(".");
  let t, h; try { h = JSON.parse(td.decode(deb(g[0]))); t = JSON.parse(td.decode(deb(g[1]))) } catch { throw new No(401, "gettone") }
  const L = (await (await fetch(env.GH_CHIAVI || GH + "/.well-known/jwks")).json()).keys, c = L.find(x => x.kid === h.kid), RS = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const vero = h.alg === "RS256" && c && await crypto.subtle.verify(RS, await crypto.subtle.importKey("jwk", { kty: "RSA", n: c.n, e: c.e }, RS, false, ["verify"]), deb(g[2]), te.encode(g[0] + "." + g[1]));
  if (!vero || t.iss !== GH || t.aud !== "drp-subito" || !(t.exp * 1000 > Date.now()) || t.repository_id !== REPO || t.workflow_ref !== FILE) throw new No(403, "non sei GitHub");
  const { chiave, detti = [], via = [] } = await r.json();
  if (chiave && chiave !== await env.KV.get("chiave")) await env.KV.put("chiave", chiave);
  for (const u of via.slice(0, 40)) if (UID.test(u)) await env.KV.delete("s:" + u);
  const D = await Promise.all(detti.slice(0, 40).map(async k => /^k[0-9a-f]{16}$/.test(k) && await env.KV.get("d:" + k) ? k : null));
  return { detti: D.filter(Boolean) };
};

export default {
  async fetch(r, env) {
    const testata = { "Access-Control-Allow-Origin": env.ORIGINE || "https://lucathewallband-a11y.github.io", "Access-Control-Allow-Headers": "authorization,content-type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
    if (r.method === "OPTIONS") return new Response(null, { status: 204, headers: testata });
    const fa = { "/io": io, "/nuova": nuova, "/risposta": risposta, "/bot": bot }[new URL(r.url).pathname];
    if (!fa || r.method !== "POST") return new Response("DRP", { status: fa ? 405 : r.method === "GET" ? 200 : 404 });
    try { return Response.json(await fa(env, r), { headers: testata }) }
    catch (e) { return Response.json({ errore: e instanceof No ? e.message : "interno" }, { status: e instanceof No ? e.s : 500, headers: testata }) }
  }
};
