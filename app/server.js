// Minimal demo system under test (sanitized, no real data).
// Implements REQ-1 (credit hours) and REQ-2 (cart) from the lab.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PRODUCTS = [{ id: 1, name: 'Notebook', available: true }];

// REQ-1: 12-18 credit hours; final-semester students may go below 12 ONLY with advisor approval.
function validateRegistration({ creditHours, finalSemester = false, advisorApproval = false }) {
  if (!Number.isInteger(creditHours)) return { ok: false, reason: 'creditHours must be an integer' };
  if (creditHours > 18) return { ok: false, reason: 'above maximum' };
  if (creditHours >= 12) return { ok: true };
  if (creditHours < 1) return { ok: false, reason: 'creditHours must be positive' };
  if (finalSemester && advisorApproval) return { ok: true };
  return { ok: false, reason: 'below minimum' };
}

const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.end('ok'); return; }
  if (req.url === '/api/products') {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(PRODUCTS)); return;
  }
  if (req.method === 'POST' && req.url === '/api/registration/validate') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      let data;
      try { data = JSON.parse(body); } catch { res.statusCode = 400; res.end('{}'); return; }
      const r = validateRegistration(data);
      res.statusCode = r.ok ? 200 : 422;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(r));
    });
    return;
  }
  if (req.url === '/' || req.url === '/shop') {
    res.setHeader('Content-Type', 'text/html');
    res.end(fs.readFileSync(path.join(__dirname, 'shop.html'))); return;
  }
  res.statusCode = 404; res.end('not found');
});
server.listen(process.env.PORT || 3000, () => console.log('listening'));
