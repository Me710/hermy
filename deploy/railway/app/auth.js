/**
 * Authentification de l'app hébergée : sessions signées, passkeys (WebAuthn),
 * reCAPTCHA optionnel. Aucune dépendance — CBOR et COSE sont décodés à la main,
 * la vérification de signature utilise le module crypto de Node.
 */
"use strict";

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

/* ------------------------------------------------------------------ stockage */

function storePath(dataDir) {
  return path.join(dataDir, "auth.json");
}

function load(dataDir) {
  try {
    return JSON.parse(fs.readFileSync(storePath(dataDir), "utf8"));
  } catch {
    return { credentials: [] };
  }
}

function save(dataDir, state) {
  const file = storePath(dataDir);
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, file);
}

/* ------------------------------------------------------------------ sessions */

function sign(secret, payload) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

// Session v2 : « v2.<genre>.<vérifiée>.<vue>.<expire> » signée.
//   genre pk : ouverte par une passkey ; tk : par le jeton d’accès (amorçage ou ajout d’une passkey).
//   vérifiée : dernière preuve (passkey) ; vue : dernière activité de la personne (verrouillage).
function issueSession(secret, opts = 30) {
  const now = Math.floor(Date.now() / 1000);
  const o = typeof opts === "number" ? { days: opts } : opts || {};
  const kind = o.kind === "pk" ? "pk" : "tk";
  const verified = Math.floor(o.verified ?? now);
  const seen = Math.floor(o.seen ?? now);
  const exp = now + (o.days || 30) * 86400;
  const payload = `v2.${kind}.${verified}.${seen}.${exp}`;
  return `${payload}.${sign(secret, payload)}`;
}

function readSession(secret, cookie) {
  if (!cookie || typeof cookie !== "string") return null;
  const i = cookie.lastIndexOf(".");
  if (i <= 0) return null;
  const payload = cookie.slice(0, i);
  const mac = cookie.slice(i + 1);
  const expected = sign(secret, payload);
  if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  const now = Date.now() / 1000;
  const parts = payload.split(".");
  if (parts[0] === "v2" && parts.length === 5) {
    const [, kind, verified, seen, exp] = parts;
    if (Number(exp) <= now) return null;
    return { kind, verified: Number(verified), seen: Number(seen), exp: Number(exp) };
  }
  // ancienne session (avant v27) : valable, mais doit être revérifiée par une passkey
  return Number(payload) > now ? { kind: "legacy", verified: 0, seen: 0, exp: Number(payload) } : null;
}

function checkSession(secret, cookie) {
  if (!cookie || typeof cookie !== "string" || !cookie.includes(".")) return false;
  const [exp, mac] = cookie.split(".");
  if (!exp || !mac) return false;
  const expected = sign(secret, exp);
  if (mac.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false;
  return Number(exp) * 1000 > Date.now();
}

/* ------------------------------------------------------------------ CBOR minimal */

function decodeCbor(buffer, offset = 0) {
  const first = buffer[offset];
  if (first === undefined) throw new Error("CBOR tronqué");
  const major = first >> 5;
  const info = first & 0x1f;
  let cursor = offset + 1;

  let length = info;
  if (info === 24) {
    length = buffer.readUInt8(cursor);
    cursor += 1;
  } else if (info === 25) {
    length = buffer.readUInt16BE(cursor);
    cursor += 2;
  } else if (info === 26) {
    length = buffer.readUInt32BE(cursor);
    cursor += 4;
  } else if (info === 27) {
    length = Number(buffer.readBigUInt64BE(cursor));
    cursor += 8;
  }

  switch (major) {
    case 0:
      return { value: length, offset: cursor };
    case 1:
      return { value: -1 - length, offset: cursor };
    case 2: {
      const value = buffer.subarray(cursor, cursor + length);
      return { value, offset: cursor + length };
    }
    case 3: {
      const value = buffer.subarray(cursor, cursor + length).toString("utf8");
      return { value, offset: cursor + length };
    }
    case 4: {
      const arr = [];
      let pos = cursor;
      for (let i = 0; i < length; i++) {
        const item = decodeCbor(buffer, pos);
        arr.push(item.value);
        pos = item.offset;
      }
      return { value: arr, offset: pos };
    }
    case 5: {
      const map = {};
      let pos = cursor;
      for (let i = 0; i < length; i++) {
        const key = decodeCbor(buffer, pos);
        const val = decodeCbor(buffer, key.offset);
        map[String(key.value)] = val.value;
        pos = val.offset;
      }
      return { value: map, offset: pos };
    }
    default: {
      // tags / autres : on saute la valeur
      return { value: null, offset: cursor };
    }
  }
}

/* ------------------------------------------------------------------ COSE -> SPKI */

function coseToSpki(cose) {
  const kty = cose["1"];
  const crv = cose["-1"];
  const x = cose["-2"];
  const y = cose["-3"];
  if (kty !== 2 || crv !== 1 || !Buffer.isBuffer(x) || !Buffer.isBuffer(y)) {
    throw new Error("clé COSE non prise en charge (attendu EC2 P-256)");
  }
  const prefix = Buffer.from("3059301306072a8648ce3d020106082a8648ce3d030107034200", "hex");
  return Buffer.concat([prefix, Buffer.from([4]), x, y]);
}

function parseAuthData(authData) {
  if (authData.length < 37) throw new Error("authData trop court");
  const rpIdHash = authData.subarray(0, 32);
  const flags = authData.readUInt8(32);
  const counter = authData.readUInt32BE(33);
  return { rpIdHash, flags, counter, rest: authData.subarray(37) };
}

/* ------------------------------------------------------------------ passkeys */

function b64url(buf) {
  return Buffer.from(buf).toString("base64url");
}

function fromB64url(str) {
  return Buffer.from(str, "base64url");
}

function registrationOptions(state, rpId, userName, displayName) {
  const challenge = crypto.randomBytes(32);
  const exclude = state.credentials.map((c) => ({ id: c.id, type: "public-key" }));
  return {
    challenge: challenge.toString("base64url"),
    rp: { id: rpId, name: "Hermy" },
    user: {
      id: b64url(Buffer.from(userName, "utf8")),
      name: userName,
      displayName: displayName || userName,
    },
    pubKeyCredParams: [{ type: "public-key", alg: -7 }],
    timeout: 60000,
    attestation: "none",
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "required",
      authenticatorAttachment: "platform",
    },
    excludeCredentials: exclude,
  };
}

