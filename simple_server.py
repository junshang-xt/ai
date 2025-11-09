import http.server
import socketserver
import webbrowser
import os

# 设置端口
PORT = 8000

# 获取当前目录
Handler = http.server.SimpleHTTPRequestHandler

# 启用CORS
class CORSRequestHandler(Handler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        Handler.end_headers(self)

# 启动服务器
try:
    with socketserver.TCPServer(("", PORT), CORSRequestHandler) as httpd:
        print(f"服务器启动在 http://localhost:{PORT}")
        print("请在浏览器中访问 http://localhost:8000/index.html")
        print("按 Ctrl+C 停止服务器")
        
        # 尝试自动打开浏览器
        try:
            webbrowser.open(f'http://localhost:{PORT}/index.html')
        except:
            print("无法自动打开浏览器，请手动访问")
            
        httpd.serve_forever()
except KeyboardInterrupt:
    print("服务器已停止")
except Exception as e:
    print(f"启动服务器时出错: {e}")
    print("请尝试使用其他端口或检查端口是否被占用")
