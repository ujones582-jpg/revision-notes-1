import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const types = { 'index.html':'text/html', 'style.css':'text/css', 'app.js':'text/javascript' };
createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname.slice(1);
  const file = Object.hasOwn(types,path) ? path : 'index.html';
  try { res.writeHead(200, {'Content-Type':types[file]}); res.end(await readFile(file)); }
  catch { res.writeHead(500); res.end('Unable to load file'); }
}).listen(process.env.PORT || 3000, () => console.log('Demo running on http://localhost:'+(process.env.PORT || 3000)));
