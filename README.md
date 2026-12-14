# TSS 竞赛管理 · Windows 1.4.1
在 mobile 下 npm install 后运行 node build.mjs，再到 desktop 下 npm install 和 npm run dist。使用 Windows x64 与支持 node:sqlite 的 Electron 45。云端解析依赖 Supabase 登录、数据库迁移、Edge Functions 及可用的体验额度或个人 DeepSeek Key。请勿提交密钥。
验收路径：首次引导 → 我的 → 登录与查看额度 → 创建云端比赛 → 文件管理 → 解析及核对 → 应用 → 勾选任务并重启。无网络时先使用本机比赛。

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

- 1.3.5 修复报名账号限制和普通提醒被过滤的问题，取消重复正文，整理有资料时的首页。独立 Electron 窗口复测四页空状态，写入两条模拟提醒后重载，两条均可见。

- 1.3.6 在「我的」展示 AI 设置、体验次数与个人密钥计费说明。其他账号的真实扣次仍需联网验证。
- 1.3.7 赛事百科将返回按钮与标题对齐，合并无资料提示。已在桌面窗口验证返回首页。
- 1.3.8 使用 Windows 中文 OCR 读取图片，提取文字后交给 DeepSeek 分类。已通过本机 PNG 识别、桌面进程通信和启动测试。小字、数字和表格需要人工复核。

## Windows 接口检查

- 文字版 PDF 和 DOCX 可转换为 Markdown。扫描版 PDF 缺少文字层时可按页截图后解析。旧版 DOC 请另存为 DOCX。
- Word 原件在桌面端通过下载保存，外部报名链接由系统浏览器打开。以上两项为代码路径检查。
- 本机文件与云端文件均通过 ParseSource 解析。账号绑定调用 ai-key，额度查询、解析和赛事问答调用 parse-document。实际联网结果以账号测试为准。

## Windows 1.3.9 · 首页任务统计

此前首页仅展示总进度，难以判断哪个任务组还有工作。现在首页展示完成率、剩余项数，展开“按任务组查看进度”可查看各组的完成数与进度条。统计使用当前比赛的执行任务和勾选记录，纯说明不计入分母，无任务时不显示百分比。

已完成 Windows x64 打包和隔离启动测试。待实测：异机首次安装计时、真实账号解析、勾选后重启与撤销。三位试用者分别关注首次使用、赛段评分核对和统计联动，反馈以实际试用为准。

## Windows 1.4.0 · 语音输入与本场检索

在赛事 AI 对话中录音，转写结果可编辑。按本场检索查看最多五段相关材料，发送后才调用在线问答。向量缓存在本机 bge-v1.sqlite，删除比赛不会清理旧缓存。模拟麦克风中文样音回填和三段材料排序已验证，真实麦克风及异机效果待测。

打包前在 models140 下使用 Python 3.12 x64 虚拟环境运行以下命令，再执行桌面构建。模型按需下载并检查哈希，不随 Git 提交。

```
python -m pip install rapidocr-onnxruntime==1.4.4 numpy==2.5.5 onnxruntime==1.32.0 sherpa-onnx==2.0.4 pyinstaller==6.22.3
python -m PyInstaller --onedir --collect-all rapidocr_onnxruntime --collect-all sherpa_onnx --collect-binaries onnxruntime localai.py
python prepare.py
python check.py dist/localai/localai.exe
```

## Windows 1.4.1 · 图片识别和 Markdown

旧版图片没有转换入口，密集表格的公式和分值也容易误读。新版使用 RapidOCR 和 PP-OCRv4，在文件管理中点击图片下方的“转 Markdown”，可对照原图编辑、下载或保存到本场资料。AI 解析前先核对文字。赛段归属按版面推测，小字仍需人工核实。已用同一张赛事表测试两组权重、三项认证分值及本地保存。
