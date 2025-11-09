#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
万能AI部署系统 - 本地服务器启动脚本

此脚本用于启动一个简单的HTTP服务器，用于在本地预览和测试系统。
支持Python 3的HTTP服务器功能。
"""

import http.server
import socketserver
import sys
import os
import webbrowser
from datetime import datetime

def get_available_port(start_port=8000, max_ports=100):
    """查找可用的端口号"""
    for port in range(start_port, start_port + max_ports):
        try:
            with socketserver.TCPServer(("", port), http.server.SimpleHTTPRequestHandler) as httpd:
                httpd.server_close()
                return port
        except OSError:
            continue
    return None

def start_server(directory, port):
    """启动HTTP服务器"""
    # 切换到指定目录
    os.chdir(directory)
    
    # 配置处理器以允许跨域请求
    class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
        def end_headers(self):
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            super().end_headers()
        
        def log_message(self, format, *args):
            # 自定义日志格式
            current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            print(f"[{current_time}] - {self.client_address[0]} - {format % args}")
    
    # 创建并启动服务器
    handler = CORSHTTPRequestHandler
    with socketserver.TCPServer(("", port), handler) as httpd:
        print(f"\n========================================")
        print(f"万能AI部署系统 - 本地服务器已启动")
        print(f"========================================")
        print(f"服务目录: {os.getcwd()}")
        print(f"访问地址: http://localhost:{port}")
        print(f"系统主页: http://localhost:{port}/test.html")
        print(f"========================================")
        print(f"按 Ctrl+C 停止服务器")
        print(f"========================================")
        
        try:
            # 自动打开浏览器
            webbrowser.open(f'http://localhost:{port}/test.html')
            # 启动服务器
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n服务器已停止")
            sys.exit(0)

def main():
    """主函数"""
    # 获取脚本所在目录
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    # 获取端口号
    port = get_available_port(8000)
    if port is None:
        print("错误: 无法找到可用的端口，请检查是否有其他服务占用了8000-8100端口")
        sys.exit(1)
    
    print(f"找到可用端口: {port}")
    
    # 启动服务器
    start_server(script_dir, port)

if __name__ == "__main__":
    print("\n万能AI部署系统 - 本地服务器启动脚本")
    print("正在准备启动服务器...")
    main()