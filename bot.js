// japan-dc-bot: posts daily Japan data center info to Bluesky
// Requires: BSKY_HANDLE, BSKY_APP_PASSWORD, ANTHROPIC_API_KEY

const https = require('https');

// ===========================
// DC DATA (from JDCC)
// ===========================
const DC_DATA = [
  { name: "アット東京中央センター", company: "アット東京", area: 41000, tier: 4, pref: "東京都", year: 2001, region: "Kanto" },
  { name: "TY11 IBXデータセンター", company: "エクイニクス・ジャパン", area: 24000, tier: 3, pref: "東京都 江東区", year: 2019, region: "Kanto" },
  { name: "館林データセンターＣ棟", company: "富士通", area: 17558, tier: 4, pref: "群馬県 館林市", year: 2016, region: "Kanto" },
  { name: "アット東京中央第2センター", company: "アット東京", area: 15000, tier: 4, pref: "東京都", year: 2012, region: "Kanto" },
  { name: "TELEHOUSE TOKYO Tama 3", company: "KDDI", area: 9731, tier: 4, pref: "東京都 多摩市", year: 2016, region: "Kanto" },
  { name: "TY9 IBXデータセンター", company: "エクイニクス・ジャパン", area: 6300, tier: 3, pref: "東京都 文京区", year: 2009, region: "Kanto" },
  { name: "明石データセンターＡ棟", company: "富士通", area: 7449, tier: 4, pref: "兵庫県 明石市", year: 1997, region: "Kansai" },
  { name: "TELEHOUSE OSAKA 2", company: "KDDI", area: 7484, tier: 4, pref: "大阪府 大阪市", year: 2015, region: "Kansai" },
  { name: "大阪第7データセンター", company: "NTTドコモビジネス", area: 8940, tier: 4, pref: "大阪府 茨木市", year: 2019, region: "Kansai" },
  { name: "OS1 IBXデータセンター", company: "エクイニクス・ジャパン", area: 6100, tier: 3, pref: "大阪府 大阪市", year: 2013, region: "Kansai" },
  { name: "新高松データセンター (Powerico)", company: "STNet", area: 5270, tier: 4, pref: "香川県 高松市", year: 2013, region: "Shikoku" },
  { name: "白井データセンターキャンパス", company: "IIJ", area: 5410, tier: 3, pref: "千葉県 白井市", year: 2019, region: "Kanto" },
  { name: "千葉情報センター", company: "三菱総研DCS", area: 6612, tier: 4, pref: "千葉県 印西市", year: 1997, region: "Kanto" },
  { name: "横浜第１データセンター", company: "NTTドコモビジネス", area: 11600, tier: 4, pref: "神奈川県 横浜市", year: 2003, region: "Kanto" },
  { name: "横浜港北データセンター", company: "富士通", area: 10268, tier: 3, pref: "神奈川県 横浜市", year: 2002, region: "Kanto" },
  { name: "netXDC三田センター", company: "SCSK", area: 4574, tier: 4, pref: "兵庫県 三田市", year: 2008, region: "Kansai" },
  { name: "松江データセンターパーク", company: "IIJ", area: 1500, tier: 3, pref: "島根県 松江市", year: 2011, region: "Chugoku" },
  { name: "S.T.E.P 札幌データセンター", company: "北海道総合通信網", area: 1500, tier: 4, pref: "北海道 札幌市", year: 2017, region: "Hokkaido" },
  { name: "広島データセンター", company: "エネコム", area: 3900, tier: 4, pref: "広島県 広島市", year: 2016, region: "Chugoku" },
  { name: "梅田北データセンター", company: "オプテージ", area: 4095, tier: 4, pref: "大阪府 大阪市", year: 2012, region: "Kansai" },
  { name: "TY12x xScaleデータセンター", company: "エクイニクス・ジャパン", area: 4700, tier: 3, pref: "千葉県 印西市", year: 2019, region: "Kanto" },
  { name: "OS2x xScaleデータセンター", company: "エクイニクス・ジャパン", area: 4900, tier: 3, pref: "大阪府 箕面市", year: 2021, region: "Kansai" },
  { name: "石狩データセンター", company: "さくらインターネット", area: 3556, tier: null, pref: "北海道 石狩市", year: null, region: "Hokkaido" },
  { name: "FRTiDCビル", company: "ＦＲＴ", area: 2292, tier: 4, pref: "沖縄県 浦添市", year: 2002, region: "Okinawa" },
  { name: "データセンター名古屋丸の内", company: "中部テレコミュニケーション", area: 2197, tier: 4, pref: "愛知県 名古屋市", year: 2014, region: "Chubu" },
  { name: "曽根崎データセンター", company: "NTTスマートコネクト", area: 2920, tier: 4, pref: "大阪府 大阪市", year: 2022, region: "Kansai" },
  { name: "DNP柏データセンター", company: "DNPデジタルソリューションズ", area: 2300, tier: 4, pref: "千葉県 柏市", year: 2013, region: "Kanto" },
  { name: "館林データセンターＢ棟", company: "富士通", area: 11400, tier: 4, pref: "群馬県 館林市", year: 2009, region: "Kanto" },
];

