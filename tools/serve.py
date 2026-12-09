#!/usr/bin/env python3
"""
tools/serve.py —— 本地静态 HTTP 服务器（仅用 Python 标准库）

为什么需要它：
    页面用 fetch 读取 data/*.json，直接双击 HTML 会被浏览器的 file://
    安全策略拦截；必须通过 http:// 访问。

用法（在仓库根目录）：
    python tools/serve.py                 # 默认 127.0.0.1:8000
    python tools/serve.py 8080            # 换端口
    python tools/serve.py 8000 --open     # 启动后自动打开浏览器
    python tools/serve.py --entry src     # 打开正式作业版（默认 matrix）

入口：
    /                      → /matrix/index.html（展示版）
    /src/index.html        → 正式作业版
    /matrix/index.html     → 视觉展示版

VS Code：
    终端 → 运行任务 → “本地预览：Python HTTP（自动打开）”
    或 运行和调试 → “Python: 本地 HTTP 预览”
"""

from __future__ import annotations

import argparse
import threading
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8000

# Windows 上 mimetypes 可能从注册表读到奇怪的值，这里显式兜底。
EXTRA_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
}


class LocalHandler(SimpleHTTPRequestHandler):
    """静态文件 + 禁止缓存 + 根路径跳到展示版。"""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        **EXTRA_TYPES,
    }

    def do_GET(self):  # noqa: N802（沿用标准库命名）
        if self.path in ("", "/"):
            self.send_response(302)
            self.send_header("Location", "/matrix/index.html")
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        # 本地预览不要缓存，改完 HTML/CSS/JS 刷新即可看到。
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def log_message(self, fmt, *args):
        # 保留简洁日志，避免刷屏。
        print("  " + (fmt % args))


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="本地静态 HTTP 服务器")
    parser.add_argument("port", nargs="?", type=int, default=DEFAULT_PORT, help="端口，默认 8000")
    parser.add_argument("--host", default=DEFAULT_HOST, help="监听地址，默认 127.0.0.1")
    parser.add_argument("--open", action="store_true", help="启动后自动打开浏览器")
    parser.add_argument(
        "--entry",
        choices=("matrix", "src"),
        default="matrix",
        help="自动打开哪一版：matrix（展示版）或 src（正式作业版）",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    entry = "/matrix/index.html" if args.entry == "matrix" else "/src/index.html"
    display_host = "127.0.0.1" if args.host in ("0.0.0.0", "::") else args.host
    url = f"http://{display_host}:{args.port}{entry}"

    handler = partial(LocalHandler, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer((args.host, args.port), handler)
    except OSError as exc:
        print(f"启动失败：{exc}")
        print(f"端口 {args.port} 可能已被占用，换一个端口试试：python tools/serve.py 8080")
        return 1

    print("本地 HTTP 已启动：", flush=True)
    print(f"  展示版  http://{display_host}:{args.port}/matrix/index.html", flush=True)
    print(f"  作业版  http://{display_host}:{args.port}/src/index.html", flush=True)
    print("  Ctrl+C 停止", flush=True)
    print(flush=True)

    if args.open:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
