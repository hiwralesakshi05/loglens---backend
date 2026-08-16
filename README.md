# LogLens — Backend

A SIEM-lite (Security Information and Event Management) tool that parses Apache/Nginx web server logs, detects known attack patterns, and produces an aggregated security summary via a REST API.

**Live API:** https://loglens-backend-production.up.railway.app
**Live App:** https://loglens-frontend-three.vercel.app
**Frontend repo:** https://github.com/hiwralesakshi05/loglens----frontend

## What it does

1. Accepts an uploaded `.log` file (Common Log Format / Apache-Nginx combined format)
2. Parses each line into structured fields: IP, timestamp, method, path, status code, user agent
3. Runs each request path against a signature database to detect:
   - SQL Injection
   - XSS (Cross-Site Scripting)
   - Directory Traversal
   - Brute Force (high frequency of `401 Unauthorized` from a single IP)
4. Aggregates results: attacks per hour, top attacking IPs, threat-type breakdown
5. Resolves each attacking IP's country via a live GeoIP lookup
6. Returns a single JSON summary consumed by the frontend dashboard

## Tech stack

- Node.js + Express
- Multer (file upload handling)
- Custom regex-based log parser
- ip-api.com (GeoIP lookups)

## Project structure

## Running locally

```bash
npm install
node server.js
```

Server runs on `http://localhost:3000`.

## API Endpoints

- `POST /api/upload` — multipart form upload, field name `logfile`. Returns parsed summary.
- `GET /api/demo` — runs the same pipeline against the bundled `demo.log`, no upload needed.

## Performance Note: handling large files

Log files can be very large (in production, potentially hundreds of MB to GBs). To avoid loading an entire file into memory:

- Uploaded files are streamed to disk via Multer (`dest: 'uploads/'`) rather than buffered in memory during upload.
- The file is then read using Node's `readline` module over a `fs.createReadStream`, processing **one line at a time** rather than loading the whole file into RAM.
- Threat detection runs per-line as the file streams, so memory usage stays roughly constant regardless of file size — only the final aggregated summary (not every raw line) is held in memory for the response.
- Brute-force detection, which requires seeing all lines to count 401s per IP, is done as a second, lightweight pass over the already-parsed (small) result set rather than the raw file.

This means the parser can handle files far larger than available RAM would normally allow for a naive "read whole file into a string" approach.

## Known limitation: hosting platform firewalls

Some free hosting platforms (e.g., Render) run automated Web Application Firewalls (WAFs) that can block upload requests whose body contains literal attack strings (like raw `' OR 1=1--`) — since the WAF itself is designed to catch exactly this kind of payload, before it ever reaches application code. This is a platform-level security feature, not a bug in this application; it was resolved for this deployment by hosting on Railway instead, and is worth being aware of if redeploying elsewhere.