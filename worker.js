// Cloudflare Worker: ẩn link Apps Script + link Google Sheet khỏi trình duyệt.
// Mật khẩu vẫn do Apps Script kiểm tra như cũ (Worker chỉ chuyển tiếp).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
      }
      const body = await request.text();
      if (body.length > 200000) {
        return json({ ok: false, error: 'Dữ liệu quá lớn' }, 413);
      }
      try {
        const up = await fetch(env.APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body,
          redirect: 'follow',
        });
        const data = JSON.parse(await up.text());
        delete data.sheetUrl; // không trả link Sheet ra ngoài
        return json(data);
      } catch (e) {
        return json({ ok: false, error: 'Máy chủ dữ liệu không phản hồi' }, 502);
      }
    }

    return env.ASSETS.fetch(request); // phục vụ index.html, icon.png, khudancu.js
  },
};

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
