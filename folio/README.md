# FOLIO · 音乐收藏室

[打开播放器](https://astudenttt.github.io/molt/folio/)

浏览器内播放和管理音乐。五段器乐试听与封面由网页在本地生成，曲名与表演者为虚构。点击唱片打开音乐视觉，右上角可以切换画面或导出海报。桌面支持拖入音频、空格播放、左右切歌、Esc 返回。歌曲菜单支持关联带时间轴的 LRC。

音乐文件以副本形式存放在此站点的 IndexedDB，歌单、收藏、歌词和进度保存在本地浏览器。浏览器清理数据后可能丢失，请保留原文件。首次加载后，Service Worker 尝试缓存播放器界面，不缓存联网接口或登录信息。不同设备不会自动同步。

## 网易云接入状态

cloud.js 预留自部署 Enhanced 兼容服务的 HTTPS 接口。未配置公共服务器，未验证登录、歌单返回值、跨域和会员播放。仅连接本人信任且控制的服务器。二维码由服务提供，登录会话只保留在页面内存，刷新后需重新登录。第三方服务可能读取会话。退出本页只清理客户端状态，不代表平台端撤销授权。

当前约定以 POST 表单请求接口，要求服务端允许播放器所在的 origin。歌单列表首批 100 项，单个歌单最多 500 首。在线播放走 HTML5 音频通道，使用环境动画。文件播放走 Web Audio 通道，读取实时频谱。仅播放实际可获取的完整音源。

## 开发

静态目录，可使用 python -m http.server 在本地打开。上游依赖与许可见 LICENSES.txt。当前 vendor.js 使用 Howler 2.2.4、idb 8.0.4、Lucide 1.91.0。tags.js 来自 jsmediatags 3.9.7。

重建前端依赖包

```sh
npm install --no-save howler@2.2.4 idb@8.0.4 lucide@1.91.0 jsmediatags@3.9.7 esbuild@0.28.2
npx esbuild vendor.mjs --bundle --minify --outfile=vendor.js
cp node_modules/jsmediatags/dist/jsmediatags.min.js tags.js
```

## FOLIO nano

[整机](./?mode=device) · [纯屏](./?mode=screen) · [原音乐库](./?mode=library)

沿环滑动或滚动鼠标滚轮，中心键确认，MENU 逐层返回。播放界面中心键在音量与进度之间切换。可直接滑动专辑，按 F 切换视图，方向键选择，回车确认，空格播放，Esc 返回。通过音乐库左上角的品牌按钮回到播放器。

Cover Flow 使用 [NorthStarXyzz/coverflow](https://github.com/NorthStarXyzz/coverflow/tree/4d25596e903aab13d74642883aea6e90a0475371) 的 MIT 版本，保留声明见 FLOW-NOTICES.txt。flow.js 从 src/index.ts 用 esbuild --bundle --global-name=FlowLib 构建，flow.css 来自上游 src/style.css。本项目为独立设计，与 Apple 无隶属关系。
