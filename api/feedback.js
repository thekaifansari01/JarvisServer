const ALLOWED_REASONS = new Set(['outdated', 'missing-example', 'broken-command', 'unclear']);

async function notifyOptional(payload) {
  const summary = `[JARVIS Docs Feedback] ${payload.value.toUpperCase()} on /documentation/${payload.pageId}${payload.reason ? ` (${payload.reason})` : ''}`;

  if (process.env.FEEDBACK_WEBHOOK_URL) {
    try {
      await fetch(process.env.FEEDBACK_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: summary, text: summary, payload }),
        signal: AbortSignal.timeout(2500)
      });
    } catch (e) {}
  }

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    try {
      await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: summary
        }),
        signal: AbortSignal.timeout(2500)
      });
    } catch (e) {}
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      body = JSON.parse(body);
    }
    const { pageId, value, reason, timestamp } = body || {};

    if (!pageId || typeof pageId !== 'string' || !/^[a-z0-9_-]{1,64}$/i.test(pageId)) {
      return res.status(400).json({ error: 'Invalid pageId' });
    }

    if (!value || !['yes', 'no'].includes(value)) {
      return res.status(400).json({ error: 'Invalid value' });
    }

    const cleanReason = typeof reason === 'string' && ALLOWED_REASONS.has(reason) ? reason : null;

    const payload = {
      event: 'docs_feedback',
      pageId: pageId.slice(0, 64),
      value,
      reason: cleanReason,
      timestamp: typeof timestamp === 'number' ? timestamp : Date.now(),
      ip: req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown',
      ua: (req.headers['user-agent'] || '').slice(0, 200),
      referer: (req.headers['referer'] || '').slice(0, 200)
    };

    console.log(JSON.stringify(payload));
    await notifyOptional(payload);

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
}