# Systemd Service Files

将服务文件复制到 systemd 目录并启用：

```bash
# 复制服务文件
sudo cp openresume-api.service /etc/systemd/system/
sudo cp openresume-frontend.service /etc/systemd/system/

# 编辑服务文件，修改路径
sudo nano /etc/systemd/system/openresume-api.service
sudo nano /etc/systemd/system/openresume-frontend.service

# 重新加载 systemd
sudo systemctl daemon-reload

# 启用服务（开机自启）
sudo systemctl enable openresume-api
sudo systemctl enable openresume-frontend

# 启动服务
sudo systemctl start openresume-api
sudo systemctl start openresume-frontend

# 查看状态
sudo systemctl status openresume-api
sudo systemctl status openresume-frontend

# 停止服务
sudo systemctl stop openresume-api
sudo systemctl stop openresume-frontend

# 查看日志
sudo journalctl -u openresume-api -f
sudo journalctl -u openresume-frontend -f
```
