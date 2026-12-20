# 星跃英雄 TapTap 版

横屏 TapTap 小游戏，玩法与 `super-hero-wx` 微信小游戏一致。角色、怪物与关卡均为原创，玩法类似经典横版跳跃。

## 玩法

- 手机横屏游玩
- 左下方向左 / 向右，右下方跳跃
- 长按跳跃键可以跳得更高
- 跳到怪物头顶可以踩死怪物，侧面碰到怪物会失败
- 部分台阶上有五角星，吃满 5 颗会变大
- 变大后碰到怪物可免死一次，并恢复原样
- 失败后可看广告复活，或重开本关
- 共 5 个不同地图关卡，到达终点旗帜即可过关

## 和微信版的差别

- 平台接口从 `wx` 换成 `tap`
- 启动时调用 `tap.login()`，登录成功后才能进入标题页
- 真机复活走 TapTap 激励视频；浏览器预览仍使用本地模拟广告
- 如后台要求填写广告位，把 `js/config.js` 里的 `AD_UNIT_ID` 换成 TapTap 广告位 ID

当前游戏没有自建服务器。`tap.login()` 会拿到登录凭证 `code`。如果以后要识别玩家身份，再把 `code` 发到自己的服务器调用 `code2Session`。

## 本地预览

用浏览器打开 `index.html`。电脑上可用方向键和空格操作。

也可以在本目录启动静态服务：

```bash
python -m http.server 8766
```

然后访问 `http://127.0.0.1:8766/index.html`。

## 打包上传

在本目录执行：

```powershell
powershell -File tools/pack.ps1
```

会生成 `dist/super-hero-tap.zip`。压缩包解开后第一层应直接看到 `game.js`、`game.json`、`project.config.json`。

上传前请在 `project.config.json` 填入 TapTap 小游戏 AppID。然后到开发者中心：

`商店` → `小游戏管理` → `包体管理` → `上传包体`

版本号使用 `1.0.0` 这种 `x.y.z` 格式。上传后先扫码自测，再提交审核。

## 目录

- `game.js` / `game.json` / `project.config.json`：TapTap 小游戏入口与配置
- `js/`：游戏逻辑、登录和广告
- `images/`：复古风格图片素材
- `audio/`：音效与背景音乐
- `tools/pack.ps1`：生成上传用 zip
