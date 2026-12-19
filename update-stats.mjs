import fs from 'fs';
let s = { youtube: null, instagram: null, tiktok: null };
try { s = JSON.parse(fs.readFileSync('stats.json', 'utf8')); } catch {}

async function j(url, opt) {
  const r = await fetch(url, opt);
  if (!r.ok) throw new Error(r.status + ' ' + await r.text());
  return r.json();
}

try {
  const d = await j(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=UCspiDeSwYd1m-kSRYHYW7Pg&key=${process.env.YT_API_KEY}`);
  const st = d.items?.[0]?.statistics;
  if (st && !st.hiddenSubscriberCount) s.youtube = Number(st.subscriberCount);
} catch (e) { console.error('YouTube:', e.message); }

if (process.env.IG_TOKEN) {
  try {
    const d = await j(`https://graph.instagram.com/me?fields=followers_count&access_token=${process.env.IG_TOKEN}`);
    s.instagram = d.followers_count;
  } catch (e) { console.error('Instagram:', e.message); }
}

if (process.env.TT_TOKEN) {
  try {
    const d = await j('https://open.tiktokapis.com/v2/user/info/?fields=follower_count',
      { headers: { Authorization: `Bearer ${process.env.TT_TOKEN}` } });
    s.tiktok = d.data.user.follower_count;
  } catch (e) { console.error('TikTok:', e.message); }
}

s.updated_at = new Date().toISOString();
fs.writeFileSync('stats.json', JSON.stringify(s, null, 2));