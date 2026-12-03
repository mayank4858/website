DEEWAR WEBSITE + BACKEND
========================

FOLDER (everything is in this one folder, under 100 files)
 index.html              the website - main file
 css/styles.css          website styling
 js/                     website code, one file per feature (catalog-data.js holds the
                         built-in designs)
 portal/                 login page and the admin and dealer dashboards
   pages/                login.html, admin.html, dealer.html
   css/portal.css        dashboard styling
   js/                   dashboard code (ui.js shared, admin-*.js, dealer-*.js)
 server/                 backend (routes/ has the API: public, auth, admin, dealer, pages)
 package.json            start command: npm start
 START-WINDOWS.bat       double-click to run on a Windows PC
 DEALER-AND-ADMIN-NOTES.txt   logins, how dealers upload catalogues

WHAT IT DOES
 - Customer quote and Dealer/Distributor forms are saved on the server.
 - /login: one sign-in page. Dealers see their own enquiries and upload catalogues;
   the admin approves catalogues, assigns enquiries and manages dealers.
 - AI room designer: customer uploads a room photo, the AI picks the wall and designs.

RUN ON YOUR PC (test)
 1. Install Node.js 18+ from nodejs.org  (nothing else to install)
 2. Double-click START-WINDOWS.bat. Type an admin password (and your AI key, optional).
 3. Site: http://localhost:3000     Sign in: http://localhost:3000/login

PUT IT LIVE  (hosts that limit you to 100 files)
 This folder has 57 files and needs NO npm install: the server is bundled into the single
 file server/server.bundle.js. Upload the whole folder so that index.html is at the top.
 The host must be able to run Node.js 18 or newer (cPanel "Setup Node.js App", Hostinger Node,
 VPS, Render, Railway...). Plain static or PHP-only hosting can show the pages but cannot
 save enquiries or run the logins.
 On a cPanel-style Node host:
   Application startup file :  server/server.bundle.js
   Environment variables    :  ADMIN_PASSWORD  (required, min 8 characters)
                               DATA_DIR       (a folder outside the website folder, optional)
                               ANTHROPIC_API_KEY (optional, switches on the AI designer)
                               AI_DAILY_LIMIT (optional, default 100)
 Then point your domain to the app and enable HTTPS (SSL).
 Uploaded designs, enquiries and dealers are saved in the data folder (DATA_DIR, or "data"
 next to index.html). Keep that folder on permanent storage and back it up.
 With Cloudflare: keep the domain there and point it to the Node host.

If you ever edit the code in server/, rebuild the bundle with:  npm install  then  npm run build

AI ROOM DESIGNER
 - Without ANTHROPIC_API_KEY the site works normally and the AI button shows a
   "not switched on yet" message.
 - Each AI design costs a small amount on your Anthropic account. The daily and per-visitor
   limits above protect you from surprise bills.
 - Photos are sent to the AI for analysis and are not stored on your server.
 - The AI sees the design codes and average colours. When you upload new designs from /admin,
   the colour is measured automatically.

BACKUPS
 Copy DATA_DIR (db.json + uploads). Daily copies of db.json are kept in DATA_DIR/backups.

COMMON EDITS
 - Q&A questions:      js/faq.js
 - Cities/districts:   js/locations.js
 - Colours and fonts:  css/styles.css
 - New designs:        upload from the admin dashboard (no code needed)
