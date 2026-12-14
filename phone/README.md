# TSS 1.4.1 手机端差异文件

这里保存相对于桌面前端的手机端识别与草稿组件，供迭代对照。完整原生工程、签名和模型文件未包含在此目录。

在单独的前端副本中覆盖同名文件，加入 mobileOCR.mjs。赛事对话的 LocalTools 入口在手机端不依赖 window.tssLocal。构建脚本从上级目录读取 onnxruntime-web 1.20.1 和 PP-OCRv4 的 det.onnx、rec.onnx、chars.txt，从 ../../models140 读取 bge.onnx 与 vocab.txt。运行 node build.mjs 后将 index.html 放入 Android assets 或 HarmonyOS rawfile。

图片先在本地识别，再对照原图核对文字、保存 Markdown 或继续 AI 解析。重点核对赛段、百分比和证书加分。浏览器样例检查与安装包签名检查不代表真机运行验证。
