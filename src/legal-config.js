/* 灵墟 · 合规与发行信息唯一配置（K-20R）
 * ------------------------------------------------------------------
 * 这里收口所有玩家可见的合规文本与上线前必须由用户填写的主体信息。
 * 规则：
 *   1. 主体名 / 备案号 / 版号 / 联系方式 / 生效日期一律留 TODO(用户填写)，
 *      不要在代码、文档或界面里编造；
 *   2. AI 披露口径与 docs/packaging/P-02-steam-page.md、P-04-assets-ai-legal.md 一致；
 *   3. 模型许可：H-03 / H-04R 使用 DreamShaper-8（CreativeML OpenRAIL-M）
 *      + LCM LoRA（openrail++）；SDXL-turbo 为非商用，不进交付。
 * 上线前由用户填完本文件后，标题页 / 设置 / 说明 / 制作名单 / 游戏内设置会一起生效。
 * 版本号统一从 package.json 读取，标题页 / 说明 / 设置不再各自硬编码。
 */
import pkg from '../package.json' with { type: 'json' };

export const LEGAL_PLACEHOLDER = 'TODO(用户填写)';

export const LEGAL_CONFIG = Object.freeze({
  version: `v${pkg.version}`,
  effectiveDate: LEGAL_PLACEHOLDER,
  operator: Object.freeze({
    name: LEGAL_PLACEHOLDER,        // 运营主体全称
    publisher: LEGAL_PLACEHOLDER,   // 发行 / 出版主体
    icp: LEGAL_PLACEHOLDER,         // 网站备案号（如适用）
    approval: LEGAL_PLACEHOLDER,    // 版号 / 出版审批状态
    contactEmail: LEGAL_PLACEHOLDER, // 客服 / 合规联系邮箱
    address: LEGAL_PLACEHOLDER,     // 联系地址（如适用）
  }),
  maker: '灵墟项目组',
  age: Object.freeze({
    min: 12,
    badge: '12+',
    label: '适龄提示',
    summary: '本作含打斗、生死与旧伤情节，建议 12 周岁以上玩家游玩。',
    notes: Object.freeze([
      '类型：单机、离线的中文修仙叙事游戏；无联机、无内购、无广告。',
      '内容：剧情涉及打斗、生死、旧伤与人情债务等虚构情节。',
      '建议：未成年人请在监护人陪同下游玩，合理安排时间。',
    ]),
  }),
  health: Object.freeze([
    '抵制不良游戏，拒绝盗版游戏。',
    '注意自我保护，谨防受骗上当。',
    '适度游戏益脑，沉迷游戏伤身。',
    '合理安排时间，享受健康生活。',
  ]),
  agreement: {
    title: '用户协议',
    sections: [
      {
        h: '一、主体与适用范围',
        p: [
          '本协议适用于《灵墟 · 仙途》（含网页版、桌面版及其附带内容，下称“本作”）。',
          '运营主体：__OPERATOR__；联系邮箱：__CONTACT__；生效日期：__EFFECTIVE__；备案号：__ICP__；版号 / 出版审批：__APPROVAL__。',
        ],
      },
      {
        h: '二、授权与使用',
        p: [
          '本作为单机游戏，授予你个人、非商业的使用许可。你可以在自己的设备上游玩、备份并导出自己的存档。',
          '未经书面许可，不得反编译、逆向工程、篡改、出租、转售、再分发本作本体与内置素材，或移除权利声明。',
        ],
      },
      {
        h: '三、存档与数据',
        p: [
          '本作没有账号系统，存档与设置保存在本机浏览器或桌面端本机目录，不会自动上传到服务器。',
          '清除浏览器站点数据、卸载或更换设备会导致本地存档丢失；操作前请使用游戏内「带走命簿 / 导出 .json」自行备份。',
        ],
      },
      {
        h: '四、内容分级与提示',
        p: [
          '适龄提示：12+。本作含打斗、生死与旧伤等虚构情节，建议 12 周岁以上玩家游玩。',
          '本作不含联机、内购与广告；游戏内文本与事件均为虚构创作，不构成现实建议。',
        ],
      },
      {
        h: '五、第三方组件、字体与 AI 内容',
        p: [
          '本作使用开源组件与字体（Noto Serif SC、three.js、pixelfx 等），各自按原许可使用；第三方授权见「第三方素材与字体授权」。',
          '本作在开发中使用生成式 AI 工具辅助，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型；具体范围见「第三方素材与字体授权 · AI 生成内容披露」。',
        ],
      },
      {
        h: '六、责任与变更',
        p: [
          '因浏览器兼容、设备故障、误删数据或未自行备份造成的本地存档损失，本作会在适用法律允许范围内提供说明与恢复工具，但不承诺找回已删除的数据。',
          '协议或游戏内容更新时，将在游戏内「合规与授权」页面更新生效日期与文本；继续游玩视为接受更新后的文本。',
          '如对本协议有疑问，请通过上方联系邮箱联系运营主体。',
        ],
      },
    ],
  },
  privacy: {
    title: '隐私政策',
    sections: [
      {
        h: '一、我们收集什么',
        p: [
          '本作不收集、不上传个人信息：没有账号、登录、支付、广告、统计 SDK 或遥测上报。',
          '网页版只从所在站点加载游戏静态资源；游戏进度、设置与图鉴不会发送到服务器。',
        ],
      },
      {
        h: '二、保存在本机的内容',
        p: [
          '本机浏览器 localStorage 会保存以 lingxu. 开头的键，例如 lingxu.save.v1（命簿）、lingxu.settings.v1（设置），以及槽位、自动备份、图鉴、成就与后山 / 心渊 / 剑狱的本地记录；当前会话还会使用 sessionStorage 保存临时状态。',
          '这些数据只用于在你的设备上恢复进度、设置与收集内容，不用于广告、画像或向第三方提供。',
        ],
      },
      {
        h: '三、如何查看、导出与删除',
        p: [
          '游戏内「命簿 → 存档 / 带走命簿」可查看与导出纯 JSON 存档；「设置」可查看与重置设置。',
          '删除方式：清除浏览器站点数据（或桌面版本机用户目录下的数据），或使用游戏内清空存档。删除后无法恢复，操作前请先导出备份。',
        ],
      },
      {
        h: '四、第三方平台',
        p: [
          '若通过 Steam 等发行平台游玩，平台自身的账号、支付、云存档与崩溃统计由平台按其隐私政策处理；本作不会主动上传游戏进度。',
        ],
      },
      {
        h: '五、未成年人保护与联系',
        p: [
          '本作适龄提示为 12+；未成年人请在监护人陪同下阅读本政策并游玩。',
          '运营主体：__OPERATOR__；联系邮箱：__CONTACT__；生效日期：__EFFECTIVE__。',
        ],
      },
    ],
  },
  thirdParty: {
    title: '第三方素材与字体授权',
    intro: '以下列出随游戏运行或在开发中使用的第三方组件、字体与 AI 生成内容。未确认可商用的素材不会进入发行包。',
    groups: [
      {
        h: '字体',
        items: [
          {
            name: 'Noto Serif SC（子集）',
            license: 'SIL Open Font License 1.1',
            use: '界面与正文衬线字体；随包保留 OFL 许可声明。',
            link: 'https://scripts.sil.org/OFL',
          },
        ],
      },
      {
        h: '代码与渲染',
        items: [
          {
            name: 'three.js 0.170.0',
            license: 'MIT',
            use: '后山秘境与部分 3D 场景渲染；随包保留 MIT 许可声明。',
            link: 'https://github.com/mrdoob/three.js/blob/dev/LICENSE',
          },
          {
            name: 'pixelfx',
            license: 'MIT',
            use: '剑狱附录（dungeon.html）的像素特效；保留版权与许可声明。',
            link: 'https://github.com/patch-gg/pixelfx',
          },
          {
            name: 'Vite / esbuild',
            license: 'MIT',
            use: '仅构建期使用，不进入运行包。',
            link: 'https://github.com/evanw/esbuild/blob/main/LICENSE.md',
          },
          {
            name: 'Aholo SDK（@manycore/aholo-*）',
            license: 'MIT（package-lock 元数据）',
            use: '资产生成脚本与独立技术演示页；核心玩法运行时不调用生成服务。',
            link: 'https://www.npmjs.com/org/manycore',
          },
        ],
      },
      {
        h: '图像与 AI 模型',
        items: [
          {
            name: 'DreamShaper-8（Lykon/dreamshaper-8）',
            license: 'CreativeML OpenRAIL-M',
            use: 'H-03 场景图、H-04R 立绘 / 图标的本地扩散底模；允许商用，须遵守 OpenRAIL-M 使用限制。',
            link: 'https://huggingface.co/Lykon/dreamshaper-8',
          },
          {
            name: 'LCM LoRA（latent-consistency/lcm-lora-sdv1-5）',
            license: 'openrail++（OpenRAIL++-M）',
            use: '加速 LoRA，与底模融合推理；按 OpenRAIL++ 使用限制执行。',
            link: 'https://huggingface.co/latent-consistency/lcm-lora-sdv1-5',
          },
          {
            name: 'SDXL-turbo（H-04 草稿）',
            license: 'Stability AI Non-Commercial Research Community License（不可商用）',
            use: '仅内部对照，不进入交付与发行包。',
            link: 'https://huggingface.co/stabilityai/sdxl-turbo',
          },
        ],
      },
    ],
    aiDisclosure: [
      '本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。',
      '文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。',
      '图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。',
      '音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。',
      '视频：开场动画为 AI 生成视频，经剪辑与画幅处理。',
      '3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。',
      '以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。',
    ],
  },
});
