import OverviewList from "./OverviewList.jsx";
import {formatTextToArray} from "./overviewText.mjs";
import DeleteFile from "./DeleteFile.jsx";
import {Entry,NoticePage} from "./NoticePage.jsx";
import FilePreview from "./FilePreview.jsx";
const MOCK_DATA = {
  "overview": {
    "name": "第十七届全国大学生电子商务“创新、创意及创业”挑战赛 AI 电商实战赛",
    "theme": "AI 创见电商，实战成就创业",
    "platform": "三创赛官网用于报名，新龙网用于实训、身份关联、调研报告上传、计分视频制作及创作证据留存，备案抖音账号用于公开发布、商业入口挂载与转化核验。杭州浙星科技（集团）有限公司为本届 AI 电商实战赛唯一技术支撑单位。【依据｜《实施方案》第一、三部分】“旗下新龙网为指定竞赛实训与实战平台。”【依据｜《参赛手册》常见问题】“用于比赛的计分视频必须通过新龙网制作。”",
    "eligibility": "经教育部批准设立的普通高等学校的全日制在校大学生可参赛，含专科、本科、研究生，专业不限，须通过所在学校教务处等管理机构审核。团队至少 3 人完成新龙网注册、团队主 ID 及身份关联；该数字对应平台关联要求。两份材料未列完整组队人数上限、指导教师人数上限，实施方案指向第十七届三创赛赛事规则。【依据｜《实施方案》第二部分】“全日制在校大学生（专科、本科、研究生均可，专业不限）”；【依据｜《指南》表1】“3 人以上完成新龙网注册、团队主 ID 及身份关联”。",
    "background_summary": "赛事面向 AI 与电商融合产生的复合型人才需求。团队须围绕真实品牌、产品或文旅项目，完成调研定位、AI 多模态内容创作、商品或服务承接、运营转化及复盘。最终交付计分视频、完整创作工作流证据和电商闭环运营成果。【依据｜《实施方案》第一部分】“最终交付计分视频、完整创作工作流证据及电商闭环运营成果。”政策背景包括 2025 年 8 月国务院《关于深入实施“人工智能+”行动的意见》、2026 年 6 月商务部等八部门《关于加快“人工智能+消费”发展的实施意见》，以及文件引用的《关于深化产教融合的若干意见》《教育发展“十五五”规划》《关于更好服务实体经济推进电子商务高质量发展的指导意见》。本文中的《实施方案》指三创赛竞组委文〔2026〕75号，落款为三创赛竞组委，日期为 2026-11-02；《指南》指其附件，落款为 AI 电商实战赛专家组，同日发布；《参赛手册》指第二份持续更新的文档。文件日期与报名起始日分别记录。"
  },
  "participation_directions": [
    {
      "direction": "方向选择与共同要求",
      "desc": "每队选一个主方向，围绕一个明确的 IP，可服务多个对象。允许融合多个方向，须说明主方向、核心问题、主要评价目标；同一项目不可换方向重复申报。列出的方向为开放举例，各方向评分规则相同。所有项目须说明真实服务对象、目标人群、营销问题、核心交付、传播渠道和成效指标；声称品牌合作或官方授权须有依据。【依据｜《实施方案》第四部分、表1前后】“每队选择一个参赛方向，围绕一个明确的 IP 开展项目，不限定单一服务对象。”“同一项目不得以不同方向重复申报。”“各方向适用相同评分规则。”"
    },
    {
      "direction": "AI 视听内容与电商营销",
      "desc": "面向品牌企业、商品经营者，用 AI 短剧、漫画、创意 MV 等把产品价值和品牌主张融入叙事，形成可持续传播的系列内容。【依据｜《实施方案》表1】“把产品价值与品牌主张融入叙事”。"
    },
    {
      "direction": "AI 文旅非遗与文创电商",
      "desc": "面向城市文旅、景区街区、博物馆、非遗项目和文创企业，用 AI 影像与故事化传播提升目的地兴趣和消费意向。【依据｜《实施方案》表1】“内容须连接真实文创商品或预约渠道。”"
    },
    {
      "direction": "AI 品牌电商与产品营销",
      "desc": "面向消费品牌、产业带商家和跨境电商经营者，以商品图片、场景视频、品牌宣传片等呈现品牌与产品卖点。【依据｜《实施方案》表1】“提升品牌识别与卖点理解。”"
    },
    {
      "direction": "开放创意 AI 电商方向",
      "desc": "开放命题，仍适用真实项目、商业承接及统一评分要求。【依据｜《实施方案》表1及表后说明】“开放命题”“各方向适用相同评分规则。”"
    }
  ],
  "timeline_and_flow": [
    {
      "step": "1. 官网报名｜2026-11-01 至 2027-01-20",
      "detail": "登录 https://www.3chuang.net/ ，从“实战赛”选择“AI 电商实战赛”，填写团队、成员、指导教师和项目信息。【依据｜《实施方案》第三部分第1项】“填写团队、成员、指导教师及项目信息。”",
      "note": "起止日期来自用户补充，两份正文未直接列出，截止时刻未提供。手册所列报名通知链接为 https://www.3chuang.net/#/introduction?id=55 ，导航文字一处写“第十六届”，同条链接标题写“第十七届”。"
    },
    {
      "step": "2. 接收赛事通知、等待学校审核",
      "detail": "官网显示“团队待审核”时，由校赛管理员操作。手册说明一般在报名阶段结束后开始审核；完成官网注册报名即可添加赛事客服、开展实战。团队所有成员须扫码添加赛事服务工作人员，后续通知以企业微信发布的信息为准。【依据｜《实施方案》第七部分】“请参赛团队所有成员扫码添加”；【依据｜《参赛手册》快速导航栏后温馨说明】“不用等待审核通过”。",
      "note": "工作人员企微入口：https://doc.weixin.qq.com/doc/w3_AYkA_AY9APoCNecdkA4eaTiOQbMK0?scode=AJoATQc3AAs61ajO1q 。可微信搜索或扫码关注“新龙网 AI 电商实战赛”公众号，查看同步推送的赛道通知、实战指引、赛事干货与直播课程。竞赛规则入口：https://www.3chuang.net/#/introduction?id=54 ；实施方案入口：https://www.3chuang.net/#/introduction?id=53 。【依据｜《参赛手册》快速导航栏、温馨提示】"
    },
    {
      "step": "3. 审核后同步、登录新龙网",
      "detail": "学校审核通过后报名信息自动同步至新龙网，手册给出的预计等待时间约一周。进入 https://51xinlong.com/opc ，点击首页上方 Banner 的三创赛专区，用三创赛官网注册手机号或邮箱登录。初始密码为大写 S 开头的 Sanchuang 紧接手机号，中间不输入加号。成功登录后及时修改密码；首次进入专区先绑定手机号，已绑定可跳过。【依据｜《参赛手册》二、注意事项及“账号登陆”】“无需二次注册新龙网账号。”“初始密码为：Sanchuang+手机号（+号不用输入！！！）”",
      "note": "约一周是审核通过后的信息同步等候时间。登录后下滑核对报名信息、团队成员信息和导师信息。【依据｜《参赛手册》账号关联授权流程】“完成登陆后，下滑核对报名信息、团队成员信息及导师信息”。"
    },
    {
      "step": "4. 关联团队身份、备案账号及授权",
      "detail": "至少 3 人完成新龙网注册状态、团队主 ID 及参赛身份关联；提交团队成员信息对应表。备案本队抖音 IP 账号的名称、ID、定位说明，有效签署并提交《绑定 MCN 电子授权承诺书》。涉及作品商业使用、合作、收益分配的，另行书面约定。【依据｜《实施方案》第三部分第3项】“备案本队抖音 IP 账号（名称、ID、定位说明）”；【依据｜《指南》第二部分（四）】“提交团队成员信息对应表、完成参赛账号电子授权”。",
      "note": "手册记载的当时系统状态为“抖音授权账号功能更新中，请等待新龙网官方系统迭代更新后操作”，更新完成后另行通知。平台最终须完成身份关联与授权；手册将【确认关联信息】按钮安排在上传报告并核对之后。抖音账号的具体挂载条件见 hard_thresholds。"
    },
    {
      "step": "5. 确定选题并备案",
      "detail": "自主确定服务对象，或对接品牌、政府文旅项目，完成选题备案，参加系列实训课程和企业导师线上指导。【依据｜《实施方案》第三部分第4项】“自主确定服务对象或通过项目资源库对接品牌或政府文旅项目”。",
      "note": "项目资源对接与商品选品池分别处理。手册 FAQ 说明赛事目前不提供选品池，允许使用自有资源、其他选品池或抖音官方选品池。"
    },
    {
      "step": "6. 上传项目调研报告｜报名截止日后 30 日内",
      "detail": "按用户补充的截止日 2027-01-20 推算，以次日为第 1 日，第 30 日为 2027-02-19。允许提前上传并提前进入实战阶段。上传后核对无误，点击【确认关联信息】；上传调研报告后开通免费算力积分。【依据｜《实施方案》表2】“报名截止日后 30 日内”“可提前上传，进入实战阶段”；【依据｜《参赛手册》账号关联授权流程】“上传完成并确认无误后点击【确认关联信息】。”",
      "note": "2027-02-19 是按用户提供的日期推算，文件未给出该日的具体截止时刻。此处文件称“项目调研报告”；各级比赛提交清单称《项目报告书》，两处用途和提交时点分别保留。"
    },
    {
      "step": "7. 制作并发布计分 AI 视频｜实际上传报告后 30 日内",
      "detail": "从本队实际上传报告之日起计算。通过新龙网制作，在备案抖音账号公开发布，保留链接与发布时间，发布时同步挂载商品橱窗或服务预约入口。【依据｜《实施方案》表2】“报告上传后 30 日内”；【依据｜《实施方案》第四部分】“计分视频发布时须同步完成挂载，形成真实电商入口。”",
      "note": "提前上传报告也会提前触发本队的视频发布期限。报告上传后 30 日内未发布，进入提醒和算力回收流程；提醒后的 7 日仅用于判断是否回收算力。"
    },
    {
      "step": "8. 当级数据和材料冻结｜各级赛前 7 日 24 时",
      "detail": "校赛、省级赛、国赛分别按当级赛期计算，北京时间各级赛前 7 日 24 时冻结当级数据和材料；符合规则的备案作品统一统计至当级冻结时点。【依据｜《实施方案》表2】“各级赛前 7 日 24 时”“当级数据和材料冻结时点（北京时间）”。",
      "note": "两份文本未给出三级比赛的具体举办日期。举办形式按第十七届三创赛竞赛规则和三级赛事具体通知执行。晋级后“可沿用旧备案作品，也可备案新作品”。【依据｜《实施方案》第五部分及表2】"
    },
    {
      "step": "9. 提交当级材料并答辩",
      "detail": "在当级规定时点前提交材料。小组赛答辩总时长≤15分钟，团队演讲≤8分钟，评委提问与团队回答为7分钟；作品播放计入演讲时间。终极赛每队演讲≤8分钟。【依据｜《实施方案》表2】“团队演讲 8 分钟(≤8 分钟)，评委提问与参赛团队回答 7 分钟（=7 分钟）”；【依据｜《指南》第二部分（七）】“作品播放计入演讲时间”。",
      "note": "报告书纸质或电子形式随比赛举办形式确定。一般材料缺失可按通知补正；有效参赛资格另有明确必须项，见 hard_thresholds。【依据｜《实施方案》第八部分第5项；《指南》第二部分（二）、（四）】"
    }
  ],
  "content_requirements": {
    "report_content": "【团队分工】《指南》表1：“团队在《项目报告书》中说明团队分工情况。”【两份文件共同列出】①品牌背景与业务痛点；②有真实依据的用户人群分析；③可核验的调研方法与原始证据；④完整 IP 账号风格定位方案。依据：《指南》表1、《参赛手册》二、注意事项第4项。【指南另外列出】“真实商业项目实现真实收益（提交合同扫描件）。”【手册另外列出】“竞品对标分析（对标账号 / 品牌、差异化优势对比表）。”两份清单的第④项不同，分别保留。【调研范围】围绕真实服务品牌或委托营销、售卖商品企业的内容需求，覆盖目标人群、定价、竞对等。依据：《参赛手册》调研对象 FAQ。【人工贡献】使用合规剪辑、配音等辅助处理时，“报告中说明人工贡献比例”。依据：《指南》第二部分（五）第4项。",
    "video_requirements": "【案例数量】择优提供一条计分 AI 视频作案例展示；商品图片、封面、分镜等作为过程附件。业绩统计覆盖规定时间段内所有符合规则的备案作品。依据：《实施方案》第四部分。【时长】《实施方案》表4及《指南》评分表写“建议时长 15—40 秒”；《指南》第二部分（五）视频质量标准写“单条时长建议≥15 秒且小于 40 秒”。两处都是建议，具体质量条款对 40 秒使用严格小于。【画质与语言】同一条款写“分辨率不低于 480P，附清晰字幕，外语作品提供中文对照”。【生成与证明】画面、音频等 AI 生成内容占比≥70%；通过新龙网 AI 工具制作，平台作品须与参赛提交视频相同。新龙网后台留存素材、Prompt 提示词、生成记录、工具链、完整工作流及占比佐证，证据能对应成片。“无法核验占比的不计业绩分”。依据：《指南》表1、表3及第二部分（五）。【商业画面】作品须清晰展示真实商业合作产品或文旅文创画面。依据：《指南》表1：“作品有商业合作产品或文旅文创画面展现。”【公开发布】同一个备案抖音 IP 账号合规公开发布、审核通过、标注 AI 内容，留存可核验的链接和发布时间，发布时同步完成有效商业挂载。依据：《实施方案》第四部分、《指南》表1及第二部分（五）。【素材与事实】素材来源合法；文旅、非遗、历史信息有依据并经核校。允许合规剪辑、配音等辅助处理。依据：《指南》第二部分（五）、（七）。",
    "material_list": "【各级提交清单】①《项目报告书》：现场赛纸质版，线上赛电子版。②《参赛团队承诺与说明书》、③《团队高校指导老师承诺书》、④《实战赛参赛学生知情书》：原文在列出三份文件后写“均需附在封二、三、四位置”；原文未逐项明写哪份对应哪一封。⑤演讲文稿（PPT 电子版）。⑥新龙网平台团队绑定账号的实战运营数据。依据：《指南》第二部分（二）“提交材料清单”。【前期手续】团队成员信息对应表、抖音 IP 账号名称/ID/定位说明、《绑定 MCN 电子授权承诺书》；涉及商业使用、合作、收益分配时另行书面约定。公域经营须签署诚信承诺书。依据：《实施方案》第三、八部分及《指南》第二部分（四）。【过程与佐证】项目调研报告、原始调研证据、竞品差异化优势对比表、真实收益合同扫描件、完整 IP 定位方案、一条案例视频及对应工作流与发布记录、商品图/封面/分镜等过程附件、内容复盘与数据分析、运营转化成果。采用品牌店铺授权路径时另需授权书、商标资质。依据：《实施方案》第一、四部分、《指南》表1及《参赛手册》二、注意事项和抖音授权号温馨提示。【AI 运营材料】《参赛手册》FAQ 写“评委会根据你们提供的《AI智能运营方案》多维度参考打分”；该材料出现在任务效果考核说明中。【补正】《实施方案》第八部分：“一般材料缺失可按通知补正。”"
  },
  "hard_thresholds": [
    {
      "item": "有效参赛资格｜账号、身份、授权和真实参赛记录",
      "rule": "完成指定平台注册与身份关联、提交团队成员信息对应表、完成参赛账号电子授权，在 AI 电商实战平台有真实参与记录并产生实战运营数据。【依据｜《指南》第二部分（四）第1项】“无参与记录和相关实战运营数据的团队视为无效参赛团队。”“创业准备中‘注册与身份关联、参赛账号电子授权’为必须项，未提供视为无效参赛团队。”"
    },
    {
      "item": "有效参赛资格｜至少一条完整计分视频创作证据与发布记录",
      "rule": "【依据｜《指南》第二部分（四）第1项】“须形成至少 1 条完整计分 AI 视频创作证据与发布记录”，“无创业过程数据视为无效参赛团队”。这是明确的参赛有效性条件；创业业绩排名低、单项数据无法核验另有各自的评级或计分规则。"
    },
    {
      "item": "真实商品或服务及电商闭环",
      "rule": "至少一款真实商品或服务，可选电商货品、文旅门票、文创产品、线下展厅或文娱体验预约与核销等。须完成 AI 电商智能化运营、AI 商品内容创作、选品与承接方案、橱窗或服务预约挂载、转化记录和电商漏斗复盘。【依据｜《实施方案》第四部分】“每队须围绕至少一款真实商品或服务”“计分视频发布时须同步完成挂载”。"
    },
    {
      "item": "AI 智能化运营｜三个必做环节、一个可选环节",
      "rule": "【依据｜《实施方案》第四部分】“必须完整包括 AI 智能选品与定价分析、AI 用户需求洞察与卖点提炼、AI 工作流搭建等三个环节。”跨境多语言本地化可按实战需要选做。运营工具可以自行寻找或开发。"
    },
    {
      "item": "抖音短视频计分 › 通用前置条件",
      "rule": "适用于参赛备案抖音账号开通带货或挂载功能。账号实名、持有人年满 18 周岁、绑定实名手机号、无平台严重违规记录；赛事期间实名信息不可修改。【依据｜《参赛手册》“抖音参赛账号基础要求提示说明”第1项】“账号须完成实名认证、持有人年满 18 周岁、绑定实名手机号，且无平台严重违规记录”。"
    },
    {
      "item": "抖音短视频计分 › 个人账号 › 普通商品、景区门票或服务预约",
      "rule": "【依据｜《参赛手册》抖音账号提示第2项】“普通商品挂车、景区门票团购挂载、服务预约小程序挂载：账号有效粉丝≥500”。正好 500 名有效粉丝满足此项数量条件。"
    },
    {
      "item": "抖音短视频计分 › 个人账号 › 境内跟团游、线路类文旅产品",
      "rule": "三个条件同时满足。【依据｜《参赛手册》抖音账号提示第2项】“需额外满足有效粉丝≥1000、账号带货等级达 LV2 并通过平台对应类目规则考试”。"
    },
    {
      "item": "抖音短视频计分 › 店铺授权号 › 适用店型",
      "rule": "对接品牌旗舰店、专卖店、专营店，可将参赛账号绑定为对应店铺授权号，完成实名认证后开通短视频带货权限，免粉丝数量门槛；个体店、企业店授权号仍需 1000 有效粉丝。【依据｜《参赛手册》抖音账号提示第3项】“不受粉丝数量限制；个体店、企业店授权号仍需满足 1000 有效粉丝要求。”"
    },
    {
      "item": "抖音短视频计分 › 店铺授权号 › 温馨提示（无需打钩）",
      "rule": "手册注明此路径“实际操作难度较高”，适合已有一定粉丝积累、做过电商带货的账号。旗舰店、专卖店账号最多绑定 10 个账号；原文在此数量说明中仅点名这两类店。绑定后主页出现店铺授权标识，账号属性变为电商带货号，流量模型偏电商，泛娱乐涨粉流量会减少。须取得品牌方正规授权文件（授权书、商标资质）。手册在该路径下写“要缴纳500元账号保证金”。【依据｜《参赛手册》抖音账号提示第3项下“温馨提示”及第4项】“账号保证金、功能开通状态以抖音平台内实时显示为准”。"
    },
    {
      "item": "抖音短视频计分 › 经营资质与最新平台规则（无需打钩）",
      "rule": "商品、票务经营资质由合作商家或文旅运营主体承担。平台规则调整时以官方最新公告为准。手册列出五个查询入口：电商达人带货权限 https://school.jinritemai.com/doudian/wap/article/aHzDx3wsJdoP ；店铺授权号权限 https://school.jinritemai.com/doudian/wap/knowledge/kHyg8vSj6Zy9 ；团购达人短视频带货 https://lifexue.com/knowledge/detail/139277 ；酒旅线路类准入 https://lifexue.com/rule/detail/394977888770 ；短视频挂载小程序 https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/operation/platform-capabilities/video/self-mount-activate-spec 。【依据｜《参赛手册》抖音账号提示第4项、“抖音账号官方规则查询链接”】"
    },
    {
      "item": "免费算力 › 领取、模型与额度",
      "rule": "成功报名团队获得 50 元免费算力积分，上传调研报告后开通。使用 seedance2.0-mini、seedance2.0-fast 等模型，预计可制作 3—7 条符合要求的 480P 视频。720P 规格及 Seedance 2.5 模型成本较高，指南不建议尚未承接真实商业项目的团队使用；超额由团队自行充值。【依据｜《指南》第二部分（六）第1、2项】“成功报名团队获 50 元免费算力积分，调研报告上传后开通”“超出免费额度部分由团队自行充值”。"
    },
    {
      "item": "免费算力 › 回收触发条件",
      "rule": "同时满足两个条件才触发回收：①实际上传调研报告后 30 日内未发布作品；②经站内及微信提醒，并同步指导教师，提醒 7 日后仍未发布。回收去向为公用积分池。【依据｜《指南》第二部分（六）第3项】“经站内及微信提醒（同步指导教师）7 日后仍未发布的，免费算力积分将被收回至公用积分池。”"
    }
  ],
  "scoring_and_grading": {
    "total": "总分 100 分，五个维度。①创新 15 分：AI 视频应用到真实商业品牌或真实文旅文创营销合作项目 6 分，AI 工作流或解决方法改进 5 分，账号 IP 推广复用价值 4 分。②创意 15 分：人群洞察与创意策略 5 分，品牌、产品或文旅结合 AI 能力的创意内容表达 5 分，内容视听完成度与 IP 系列一致性 5 分。③创业 45 分：创业准备 10 分、创业过程 20 分、创业业绩 15 分，各子项直接相加。④演讲 15 分：表达与重点呈现 5 分，应答及证据解释 7 分，团队协同与贡献说明 3 分。⑤文案 10 分：报告逻辑与业务分析 4 分，图表及证据可追溯 4 分，表达及提交规范 2 分。【依据｜《实施方案》第六部分、表3、表4】“创新 15 分、创意 15 分、创业 45 分、演讲 15 分、文案 10 分”。创业三个维度各自评级，现场评委作最终综合评定；两份文件未给出 A/B/C 自动换算固定分数的公式。",
    "entrepreneurship_prep": "0—10 分。10 个观测点：①资质准备；②团队分工准备；③账号准备；④注册与身份关联；⑤参赛账号电子授权；⑥品牌背景与业务痛点；⑦用户人群分析有真实依据；⑧调研方法及原始证据可核验；⑨真实商业项目实现真实收益，提交合同扫描件；⑩完整 IP 账号风格定位方案。A＝10 项，B＝5—9 项，C＝0—4 项。同时适用注册关联、账号授权等有效参赛资格条件。现场评委依据项目报告书、答辩、实际创业准备情况综合评定。【依据｜《指南》表1、表2及第二部分（四）】“观测点满足 10 项，评定为 A 等级”。",
    "entrepreneurship_process": "0—20 分。8 个观测点：①新龙网 AI 工具制作的视频与提交视频相同；②画面、音频等 AI 内容占比≥70%；③工作流可追溯，提示词、生成记录、工具链可核验；④真实产品或商业画面清晰；⑤内容正式公开发布且审核通过；⑥商品橱窗或服务预约入口有效挂载；⑦内容复盘及数据分析，有完整复盘机制、表现追踪与实战归因报告；⑧AI 智能实战任务效果达到平台设定标准。A＝8 项，B＝4—7 项，C＝0—3 项。平台按观测点有效达成比例给出等级，现场评委结合项目报告书、答辩、实际创业过程和平台等级最终评定。无创业过程数据直接触发无效参赛规则。【依据｜《指南》表1、表3及第二部分（四）】“无创业过程数据视为无效参赛团队。”",
    "entrepreneurship_performance": "0—15 分。当级有效参赛团队为排名基数，以平台核验的综合业绩加权排名：播放量 40%、净增粉丝数 30%、有效成交用户数 30%。A 为前 20%（含 20%）；B 为前 20% 之后至前 50%（含 50%）；C 为后 50%。原文对 B 档写“综合业绩排名低于 20% 且大于等于 50%（含 50%）”，此处结合相邻 A、C 档说明排名区间。现场评委结合项目报告书、答辩、实际创业业绩及平台等级最终综合评定。【依据｜《指南》表1、表4及第二部分（四）】“以校赛、省级赛和国赛当级赛事周期的有效参赛团队为基数”。"
  },
  "rules_and_faq": {
    "data_rules": "【作品范围】在规定时间段内，对全部符合规则的备案计分作品按统一窗口统计，截至当级冻结时点；择优展示一条案例，统计可覆盖多条。依据：《实施方案》第四部分、表2。【指标】播放量取全部备案计分作品在统一窗口内累计数据；粉丝增长取同周期备案账号净增粉丝；电商转化取所有备案作品带来的有效成交用户数。依据：《实施方案》第八部分第2项：“电商转化为所有备案作品带来的有效成交用户数。”【核验】通过抖音开放平台已授权接口获取作品播放、账号粉丝、交易转化数据，由赛事数据大屏核验；团队后台截图仅作辅助佐证。交易必须关联指定作品的短视频链接，不能用店铺整体销售额替代。依据：《实施方案》第八部分第3项：“无法核验的指标不计分。”【平台边界】只计抖音官方核查数据，不得多平台拼凑；同步小红书可作为矩阵运营过程展示。依据：《参赛手册》小红书 FAQ。【数据使用与解释】收集的团队及个人信息仅用于赛事组织与评审，未经授权不用于商业推广。实战平台数据口径与系统操作由新龙网解释，赛事最终解释权属于第十七届三创赛竞组委。《指南》第二部分（七）明确：“本附件与正文表述不一致的，以正文为准。”此条规定的是《指南》附件与《实施方案》正文的关系。依据：《实施方案》第八部分第5—7项。",
    "red_lines": "【确认后取消成绩】公域经营须符合法律法规和平台规则并签署诚信承诺书。《实施方案》第八部分第1项对“刷单、恶意竞争等情况”写明“一旦确认，取消比赛成绩”。【异常核查及处分】禁止刷播放量、刷粉丝、刷互动、伪造工作流、冒用作品、转借参赛账号、将付费推广数据冒充自然数据。数据异常先核查，允许团队提交情况说明；查实后按竞赛规则处理，直至取消成绩。依据：《实施方案》第八部分第4项。【账号与内容】赛事期间不得修改账号实名信息，计分视频须在备案账号下发布；禁止拼凑多平台数据；素材须合法，标注 AI 生成内容，文旅、非遗、历史信息须有据可核。依据：《指南》第二部分（七）。【后果分别适用】缺少指定注册关联或账号授权、缺少规定的真实参赛记录与运营数据、无创业过程数据，按《指南》有效团队条款处理；AI 占比无法核验为“不计业绩分”；一般指标无法核验为该指标“不计分”；逾期发布达到算力回收条件为收回免费积分。两份文本没有以“一票否决”为名另列一套统一条款。",
    "faq": [
      {
        "q": "产品池是否有限制？",
        "a": "开放性商业合作均可。赛事目前不提供选品池，可自行对接商单、使用其他选品池或抖音官方选品池，符合规则的带货数据获认可。【依据｜《参赛手册》产品池 FAQ】“我们目前不提供选品池”。"
      },
      {
        "q": "是否要求私域推广？",
        "a": "无私域推广要求，考察公域视频发布及相关表现。FAQ 概括为“播放量、销售量和粉丝增长”；正式业绩计算按《指南》表4的播放量、净增粉丝和有效成交用户数执行。【依据｜《参赛手册》私域推广 FAQ；《指南》表4】"
      },
      {
        "q": "学生账号多少粉丝可以带货？",
        "a": "手册 FAQ 要求查询抖音官方规则。手册正文按账号类型和商品类别细分，个人账号普通商品等为有效粉丝≥500，境内跟团游、线路类另需≥1000、LV2 和类目考试；店铺授权号按店型判断。具体适用范围及查询入口见 hard_thresholds。【依据｜《参赛手册》学生账号 FAQ、抖音账号提示第2—4项】"
      },
      {
        "q": "卖货企业或货源需要自己找吗？",
        "a": "需要自行对接，可用已有资源接商单，也可通过其他选品池挂链。【依据｜《参赛手册》货源 FAQ】“参赛选手可以根据自己的资源对接商单或者通过其他选品池进行挂链。”"
      },
      {
        "q": "可以同步到小红书吗？小红书数据计分吗？",
        "a": "可以同步，可在展示和讲述中体现账号矩阵的过程运营；小红书数据不计入成绩。【依据｜《参赛手册》小红书 FAQ】“本次比赛考核数据仅以抖音官方核查数据为准”。"
      },
      {
        "q": "交易数据看账号橱窗还是短视频链接？",
        "a": "【依据｜《参赛手册》交易数据 FAQ】“看短视频链接。”交易须关联指定作品，店铺整体销售额不能替代。"
      },
      {
        "q": "调研对象是产品购买者，还是企业对 AI 的使用要求？",
        "a": "围绕团队真实服务的品牌企业或委托团队营销、售卖商品的企业，调研其内容需求，具体包含目标人群、定价、竞对等。【依据｜《参赛手册》调研对象 FAQ】“调研对象包含你服务品牌企业的目标人群，定价，竞对等内容。”"
      },
      {
        "q": "计分视频和 AI 运营工具都必须在新龙网制作吗？",
        "a": "计分视频必须通过新龙网制作；视频以外的 AI 电商运营任务可使用自选或自研工具。【依据｜《参赛手册》AI 智能体 FAQ】“可自行寻找或开发AI运营工具。”"
      },
      {
        "q": "AI 智能实战任务效果如何考核？",
        "a": "参照平台设定的任务标准，最终由评委审定。原则上每条新内容相较上一条应有进步，可从画面效果、故事情节与商品的关联度、播放量、评论量等维度体现。评委结合团队提供的《AI智能运营方案》多维度参考打分。文中未列固定查询页面，也未给出逐条播放量必须增加的数值门槛。【依据｜《参赛手册》AI 智能实战任务效果 FAQ】“AI智能实战任务效果最终要看评委的审定。”"
      }
    ]
  }
};
import React,{useState,useRef} from "react";
import {createRoot} from "react-dom/client";
import {Plus,Ellipsis,Check,Flag,House,ListChecks,ChartNoAxesColumn,BookOpen,UserRound,ChevronRight,CalendarDays,Folder,NotebookPen,Layers,Files} from "lucide-react";