// Topic templates for variety
const TOPICS = [
  "spotlight",   // DC spotlight
  "region",      // Regional overview
  "tier4",       // Tier IV focus
  "fact",        // Japan DC industry fact
  "comparison",  // Japan vs global
];

// ===========================
// HELPERS
// ===========================
function httpsRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function getDayIndex() {
  const now = new Date();
  return Math.floor(now.getTime() / (1000 * 60 * 60 * 24));
}

function pickDC() {
  const idx = getDayIndex() % DC_DATA.length;
  return DC_DATA[idx];
}

function pickTopic() {
  const idx = Math.floor(getDayIndex() / DC_DATA.length) % TOPICS.length;
  return TOPICS[idx % TOPICS.length];
}

// ===========================
// CLAUDE API
// ===========================
async function generatePost(dc, topic) {
  const prompts = {
    spotlight: `Write an engaging English tweet (max 280 chars) about this Japanese data center:
Name: ${dc.name}
Company: ${dc.company}
Location: ${dc.pref}
Tier: ${dc.tier ? 'Tier ' + dc.tier : 'N/A'}
Floor area: ${dc.area ? dc.area.toLocaleString() + '㎡' : 'N/A'}
Year built: ${dc.year || 'N/A'}
Region: ${dc.region}

Make it informative and interesting for global tech/investment audience. Include relevant hashtags like #JapanDC #DataCenter #Japan. NO quotes around the tweet.`,

    region: `Write an engaging English tweet (max 280 chars) highlighting the ${dc.region} region's data center infrastructure in Japan. 
Mention: ${dc.name} by ${dc.company} as an example (${dc.area ? dc.area.toLocaleString() + '㎡' : ''} floor space${dc.tier ? ', Tier ' + dc.tier : ''}).
Focus on why this region matters for AI/cloud infrastructure. Include #JapanDC #${dc.region} hashtags. NO quotes around the tweet.`,

    tier4: `Write an engaging English tweet (max 280 chars) about Japan's Tier IV data center infrastructure.
Feature: ${dc.name} (${dc.company}, ${dc.pref}) as a specific example.
Explain why Tier IV (99.999% uptime) matters for AI workloads and enterprise missions. Include #TierIV #JapanDC hashtags. NO quotes around the tweet.`,

    fact: `Write an interesting English tweet (max 280 chars) with a surprising fact about Japan's data center industry.
You can reference: ${dc.name} by ${dc.company} in ${dc.pref}${dc.area ? ' with ' + dc.area.toLocaleString() + '㎡ of server space' : ''}.
Make it a "Did you know?" style post that would surprise global tech audience. Include #JapanDC #AIInfrastructure hashtags. NO quotes around the tweet.`,

    comparison: `Write an engaging English tweet (max 280 chars) comparing Japan's data center capabilities to global standards.
Reference: ${dc.name} (${dc.company}) in ${dc.pref} as evidence of Japan's world-class infrastructure.
Angle: Japan as the strategic AI infrastructure hub for Asia-Pacific. Include #JapanDC #APAC #AIInfrastructure hashtags. NO quotes around the tweet.`,
  };

  const prompt = prompts[topic] || prompts.spotlight;

  const body = JSON.stringify({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1000,
    messages: [{ role: "user", content: prompt }]
  });

  const res = await httpsRequest({
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(body)
    }
  }, body);

  if (res.status !== 200) {
    throw new Error(`Claude API error: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return res.body.content[0].text.trim();
}

// ===========================
// BLUESKY API
// ===========================
async function bskyLogin() {
  const body = JSON.stringify({
    identifier: process.env.BSKY_HANDLE,
    password: process.env.BSKY_APP_PASSWORD
  });

  const res = await httpsRequest({
    hostname: 'bsky.social',
    path: '/xrpc/com.atproto.server.createSession',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body)
    }
  }, body);

  if (res.status !== 200) {
    throw new Error(`Bluesky login failed: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return res.body;
}

async function bskyPost(accessJwt, did, text) {
  // Parse hashtags as facets for Bluesky rich text
  const facets = [];
  const hashtagRegex = /#[\w\u3040-\u9fff]+/g;
  let match;
  const encoder = new TextEncoder();

  while ((match = hashtagRegex.exec(text)) !== null) {
    const tag = match[0].slice(1); // remove #
    const start = encoder.encode(text.slice(0, match.index)).length;
    const end = start + encoder.encode(match[0]).length;
    facets.push({
      index: { byteStart: start, byteEnd: end },
      features: [{ $type: "app.bsky.richtext.facet#tag", tag }]
    });
  }

  const record = {
    $type: "app.bsky.feed.post",
    text,
    createdAt: new Date().toISOString(),
    ...(facets.length > 0 && { facets }),
    langs: ["en"]
  };

  const body = JSON.stringify({ repo: did, collection: "app.bsky.feed.post", record });

  const res = await httpsRequest({
    hostname: 'bsky.social',
    path: '/xrpc/com.atproto.repo.createRecord',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessJwt}`,
      'Content-Length': Buffer.byteLength(body)
    }
  }, body);

  if (res.status !== 200) {
    throw new Error(`Bluesky post failed: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return res.body;
}

// ===========================
// MAIN
// ===========================
async function main() {
  console.log('🚀 Japan DC Bot starting...');

  // Validate env vars
  const required = ['BSKY_HANDLE', 'BSKY_APP_PASSWORD', 'ANTHROPIC_API_KEY'];
  for (const key of required) {
    if (!process.env[key]) throw new Error(`Missing env var: ${key}`);
  }

  // Pick today's DC and topic
  const dc = pickDC();
  const topic = pickTopic();
  console.log(`📊 Today's DC: ${dc.name} (${dc.company})`);
  console.log(`📝 Topic type: ${topic}`);

  // Generate post text via Claude
  console.log('🤖 Generating post with Claude...');
  const postText = await generatePost(dc, topic);

  // Truncate if over 300 chars (safety margin)
  const finalText = postText.length > 300 ? postText.slice(0, 297) + '...' : postText;
  console.log(`\n📄 Post text (${finalText.length} chars):\n${finalText}\n`);

  // Login to Bluesky
  console.log('🔑 Logging into Bluesky...');
  const session = await bskyLogin();
  console.log(`✅ Logged in as: ${session.handle}`);

  // Post
  console.log('📤 Posting to Bluesky...');
  const result = await bskyPost(session.accessJwt, session.did, finalText);
  console.log(`✅ Posted! URI: ${result.uri}`);
  console.log('🎉 Done!');
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
