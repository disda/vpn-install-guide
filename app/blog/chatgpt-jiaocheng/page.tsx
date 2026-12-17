import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title:
    "ChatGPT 完全使用教程（2026 年 12 月版）：注册、手机端、电脑端、模型选择与套餐对比 · 连接指南",
  description:
    "从注册账号、iOS/安卓手机端安装、Windows/Mac 电脑端，到模型怎么选、Free/Go/Plus/Pro 套餐怎么对比、订阅怎么开通避坑，一篇万字长文讲透 ChatGPT。内容按 2026 年 12 月官方页面核对。",
  alternates: { canonical: "/blog/chatgpt-jiaocheng" },
  openGraph: {
    type: "article",
    url: "/blog/chatgpt-jiaocheng",
    siteName: "连接指南",
    locale: "zh_CN",
    images: ["/blog/chatgpt/desktop-home.jpg"],
  },
  twitter: { card: "summary_large_image", images: ["/blog/chatgpt/desktop-home.jpg"] },
};

type Block =
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "img"; src: string; alt: string; caption?: string; phone?: boolean }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "quote"; text: string }
  | { t: "hr" };

// 行内格式：**加粗** 与 [文字](链接)
function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      parts.push(<strong key={key++}>{m[1]}</strong>);
    } else {
      parts.push(
        <a key={key++} href={m[3]} target="_blank" rel="noopener noreferrer">
          {m[2]}
        </a>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const blocks: Block[] = [
  {
    t: "p",
    text: "这篇是写给国内用户的 ChatGPT 全流程教程：**怎么注册、手机端怎么装、电脑端怎么装、模型怎么选、套餐怎么对比、订阅怎么开通不踩坑**，全部放在一篇里。内容在 **2026 年 12 月 18 日**按 OpenAI 官方定价页、帮助中心和各应用商店页面逐项核对过，价格和模型名都是当前口径。ChatGPT 更新非常快，半年前的教程很多已经对不上（比如现在多了 8 美元的 Go 套餐、Pro 分成了三档、GPTs 已经退役），看的时候请留意文末的时效说明。",
  },
  {
    t: "quote",
    text: "先说结论：2026 年的 ChatGPT 门槛已经大幅降低。注册一般不再要求手机号，免费档的日常文本聊天不限量，先用免费版完全够上手；等你确认自己天天用、且撞上免费档的工具额度，再考虑 Plus，别一上来就花钱。",
  },
  { t: "h2", text: "一、ChatGPT 是什么，能干什么" },
  {
    t: "p",
    text: "ChatGPT 是 OpenAI 的 AI 助手产品，网页版在 [chatgpt.com](https://chatgpt.com)，同时有 iOS、安卓、Windows、macOS 客户端，四个端同一个账号、聊天记录和订阅权益自动同步。它已经不是 2023 年那个只能打字聊天的框了，现在一个对话框里能完成的事情包括：",
  },
  {
    t: "ul",
    items: [
      "**问答与写作**：解释概念、写邮件、写周报、改文案、翻译、头脑风暴，中文理解和生成都已经很成熟。",
      "**联网搜索**：回答时自动查最新信息并给出处，免费用户也能用，未登录状态也能搜。",
      "**看图与文件**：上传照片、截图、PDF、Excel、Word，让它识别、总结、提取表格、做数据分析并画图。",
      "**生成与修改图片**：一句话画图，也能上传自己的照片改图（比如换职业照背景、换装、扩图）。",
      "**语音对话**：实时语音聊天，能打断、能看摄像头和屏幕，练口语、开车时问事情都方便。",
      "**深度研究（Deep Research）**：给一个课题，它自己联网查几十个来源，产出一份带引用的研究报告。",
      "**Agent 模式**：让它操作云端浏览器替你查资料、填表单、做多步骤任务（付费功能）。",
      "**Projects 与记忆**：把同一件事的对话和文件归到一个项目里；开启记忆后它会记住你的偏好，后续回答自动带上。",
      "**写代码**：解释报错、写脚本、改代码、做代码审查，桌面端还整合了 Codex 编程工具。",
    ],
  },
  {
    t: "p",
    text: "理解它的正确方式是：**它是一个会查资料、会看文件、会画图、能语音的通用助手**，而不是搜索引擎的替代品。搜索引擎给你链接自己筛，ChatGPT 直接给你整理好的答案，但代价是它偶尔会一本正经地编造（幻觉），重要数字、日期、引用一定要二次核对——这一点后面还会专门说。",
  },
  {
    t: "img",
    src: "/blog/chatgpt/phone-chat.jpg",
    alt: "ChatGPT 手机端问答界面",
    caption: "ChatGPT 手机端：打字提问、即时回答（官方应用商店截图）",
    phone: true,
  },
  { t: "h2", text: "二、注册账号：现在其实很简单" },
  { t: "h3", text: "1. 注册前准备" },
  {
    t: "p",
    text: "国内用户注册 ChatGPT 需要两样东西：**能访问 chatgpt.com 的网络环境**，和**一个邮箱**。中国大陆不在 OpenAI 的官方支持地区名单里，从不支持地区直接访问会被拦，所以全程要挂着代理，节点选美国、日本、新加坡、台湾这类支持地区。香港节点经常报 unsupported_country（不支持的国家/地区），遇到这个报错先换节点，别怀疑账号。",
  },
  {
    t: "p",
    text: "邮箱方面，Gmail、Outlook 最稳；实测 QQ 邮箱、163 邮箱也能收到验证码（注意看垃圾箱）。不建议为了注册新开一个 Google 账号——新 Google 号本身容易触发风控被封，反而给自己添堵。用你长期在用的邮箱，账号才稳。",
  },
  { t: "h3", text: "2. 注册步骤（约 2 分钟）" },
  {
    t: "ol",
    items: [
      "挂好代理，浏览器打开 [chatgpt.com](https://chatgpt.com)，点 **Sign up for free（免费注册）**。",
      "选择注册方式：邮箱 + 密码，或者用 Google、Microsoft、Apple 账号一键登录。",
      "邮箱注册的，查收一封 6 位数字验证码（发件人是 noreply@tm.openai.com 附近的官方地址），填回去。",
      "填名字和年龄（出生日期），提交。",
      "进入聊天界面，注册完成。免费、不用绑卡、不用手机号。",
    ],
  },
  {
    t: "p",
    text: "几个容易卡住的点：收不到验证码先翻垃圾箱、把 noreply@openai.com 加白名单，只用最新一封的验证码；提示 This user already exists，说明这个邮箱以前注册过一半，直接去登录页登录即可；**注册时用什么方式，之后就一直用什么方式登录**，中途换登录方式容易报 Wrong authentication method，还可能莫名其妙建出第二个账号、第二份订阅。",
  },
  { t: "h3", text: "3. 还需要手机号验证吗" },
  {
    t: "p",
    text: "这是和两三年前最大的区别：**现在创建 OpenAI 账号、日常使用 ChatGPT，一般不再要求手机号验证**，邮箱或第三方登录就能用。+86 手机号不在服务范围内，本来也用不了，不用纠结。",
  },
  {
    t: "p",
    text: "**一个实操技巧**：免费账号第一次登录桌面客户端时，有时会弹出短信验证码要求，先不要着急去找接码。先在网页版把账号升级成 Plus，再回来登录客户端，**大概率就不再要求验证码了**——付费账号的风控等级更低，这是很多国内用户实测有效的路子。反正打算长期用的话，先充 Plus 再装客户端，能省掉手机号这道坎；只想免费试用的，就先用网页版，避开客户端登录验证。",
  },
  {
    t: "p",
    text: "只有两个场景会强制要手机号：一是在桌面端使用 Codex 编程工具（或用 ChatGPT 账号登录 Codex CLI），二是去 platform.openai.com 生成第一个 API Key。验证码只能短信（少数国家可 WhatsApp），不支持座机、VoIP、Google Voice 这类虚拟号，同一个手机号最多用于 3 次验证。如果你以后打算用 Codex，要提前想好手机号方案；只聊天、写作、画图，完全不用管这件事。",
  },
  { t: "h3", text: "4. 账号安全：三条铁律" },
  {
    t: "ul",
    items: [
      "**不要买成品号、共享号、接码号**。这类号来路不明、随时被回收或封禁，你的聊天记录和订阅都绑在上面，号没了全没了。账号先稳，订阅才稳。",
      "**开启双重验证（MFA）**：设置里绑定身份验证器 App（Google Authenticator、微软 Authenticator 等）。短信 MFA 需要支持地区的号码，国内用户用验证器 App 就好。",
      "**密码和登录凭证不外借**。后面讲代充时会说到 Session（登录凭证串）的问题——它等同于你的登录状态，交给谁，谁就能进你的账号。",
    ],
  },
  {
    t: "p",
    text: "另外提醒一句：搜索「ChatGPT 注册」时排在前面的广告和仿冒站很多，有的收费帮你「注册」。官方注册本身免费，认准域名 chatgpt.com，别在任何第三方网站输入你的账号密码。",
  },
  { t: "hr" },
  { t: "h2", text: "三、手机端：iOS 与安卓安装" },
  { t: "h3", text: "1. iPhone / iPad（iOS）" },
  {
    t: "p",
    text: "ChatGPT 官方 App 没有在中国大陆 App Store 上架，国区搜出来的前几名几乎全是收费套壳应用，千万别下。正确做法是用一个**美区（或日区、新加坡区）Apple ID** 登录 App Store 下载：",
  },
  {
    t: "ol",
    items: [
      "准备一个外区 Apple ID。自己注册最稳（注册时地区选美国，付款方式选「无」即可免费下载）；买的共享 ID 风险见下条。",
      "打开 App Store，点右上角头像，拉到最底部退出当前账号，登录外区 ID。**只在 App Store 里切账号**。",
      "搜索 ChatGPT，认准开发者 **OpenAI OpCo, LLC**、免费获取。官方 App ID 是 6448311069。",
      "下载完切回自己的国区账号，App 照常使用，之后更新时再切外区账号更新即可。",
    ],
  },
  {
    t: "quote",
    text: "重要警告：绝对不要在「设置 → iCloud」里登录陌生人的共享 Apple ID。那等于把手机交给对方，对方可以远程开启丢失模式把你的手机锁成砖。切账号只在 App Store 里面切，这是底线。",
  },
  {
    t: "p",
    text: "系统要求：iPhone 需要 iOS 18.0 或更高，iPad 需要 iPadOS 18.0 或更高。老系统升不上去的，可以直接用手机浏览器开 chatgpt.com，功能基本一致。App 内购订阅走对应区的支付（美区礼品卡或外币卡），价格还有汇率溢价；更划算的做法是 App 只负责登录使用，会员从网页端开通，权益自动同步到手机。",
  },
  { t: "h3", text: "2. 安卓（Android）" },
  {
    t: "p",
    text: "安卓官方渠道只有 Google Play，包名 **com.openai.chatgpt**，发布者 OpenAI。能用 Google Play 的手机（有完整谷歌框架）直接在 Play 商店下载，这是唯一推荐路径。官方没公布最低安卓版本，以 Play 商店对你设备的兼容性提示为准。",
  },
  {
    t: "p",
    text: "国产 ROM 没谷歌框架、或 Play Integrity 校验不过的，侧载 APK 也常常卡在登录一步报 Something went wrong，折腾半天还不如**用浏览器打开 chatgpt.com，添加到主屏幕**，图标和全屏体验跟 App 差不多，功能一个不少。网上所谓「国内直连破解版」「免登录 Plus 版」APK，极可能植入木马窃取你的登录 Cookie，绝对不要装——你的账号和订阅比省的那点事值钱得多。",
  },
  { t: "h3", text: "3. 手机端常用操作" },
  {
    t: "ul",
    items: [
      "**打字提问**：底部输入框直接问；点「+」可以拍照、选相册图片、上传文件，还能选 Think harder（深度思考）等模式。",
      "**语音对话**：点输入框右侧的语音图标进入实时语音模式，可以打断它、让它看摄像头画面，练英语口语、做饭时查菜谱都很顺手。",
      "**拍照提问**：菜单、路牌、题目、报错截图，拍下来发过去让它翻译或讲解，是手机端最高频的用法之一。",
      "**改中文界面**：侧边栏点头像 → App → Language，选简体中文；网页版在 Settings → General → Language。",
    ],
  },
  {
    t: "img",
    src: "/blog/chatgpt/phone-translate.jpg",
    alt: "ChatGPT 拍照翻译菜单",
    caption: "拍照翻译：拍下外文菜单，直接得到翻译和价格整理（官方应用商店截图）",
    phone: true,
  },
  {
    t: "img",
    src: "/blog/chatgpt/phone-voice.jpg",
    alt: "ChatGPT 手机端语音对话界面",
    caption: "语音模式：实时对话，可以随时打断（官方应用商店截图）",
    phone: true,
  },
  { t: "hr" },
  { t: "h2", text: "四、电脑端：网页版与桌面客户端" },
  { t: "h3", text: "1. 网页版：最省事的入口" },
  {
    t: "p",
    text: "电脑上最简单的用法就是浏览器打开 [chatgpt.com](https://chatgpt.com)。支持地区内甚至不用注册就能先试用（部分网络环境会要求先登录），联网搜索、上传文件、画图这些功能网页版全有。只聊天、写作的话，收藏一个书签就够了，不必装客户端。",
  },
  { t: "h3", text: "2. Windows 客户端" },
  {
    t: "p",
    text: "Windows 版有两条官方渠道。**首选微软商店**：商店里搜 ChatGPT，认准 OpenAI 发布、名字就叫 ChatGPT 的那个（商店 ID 9PLM9XGG6VKS），这是整合了 Chat、Work、Codex 的新版。注意商店里还有一个 **ChatGPT Classic，那是旧版**，别装错。懂命令行的可以用 winget：`winget install --id 9PLM9XGG6VKS -s msstore`。也可以从官方下载页 [chatgpt.com/download](https://chatgpt.com/download) 进入。系统要求 Windows 10 x64 或 arm64、版本 17763.0 或更高。",
  },
  {
    t: "p",
    text: "**国内用户**：我查了微软商店的目录数据，新版 ChatGPT 在中国区市场是开放安装的，不用改地区；被锁区的是旧版 Classic（中国区只有查看权限、装不了）。所以如果你在商店里看到「此应用尚未在你所在区域提供」，大概率是点进了 Classic，退出来选新版即可。万一商店本身抽风，也可以像装 Muse 那样把「设置 → 时间和语言 → 语言和区域 → 国家/地区」临时改成美国再装，装完改回中国。",
  },
  {
    t: "p",
    text: "**第二条渠道：官网直下安装包。**OpenAI 官方提供了 MSIX 安装包直链，不经过商店：[ChatGPT-x64.msix](https://persistent.oaistatic.com/codex-app-prod/ChatGPT-x64.msix)（Intel/AMD 电脑，约 740MB）、[ChatGPT-arm64.msix](https://persistent.oaistatic.com/codex-app-prod/ChatGPT-arm64.msix)（骁龙等 ARM 笔记本）。下载后双击即可安装，装好后会自动检查更新。商店被公司组策略禁用、LTSC 精简系统、或商店组件损坏时，用这条路；双击装不上时，配合官方离线许可证 [ChatGPT-License.xml](https://persistent.oaistatic.com/codex-app-prod/ChatGPT-License.xml) 用管理员 PowerShell 执行 Add-AppxProvisionedPackage 离线部署。注意只认 persistent.oaistatic.com 这个官方域名，第三方下载站的「ChatGPT 安装包」不要碰，仿冒包一直都有。装好后登录会跳回浏览器选账号，选完自动回到客户端。",
  },
  { t: "h3", text: "3. macOS 客户端" },
  {
    t: "p",
    text: "Mac 版从 [chatgpt.com/download](https://chatgpt.com/download) 下载，安装器会自动选 Apple Silicon 或 Intel 版本。系统要求 macOS 14 或更高。2026 年 7 月起的新版桌面应用把 Chat、Work、Codex 整合在了一起，旧版改名叫 ChatGPT Classic；新装直接装新版即可。",
  },
  {
    t: "img",
    src: "/blog/chatgpt/desktop-home.jpg",
    alt: "ChatGPT Windows 客户端主界面",
    caption: "Windows 客户端主界面：画图、总结、头脑风暴、看图等快捷入口（微软商店官方截图）",
  },
  {
    t: "p",
    text: "桌面客户端相比网页版的优势主要是：全局快捷键随手呼出小窗、拖文件进去直接问、截图提问、和本地应用配合（比如对着代码编辑器问代码）。四个端的账号、历史记录、订阅权益完全同步，在手机上充的会员电脑上直接能用，不用重复付费。",
  },
  {
    t: "p",
    text: "新版桌面端里有三个标签页，简单分工是：**Chat** 日常聊天，**Work** 面向办公长任务（处理文档、做幻灯片、跨应用操作文件），**Codex** 是编程工具（读代码库、改代码、跑任务，GPT-6.3 Astra 就在这里）。Plus 及以上套餐包含 Work 和 Codex 的额度，和 ChatGPT 共用同一个额度池；第一次用 Codex 可能被要求手机号验证，前面注册一节讲过应对办法。只聊天的话不用管后两个标签页。",
  },
  {
    t: "img",
    src: "/blog/chatgpt/desktop-code.jpg",
    alt: "ChatGPT 桌面端配合代码编辑器写代码",
    caption: "桌面端配合编辑器改代码：小窗悬浮，不用切来切去（微软商店官方截图）",
  },
  {
    t: "img",
    src: "/blog/chatgpt/desktop-upload.jpg",
    alt: "ChatGPT 桌面端上传菜单",
    caption: "桌面端点回形针：截图、拍照、上传本地文件三选一（微软商店官方截图）",
  },
  { t: "hr" },
  { t: "h2", text: "五、核心功能怎么用" },
  { t: "h3", text: "1. 提问技巧：四要素就够了" },
  {
    t: "p",
    text: "新手和老手用 ChatGPT 的差距，八成在提问方式。一条好指令通常包含四要素：**背景**（你是谁、什么场景）、**任务**（要它做什么）、**格式**（输出成表格、清单、邮件还是代码）、**限制**（字数、语气、不要什么）。比如不要问「帮我写个周报」，而是「我是做电商运营的，本周做了大促复盘和新品上架两件事，帮我写一份 300 字左右的周报，分成工作进展、数据结果、下周计划三段，语气正式」。",
  },
  {
    t: "p",
    text: "另外三个习惯很有用：一是**追问和纠偏**，第一版不满意就直接说哪里不对让它改，而不是重开对话；二是**给例子**，想要什么风格就贴一段范文让它照着写；三是**让它先问你**，复杂任务可以说「动手前先问我 3 个澄清问题」，能少走很多弯路。想系统学提示词，GitHub 上有几个口碑很好的免费资源：[prompts.chat](https://github.com/f/prompts.chat)（全球最大的提示词库）、[AiShort](https://github.com/rockbenben/ChatGPT-Shortcut)（可搜索的中文提示词库）、[wonderful-prompts](https://github.com/langgptai/wonderful-prompts)（中文精选，按场景分类）、[LangGPT](https://github.com/langgptai/LangGPT)（结构化提示词方法论）。",
  },
  { t: "h3", text: "2. 联网搜索" },
  {
    t: "p",
    text: "问时事、价格、最新版本这类问题时，它会自动联网搜索并在回答里标注来源，点开就能核对。免费、付费、甚至未登录状态都能用。技巧是把时间范围说清楚，比如「查一下 2026 年 12 月的最新消息」，并要求「给出处链接」。注意它搜到的网页也可能有错，涉及钱和决策的信息，自己点开来源看一眼。",
  },
  { t: "h3", text: "3. 文件、图片与数据分析" },
  {
    t: "p",
    text: "点输入框的「+」或回形针，可以上传图片、PDF、Word、Excel、PPT 等文件。图片单张上限 20MB，支持 PNG、JPEG、非动画 GIF。典型用法：合同 PDF 扔进去问风险条款，Excel 扔进去让它统计并画图表，报错截图扔进去问原因，长文章扔进去要摘要。免费档上传额度有限，付费档额度大得多、上下文也更长（能一次读更厚的文档）。",
  },
  { t: "h3", text: "4. 图片生成与改图" },
  {
    t: "p",
    text: "直接描述画面就能生成图片，免费档每天有少量额度，付费档更多、质量也更稳。改图是现在很火的用法：上传自己的照片说「换成职业证件照背景」「把衣服换成西装」「去掉路人」，它会在保留人物长相的基础上修改。写提示词时把主体、风格、构图、光线说具体，出图质量差很多；不满意就让它「在上一张基础上改某处」，比重新抽卡更可控。",
  },
  {
    t: "img",
    src: "/blog/chatgpt/phone-image.jpg",
    alt: "ChatGPT 手机端生成图片",
    caption: "一句话生成图片，还能接着对话修改（官方应用商店截图）",
    phone: true,
  },
  {
    t: "img",
    src: "/blog/chatgpt/phone-edit.jpg",
    alt: "ChatGPT 上传照片改职业照",
    caption: "上传生活照，一句话改成职业照（官方应用商店截图）",
    phone: true,
  },
  { t: "h3", text: "5. 语音模式" },
  {
    t: "p",
    text: "实时语音是现在体验差距最大的功能之一：说话自然、能打断、延迟低，还能开摄像头让它看你周围的东西。免费档有少量额度，Go 套餐每天约 3 小时，Plus 和 Pro 额度更宽。练英语口语可以让它扮演面试官或陪练并纠正发音；开车、做饭时用语音问事情也比打字安全方便。",
  },
  {
    t: "img",
    src: "/blog/chatgpt/desktop-voice.jpg",
    alt: "ChatGPT Windows 客户端语音模式",
    caption: "Windows 客户端的语音模式窗口（微软商店官方截图）",
  },
  { t: "h3", text: "6. Projects、记忆与自定义指令" },
  {
    t: "ul",
    items: [
      "**Projects（项目）**：把同一件事的多个对话和文件归到一起，共享上下文。适合长期跟进的工作、论文、装修、备考这类多会话任务。免费用户也能用，付费档额度更大。",
      "**记忆（Memory）**：开启后它会记住你的偏好和背景（比如职业、常用格式、家人名字），后续回答自动个性化。在 Settings → Personalization → Memory 里可以查看和删除。不想被记住的敏感信息，别在对话里说。",
      "**自定义指令**：一次设定「你是谁、希望它怎么回答」，之后每个对话自动生效。免费和 Go 上限 1500 字符，付费档 5000 字符。把职业背景、输出偏好（比如「先给结论、少用套话」）写进去，体验立刻不一样。",
    ],
  },
  { t: "h3", text: "7. Deep Research 与 Agent" },
  {
    t: "p",
    text: "**Deep Research（深度研究）**适合做调研：给它一个课题（比如「对比三款扫地机器人的参数和口碑」），它会自己联网查大量来源，几分钟后产出一份结构化的研究报告并附引用。免费档有少量额度，Plus 扩展，Pro 最高。现在官方不再公布固定的每月次数，额度并入共享额度池，以账号内显示为准。",
  },
  {
    t: "p",
    text: "**Agent 模式**（原 Operator 已并入）能操作云端浏览器替你完成多步骤任务，比如查机票比价、填表单、整理网页信息。仅付费计划可用，官方口径 Plus 每月 40 条、Pro 每月 400 条。涉及登录和付款的步骤它会停下来让你确认，别把账号密码直接发给它。",
  },
  { t: "h3", text: "8. 两个正在变化的功能：GPTs 与 Canvas" },
  {
    t: "p",
    text: "老教程里常提的 **Custom GPTs（自定义 GPT）正在退役**：标准退役时间是 2026 年 12 月 11 日，个人账号已经不能新建或发布 GPT，旧 GPT 到期后不可用（历史聊天还在），替代方向是 Plugins。所以现在别再照着旧教程去「创建自己的 GPT」了。**Canvas** 也在被聊天内的写作块、代码块逐步替代，是否可见取决于模型和套餐，写长文、改代码直接在对话里让它输出即可，效果一样。",
  },
  {
    t: "img",
    src: "/blog/chatgpt/phone-write.jpg",
    alt: "ChatGPT 手机端写邮件",
    caption: "写作块：让它根据上下文直接起草邮件（官方应用商店截图）",
    phone: true,
  },
  { t: "hr" },
  { t: "h2", text: "六、模型选择：什么时候用哪个" },
  {
    t: "p",
    text: "2026 年 12 月的 ChatGPT 模型体系已经换代：主力是 **GPT-6 家族**，同时保留 GPT-5.6 系列。普通用户在聊天界面里实际会碰到的主要是下面这几个（以官方帮助中心 2026 年 12 月的模型说明为准）：",
  },
  {
    t: "table",
    head: ["界面名称", "定位", "谁能用"],
    rows: [
      ["GPT-5.6 Luna", "免费档默认模型，日常问答、写作够用，可选 Think 让它想久一点", "Free、Go"],
      ["GPT-6 Sol", "付费主力模型，可调思考强度（Instant 到 Extra High）", "Plus 及以上"],
      ["GPT-6.2 Sol", "对话型，适合详细指令和联网搜索", "Plus 及以上"],
      ["GPT-5.6 Sol", "复杂任务：代码审查、研究分析", "Plus 及以上"],
      ["GPT-6 Pro", "最强档，处理高要求、长耗时任务（由 GPT-6 Astra 驱动）", "Pro / 高级席位"],
      ["GPT-6.3 Astra", "不在普通 Chat 选择器里，位于 Work / Codex 标签页，面向复杂编程与专业长任务", "Plus 及以上（Work/Codex）"],
    ],
  },
  {
    t: "p",
    text: "**GPT-6.3 Astra 单独说一下**，因为很多人找不到它：它不在普通 Chat 的模型选择器里，而在桌面端/网页端的 **Work 或 Codex 标签页**中。Plus 用户在 Work 的 Default 滑杆里能看到它（Light / Medium 思考档），在 Codex 里按名字选中后 Plus/Pro 可以开到 Max 档，Pro 还有 Ultra 档（多 Agent 并行）。官方对它的定位是复杂编程和专业工作，比如跨服务追踪 bug、把源文档做成幻灯片。只聊天的话用不到它，写代码、跑长任务时它才是主力。",
  },
  {
    t: "p",
    text: "有个口径冲突先说明：官方定价页把免费档写成「GPT-6 不限量文本聊天」，但帮助中心明确写免费和 Go 的默认模型是 GPT-5.6 Luna。实际以你账号里模型选择器显示的为准，不要被营销页的概括说法误导。",
  },
  { t: "h3", text: "1. 选型原则：快慢分工" },
  {
    t: "p",
    text: "现在选模型的核心不是记名字，而是**快慢分工**。日常快问、闲聊、简单改写，用默认的 Instant（即时）模式，秒回；正确性重要的事——数学题、逻辑推理、复杂代码、重要决策分析——手动切到 Think / 更高思考强度，接受等几十秒到几分钟。实测差距很明显：自动模式几秒答错的视觉推理题，切到深度思考花两分钟能答对。免费用户在桌面端点 Think、移动端在「+」菜单选 Think harder，同样能让免费模型想得更久。",
  },
  {
    t: "table",
    head: ["场景", "推荐选择", "说明"],
    rows: [
      ["日常问答、翻译、改写", "默认模型 Instant", "不限量、不占额度，放心用"],
      ["写长文、做方案", "GPT-6 Sol（Plus）", "结构和文笔明显好于免费档"],
      ["数学、逻辑、复杂推理", "Think / 高思考强度", "慢但准，重要问题别用快答"],
      ["写代码、查 bug", "GPT-5.6 Sol，或 Codex 里的 GPT-6.3 Astra", "代码审查和跨文件任务更稳"],
      ["查最新信息", "联网搜索 + GPT-6.2 Sol", "要求给出处，自己点开核对"],
      ["深度调研报告", "Deep Research", "自动查多来源产出带引用报告"],
      ["最难的长任务", "GPT-6 Pro（Pro 套餐）", "额度有限，留给真正值钱的问题"],
    ],
  },
  { t: "h3", text: "2. 上下文长度：能一次读多厚的资料" },
  {
    t: "p",
    text: "上下文决定它一次能「记住」多少对话和文件内容。官方按套餐公布的产品内上下文如下（总窗口包含系统指令、记忆等占用，实际可输入的比这个小）：",
  },
  {
    t: "table",
    head: ["套餐", "即时模式上下文", "思考模式上下文"],
    rows: [
      ["Free", "27K tokens（约 12 页文本）", "不固定"],
      ["Go / Plus", "54K tokens（约 40 页文本）", "256K tokens（约 320 页文本）"],
      ["Pro", "128K tokens（约 250 页文本）", "400K tokens（约 680 页文本）"],
    ],
  },
  {
    t: "p",
    text: "注意别把 API 的参数套到网页版上：API 里 GPT-6 系列是 105 万 tokens 上下文，那是给开发者按量付费的接口，和 ChatGPT 订阅是两套东西，后面 FAQ 会再讲。",
  },
  { t: "h3", text: "3. 额度机制：2026 年 12 月的新规则" },
  {
    t: "p",
    text: "这是最容易被旧教程误导的地方。以前 Plus 是「每 3 小时多少条」的固定条数，现在已经改成**共享额度池**：",
  },
  {
    t: "ul",
    items: [
      "**Instant 文本聊天不限量**，联网搜索、问上传的文件、用 Python 分析也不扣额度（受滥用防护约束，正常使用碰不到）。",
      "**扣额度的**是：高思考强度、先进模型、语音、图片生成，以及桌面端 Work、Codex 等活动。ChatGPT 和 Codex 共用同一个额度池。",
      "**Plus** 同时受 **5 小时**和**每周**两个周期限制，两个都得有剩余；**Pro 三档只有每周限制**，没有 5 小时卡点。",
      "官方不再公布「固定多少条」，额度按 token 和任务消耗算。在 **Settings → Usage** 可以看剩余额度和重置时间——很多用户找不到这个入口，撞墙了才发现，记得提前看。",
    ],
  },
  {
    t: "p",
    text: "实际使用建议：日常问题都用 Instant，额度留给深度思考、画图、语音和研究。这样 Plus 的额度对绝大多数人是够用的；如果你天天跑 Codex 写代码又高强度用 ChatGPT，两边抢一个池子，才需要考虑 Pro。",
  },
  { t: "hr" },
  { t: "h2", text: "七、套餐对比：Free / Go / Plus / Pro 怎么选" },
  {
    t: "p",
    text: "2026 年 12 月的个人套餐一共四档（Pro 内部再分三档），官方美元价如下。团队用的 Business 和企业版 Enterprise 在表后单独说。",
  },
  {
    t: "table",
    head: ["", "Free", "Go", "Plus", "Pro"],
    rows: [
      ["价格", "$0", "$8/月", "$20/月", "$100 / $200 / $500/月"],
      ["主力模型", "GPT-5.6 Luna", "GPT-5.6 Luna", "GPT-6 Sol / 6.2 Sol，Work/Codex 里有 6.3 Astra", "GPT-6 Pro 等最强档"],
      ["文本聊天", "不限量", "不限量", "Instant 不限量", "Instant 不限量"],
      ["额度限制", "工具单独限额", "工具额度更多", "5 小时 + 每周共享额度", "仅每周额度"],
      ["图片生成", "少量", "更多", "更多、更准", "更快、最多"],
      ["语音", "少量", "约 3 小时/天", "扩展额度", "扩展额度（计入周额度）"],
      ["Deep Research", "少量", "少量", "扩展", "最高"],
      ["Agent", "无", "无", "40 条/月", "400 条/月"],
      ["Projects / 记忆", "有限", "可用、更长", "扩展", "最大"],
      ["广告", "部分国家有", "可能有", "无", "无"],
      ["附赠 API 额度", "无", "无", "无", "每月等额（$100/$200/$500）"],
    ],
  },
  { t: "h3", text: "1. Free 免费档：先从这里开始" },
  {
    t: "p",
    text: "免费档现在相当能打：日常文本聊天不限量，能联网搜索、上传图片和文件、分析数据、生成图片、语音对话，只是工具类额度有限，记忆和上下文较短，Library 存储 512MB，部分国家会看到广告。对轻度用户——每天问几个问题、偶尔翻译改写——免费档完全够用，不用有任何付费焦虑。",
  },
  { t: "h3", text: "2. Go（$8/月）：工具额度加强版" },
  {
    t: "p",
    text: "Go 是新推出的低价档，定位是「免费档的工具额度不够用、但又不想上 Plus」的人：上传、画图、语音额度都比免费多，记忆更长，能用 Projects、Tasks、Library，语音每天约 3 小时。但注意它的模型还是 GPT-5.6 Luna，没有 Plus 的 GPT-6 系列和高级推理，也可能带广告。如果你主要缺的是画图和语音额度，Go 性价比不错；如果你缺的是回答质量，直接看 Plus。",
  },
  { t: "h3", text: "3. Plus（$20/月）：绝大多数人的终点" },
  {
    t: "p",
    text: "Plus 是主力付费档：GPT-6 系列模型、高级推理、扩展版 Deep Research、Agent 每月 40 条、更大的 Projects 和记忆、无广告，桌面和移动端 Codex 额度也更宽。额度是 5 小时 + 每周双窗口，但 Instant 聊天不限量且不扣额度，正常使用很难撞墙。**只要你把 ChatGPT 当生产力工具天天用，Plus 就是标准答案**，折合人民币约 140 元/月上下（按汇率浮动）。",
  },
  { t: "h3", text: "4. Pro（$100 / $200 / $500/月）：为额度买单" },
  {
    t: "p",
    text: "Pro 三档功能基本一致，区别在每周额度大小和附赠的 API 额度（每月送等额 API credits，当月过期、需激活）。共同点是：只有每周限制没有 5 小时卡点、能用最强的 GPT-6 Pro 模型、Deep Research 和记忆拉满、新功能抢先体验。$200 和 $500 档还带 Ultrafast 加速。适合全天高强度用 ChatGPT + Codex 的开发者和研究者；普通用户上 Pro 大概率是浪费，先从 Plus 用起，撞墙了再升。",
  },
  { t: "h3", text: "5. Business 与 Enterprise（团队/企业）" },
  {
    t: "p",
    text: "原来的 Team 已改名 **Business**，分 Standard（年付 $20/人/月、月付 $25）和 Premium（年付 $100/人/月、月付 $125）两种席位，最多 200 个付费席位，带集中计费、管理后台、SSO，默认不用业务数据训练。Standard 每月 15 条 Pro 模型消息，Premium 每周 50 条。**Enterprise** 是定制价格、联系销售，带 SCIM、数据驻留、SLA 等企业能力。个人用户不用看这两档；小团队想统一报销和管理，再考虑 Business。",
  },
  { t: "h3", text: "6. 一句话选购建议" },
  {
    t: "ul",
    items: [
      "偶尔问问题、翻译、改写 → **Free**，先用起来。",
      "天天画图、语音聊天，免费额度总不够 → **Go**。",
      "当生产力工具用，要好模型和深度研究 → **Plus**，这是大多数人的选择。",
      "全天高强度 + 写代码，Plus 额度天天撞墙 → **Pro $100** 起步，仍不够再升档。",
      "团队统一采购管理 → **Business**；大企业合规需求 → **Enterprise**。",
    ],
  },
  { t: "hr" },
  { t: "h2", text: "八、订阅怎么开通：渠道与避坑" },
  {
    t: "p",
    text: "国内用户开通 Plus 的难点不在价格，在支付：官网订阅需要支持地区的银行卡，国内卡基本过不了。常见渠道有三条，各有利弊：",
  },
  { t: "h3", text: "1. 美区 Apple ID + 礼品卡（iOS 内购）" },
  {
    t: "p",
    text: "用美区 Apple ID 登录 App Store，充值美区礼品卡后在 App 内订阅。优点是正规渠道、账号在自己手里；缺点是礼品卡有溢价、内购价可能高于官网价、续费要记得补卡。土耳其区等低价区曾经便宜很多，但政策一直在变，低价区订阅有被回收的风险，图便宜前先想清楚。注意：ChatGPT 官方礼品卡兑换目前只限美国，海外用户暂时用不了，别买错。",
  },
  { t: "h3", text: "2. 代充（国内最常见）" },
  {
    t: "p",
    text: "代充是国内用户最主流的方式：付款后把账号的 Session（登录凭证）提交给商家，商家用他们的支付渠道帮你开通，几分钟到账，不用交密码。2026 年 12 月的市场行情，Plus 代充大约 **129–169 元/月**（各商家、分区不同，菲区便宜、iOS 区贵），Go 约 69 元，Pro 三档从 759 元到 4290 元不等。价格随汇率和渠道浮动，以购买时商品页为准。",
  },
  {
    t: "p",
    text: "代充的坑主要三个，务必看清：",
  },
  {
    t: "ul",
    items: [
      "**低价黑卡**：明显低于汇率成本的价格（比如 Plus 卖 80 元），大概率是盗刷卡支付。卡主一拒付（chargeback），OpenAI 会回收订阅权益并可能永久封停账号。便宜几十块，搭上整个号，不值。",
      "**交账号密码**：要求你提供账号密码的商家不要用——异地批量登录加共用设备指纹，本身就是封号高风险行为。免账密、只用 Session 的相对规范，但要明白 Session 本身就是登录凭证，只在你确认无误的充值页面提交，充完去「设置 → 活动会话」把不认识的设备踢掉。",
      "**质保口径**：商家的「质保」通常只保订阅掉档（按剩余天数退或补），**封号和风控一般不保不退**。另外买来的成品号、黑充记录号、反代用途号，很多商家直接拒充。买之前把质保范围问清楚，留好聊天记录。",
    ],
  },
  { t: "h3", text: "3. 拼车 / 共享账号：不推荐" },
  {
    t: "p",
    text: "ChatGPT 个人套餐没有家庭组，所谓拼车基本是多人共享一个账号或共享席位。共享号意味着你的聊天记录别人能看、别人违规你跟着封、号主随时能改密码跑路。省下的钱和承担的风险完全不成比例，这条路不建议走。真想分摊成本，Business 席位是正规的团队方案。",
  },
  {
    t: "quote",
    text: "订阅渠道总结：能用美区礼品卡正规内购的优先正规渠道；走代充就选价格合理（接近汇率成本）、免账密、质保口径写清楚的商家，远离低价黑卡和成品号。账号是你自己的资产，订阅只是往资产里充权益，别本末倒置。",
  },
  { t: "hr" },
  { t: "h2", text: "九、常见问题 FAQ" },
  { t: "h3", text: "会不会封号？怎么降低风险" },
  {
    t: "p",
    text: "官方口径是：从不支持地区访问可能导致账号被封锁或暂停。实际风控主要盯异常行为，X 上翻车的案例高度集中在这几类：用**万人共享的免费/低价梯子**（同一个 IP 上挂着成百上千个账号，IP 早被滥用标记）、**频繁切换节点国家**（上午美国下午日本，系统判定账号被盗）、**多个账号在同一设备同一 IP 混登**（一个号出事关联一片）、买成品号/共享号、交账密给人批量登录、低价黑卡拒付。降低风险的做法：自己注册的号、固定用一个支持地区的节点别乱换、一个设备尽量只登自己的号、订阅走正规或价格合理的渠道、开启 MFA。正常使用被封的概率很低，封号的基本都是上面这几条占了两条以上。",
  },
  { t: "h3", text: "感觉变笨了（降智）是怎么回事" },
  {
    t: "p",
    text: "「降智」多数不是模型真变笨，而是三种情况：一是额度用完被自动切到小模型或 Instant 模式，回答自然变浅；二是对话太长上下文被压缩，细节丢了；三是问题本身没给够背景。排查顺序：先看 Settings → Usage 额度，再看当前选的模型和思考强度，长对话开新会话把关键信息重新喂一遍。重要任务手动切 Think，别指望自动模式。",
  },
  { t: "h3", text: "额度用完了，什么时候重置" },
  {
    t: "p",
    text: "Plus 是 5 小时和每周两个滚动窗口，Pro 只有每周窗口。重置时间和剩余量在 Settings → Usage 里看，官方不给固定条数。2026 年 12 月起 Chat、Work、Codex **共用一个额度池**，这是最近很多人喊「Plus 两三天就用完」的原因：白天 Codex 跑几个长任务，晚上聊天的高思考额度就见底了。Instant 文本聊天不限量且不扣额度，扣额度的是深度思考、先进模型、画图、语音、Work/Codex 任务。省额度的办法：日常问答用 Instant 或 Light 档，深度思考留给真需要的问题；Codex 档位别默认拉满，简单改代码 Medium 就够；长任务拆小了跑，失败重试最烧额度。撞墙了先切 Instant 继续聊，等窗口恢复，或者临时升一档 Pro 顶一个月。",
  },
  { t: "h3", text: "收不到验证码 / 验证器代码不对怎么办" },
  {
    t: "p",
    text: "分三种情况。**邮箱验证码收不到**：先翻垃圾箱和广告邮件文件夹，等两三分钟再点重发，短时间反复点「重新发送」会被限流、越点越收不到；QQ/163 邮箱偶尔拦截海外邮件，换 Gmail 注册更稳。**短信验证码收不到**：+86 本来就不在服务范围，收不到是正常的，前面注册一节讲过——先升 Plus 大概率免短信验证，或者先用网页版。**验证器（Authenticator）代码总提示错误**：多半是手机时间不准，把手机设为自动同步时间再试；代码 30 秒一换，卡在最后几秒输入也会失败，等新码出来再输。最重要的一条：开两步验证时官方给的**恢复代码一定要存好**（截图存相册不算，存密码管理器或打印），手机丢了、验证器没了，恢复代码是唯一自救手段，没有它只能走官方申诉，周期很长。",
  },
  { t: "h3", text: "打不开 / 提示地区不支持，怎么排查" },
  {
    t: "p",
    text: "按这个顺序查，五分钟能定位。**第一步，先判断是不是平台故障**：打开 status.openai.com 看服务状态，官方挂了的时候换什么节点都没用，等它恢复，别折腾自己的账号和设置。**第二步，查节点地区**：提示 unsupported_country 或「所在地区不支持」，是节点出口在不支持地区（香港节点最常见），换美、日、新加坡、台湾等支持地区节点。**第三步，查本地缓存**：网页一直转圈或白屏，开无痕窗口试，能打开就是缓存/Cookie 问题，清掉 chatgpt.com 的站点数据。**第四步，分清端的问题**：网页能用客户端登录不上，多半是客户端登录跳转被拦截，换默认浏览器再试，或先在网页版登录好再开客户端。四个都排除还打不开，基本是节点本身不通，换节点而不是换账号。",
  },
  { t: "h3", text: "怎么取消订阅、能退款吗" },
  {
    t: "p",
    text: "看你从哪充的：官网订阅的，在网页版 Settings → Billing 里取消，取消后用到当前周期结束； iOS 内购的，去 iPhone「设置 → 你的名字 → 订阅」里取消（在 ChatGPT 里取消不了 Apple 的订阅）；代充一般是一次性开通一个月、不自动续费，到期自然变回免费档，不用取消。退款方面官方口径比较严，已扣的订阅费通常不退，误扣或重复扣费可以联系官方客服申诉。所以开通前先想清楚用哪档，别冲动上 Pro 年付之类的。",
  },
  { t: "h3", text: "免费镜像站能用吗" },
  {
    t: "p",
    text: "不建议。镜像站稳定性差、随时跑路，你的对话内容和登录凭证都经过站长服务器，敏感信息等于裸奔。现在官方免费档已经够用、注册也不用手机号，镜像站存在的理由基本没了。真要用，绝不输入密码、证件、公司资料等敏感内容。",
  },
  { t: "h3", text: "API 和订阅有什么区别" },
  {
    t: "p",
    text: "订阅（Plus/Pro）是给人用的成品：网页、App、桌面端，固定月费。API 是给开发者把模型接进自己程序的接口，在 platform.openai.com 单独开通、按 token 量付费，生成第一个 Key 时要手机号验证。第三方客户端（Chatbox、NextChat、LobeChat、Cherry Studio 等）大多走 API，需要自备 Key 和余额，和你的 Plus 订阅互不相通——充了 Plus 不等于有 API 额度（Pro 附赠的 API credits 是例外）。",
  },
  { t: "h3", text: "回答能直接信吗" },
  {
    t: "p",
    text: "不能全信。它会编造不存在的论文、法条、数据，语气还特别肯定。原则：闲聊创作随便用；涉及数字、日期、引用、医疗法律财务的，必须核对来源。联网搜索的回答点开出处看原文；让它给数据时要求附来源链接。把它当一个能力很强但偶尔胡说的助理，重要结论自己把关。",
  },
  { t: "h3", text: "隐私方面要注意什么" },
  {
    t: "p",
    text: "设置里可以关掉「为所有人改善模型」（用你的对话训练），敏感资料不要发进对话，公司文件先确认内部规定。记忆功能记下的内容可以在设置里逐条删除。Business 和 Enterprise 默认不用业务数据训练，个人套餐需要自己去关。",
  },
  { t: "hr" },
  { t: "h2", text: "十、结尾与参考" },
  {
    t: "p",
    text: "回顾一下这篇的路线：**自己注册一个号（免费、不用手机号）→ 手机装官方 App 或浏览器添加到主屏幕 → 电脑用网页版或桌面客户端 → 日常 Instant、难题切 Think → 先用免费档，撞额度再上 Go 或 Plus，订阅远离低价黑卡和成品号**。照这个顺序走，基本不会踩坑。",
  },
  {
    t: "p",
    text: "ChatGPT 的模型和套餐还在快速迭代，这篇的模型名、价格、额度规则是 2026 年 12 月 18 日核对的版本。之后如果界面和本文对不上，优先以官方定价页和帮助中心为准。本文参考了 OpenAI 官方页面，以及 GitHub 上的中文整理仓库 [awesome-chatgpt-zh](https://github.com/EmbraceAGI/awesome-chatgpt-zh)（使用途径与客户端选型）和提示词资源库；文中界面截图来自苹果 App Store 与微软商店的官方应用页面。",
  },
  {
    t: "ul",
    items: [
      "官方定价页：[chatgpt.com/pricing](https://chatgpt.com/pricing)",
      "官方下载页：[chatgpt.com/download](https://chatgpt.com/download)",
      "官方帮助中心：[help.openai.com](https://help.openai.com)",
      "中文资源整理：[EmbraceAGI/awesome-chatgpt-zh](https://github.com/EmbraceAGI/awesome-chatgpt-zh)",
      "提示词库：[prompts.chat](https://github.com/f/prompts.chat)、[AiShort](https://github.com/rockbenben/ChatGPT-Shortcut)",
    ],
  },
];

function renderBlock(block: Block, index: number): ReactNode {
  switch (block.t) {
    case "h2":
      return <h2 key={index}>{block.text}</h2>;
    case "h3":
      return <h3 key={index}>{block.text}</h3>;
    case "p":
      return <p key={index}>{renderInline(block.text)}</p>;
    case "ul":
      return (
        <ul key={index}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={index}>
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "img":
      return (
        <figure key={index} className={block.phone ? "blog-phone" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt} loading="lazy" />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "table":
      return (
        <div key={index} className="blog-table-wrap">
          <table>
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i}>{renderInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{renderInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return (
        <blockquote key={index}>
          <p>{renderInline(block.text)}</p>
        </blockquote>
      );
    case "hr":
      return <hr key={index} />;
  }
}

export default function ChatgptJiaocheng() {
  return (
    <article className="blog-article">
      <h1>
        {
          "ChatGPT 完全使用教程（2026 年 12 月版）：注册、手机端、电脑端、模型选择与套餐对比"
        }
      </h1>
      <p className="blog-lead">
        从注册账号、iOS/安卓手机端安装、Windows/Mac
        电脑端，到模型怎么选、Free/Go/Plus/Pro
        套餐怎么对比、订阅怎么开通避坑，一篇万字长文讲透。内容按 2026 年 12
        月官方页面核对。
      </p>
      <time dateTime="2026-12-18">2026-12-18</time>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/chatgpt/desktop-home.jpg"
          alt="ChatGPT 桌面客户端主界面"
        />
        <figcaption>ChatGPT 桌面客户端（微软商店官方截图）</figcaption>
      </figure>
      {blocks.map(renderBlock)}
      <div className="blog-wechat">
        <p>有问题扫码加我微信</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/blog/wechat-qr.jpg" alt="微信二维码，扫码添加好友" />
      </div>
      <p className="blog-back">
        <Link href="/blog">← 返回博客列表</Link>
      </p>
    </article>
  );
}
