# Regenerating the app screenshots

The images in `assets/screens/` are real Queezy screens, rendered from the app's own code (private repo `AlfieCody/Queezy`) with demo data. Nothing is mocked up by hand. Re-run this after visible app changes.

Work in a throwaway copy of the app, never in this repo. `$T` below is the full path of this folder.

1. Copy or clone the app and install: `npm ci --legacy-peer-deps`
2. Add web support (not committed to the app): `npm i --no-save --legacy-peer-deps react-dom@19.2.3 react-native-web@0.21.4 "@expo/metro-runtime@~57.0.0"`
3. Export the web build pointing at a fake API. `web/metro.config.js` swaps the iPhone-only parts (secure storage, files, purchases, web view, date picker, safe areas) for the small stand-ins in `web/`:
   (`--clear` matters: without it an old build's live server address can be reused, and every screen says it can't load.)
   `EXPO_OFFLINE=1 CI=1 EXPO_PUBLIC_API_URL=http://mock.api EXPO_OVERRIDE_METRO_CONFIG=$T/web/metro.config.js npx expo export --platform web --clear --output-dir /tmp/qweb`
4. Take the screenshots (Python Playwright). `shoot.py` serves the build, answers every API call with the demo data inside it (fictional "Carter Electrical" and clients, fixed at 9:41 on 12 January 2027; Tom Barker's quote is the one to follow up) and taps through the app using `final.py`:
   - Light, the default: `SCRIPT=$T/final.py python3 shoot.py /tmp/qweb ../../assets/screens/light`
   - Dark: the same with `SCHEME=dark` and `.../dark`
   - Welcome screen: `INIT_JS="localStorage.clear();" SCRIPT=$T/welcome.py python3 shoot.py /tmp/qweb <folder>`
   - It ends with `unmocked: []` when every API call had an answer. Set `CHROMIUM=<path>` to use a particular browser.
5. Customer-facing images, from the server's real code: copy `customer.ts` into the app copy's `server/src/`, and in that copy add `export` in front of `function renderQuote` (`modules/quotes/public.routes.ts`). From `server/` run it with placeholder settings:
   `DATABASE_URL=postgresql://x:x@localhost:1/x JWT_ACCESS_SECRET=demo-demo-demo-demo JWT_REFRESH_SECRET=demo-demo-demo-demo npx tsx src/customer.ts /tmp/cust`
   Then `node customer.mjs /tmp/cust/accept.html ../../assets/screens/customer`, and turn `/tmp/cust/quote.pdf` into `pdf_quote_a4.png` at 1588px wide (on a Mac: `qlmanage -t -s 2246`).
6. App Store screenshots: shoot with `SIZE=440x956 INSETS=62,34` into a separate folder, run `customer.mjs` into the same folder with `SIZE=440x956`, then `node app-store.mjs <that folder> <out>` makes the finished 1320x2868 images.
7. Keep the same file names so the playbook references still work, and look at every image before committing.

Don't commit any of the app's source code to this public repo.
