#!/usr/bin/env python3
"""Deploy 香港賽馬大亨：三捷傳奇 as Worker horse-legend and add it to game.spot.hk portal as /horse/."""
import json, os, sys, urllib.request, urllib.error, uuid, pathlib, re
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

ACCOUNT = "f5ad1a2b472cbd72f366965240cc5bac"
BASE = "https://api.cloudflare.com/client/v4"
HOST = "api.cloudflare.com"
HERE = pathlib.Path(__file__).parent
proxy = os.environ.get("https_proxy") or os.environ.get("HTTPS_PROXY") or "http://hatch-egress-proxy:3128"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

opener = urllib.request.build_opener(
    urllib.request.ProxyHandler({"https": proxy, "http": proxy}), NoRedirect())

def call(method, path, data=None, content_type=None, raw=False):
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("Accept", "application/json")
    if content_type:
        req.add_header("Content-Type", content_type)
    add_surrogate_to_request(req, "custom.cloudflare-api", allowed_hosts=[HOST])
    try:
        with opener.open(req, timeout=60) as resp:
            if raw:
                return resp.status, resp.headers.get("Content-Type", ""), resp.read()
            return read_json_response(resp)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:2000]
        print(json.dumps({"error": e.code, "path": path, "detail": body}, ensure_ascii=False))
        sys.exit(1)

def put_worker(name, script_bytes, bindings, compat_date="2026-11-16", compat_flags=None):
    metadata = {
        "main_module": "worker.js",
        "compatibility_date": compat_date,
        "compatibility_flags": compat_flags or [],
        "bindings": bindings,
    }
    boundary = "----muse" + uuid.uuid4().hex
    def part(pname, value, filename=None, ctype=None):
        h = f"--{boundary}\r\nContent-Disposition: form-data; name=\"{pname}\""
        if filename:
            h += f"; filename=\"{filename}\""
        h += "\r\n"
        if ctype:
            h += f"Content-Type: {ctype}\r\n"
        h += "\r\n"
        return h.encode() + (value if isinstance(value, bytes) else value.encode()) + b"\r\n"
    body = part("metadata", json.dumps(metadata), ctype="application/json")
    body += part("worker.js", script_bytes, filename="worker.js", ctype="application/javascript+module")
    body += f"--{boundary}--\r\n".encode()
    resp = call("PUT", f"/accounts/{ACCOUNT}/workers/scripts/{name}",
                data=body, content_type=f"multipart/form-data; boundary={boundary}")
    print(name, "deploy success:", resp.get("success"))
    if not resp.get("success"):
        print(json.dumps(resp, ensure_ascii=False)[:2000]); sys.exit(2)
    return resp

# 1) Build game worker from index.html
html = (HERE / "index.html").read_text(encoding="utf-8")
assert "香港賽馬大亨：三捷傳奇" in html and "encodeSaveCode" in html and "simulateRace" in html
worker = (
    "// horse-legend — 香港賽馬大亨：三捷傳奇 (game.spot.hk/horse/)\n"
    "const HTML = " + json.dumps(html, ensure_ascii=False) + ";\n"
    "export default {\n"
    "  async fetch(request) {\n"
    "    const url = new URL(request.url);\n"
    "    if (url.pathname === '/healthz') {\n"
    "      return new Response(JSON.stringify({ok:true,game:'horse-legend'}),"
    "{headers:{'content-type':'application/json'}});\n"
    "    }\n"
    "    return new Response(HTML, {headers:{\n"
    "      'content-type':'text/html;charset=utf-8',\n"
    "      'cache-control':'public, max-age=300',\n"
    "      'x-content-type-options':'nosniff',\n"
    "      'referrer-policy':'strict-origin-when-cross-origin'}});\n"
    "  }\n"
    "};\n"
)
(HERE / "worker.js").write_text(worker, encoding="utf-8")
put_worker("horse-legend", worker.encode("utf-8"), bindings=[])

# workers.dev subdomain cannot be toggled with this token (405); portal reaches
# the game through a service binding, so direct workers.dev access is optional.
print("subdomain toggle skipped (portal uses service binding)")

# 2) Fetch current portal script (raw) and patch it
status, ctype, raw = call("GET", f"/accounts/{ACCOUNT}/workers/scripts/game-portal", raw=True)
print("portal fetch:", status, ctype, len(raw))
text = raw.decode("utf-8", "replace")
# module workers come back as multipart; extract the worker.js part if so
if "multipart" in ctype:
    m = re.search(r'name="worker\.js"[^\r\n]*\r\n(?:Content-Type:[^\r\n]*\r\n)?\r\n(.*?)\r\n--', text, re.S)
    if not m:
        # fallback: find the known start marker
        i = text.find("// game.spot.hk")
        if i < 0:
            print("cannot parse portal script"); sys.exit(3)
        text = text[i:]
        # strip trailing multipart boundary lines
        text = re.sub(r"\r?\n--[-A-Za-z0-9]+--\s*$", "", text)
    else:
        text = m.group(1)
assert "const GAMES = [" in text and "neon-lantern-rush" in text, "portal script unexpected"
(HERE / "portal-before.js").write_text(text, encoding="utf-8")

if "slug:'horse'" in text:
    print("portal already has horse entry; leaving portal unchanged")
    sys.exit(0)

entry = (
    "  { slug:'horse', up:'https://horse-legend.teddy-spot.workers.dev',\n"
    "    name:'HORSE', zh:'香港賽馬大亨：三捷傳奇', cat:'sim',\n"
    "    line:'拍賣買馬、育成訓練、請騎師落注，沙田跑馬地 3D 直播衝線，贏齊三場頭馬通關。',\n"
    "    tech:'經營模擬 · 3D · 繁體中文', host:'workers', tags:['賽馬','模擬','3D'] },\n\n"
)
# insert as first game so it is easy to find
text2 = text.replace("const GAMES = [\n", "const GAMES = [\n" + entry, 1)
assert text2 != text
# add service binding mapping
text3 = text2.replace(
    "  'nebula-ore-rush': 'G_NEBULA_ORE_RUSH',\n};",
    "  'nebula-ore-rush': 'G_NEBULA_ORE_RUSH',\n  'horse':           'G_HORSE_LEGEND',\n};",
    1)
assert "G_HORSE_LEGEND" in text3
(HERE / "portal-after.js").write_text(text3, encoding="utf-8")

settings = call("GET", f"/accounts/{ACCOUNT}/workers/scripts/game-portal/settings")
result = settings.get("result") or {}
bindings = result.get("bindings") or []
print("existing portal bindings:", [(b.get("name"), b.get("service")) for b in bindings])
if not any(b.get("name") == "G_HORSE_LEGEND" for b in bindings):
    bindings.append({"type": "service", "name": "G_HORSE_LEGEND",
                     "service": "horse-legend", "environment": "production"})
put_worker("game-portal", text3.encode("utf-8"), bindings=bindings,
           compat_date=result.get("compatibility_date") or "2026-11-16",
           compat_flags=result.get("compatibility_flags") or [])
print("DEPLOY OK")
