# Deutsch Crush

Progressive Web App zum Üben von Grammatik und Rechtschreibung mit einer Match-3-inspirierten Spielrunde.

## Starten

Node.js installieren, im Projektordner `npm install` und danach `npm run dev` ausführen. Für einen Produktionsbuild `npm run build`. Die Offline-Funktion wird nach dem ersten Laden über den Service Worker aktiviert; dafür die App über localhost oder HTTPS öffnen.

Profile und Lernfortschritt werden lokal im Browser gespeichert. Die Übungen liegen als lokale, nach Schulstufe getrennte Inhalte in `src/main.js`. Es gibt derzeit keine KI-Generierung und keinen Backend-Dienst.