const pages=[["首页",House],["任务",ListChecks],["计分点",ChartNoAxesColumn],["注意",BookOpen],["我的",UserRound]];
const titles=["比赛工作台","赛程任务","评分细则","注意事项","我的","赛事百科","赛事 AI 对话"];
const data=MOCK_DATA;
import {Schedule,Materials,materialGroups} from './Planning.jsx';
const flows=data.timeline_and_flow;
const groups=materialGroups(data.content_requirements);
import {ScoreTracker} from './Scores.jsx';
import {phaseTasks} from './TaskData';
import Workspace from './Workspace.jsx';
import Readable from './Readable.jsx';
function Section({title,children}){return <section><h2>{title}</h2>{children}</section>}
function Overview({done,go,toggle}){
 const [clock,setClock]=useState(Date.now);
 React.useEffect(()=>{const id=setInterval(()=>setClock(Date.now()),60000);return ()=>clearInterval(id)},[]);
 let dates;try{dates=JSON.parse(localStorage.getItem("sc17.schedule"))}catch{}
 dates??={end:"2027-01-20"};
 const today=Date.parse(new Date(clock+8*3600000).toISOString().slice(0,10));
 const tasks=phaseTasks(groups),count=tasks.filter(t=>done[t.id]).length;
 const reportId=groups[2][1][0];
 const todayText=new Date(today).toISOString().slice(0,10);
 const [upload,setUpload]=useState(dates.upload||todayText);
 const [dateError,setDateError]=useState("");
 function finish(id){
   if(id===reportId){
     try{localStorage.setItem("sc17.schedule",JSON.stringify({...dates,upload}))}
     catch{setDateError("上传日期保存失败，请重试");return}
   }
   toggle(id);
 }
 const due=[["register","报名截止",dates.end,0],[groups[2][1][0],"上传调研报告",dates.end,30],["publish","发布计分视频",dates.upload,30],["freeze","当级材料冻结",dates.race,-7],["defend","当级比赛",dates.race,0]]
 .map(([id,label,date,offset])=>({id,label,days:(Date.parse(date)-today)/86400000+offset})).filter(t=>!done[t.id]&&t.days>=0).sort((a,b)=>a.days-b.days)[0];
 return <div className="wide mx-auto w-full max-w-4xl p-4 md:p-10"><article className="rounded-2xl bg-white p-5 text-gray-900"><h1 className="text-2xl font-bold">第十七届三创赛 AI 电商实战赛</h1><p>{data.overview.theme}</p><button className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900" onClick={()=>go(5)}><BookOpen size={17}/>赛事百科<ChevronRight size={15}/></button></article>
 <section><h2>总进度 · {count} / {tasks.length}</h2><progress aria-label="总进度" value={count} max={tasks.length}/></section>
 <section>{due?<><h2>距离{due.label}</h2><strong className={due.days<7?"text-5xl text-red-600":"text-5xl text-blue-700"}>{due.days}</strong> 天{due.id===reportId&&<label className="mt-3 flex justify-between text-sm">实际上传日期<input type="date" max={todayText} value={upload} onChange={e=>setUpload(e.target.value)}/></label>}
 {["register",reportId,"publish"].includes(due.id)&&<label className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3 text-[15px]">
 <input type="checkbox" className="h-5 w-5 accent-blue-600" checked={!!done[due.id]} disabled={due.id===reportId&&(!upload||upload>todayText)} onChange={()=>finish(due.id)}/>
 {due.id==="register"?"我已报名":due.id==="publish"?"我已发布视频并完成挂载":"我已上传报告"}</label>}
 {dateError&&<small role="alert">{dateError}</small>}</>:<h2>暂无已确定的待办截止日</h2>}</section>
 {done[reportId]&&!dates.upload&&!done.publish&&<section><label>补填报告实际上传日期<input type="date" max={todayText} value={upload} onChange={e=>setUpload(e.target.value)}/></label><button disabled={!upload||upload>todayText} onClick={()=>{try{localStorage.setItem("sc17.schedule",JSON.stringify({...dates,upload}));setClock(c=>c+1)}catch{setDateError("日期保存失败")}}}>确认日期</button></section>}
 <button className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white" onClick={()=>go(1)}>前往任务工作台 →</button></div>
}
function Notices(){
 const {hard_thresholds:rules,rules_and_faq:policy}=data;
 const topics=[
 ["抖音短视频计分",rules.filter(r=>r.item.startsWith("抖音"))],
 ["实战要求",rules.slice(2,4)],
 ["免费算力",rules.filter(r=>r.item.startsWith("免费"))],
 ["数据与诚信",[{item:"统计窗口与核验",rule:policy.data_rules},{item:"违规及处理",rule:policy.red_lines}]],
 ["常见问题",policy.faq.map(f=>({item:f.q,rule:f.a}))]
 ];
 return <NoticePage topics={topics} alerts={<> <details><summary>无效参赛的判定条件</summary>{rules.filter(r=>r.item.startsWith("有效参赛资格")).map(r=><Readable key={r.item} text={r.rule}/>)}</details><details><summary>刷单查实后取消成绩</summary><Readable text={policy.red_lines.split("【异常核查")[0]}/></details> </>}/>;
}
function ScorePage(){
 const [active,setActive]=useState(0);
 const grading=data.scoring_and_grading;
 return <div className="grading-page wide"><p className="text-sm text-slate-600">综合评审 100 分 · 创业评分 45 分</p>
 <div className="grade-choices">{["创业准备","创业过程","创业业绩"].map((label,i)=><button key={label} aria-pressed={active===i} onClick={()=>setActive(i)}>{label}<small>{[10,20,15][i]} 分</small></button>)}</div>
 {active<2?<ScoreTracker key={active} name={active===0?"创业准备":"创业过程"} text={active===0?grading.entrepreneurship_prep:grading.entrepreneurship_process}/>:<Section title="创业业绩 · 15 分"><p>按当级赛事有效参赛团队的综合业绩排名评级，以平台核验数据为准。</p><dl className="performance-rules">{[["播放量","40%"],["净增粉丝数","30%"],["有效成交用户数","30%"],["A 等级","前 20%（含 20%）"],["B 等级","前 20% 之后至前 50%（含 50%）"],["C 等级","后 50%"]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><small>依据 · 《实施方案》操作指南 P14，表 4</small></Section>}
 <Section title="综合评审 · 100 分">{[["创新",15],["创意",15],["创业",45],["演讲",15],["文案",10]].map(([label,n])=><div className="meter" key={label}><b>{label}</b><progress max="100" value={n}/><span>{n} 分</span></div>)}<Entry title="评分总表">{grading.total}</Entry><Entry title="当前维度评分依据">{[grading.entrepreneurship_prep,grading.entrepreneurship_process,grading.entrepreneurship_performance][active]}</Entry></Section></div>
}
const firstContest={id:"sc17",name:"三创赛 · AI 电商实战赛"};
function ContestPicker({all,current,choose}){
 const [open,setOpen]=useState(false);
 const root=useRef(null), trigger=useRef(null);
 React.useEffect(()=>{
   if(!open)return;
   root.current.querySelector('[aria-checked="true"]')?.focus();
   const outside=e=>{if(!root.current.contains(e.target))setOpen(false)};
   document.addEventListener("pointerdown",outside);
   return ()=>document.removeEventListener("pointerdown",outside);
 },[open]);
 function close(){setOpen(false);trigger.current.focus()}
 function keys(e){
   if(e.key==="Escape"){e.preventDefault();close();return}
   const options=Array.from(e.currentTarget.querySelectorAll('[role="menuitemradio"]'));
   const n=options.indexOf(document.activeElement);
   const index={ArrowDown:(n+1)%options.length,ArrowUp:(n-1+options.length)%options.length,Home:0,End:options.length-1}[e.key];
   if(index!==undefined){e.preventDefault();options[index].focus()}
 }
 return <div ref={root} className="contest-picker" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
 <button ref={trigger} className="picker-trigger" aria-label={"切换比赛，当前："+current.name} aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(!open)} onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();setOpen(true)}}}><span className="min-w-0 truncate">{current.name}</span><ChevronRight size={15}/></button>
 {open&&<div role="menu" aria-label="切换比赛" className="picker-menu" onKeyDown={keys}>{all.map(c=><button role="menuitemradio" tabIndex={c.id===current.id?0:-1} aria-checked={c.id===current.id} key={c.id} onClick={()=>{choose(c.id);close()}}><span>{c.name}</span>{c.id===current.id&&<Check size={16} aria-hidden="true"/>}</button>)}</div>}</div>
}
import {AppliedPages,applyRules,readRules} from "./AppliedPages.jsx";
import FileLabel from "./FileLabel.jsx";
import ParseSource,{SavedRules,groupConvertedFiles} from "./ParseSource.jsx";
import Profile from "./Profile.jsx";
import AISettings from "./AISettings.jsx";
import {cloud, Account, CloudFiles, SessionBoundary} from "./Cloud.jsx";
function App({user}){
 const key=user?"tss.active."+user.id:"";
 const [cloudCatalog,setCloudCatalog]=useState(()=>({all:[],id:key?localStorage.getItem(key)||"":"",loaded:false}));
 const [loading,setLoading]=useState(Boolean(user)),[cloudError,setCloudError]=useState(""),[saving,setSaving]=useState(false);
 const [retry,setRetry]=useState(0);
 React.useEffect(()=>{
   if(!user)return;
   let active=true;
   setLoading(true);setCloudError("");
   (async()=>{
     try {
       const {data,error}=await cloud.from("competitions").select("id,name").eq("owner_id",user.id).order("created_at").order("id");
       if(error)throw error;
       if(active)setCloudCatalog(previous=>({...previous,all:data,loaded:true}));
     } catch(e){if(active)setCloudError(e.code==="PGRST205"?"云端尚未初始化比赛表。":e.message)}
     finally{if(active)setLoading(false)}
   })();
   return ()=>{active=false};
 },[key,retry]);
 const [localCatalog,setCatalog]=useState(()=>{try{return JSON.parse(localStorage.getItem("contest.catalog"))||{all:[],id:""}}catch{return {all:[],id:""}}});
 const [creating,setCreating]=useState(false),[name,setName]=useState("");
 const [showDevice,setShowDevice]=useState(false);
 const deviceEntries=showDevice?localCatalog.all.map(c=>({...c,id:user?"device:"+c.id:c.id,deviceId:c.id,name:c.name+"（本机）"})):[];
 const catalog=user?{all:[...cloudCatalog.all,...deviceEntries],id:cloudCatalog.id}:{all:deviceEntries,id:localCatalog.id};
 const deviceLink=!showDevice&&localCatalog.all.length>0?<button type="button" className="device-open" onClick={()=>{setShowDevice(true);if(user)choose("device:"+(localCatalog.id||localCatalog.all[0].id));go(0)}}>打开本机比赛</button>:null;
 const savedContest=catalog.all.find(c=>c.id===catalog.id);
 const restoring=Boolean(user&&!savedContest&&!cloudCatalog.loaded);
 const contest=savedContest||(restoring?{id:"",name:""}:catalog.all[0]||{id:"",name:""});
 const archiveId=contest.deviceId||contest.id;
 const cloudContest=Boolean(user&&!contest.deviceId);
 const demo=archiveId===firstContest.id;
 const [feedback,notify]=useState("");
 React.useEffect(()=>{let timer;function show(e){notify(e.detail);clearTimeout(timer);timer=setTimeout(()=>notify(""),2800)}window.addEventListener("tss-feedback",show);return()=>{clearTimeout(timer);window.removeEventListener("tss-feedback",show)}},[]);
 const [rulesVersion,setRulesVersion]=useState(0);
 async function apply(sourceId,doc){
   await applyRules({id:archiveId,owner:cloudContest?user.id:null},sourceId,doc);
   setRulesVersion(v=>v+1);go(0);window.dispatchEvent(new CustomEvent("tss-feedback",{detail:"规则已保存，正在刷新比赛"}));
 }
 function choose(id,added){
   if(user){
     setCloudCatalog(previous=>({...previous,id,all:added?[...previous.all,added]:previous.all}));
     localStorage.setItem(key,id);
   }else{
     setShowDevice(true);const next={id,all:added?[...localCatalog.all,added]:localCatalog.all};
     setCatalog(next);
     try{localStorage.setItem("contest.catalog",JSON.stringify(next))}catch{}
   }
   setCreating(false);setName("");if(added)go(0);if(panel.current)panel.current.scrollTop=0;
 }
 async function deleteContest(){
   if(saving||demo||!confirm("确定删除「"+contest.name+"」？删除后无法在比赛列表中恢复。"))return;
   setSaving(true);
   try{
     if(cloudContest){
       const {error}=await cloud.from("competitions").delete().eq("id",archiveId).eq("owner_id",user.id).select("id").single();
       if(error)throw error;
       setCloudCatalog(previous=>({...previous,all:previous.all.filter(c=>c.id!==archiveId)}));
     }else{
       const remaining=localCatalog.all.filter(c=>c.id!==archiveId);
       const next={all:remaining,id:remaining[0]?.id||""};
       localStorage.setItem("contest.catalog",JSON.stringify(next));setCatalog(next);
     }
     if(user)choose(catalog.all.find(c=>c.id!==contest.id)?.id||"");
     go(0);
   }catch(error){alert("删除失败："+error.message)}finally{setSaving(false)}
 }
 const [tab,setTab]=useState(0),[filter,setFilter]=useState("全部");
 const [done,setDone]=useState(()=>{try{return JSON.parse(localStorage.getItem("sc17.materials"))||{}}catch{return {}}});
 const panel=useRef(null);
 function go(i){setTab(i);panel.current.scrollTop=0}
 function toggle(id){const next={...done,[id]:!done[id]};setDone(next);try{localStorage.setItem("sc17.materials",JSON.stringify(next))}catch{}}
 const completed=groups.flatMap(([,items])=>items).filter(x=>done[x]).length;
 return <div className="shell">
 {feedback&&<div role="status" style={{position:"fixed",top:72,left:"50%",transform:"translateX(-50%)",background:"#18324a",color:"white",padding:"10px 18px",borderRadius:14,zIndex:9999,pointerEvents:"none"}}>{feedback}</div>}<header className="tss-header flex shrink-0 items-center gap-2 whitespace-nowrap px-4 md:gap-4">
   <span className="brand shrink-0" aria-label="TSS"><Flag size={18}/><span className="hidden md:inline">TSS</span></span>
   <div className="flex min-w-0 flex-1 items-center md:justify-end">
     {(!restoring||cloudError)&&catalog.all.length>0&&<ContestPicker all={catalog.all} current={contest} choose={choose}/>}
   </div>
   <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
     <button className="inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg bg-indigo-50 px-3 font-semibold text-indigo-700" aria-label="新建比赛" disabled={loading} onClick={()=>setCreating(true)}><Plus size={19}/><span className="hidden md:inline">新建</span></button>
     {!restoring&&!demo&&contest.id&&<>
       <button className="hidden whitespace-nowrap md:flex" disabled={saving||loading} onClick={deleteContest}>删除比赛</button>
       <details key={contest.id} className="relative md:hidden" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false}} onKeyDown={e=>{if(e.key==="Escape"){e.currentTarget.open=false;e.currentTarget.querySelector("summary").focus()}}}>
         <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-lg" aria-label="更多比赛操作"><Ellipsis size={20}/></summary>
         <button className="absolute right-0 top-full z-50 mt-1 rounded-lg border bg-white px-4 py-3 text-red-700 shadow-md" disabled={saving||loading} onClick={e=>{e.currentTarget.closest("details").open=false;deleteContest()}}>删除比赛</button>
       </details>
     </>}
   </div>
 </header>
 {creating&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/30"><form role="dialog" aria-label="新建比赛" className="rounded-xl bg-white p-5 shadow-xl" onSubmit={async e=>{e.preventDefault();if(!name.trim()||saving)return;setSaving(true);try{let c;if(user){const {data,error}=await cloud.from("competitions").insert({name:name.trim()}).select("id,name").single();if(error)throw error;c=data}else{c={id:crypto.randomUUID(),name:name.trim()}}choose(c.id,c);go(4)}catch(e){setCloudError(e.message);setCreating(false)}finally{setSaving(false)}}}><label>比赛名称<input autoFocus required maxLength={100} className="my-3 block w-full rounded border p-2" value={name} onChange={e=>setName(e.target.value)}/></label><button type="button" onClick={()=>setCreating(false)}>取消</button><button disabled={saving} className="ml-5 text-blue-700">创建比赛</button></form></div>}
 <main data-contest-page={contest.id&&!demo?tab:undefined} className={contest.id&&tab===1?"workspace-main":""} ref={panel} key="scroll">
  {user&&cloudError&&<p role="alert">{cloudError} <button onClick={()=>setRetry(n=>n+1)}>重试</button></p>}{loading&&<p>正在读取云端比赛…</p>}{tab===5 && contest.id && !demo ? <div className="wiki-heading"><h1>{titles[tab]}</h1><button onClick={()=>go(0)}>← 返回首页</button></div> : tab>1&&<h1>{titles[tab]}</h1>}
 {demo&&<>{tab===0&&<Overview done={done} go={go} toggle={toggle}/>}{tab===1&&<Workspace key={tab} tab={tab} data={data} groups={groups} done={done} toggle={toggle} go={go}/>}{tab===5&&<><button className="back-link" onClick={()=>go(0)}>← 返回首页</button><Section title="赛事概况">{Object.entries(data.overview).map(([k,v],i)=>formatTextToArray(v).length>0&&<details className="overview-group" key={k} ><summary>{["赛事名称","赛事主题","赛事平台","参赛资格","赛事背景与文件来源"][i]}</summary><OverviewList value={v}/></details>)}</Section><Section title="参赛方向">{data.participation_directions.map(x=><Entry key={x.direction} title={x.direction}>{x.desc}</Entry>)}</Section></>}
 {tab===2&&<ScorePage/>}
{tab===3&&<Notices/>}
 </> }{contest.id&&!demo&&tab!==4&&<AppliedPages key={contest.id+"-"+rulesVersion} context={{id:archiveId,owner:cloudContest?user.id:null}} name={contest.name} tab={tab} go={i=>{go(i);if(i===4)requestAnimationFrame(()=>{const box=panel.current?.querySelector("details[data-files]");if(box){box.open=true;box.scrollIntoView({block:"start"})}})}} apply={apply}/>}
 {!contest.id&&!loading&&!restoring&&!cloudError&&tab!==4&&<section className="empty-contests rounded-2xl bg-white p-6 text-center"><Flag aria-hidden="true" size={46} strokeWidth={1.55} style={{display:"none"}}/><h2>{!user&&deviceLink?"选择比赛来源":"还没有比赛"}</h2><p>{!user&&deviceLink?"登录查看账号比赛，或打开这台电脑上保存的比赛。":"添加比赛后，你可以在这里整理资料、跟进任务和查看计分规则"}</p><div className="source-actions">{!user&&deviceLink&&<button onClick={()=>go(4)}>登录账号</button>}{deviceLink}<button className="rounded-xl bg-blue-600 px-4 py-3 text-white" onClick={()=>setCreating(true)}>{!user&&deviceLink?"新建本机比赛":"添加第一场比赛"}</button></div></section>}{tab===4&&<div className="profile-layout wide">{user?<Profile user={user}><span>{contest.name}</span></Profile>:<article className="profile-summary"><span className="avatar" aria-label="模拟用户头像"><UserRound size={28}/></span><b>{user?.email||"参赛同学"}</b><span>{demo?contest.name+" · 已完成 "+completed+" 项任务":contest.name||"未选择比赛"}</span></article>}<section className="my-group"><h2>账号与设置</h2><div className="my-rows"><Account user={user}/>{deviceLink}{user?<AISettings/>:<p style={{padding:"12px 16px 18px",margin:0,fontSize:14,lineHeight:1.7,color:"#526079",overflowWrap:"anywhere",whiteSpace:"normal"}}>登录后可查看 DeepSeek 体验额度，使用 AI 解析和赛事对话。</p>}</div></section>{contest.id&&<section className="my-group"><h2>本场资料</h2><details key={contest.id} data-files="true" className="entry wide"><summary><span><Folder size={18}/> 文件管理</span><ChevronRight size={16}/></summary>{cloudContest?<CloudFiles owner={user.id} contest={contest.id} apply={apply}/>:<Library contestId={archiveId} apply={demo?null:apply}/>}</details></section>}</div>}
 </main><nav aria-label="主导航">{pages.map(([name,Icon],i)=><button key={name} aria-current={(tab===i||tab===5&&i===0)?"page":undefined} onClick={()=>go(i)}><Icon size={21}/>{name}</button>)}</nav></div>
}
function openArchive(){return new Promise((resolve,reject)=>{const req=indexedDB.open("sc17.archive",1);req.onupgradeneeded=()=>req.result.createObjectStore("files",{keyPath:"id"});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function Library({contestId,apply}){
 const [items,setItems]=useState([]),[error,setError]=useState("");
 async function run(mode,action){const db=await openArchive();try{await new Promise((ok,fail)=>{const tx=db.transaction("files",mode);action(tx.objectStore("files"));tx.oncomplete=ok;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error)})}finally{db.close()}}
 async function refresh(){let rows=[];await run("readonly",s=>{const r=s.getAll();r.onsuccess=()=>{rows=r.result.filter(x=>(x.contestId||"sc17")===contestId)}});setItems(await groupConvertedFiles(rows,"赛事源文件","我的作品",row=>row.file.name,row=>row.file))}
 React.useEffect(()=>{refresh().catch(()=>setError("当前浏览器无法读取本机文件库。"))},[]);
 async function change(action){try{await run("readwrite",action);await refresh();setError("")}catch{setError("文件保存失败，请检查浏览器存储空间或权限。")}}
 return <>{["赛事源文件","我的作品"].map((group,i)=><Section key={group} title={i?"我的产出":"源文件"}><label className="upload">{i?<NotebookPen size={18}/>:<Files size={18}/>}选择文件<input type="file" multiple className="sr-only" onChange={e=>{const files=Array.from(e.target.files);e.target.value="";change(s=>files.forEach(file=>s.put({id:crypto.randomUUID(),contestId,group,file})))}}/></label>{!items.some(x=>x.group===group)&&<p className="empty-files">暂无文件</p>}{items.filter(x=>x.group===group).map(x=><div className="row file-library-row" key={x.id}><FilePreview name={x.file.name} read={()=>x.file}><FileLabel name={x.file.name} size={x.file.size} date={x.file.lastModified}/></FilePreview>{apply&&<SavedRules name={x.file.name} read={()=>x.file} apply={doc=>apply(items.find(item=>item.group==="赛事源文件"&&item.file.name===doc.source)?.id||x.id,doc)}/>} {i===0&&!x.file.name.endsWith(".解析.json")&&<ParseSource sourceId={x.id} historyDocs={()=>readRules({id:contestId})} initialResult={x.parseResult} persistResult={value=>run("readwrite",s=>{const request=s.get(x.id);request.onsuccess=()=>{if(request.result)s.put({...request.result,parseResult:value})}})} apply={apply?(doc=>apply(x.id,doc)):null} name={x.file.name} read={()=>x.file} save={async file=>{await run("readwrite",s=>s.put({id:crypto.randomUUID(),contestId,group:"赛事源文件",file}));await refresh()}}/>}<DeleteFile name={x.file.name} onDelete={async()=>{await run("readwrite",s=>s.delete(x.id));await refresh()}}/></div>)}</Section>)}{error&&<p role="alert">{error}</p>}</>
}
createRoot(document.getElementById("root")).render(<SessionBoundary>{user=><App key={user?.id||"guest"} user={user}/>}</SessionBoundary>);

















