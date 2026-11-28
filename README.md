# ap. Mini Hosting

Independent application portal, hosted on GitHub Pages and fronted by Cloudflare. The current application directory, privacy information and status page are the public references.

## Public surfaces

- `/` — application directory and platform overview.
- `/privacy.html` — application privacy and data handling.
- `/status.html` — selected hostname reachability, not authenticated backend health.
- `/vpn.html` — general private-access guidance.
- `/.well-known/api-catalog.json` — static discovery catalog.
- `/tools/qr/` - ap. qr, an installable browser utility for on-device QR generation and long-text splitting. Offline after setup; submitted text is not sent to a server.

The platform uses browser-first processing where supported. Nominal installed storage is shown for context; live host telemetry, operator identity, location, internal network and administration details are not published.

## Maintenance

Keep the portal, status keys and discovery metadata aligned. Unknown checks must remain Unknown. A Protected result only establishes that an authentication gate responded. The Worker sources in `cloudflare/` require separate reviewed deployment; a Pages push does not activate them. Preserve the canonical ap. artwork and vendor marks. Run the focused tests and consult the private operational procedures before further releases.

Historical source changes remain in Git history; private operational records are maintained separately. 
