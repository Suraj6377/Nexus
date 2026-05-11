import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
app.use(cors());

// Mock VPN nodes IP mapping
const VPN_IPS = {
  jp: '103.42.19.22',
  us: '198.51.100.14',
  ch: '203.0.113.88',
  ru: '95.108.1.1',
  sg: '118.200.1.99'
};

// Helper to rewrite URLs in HTML
const rewriteHtml = (html, targetUrl, vpnParam) => {
  const url = new URL(targetUrl);
  const baseUrl = `${url.protocol}//${url.host}${url.pathname.substring(0, url.pathname.lastIndexOf('/') + 1)}`;
  const origin = url.origin;
  const vpnSuffix = vpnParam ? `&vpn=${vpnParam}` : '';

  return html
    .replace(/(src|href|action)="(?!http|https|#|javascript:)([^"]+)"/gi, (match, attr, path) => {
      const absolutePath = path.startsWith('/') ? `${origin}${path}` : `${baseUrl}${path}`;
      return `${attr}="http://localhost:3001/proxy?url=${encodeURIComponent(absolutePath)}${vpnSuffix}"`;
    })
    .replace(/(src|href|action)='(?!http|https|#|javascript:)([^']+)'/gi, (match, attr, path) => {
      const absolutePath = path.startsWith('/') ? `${origin}${path}` : `${baseUrl}${path}`;
      return `${attr}='http://localhost:3001/proxy?url=${encodeURIComponent(absolutePath)}${vpnSuffix}'`;
    })
    .replace(new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), 'http://localhost:3001/proxy?url=' + origin + vpnSuffix);
};

app.get('/proxy', async (req, res) => {
  const targetUrl = req.query.url;
  const vpnNode = req.query.vpn;
  
  if (!targetUrl) return res.status(400).send('URL is required');

  console.log(`[Proxy] ${vpnNode ? `VPN(${vpnNode})` : 'Direct'} -> ${targetUrl}`);

  try {
    // Simulate VPN latency
    if (vpnNode) {
      const latency = vpnNode === 'ru' ? 300 : vpnNode === 'us' ? 150 : 50;
      await new Promise(resolve => setTimeout(resolve, latency));
    }

    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    };

    // If VPN is active, spoof the X-Forwarded-For header
    if (vpnNode && VPN_IPS[vpnNode]) {
      headers['X-Forwarded-For'] = VPN_IPS[vpnNode];
      headers['Via'] = `1.1 NexusVPN-${vpnNode}`;
    }

    const response = await axios({
      method: 'get',
      url: targetUrl,
      headers: headers,
      responseType: 'arraybuffer',
      timeout: 15000,
    });

    const contentType = response.headers['content-type'] || '';
    
    // Strip security headers
    Object.keys(response.headers).forEach(key => {
      const lowerKey = key.toLowerCase();
      if (!['x-frame-options', 'content-security-policy', 'content-security-policy-report-only', 'strict-transport-security'].includes(lowerKey)) {
        res.setHeader(key, response.headers[key]);
      }
    });

    res.setHeader('X-Frame-Options', 'ALLOWALL');
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (contentType.includes('text/html')) {
      let html = response.data.toString();
      html = rewriteHtml(html, targetUrl, vpnNode);
      res.send(html);
    } else {
      res.send(response.data);
    }

  } catch (error) {
    console.error(`[Proxy Error] ${targetUrl}: ${error.message}`);
    res.status(500).send(`Proxy Error: ${error.message}`);
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Proxy Server (VPN Enabled) running on http://localhost:${PORT}`);
});
