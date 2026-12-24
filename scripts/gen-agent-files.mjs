import fs from 'fs';
import path from 'path';

console.log('Running scripts/gen-agent-files.mjs...');

const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Read domain and config from site.ts via regex extraction (avoids TS compilation)
const siteTsPath = path.join(process.cwd(), 'src', 'config', 'site.ts');
const siteSrc = fs.readFileSync(siteTsPath, 'utf8');

const domainMatch = siteSrc.match(/domain:\s*['"]([^'"]+)['"]/);
const domain = domainMatch?.[1] || 'mrmeatandco.com.au';
const base = `https://${domain}`;

const nameMatch = siteSrc.match(/export const SITE[\s\S]*?name:\s*['"]([^'"]+)['"]/);
const siteName = nameMatch?.[1] || 'Mr Meat & Co';

const abnMatch = siteSrc.match(/abn:\s*['"]([^'"]+)['"]/);
const abn = abnMatch?.[1] || '71 635 847 908';

const minOrderMatch = siteSrc.match(/minOrder:\s*(\d+)/);
const minOrder = minOrderMatch ? parseInt(minOrderMatch[1]) : 300;

const freeShipMatch = siteSrc.match(/freeShippingThreshold:\s*(\d+)/);
const freeShip = freeShipMatch ? parseInt(freeShipMatch[1]) : 300;

const whatsappMatch = siteSrc.match(/whatsapp:\s*['"]([^'"]+)['"]/);
const whatsapp = whatsappMatch?.[1]?.replace(/\D/g, '') || '61480811308';

const emailMatch = siteSrc.match(/email:\s*['"]([^@'"]+@[^'"]+)['"]/);
const email = emailMatch?.[1] || 'orders@mrmeatandco.com.au';

// Extract category slugs and names
const catRegex = /slug:\s*['"]([^'"]+)['"],\s*\n\s*name:\s*['"]([^'"]+)['"]/g;
const categories = [];
let m;
while ((m = catRegex.exec(siteSrc)) !== null) {
  if (categories.length < 15) categories.push({ slug: m[1], name: m[2] });
}

console.log(`Domain: ${domain}, Name: ${siteName}, Categories: ${categories.length}`);

// --- llms.txt ---
const categoryLinks = categories.map(c => `- [${c.name}](${base}/${c.slug}/)`).join('\n');

const llmsTxt = `# ${siteName}

> ${siteName} is an Australian online butcher shop based in Alexandria, Sydney. 100% Australian grass-fed beef, pasture-raised lamb, free-range chicken and pork — ground fresh daily, delivered cold-chain across NSW and nationwide. Minimum order $${minOrder} AUD. Instant 10% discount for crypto (BTC/USDT) payments.

## Categories
${categoryLinks}

## Key Pages
- [Shop](${base}/shop/)
- [Wholesale](${base}/wholesale/)
- [About](${base}/about/)
- [Contact](${base}/contact/)
- [FAQ](${base}/faq/)
- [Blog](${base}/blog/)

## Agent Resources
- [MCP Server Card](${base}/.well-known/mcp/server-card.json)
- [Agent Skills](${base}/.well-known/agent-skills/index.json)
- [API Catalog](${base}/.well-known/api-catalog)
- [Auth](${base}/auth.md)
`;

fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt);
console.log('[GEN] public/llms.txt');

// --- .well-known/ucp ---
const ucp = {
  ucp: '1.0',
  protocol_version: '1.0',
  spec: 'https://ucp.dev/specification/overview/',
  schema: 'https://ucp.dev/schema/v1.json',
  site: base,
  name: siteName,
  description: 'Australian online meat shop and craft butcher — fresh daily in Alexandria, Sydney, delivered cold-chain across NSW and nationwide',
  services: [
    { id: 'product-catalog', type: 'catalog', url: `${base}/shop/`, description: 'Full fresh meat product catalog' },
    { id: 'mcp-server', type: 'mcp', url: `${base}/api/mcp`, description: 'Streamable HTTP MCP Server' },
    { id: 'order', type: 'commerce', url: `https://wa.me/${whatsapp}`, description: 'Place orders via WhatsApp or online draft' },
    { id: 'wholesale', type: 'b2b', url: `${base}/wholesale/`, description: 'Wholesale restaurant & bulk ordering' },
  ],
  capabilities: ['browse', 'search', 'inquiry', 'wholesale', 'content', 'mcp'],
  endpoints: {
    mcp: `${base}/api/mcp`,
    catalog: `${base}/shop/`,
    contact: `${base}/contact/`,
    agent_skills: `${base}/.well-known/agent-skills/index.json`,
    mcp_server_card: `${base}/.well-known/mcp/server-card.json`,
    api_catalog: `${base}/.well-known/api-catalog`,
    llms_txt: `${base}/llms.txt`,
  },
  currency: 'AUD',
  minimum_order_aud: minOrder,
  payment_methods: ['PayID', 'Direct Bank Transfer', 'crypto-BTC', 'crypto-USDT'],
  legal: {
    age_restriction: 'none',
    productType: 'Fresh Grass-Fed Meat & Poultry',
    compliance: '100% Australian Grass-Fed & Hormone-Free Beef',
  },
};

