# 1.5.0 安卓与鸿蒙

手机端沿用本机图片识别和语音入口。以 mobile 为基础，覆盖 phone 的 ParseSource、LocalTools、mobileOCR 及构建脚本。共享 contestAgent 和 agentChecks 模块，运行 node testAgent.mjs 可检查模拟样例。

智能模式按赛段区分相同引文，对比本场已应用资料中的部分日期和权重。复核失败或发现疑点时暂停自动应用。当前页面重试可复用成功的批次。云端配置需自行提供，仓库不包含签名或服务端密钥。
