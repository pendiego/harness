---
name: firebase-rules-emulator-e2e
description: "Use to test Firestore security rules and a Vite+React+Firebase web app locally against Auth/Firestore emulators without touching production: rules unit tests, app wiring via VITE_USE_EMULATORS, seeding users and claims via emulator REST, and browser checks."
---

# Firebase rules + app E2E against emulators (no production writes)

## 1. Rules unit tests

- Needs Java (`java -version`). Devdeps: `npm i -D @firebase/rules-unit-testing@^5 firebase-tools`. `rules-unit-testing` v6 needs firebase 13: with firebase 12, ERESOLVE means use v5 (match the installed firebase major).
- `firebase.json`: `"firestore":{"rules":"firestore.rules"}`, `"emulators":{"auth":{"port":9099},"firestore":{"port":8080},"ui":{"enabled":false}}`.
- Tests: `tests/*.test.mjs` using `node:test` + `initializeTestEnvironment({projectId:'demo-x', firestore:{rules, host:'127.0.0.1', port:8080}})`.
- Run: `firebase emulators:exec --only firestore "node --test tests/<file>.mjs"`. Pass a FILE, not a dir: `node --test tests/` fails on Node 24 (MODULE_NOT_FOUND).
- Seed with `env.withSecurityRulesDisabled`; assert with `assertSucceeds`/`assertFails`.
- Write tests from the app's REAL write operations (grep `setDoc`/`updateDoc`/`runTransaction`), so rules do not break the app.
- Beware self-declared authorization (e.g. a field in `users/{uid}` the user writes to prove membership): add a test for the two-write bypass.

## 2. Point the app at emulators (env flag only)

In `src/services/firebase.js`:
```js
if (import.meta.env.VITE_USE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
```
Without the flag the app writes to PRODUCTION. `firebase emulators:start` alone does NOT redirect the app.

## 3. Run long-lived

```bash
npx firebase emulators:start --only auth,firestore --project demo-x          # service "emu", ready on 8080
VITE_USE_EMULATORS=true VITE_FIREBASE_PROJECT_ID=demo-x VITE_FIREBASE_API_KEY=fake \
  VITE_FIREBASE_AUTH_DOMAIN=localhost VITE_FIREBASE_APP_ID=1:1:web:1 \
  npx vite --port 5199 --strictPort                                           # ready on 5199
```
Run as bash services/jobs with `ready` ports. Stop via `proc://<name>/kill`. Afterwards delete `firestore-debug.log` and other `*-debug.log`.

## 4. Seed users and claims without firebase-admin

`firebase-admin` fails under omp eval (missing `google-auth-library`). Use emulator REST:
```bash
# create user
curl -s -X POST "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake" -H 'content-type: application/json' -d '{"email":"a@x.test","password":"secret123","returnSecureToken":true}'
# custom claims
curl -s -X POST "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-x/accounts:update" \
  -H "Authorization: Bearer owner" -H 'content-type: application/json' \
  -d '{"localId":"<uid>","customAttributes":"{\"admin\":true}"}'
# verification / reset links
curl -s "http://127.0.0.1:9099/emulator/v1/projects/demo-x/oobCodes"
```
`customAttributes` is a JSON string, not an object.

## 5. Browser checks

- Open with `app:{relay:false,tern:false}`. `tab.fill`/`tab.click` take string selectors; call `tab.observe()` before `tab.id(n)`. Ids invalidate after navigation.
- Geolocation-gated apps: `tab.emulate({geolocation})`, then reload.
- Run real service code in the page: `tab.evaluate("(async()=>{const T=await import('/src/services/x.js'); ...})()")`. Get firestore functions by importing the `firebase_firestore.js` URL found in `performance.getEntriesByType('resource')`.
- Force failure paths with `tab.addInitScript(...)`, e.g. make `IDBFactory.prototype.deleteDatabase` throw.

## 6. Hygiene

Never commit or push. Check `git status` to confirm only intended files changed.