const wellKnownDir = path.join(publicDir, '.well-known');
if (!fs.existsSync(wellKnownDir)) fs.mkdirSync(wellKnownDir, { recursive: true });
fs.writeFileSync(path.join(wellKnownDir, 'ucp'), JSON.stringify(ucp, null, 2) + '\n');
console.log('[GEN] public/.well-known/ucp');

// --- .well-known/acp.json ---
const acp = {
  protocol: { name: 'acp', version: '0.1.0' },
  name: siteName,
  legal_name: siteName,
  abn: abn,
  description: 'Australian online meat shop and craft butcher — fresh daily in Alexandria, Sydney, delivered cold-chain across NSW and nationwide',
  api_base_url: base,
  homepage: base,
  transports: ['https'],
  capabilities: {
    services: ['product-catalog', 'wholesale', 'blog', 'faq', 'mcp-server'],
    ordering: 'human-assisted',
    payment_methods: ['PayID', 'Direct Bank Transfer', 'crypto-BTC', 'crypto-USDT'],
    currency: 'AUD',
    minimum_order_aud: minOrder,
    free_shipping_threshold_aud: freeShip,
  },
  contact: {
    whatsapp: `https://wa.me/${whatsapp}`,
    email: email,
  },
  legal: {
    business_name: siteName,
    abn: abn,
    age_restriction: 'none',
    region: 'Australia (dispatched from Alexandria, Sydney NSW)',
    ships_to: 'All of NSW by refrigerated cold-chain van; rest of Australia by frozen express courier',
    product_type: 'Fresh Grass-Fed Meat & Poultry',
    compliance: '100% Australian Grass-Fed & Hormone-Free Beef',
  },
};

fs.writeFileSync(path.join(wellKnownDir, 'acp.json'), JSON.stringify(acp, null, 2) + '\n');
console.log('[GEN] public/.well-known/acp.json');

// --- .well-known/agent-skills/index.json ---
const skillsDir = path.join(wellKnownDir, 'agent-skills');
if (!fs.existsSync(skillsDir)) fs.mkdirSync(skillsDir, { recursive: true });

const agentSkills = {
  '$schema': 'https://agentskills.io/schema/v0.2.0/index.json',
  name: siteName,
  url: base,
  description: 'Australian online meat shop and craft butcher — fresh daily in Alexandria, Sydney, delivered cold-chain across NSW and nationwide',
  skills: [
    { name: 'search-products', type: 'commerce', description: 'Search products by keyword (e.g. beef mince), category, or max price', url: `${base}/api/mcp` },
    { name: 'browse-catalog', type: 'navigation', description: 'Browse the full butcher product catalog by category', url: `${base}/shop/` },
    { name: 'order-draft', type: 'commerce', description: 'Create a prefilled order draft URL for human WhatsApp or form checkout', url: `${base}/api/mcp` },
    { name: 'wholesale-inquiry', type: 'commerce', description: 'Wholesale pricing tiers and bulk restaurant ordering', url: `${base}/wholesale/` },
    { name: 'product-education', type: 'content', description: 'Educational butchery blog content and guides on beef mince fat ratios', url: `${base}/blog/` },
    { name: 'contact', type: 'support', description: 'Contact Sydney butchers for product questions or cold-chain delivery support', url: `${base}/contact/` },
  ],
};

fs.writeFileSync(path.join(skillsDir, 'index.json'), JSON.stringify(agentSkills, null, 2) + '\n');
console.log('[GEN] public/.well-known/agent-skills/index.json');

console.log(`\n✅ Agent files generated from SITE config (domain: ${domain})`);
