# TSS 竞赛管理 · Windows 1.3.4
在 mobile 下 npm install 后运行 node build.mjs，再到 desktop 下 npm install 和 npm run dist。使用 Windows x64 与支持 node:sqlite 的 Electron 45。云端解析依赖 Supabase 登录、数据库迁移、Edge Functions 和个人 DeepSeek Key。请勿提交密钥。
验收路径：首次引导 → 我的 → 登录与绑定 → 创建云端比赛 → 文件管理 → 解析及核对 → 应用 → 勾选任务并重启。无网络时先使用本机比赛。

公开版仅含桌面端和共享前端，已脱敏重建提交历史。请在 mobile/Cloud.jsx 将 example.supabase.co 和 replace-with-publishable-key 替换为自己的 Supabase 项目地址和可公开客户端键。禁止填写服务角色密钥。
## 云端更新与验证
按序执行 004、005 迁移后部署 parse-document。默认不指定赞助账号。仅管理员在获得付款人授权后才能在服务端关联其绑定记录，严禁发布真实绑定信息。解绑或更换绑定将停止共享。个人密钥优先。上海时间每日每人 3 次、全站 30 次，按请求计，失败也可能消耗次数。修改规则时在事务内停用旧版并启用新版本。
使用 Node 24 执行 node regression.mjs 和 node desktop/verify.cjs。测试输入为人工构造，不能替代模型实测。Windows 1.3 安装包早于体验额度显示更新。

## Windows 桌面迭代记录
以下记录在版本完成后整理。
- 1.3.1 修复本机备份提前返回引发的磁盘空间误报。未登录创建比赛后重新启动，比赛仍可读取。
- 1.3.2 优化已创建且尚无资料的比赛首页，提供文件管理入口。
- 1.3.3 修正嵌套布局导致首页偏右的问题，统一首页、任务、计分点和注意事项的空状态。已在 1280 × 820 桌面窗口逐页切换检查。
- 1.3.4 统一桌面主标题为 28 px，空状态卡片标题为 20 px。已核对四页实际渲染字号。异机安装仍待验证。
