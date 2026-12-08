# TSS 竞赛管理 · Windows 1.2
在 mobile 下 npm install 后运行 node build.mjs，再到 desktop 下 npm install 和 npm run dist。使用 Windows x64 与支持 node:sqlite 的 Electron 45。云端解析依赖 Supabase 登录、数据库迁移、Edge Functions 和个人 DeepSeek Key。请勿提交密钥。
验收路径：首次引导 → 我的 → 登录与绑定 → 创建云端比赛 → 文件管理 → 解析及核对 → 应用 → 勾选任务并重启。无网络时先使用本机比赛。

公开版仅含桌面端和共享前端，已脱敏重建提交历史。请在 mobile/Cloud.jsx 将 example.supabase.co 和 replace-with-publishable-key 替换为自己的 Supabase 项目地址和可公开客户端键。禁止填写服务角色密钥。
