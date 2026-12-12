# Regenerating the app screenshots

The images in `assets/screens/` are real Queezy screens, rendered from the app's own code (private repo `AlfieCody/Queezy`) with demo data. Nothing is mocked up by hand. Re-run this after visible app changes.

1. Clone the app and install: `git clone https://github.com/AlfieCody/Queezy queezy && cd queezy && npm ci`
2. Add web support (not committed to the app): `npm i --no-save react-dom@19.2.3 react-native-web@0.21.4 "@expo/metro-runtime@~57.0.0"`
3. Let SecureStore work on web for the demo session: replace `node_modules/expo-secure-store/build/ExpoSecureStore.web.js` with a localStorage-backed shim (getValueWithKeyAsync / setValueWithKeyAsync / deleteValueWithKeyAsync reading `localStorage['ss_' + key]`).
4. Export the web build pointing at a fake API: `EXPO_OFFLINE=1 CI=1 EXPO_PUBLIC_API_URL=http://mock.api npx expo export --platform web --output-dir /tmp/qweb`
5. Screenshot (Python Playwright): `SCRIPT=final.py python3 shoot.py /tmp/qweb dark` and `SCHEME=light SCRIPT=final.py python3 shoot.py /tmp/qweb light`, plus `INIT_JS="localStorage.clear();" SCRIPT=welcome.py python3 shoot.py /tmp/qweb dark` for the welcome screen. `shoot.py` serves the build, answers every API call with the demo data inside it (fictional "Carter Electrical" and clients), and taps through the app; `final.py` is the tap script.
6. Customer-facing images: bundle the server's `renderQuote` (server/src/modules/quotes/public.routes.ts) and the app's `buildQuoteHtml` (src/utils/pdf.ts) with esbuild, then run `render-portal.mjs` / `pdf-entry.ts` and screenshot the HTML (393px wide @3x for the portal, A4 794px @2x for the PDF).
7. Copy the PNGs into `assets/screens/{dark,light,customer}/`, keeping the same file names so the playbook references still work.

Don't commit any of the app's source code to this public repo.
