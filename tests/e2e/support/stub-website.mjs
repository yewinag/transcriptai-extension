// A stand-in for the TranscriptAI website's /api/extension routes, for the
// Playwright tests only. Not part of the extension. Port 4020; the e2e build
// points the extension here (npm run build:e2e).
//
// GET /login sets the login cookie, GET /logout removes it, like signing in or
// out on the real website. Video "nocaption00" has no captions.
import { createServer } from 'node:http';

const PORT = 4020;
const COOKIE = 'transcriptai_session';

const ENGLISH = [
  'The US has shaped the world around you.',
  'Now the rules of the global order are changing.',
  'So, is this just chaos, or is there a strategy behind it all?',
];
const BURMESE = [
  'အမေရိကန်သည် သင့်ပတ်ဝန်းကျင်ရှိ ကမ္ဘာကို ပုံဖော်ခဲ့သည်။',
  'ယခု ကမ္ဘာ့စနစ်၏ စည်းမျဉ်းများ ပြောင်းလဲနေသည်။',
  'ဒါက ပရမ်းပတာလား၊ ဒါမှမဟုတ် နောက်ကွယ်မှာ မဟာဗျူဟာ ရှိသလား။',
];

// 120 segments, so long transcripts scroll inside the panel.
const segments = (lines) =>
  Array.from({ length: 120 }, (_, i) => ({ startMs: 4_000 + i * 15_000, endMs: 4_000 + (i + 1) * 15_000, text: lines[i % lines.length] }));

const transcript = (videoId, language, languageCode, lines) => ({
  videoId,
  url: `https://www.youtube.com/watch?v=${videoId}`,
  title: 'Stub video',
  channelName: null,
  durationSeconds: 1800,
  thumbnailUrl: null,
  language,
  languageCode,
  captionType: 'manual',
  source: 'database',
  segments: segments(lines),
});

createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const signedIn = (req.headers.cookie ?? '').includes(`${COOKIE}=stub`);

  if (url.pathname === '/login') {
    res.writeHead(200, { 'Set-Cookie': `${COOKIE}=stub; Path=/; HttpOnly; SameSite=Lax`, 'Content-Type': 'text/html' });
    return res.end('<p>Signed in</p>');
  }
  if (url.pathname === '/logout') {
    res.writeHead(200, { 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0`, 'Content-Type': 'text/html' });
    return res.end('<p>Signed out</p>');
  }
  if (url.pathname === '/health') return res.end('ok');

  if (!url.pathname.startsWith('/api/extension/')) {
    res.writeHead(404);
    return res.end();
  }
  // Like the real routes: only requests with the extension header are accepted.
  if (req.headers['x-transcriptai-extension'] !== '1') {
    res.writeHead(403);
    return res.end();
  }
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  const route = url.pathname.slice('/api/extension/'.length);
  if (route === 'session') {
    return send(200, signedIn ? { signedIn: true, user: { email: 'mya@example.com', name: 'Mya Mya' } } : { signedIn: false });
  }
  if (!signedIn) return send(401, { message: 'Sign in to TranscriptAI to see transcripts.' });

  const videoId = url.searchParams.get('url');
  if (videoId === 'nocaption00') return send(404, { message: 'This video has no captions.' });
  if (route === 'transcript') return send(200, transcript(videoId, 'English', 'en', ENGLISH));
  if (route === 'translate') {
    const to = url.searchParams.get('to');
    if (to === 'de') return send(502, { message: 'Could not translate. Please try again later.' });
    if (to === 'my') return setTimeout(() => send(200, transcript(videoId, 'my', 'my', BURMESE)), 400);
    return send(400, { message: 'This language is not available.' });
  }
  send(404, { message: 'Not found' });
}).listen(PORT, () => console.log(`stub website on http://localhost:${PORT}`));
