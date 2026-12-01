// Worker riêng chỉ làm "cầu nối": ẩn link Apps Script + link Google Sheet.
// Dán link Apps Script (đuôi /exec) vào dòng dưới:
const APPS_SCRIPT_URL = 'DÁN_LINK_APPS_SCRIPT_/exec_VÀO_ĐÂY';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (request.method !== 'POST') return json({ ok: false, error: 'Method Not Allowed' }, 405);
    const body = await request.text();
    if (body.length > 200000) return json({ ok: false, error: 'Dữ liệu quá lớn' }, 413);
    try {
      const up = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body,
        redirect: 'follow',
      });
      const data = JSON.parse(await up.text());
      delete data.sheetUrl;
      return json(data);
    } catch (e) {
      return json({ ok: false, error: 'Máy chủ dữ liệu không phản hồi' }, 502);
    }
  },
};