function verifyRegistration(state, dataDir, rpId, origin, clientDataJSON, attestationObject, expectedChallenge) {
  const client = JSON.parse(Buffer.from(clientDataJSON, "base64url").toString("utf8"));
  if (client.type !== "webauthn.create") throw new Error("type inattendu");
  if (client.challenge !== expectedChallenge) throw new Error("challenge différent");
  if (client.origin !== origin) throw new Error("origine différente");

  const att = decodeCbor(fromB64url(attestationObject)).value;
  const authData = Buffer.from(att.authData);
  const parsed = parseAuthData(authData);
  if (!parsed.rpIdHash.equals(crypto.createHash("sha256").update(rpId).digest())) {
    throw new Error("rpIdHash différent");
  }
  if (!(parsed.flags & 0x40)) throw new Error("attestation de clé absente");

  const aaguid = parsed.rest.subarray(0, 16);
  const credIdLen = parsed.rest.readUInt16BE(16);
  const credentialId = parsed.rest.subarray(18, 18 + credIdLen);
  const cose = decodeCbor(parsed.rest, 18 + credIdLen).value;
  const spki = coseToSpki(cose);

  const record = {
    id: b64url(credentialId),
    publicKey: spki.toString("base64"),
    counter: parsed.counter,
    aaguid: aaguid.toString("hex"),
    createdAt: new Date().toISOString(),
    label: "Passkey",
  };
  state.credentials.push(record);
  save(dataDir, state);
  return record;
}

function loginOptions(state, rpId) {
  const challenge = crypto.randomBytes(32);
  return {
    challenge: challenge.toString("base64url"),
    rpId,
    timeout: 60000,
    userVerification: "required", // Touch ID, Face ID ou code de l’appareil : la simple présence ne suffit pas
    allowCredentials: state.credentials.map((c) => ({ id: c.id, type: "public-key" })),
  };
}

function verifyLogin(state, dataDir, rpId, origin, credential, expectedChallenge) {
  const record = state.credentials.find((c) => c.id === credential.id);
  if (!record) throw new Error("passkey inconnue");

  const client = JSON.parse(Buffer.from(credential.response.clientDataJSON, "base64url").toString("utf8"));
  if (client.type !== "webauthn.get") throw new Error("type inattendu");
  if (client.challenge !== expectedChallenge) throw new Error("challenge différent");
  if (client.origin !== origin) throw new Error("origine différente");

  const authData = Buffer.from(credential.response.authenticatorData, "base64url");
  const parsed = parseAuthData(authData);
  if (!parsed.rpIdHash.equals(crypto.createHash("sha256").update(rpId).digest())) {
    throw new Error("rpIdHash différent");
  }
  if (!(parsed.flags & 0x01)) throw new Error("présence utilisateur non attestée");
  if (!(parsed.flags & 0x04)) throw new Error("vérification de l’utilisateur absente (Touch ID, Face ID ou code)");

  const clientHash = crypto.createHash("sha256").update(Buffer.from(credential.response.clientDataJSON, "base64url")).digest();
  const signed = Buffer.concat([authData, clientHash]);

  const verifier = crypto.createVerify("SHA256");
  verifier.update(signed);
  verifier.end();
  const ok = verifier.verify(
    crypto.createPublicKey({ key: Buffer.from(record.publicKey, "base64"), format: "der", type: "spki" }),
    Buffer.from(credential.response.signature, "base64url")
  );
  if (!ok) throw new Error("signature invalide");

  if (parsed.counter > 0 || record.counter > 0) {
    if (parsed.counter <= record.counter) throw new Error("compteur non croissant");
    record.counter = parsed.counter;
    save(dataDir, state);
  }
  record.lastUsedAt = new Date().toISOString();
  save(dataDir, state);
  return record;
}

/* ------------------------------------------------------------------ reCAPTCHA */

async function verifyCaptcha(secret, token, remoteIp) {
  if (!secret) return { ok: true, skipped: true };
  if (!token) return { ok: false, error: "captcha manquant" };
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = await res.json();
    if (!data.success) return { ok: false, error: (data["error-codes"] || []).join(",") || "captcha refusé" };
    if (typeof data.score === "number" && data.score < 0.5) return { ok: false, error: "score trop bas" };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: "vérification captcha injoignable" };
  }
}

module.exports = {
  load,
  save,
  storePath,
  issueSession,
  readSession,
  checkSession,
  registrationOptions,
  verifyRegistration,
  loginOptions,
  verifyLogin,
  verifyCaptcha,
  decodeCbor,
  coseToSpki,
};
