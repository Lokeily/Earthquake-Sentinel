# 地震哨兵 Dianguard 官网

Android 地震预警应用「地震哨兵」的官方展示与下载站点（GitHub Pages）。最新版本请以 [GitHub Releases](https://github.com/Lokeily/Earthquake-Sentinel/releases/latest) 为准。

- 在线访问: https://lokeily.github.io/Earthquake-Sentinel/
- 版本更新页: https://lokeily.github.io/Earthquake-Sentinel/changelog.html
- 免责声明:   https://lokeily.github.io/Earthquake-Sentinel/disclaimer.html
- 应用仓库:   https://github.com/Lokeily/Earthquake-Sentinel

## 站点要点

- 官方源直连：ICL 官方预警网 1s 增量实时 + CENC 官方目录（近 8 个月权威数据）
- 先到先发：首报烈度达标立即全屏告警，不再等待融合
- 下载实时同步最新版：正常时直连最新 APK，读取失败时打开 GitHub 最新发布页

## 本地预览

进入主仓库的 `docs/` 目录（包含 `index.html` 的目录）运行：

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

然后打开 http://127.0.0.1:8000/。


原站点仓库与历史：[dianguard-site](https://github.com/Lokeily/dianguard-site)。新站上线验证前继续使用原地址。
