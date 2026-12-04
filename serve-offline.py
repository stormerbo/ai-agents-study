#!/usr/bin/env python3
"""离线包本地预览服务器。

为什么不能直接双击 index.html 或用 `python3 -m http.server`：
静态导出用「无扩展名 → .html」的形式（/toc 对应 toc.html），
上面两种方式对 /toc 会 404 或 301 到不存在的目录。

这里做一次 .html 回退，其余完全等同静态文件服务器。
用法：
  python3 serve-offline.py              局域网访问（默认）
  python3 serve-offline.py 3200         指定端口
  python3 serve-offline.py 3200 127.0.0.1   只听本机
"""
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 3200
# 默认 0.0.0.0：局域网内手机/平板/另一台电脑都能直接打开。
# 只想本机访问时传 127.0.0.1。
HOST = sys.argv[2] if len(sys.argv) > 2 else '0.0.0.0'
# 脚本可能放在 out/ 里，也可能被复制到项目根目录 —— 两种位置都要能用
_HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = _HERE if os.path.isfile(os.path.join(_HERE, 'index.html')) else os.path.join(_HERE, 'out')
if not os.path.isfile(os.path.join(ROOT, 'index.html')):
    sys.exit('找不到离线包：期望 %s/index.html 存在。请先运行 STATIC_EXPORT=1 pnpm build' % ROOT)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _resolve(self):
        """把无扩展名路径回退到 .html。返回 (文件路径, 是否命中)。"""
        path = self.path.split('?')[0].split('#')[0]
        # 去掉尾斜杠：/toc/ 与 /toc 应当等价（否则 SimpleHTTPRequestHandler 会 301）
        if len(path) > 1 and path.endswith('/'):
            path = path.rstrip('/')
        rel = path.lstrip('/')
        for cand in (os.path.join(ROOT, rel), os.path.join(ROOT, rel + '.html'),
                     os.path.join(ROOT, rel, 'index.html')):
            if os.path.isfile(cand):
                return cand, True
        return None, False

    def do_GET(self):
        target, ok = self._resolve()
        if ok:
            return self._serve(target)
        return super().do_GET()

    def do_HEAD(self):
        target, ok = self._resolve()
        if ok:
            return self._serve(target, head_only=True)
        return super().do_HEAD()

    def _serve(self, filepath, head_only=False):
        ctype = self.guess_type(filepath)
        with open(filepath, 'rb') as f:
            data = f.read()
        self.send_response(200)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-cache')
        self.end_headers()
        if not head_only:
            self.wfile.write(data)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write('%s - %s\n' % (self.address_string(), fmt % args))


if __name__ == '__main__':
    http.server.HTTPServer.allow_reuse_address = True
    with http.server.ThreadingHTTPServer((HOST, PORT), Handler) as httpd:
        print(f'离线包预览： http://localhost:{PORT}')
        if HOST == '0.0.0.0':
            # 打印可达的局域网地址，方便别的设备直接输入
            import socket
            print('局域网访问：')
            try:
                s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                s.connect(('10.255.255.255', 1))
                ip = s.getsockname()[0]
                s.close()
                print(f'  http://{ip}:{PORT}')
            except OSError:
                print('  （未能自动检测本机 IP，用 ipconfig getifaddr en0 查看）')
            print('注意：同一局域网内任何设备都能访问，内容仅供个人学习。')
        print('Ctrl+C 停止')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
