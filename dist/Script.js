/**
 * mihomo配置覆写脚本（精简版）
 * 作者：AIsouler
 * 源仓库：https://github.com/AIsouler/MyClash
 * 脚本链接：https://raw.githubusercontent.com/AIsouler/MyClash/main/Script/Script.js
 * 友情推荐，非常好用、省电且内存占用低的代理软件：https://github.com/appshubcc/Bettbox
 */

// --- 静态配置区域 ---

// 适配 Bettbox 自定义配置参数
const Compatible_With_Bettbox = { ruleOptionsEnable: true };

/**
 * 自定义配置选项
 * true = 启用
 * false = 禁用
 */
const ruleOptionsEnable = {
  // 基础策略组
  手动选择: true, // 是否启用手动选择策略组
  自动选择: true, // 是否启用自动选择策略组

  // 以下为分流策略配置
  Google: true, // Google服务
  AI: true, // 国外AI服务
  Telegram: true, // Telegram通讯软件
  Steam: true, // Steam游戏平台
  AdBlock: true, // 广告拦截

  // 地区策略组
  香港: true, // 香港地区策略组
  日本: true, // 日本地区策略组
  美国: true, // 美国地区策略组
  新加坡: true, // 新加坡地区策略组
  台湾: true, // 台湾地区策略组

  // 以下为非分流策略配置
  极简国内外分流模式: false, // 是否启用极简国内外分流模式
  生成地区自动选择组: true, // 是否生成地区自动选择策略组
  隐藏地区手动选择组: false, // 是否隐藏地区手动选择策略组
  生成高低倍率组: true, // 是否生成低倍率/高倍率策略组
  生成家宽节点组: true, // 是否生成家宽（住宅/原生 IP）节点策略组
  分流组添加所有节点: false, // 是否为分流策略组添加所有节点
  过滤低倍率节点: false, // 是否过滤低倍率节点
  过滤高倍率节点: false, // 是否过滤高倍率节点
  过滤非地区节点: true, // 是否过滤非地区节点
  屏蔽代理QUIC流量: false, // 是否屏蔽非国内目标的 QUIC 流量
  代理IPV4优先: false, // 是否将订阅节点统一为 IPv4 优先（与“代理IPV6优先”同时开启时不生效）
  代理IPV6优先: false, // 是否将订阅节点统一为 IPv6 优先（与“代理IPV4优先”同时开启时不生效）
  链式代理: false, // 是否启用链式代理（自定义节点作为落地节点，经“链式中转”策略组中转）
};

// 定义前置规则
const prefixRules = [
  // 私有网络直连
  'RULE-SET,private,DIRECT',
  'RULE-SET,private_ip,DIRECT,no-resolve',

  // 国内直连
  'RULE-SET,geolocation-cn,直连',
  'RULE-SET,games_cn,直连', // 已包含 steam 下载域名
  'RULE-SET,games_download_cn,直连',
  'RULE-SET,synology,直连',
  'RULE-SET,nvidia_cn,直连',
  'RULE-SET,apple_cn,直连',
  'RULE-SET,microsoft_cn,直连',
  'DOMAIN,fsend.cn,直连',
  'DOMAIN,international-gfe.download.nvidia.com,直连',
  'DOMAIN-SUFFIX,ctaiot.com,直连',
];

// 此处添加自定义节点，填入下方[]内（可选，留空则不生成“自建节点”策略组）
// 自定义节点不参与节点过滤与 hosts 改写；与订阅节点（标准化后）重名时自动添加“自建-”前缀
// 示例：
// const customProxyConfigs = [
//   {
//     name: '自建-日本-01',
//     type: 'vmess',
//     server: '5.6.7.8',
//     port: 443,
//     uuid: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
//     alterId: 0,
//     cipher: 'auto',
//     tls: true,
//     servername: 'example.com',
//     network: 'ws',
//     'ws-opts': {
//       path: '/path',
//       headers: { Host: 'example.com' },
//     },
//   },
// ];
const customProxyConfigs = [];

// 链式代理启用时，自定义节点的 dialer-proxy 引用目标
const dialerProxyName = '链式中转';

// 定义全局排除节点的正则表达式，用于排除非地区节点
const excludeFilter =
  /群|返利|循环|官网|客服|网站|网址|获取|订阅|流量|到期|机场|下次|版本|官址|备用|过期|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|地址|频道|电报|无法|说明|提示|访问|支持|教程|关注|更新|作者|加入|超时|收藏|优惠|福利|邀请|好友|失联|选择|剩余|公益|发布|DIZTNA|通路|登录|禁止|定时|渠道|牢记|永久|余额|阁下|本站|刷新|导航|建议|重置|以下|过滤|⚠️|@|t\.me\/\+|\bexpire\b|\bhttps?:\/\/|\.com|\btraffic\b/iu;

// 屏蔽代理QUIC流量
const blockForeignQuicRules = [
  'AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((OR,((RULE-SET,cn),(RULE-SET,cn_ip,no-resolve)))))),REJECT',
];

// 直连节点
const directProxies = [
  {
    name: '🇨🇳 直连 | 双栈',
    type: 'direct',
  },
  {
    name: '🇨🇳 直连 | IPv4优先',
    type: 'direct',
    'ip-version': 'ipv4-prefer',
  },
  {
    name: '🇨🇳 直连 | IPv6优先',
    type: 'direct',
    'ip-version': 'ipv6-prefer',
  },
  {
    name: '🇨🇳 直连 | 仅IPv4',
    type: 'direct',
    'ip-version': 'ipv4',
  },
  {
    name: '🇨🇳 直连 | 仅IPv6',
    type: 'direct',
    'ip-version': 'ipv6',
  },
];

// 图标 URL 公共前缀
const iconBaseUrl = 'https://fastly.jsdelivr.net/gh/AIsouler/MyClash@main/Icons/svg/';

// 规则集 URL 公共前缀
const ruleSetBaseUrl = 'https://fastly.jsdelivr.net/gh/appshubcc/bett-rules@meta/geo/';

// 定义地区策略组
const regionDefinitions = [
  {
    name: '香港',
    flag: '🇭🇰',
    regex: /🇭🇰|香港|(?<![A-Za-z])HKG?(?![A-Za-z])|hong\s*kong/i,
    icon: `${iconBaseUrl}HongKong.svg`,
  },
  {
    name: '日本',
    flag: '🇯🇵',
    regex: /🇯🇵|日本|东京|大阪|京都|(?<![A-Za-z])JPN?(?![A-Za-z])|japan/i,
    icon: `${iconBaseUrl}Japan.svg`,
  },
  {
    name: '美国',
    flag: '🇺🇸',
    regex:
      /🇺🇸|美国|纽约|洛杉矶|旧金山|芝加哥|休斯顿|迈阿密|西雅图|波士顿|华盛顿|拉斯维加斯|圣何塞|(?<![A-Za-z])USA?(?![A-Za-z])|america|united\s*states/i,
    icon: `${iconBaseUrl}America.svg`,
  },
  {
    name: '新加坡',
    flag: '🇸🇬',
    regex: /🇸🇬|新加坡|狮城|(?<![A-Za-z])SGP?(?![A-Za-z])|singapore/i,
    icon: `${iconBaseUrl}Singapore.svg`,
  },
  {
    name: '台湾',
    flag: '🇹🇼',
    regex: /🇹🇼|台湾|台北|高雄|(?<![A-Za-z])TWN?(?![A-Za-z])|taiwan/i,
    icon: `${iconBaseUrl}Taiwan.svg`,
  },
];

// 定义倍率策略组
const lowRateGroupName = '低倍率节点';
const highRateGroupName = '高倍率节点';

const rateNodeGroupDefinitions = [
  {
    name: lowRateGroupName,
    regex:
      /^(?!.*(?:剩|期)).*(?:(?<![\d.])0(\.[0-5]|[*×✕✖⨯⨉x倍]))|(?:[*×✕✖⨯⨉x]0)|^(?!.*(?:客户端|软件)).*下载|低倍|免费|实验性|(?<![A-Za-z])free(?![A-Za-z])/i,
    icon: `${iconBaseUrl}Available.svg`,
  },
  {
    name: highRateGroupName,
    regex:
      /(?:[*×✕✖⨯⨉x](?:[2-9]\d*|[1-9]\d+)(?:\.\d+)?)|(?:(?<![\d.])(?:[2-9]\d*|[1-9]\d+)(?:\.\d+)?(?:倍|[*×✕✖⨯⨉x]))/i,
    icon: `${iconBaseUrl}Airport.svg`,
  },
];

// 定义家宽（住宅/原生 IP）节点策略组
const homeGroupName = '家宽节点';

const homeNodeGroupDefinitions = [
  {
    name: homeGroupName,
    regex: /家宽|住宅|原生\s*IP|家庭宽带|\bISP\b|\bRES\b|residential/i,
    icon: `${iconBaseUrl}Home.svg`,
  },
];

// 全部策略组定义（地区 + 倍率 + 家宽），统一用于节点匹配与归类
const allNodeGroupDefinitions = [...regionDefinitions, ...rateNodeGroupDefinitions, ...homeNodeGroupDefinitions];

// Rule Providers 通用配置
const domainRuleProviderBase = {
  type: 'http',
  format: 'mrs',
  interval: 86400,
  behavior: 'domain',
};
const ipCidrRuleProviderBase = {
  type: 'http',
  format: 'mrs',
  interval: 86400,
  behavior: 'ipcidr',
};

// 定义基础 Rule Providers
const baseRuleProviders = {
  // --- 直连规则集 ---

  private: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/private.mrs`,
    path: './ruleset/private.mrs',
    'path-in-bundle': 'geo/geosite/private.mrs',
  },
  private_ip: {
    ...ipCidrRuleProviderBase,
    url: `${ruleSetBaseUrl}geoip/private.mrs`,
    path: './ruleset/private_ip.mrs',
    'path-in-bundle': 'geo/geoip/private.mrs',
  },
  games_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/category-games@cn.mrs`,
    path: './ruleset/category-games@cn.mrs',
    'path-in-bundle': 'geo/geosite/category-games@cn.mrs',
  },
  games_download_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/category-game-platforms-download@cn.mrs`,
    path: './ruleset/category-game-platforms-download@cn.mrs',
    'path-in-bundle': 'geo/geosite/category-game-platforms-download@cn.mrs',
  },
  synology: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/synology.mrs`,
    path: './ruleset/synology.mrs',
    'path-in-bundle': 'geo/geosite/synology.mrs',
  },
  nvidia_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/nvidia@cn.mrs`,
    path: './ruleset/nvidia@cn.mrs',
    'path-in-bundle': 'geo/geosite/nvidia@cn.mrs',
  },
  apple_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/apple@cn.mrs`,
    path: './ruleset/apple@cn.mrs',
    'path-in-bundle': 'geo/geosite/apple@cn.mrs',
  },
  microsoft_cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/microsoft@cn.mrs`,
    path: './ruleset/microsoft@cn.mrs',
    'path-in-bundle': 'geo/geosite/microsoft@cn.mrs',
  },
  'geolocation-cn': {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/geolocation-cn.mrs`,
    path: './ruleset/geolocation-cn.mrs',
    'path-in-bundle': 'geo/geosite/geolocation-cn.mrs',
  },
  cn_ip: {
    ...ipCidrRuleProviderBase,
    url: `${ruleSetBaseUrl}geoip/cn.mrs`,
    path: './ruleset/cn_ip.mrs',
    'path-in-bundle': 'geo/geoip/cn.mrs',
  },

  // --- 代理规则集 ---

  'geolocation-!cn': {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/geolocation-!cn.mrs`,
    path: './ruleset/geolocation-!cn.mrs',
    'path-in-bundle': 'geo/geosite/geolocation-!cn.mrs',
  },

  // --- 其他规则集 ---

  fakeip_filter: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/fakeip-filter.mrs`,
    path: './ruleset/fakeip-filter.mrs',
    'path-in-bundle': 'geo/geosite/fakeip-filter.mrs',
  },
  cn: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/cn.mrs`,
    path: './ruleset/cn.mrs',
    'path-in-bundle': 'geo/geosite/cn.mrs',
  },
  douyin: {
    ...domainRuleProviderBase,
    url: `${ruleSetBaseUrl}geosite/douyin.mrs`,
    path: './ruleset/douyin.mrs',
    'path-in-bundle': 'geo/geosite/douyin.mrs',
  },
};

// 策略组公共配置
const groupBaseOption = {
  timeout: 5000,
  url: 'https://www.apple.com/library/test/success.html',
  'max-failed-times': 3,
  'empty-fallback': 'REJECT',
};

// select策略组通用配置
const selectBaseOption = {
  ...groupBaseOption,
  type: 'select',
};

// url-test策略组通用配置
const urlTestBaseOption = {
  ...groupBaseOption,
  type: 'url-test',
  interval: 600,
  lazy: true,
  tolerance: 50,
  'exclude-type': 'DIRECT',
  icon: `${iconBaseUrl}Auto.svg`,
  hidden: true,
};

// 定义基础策略组
const baseGroups = [
  {
    name: '手动选择',
    baseOption: selectBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}Static.svg`,
  },
  {
    name: '自动选择',
    baseOption: urlTestBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}Auto.svg`,
  },
];

// 仅用于在Bettbox上显示图形化界面
const regionServiceConfigs = regionDefinitions.map((region) => ({
  name: region.name,
  icon: region.icon,
  isRegionGroup: true,
}));

// 定义分流策略组配置
const serviceConfigs = [
  ...baseGroups,
  {
    name: 'Google',
    baseOption: selectBaseOption,
    providers: {
      google: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/google.mrs`,
        path: './ruleset/google.mrs',
        'path-in-bundle': 'geo/geosite/google.mrs',
      },
      google_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/google.mrs`,
        path: './ruleset/google_ip.mrs',
        'path-in-bundle': 'geo/geoip/google.mrs',
      },
    },
    icon: `${iconBaseUrl}Google.svg`,
    rules: ['RULE-SET,google,Google'],
    ipRules: ['RULE-SET,google_ip,Google'],
  },
  {
    name: 'AI',
    baseOption: selectBaseOption,
    defaultSelected: '美国',
    providers: {
      ai: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-ai-!cn.mrs`,
        path: './ruleset/ai.mrs',
        'path-in-bundle': 'geo/geosite/category-ai-!cn.mrs',
      },
    },
    icon: `${iconBaseUrl}OpenAI.svg`,
    rules: [
      'RULE-SET,ai,AI',
      'DOMAIN,cdn.usefathom.com,AI',
      'DOMAIN-SUFFIX,intercom.io,AI',
      'DOMAIN-SUFFIX,intercomcdn.com,AI',
    ],
  },
  {
    name: 'Telegram',
    baseOption: selectBaseOption,
    providers: {
      telegram: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/telegram.mrs`,
        path: './ruleset/telegram.mrs',
        'path-in-bundle': 'geo/geosite/telegram.mrs',
      },
      telegram_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/telegram.mrs`,
        path: './ruleset/telegram_ip.mrs',
        'path-in-bundle': 'geo/geoip/telegram.mrs',
      },
    },
    icon: `${iconBaseUrl}Telegram.svg`,
    rules: ['RULE-SET,telegram,Telegram'],
    ipRules: ['RULE-SET,telegram_ip,Telegram'],
  },
  {
    name: 'Steam',
    baseOption: selectBaseOption,
    direct: true,
    providers: {
      steam: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/steam.mrs`,
        path: './ruleset/steam.mrs',
        'path-in-bundle': 'geo/geosite/steam.mrs',
      },
      steam_ip: {
        ...ipCidrRuleProviderBase,
        url: `${ruleSetBaseUrl}geoip/steam.mrs`,
        path: './ruleset/steam_ip.mrs',
        'path-in-bundle': 'geo/geoip/steam.mrs',
      },
    },
    icon: `${iconBaseUrl}Steam.svg`,
    rules: ['RULE-SET,steam,Steam'],
    ipRules: ['RULE-SET,steam_ip,Steam'],
  },
  {
    name: 'AdBlock',
    baseOption: selectBaseOption,
    reject: true,
    priority: true,
    providers: {
      'category-ads': {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-ads.mrs`,
        path: './ruleset/category-ads.mrs',
        'path-in-bundle': 'geo/geosite/category-ads.mrs',
      },
    },
    icon: `${iconBaseUrl}AdBlock.svg`,
    rules: ['RULE-SET,category-ads,AdBlock'],
  },
  ...regionServiceConfigs,
];

/**
 * 适配 Bettbox 策略组开关
 * 声明哪些开关属于策略组：基础策略组 + 全部分流策略组。
 */
Compatible_With_Bettbox.policyGroupOptions = serviceConfigs.map((svc) => svc.name);

// ---节点过滤、重命名及验证---

/**
 * 零宽/不可见字符：部分机场会在节点名中逐字符插入这类字符（如 H\u200BK），会打断地区、倍率等正则匹配。
 *
 * 刻意排除三类「有语义」的字符，避免误伤：
 * - U+200C / U+200D（ZWNJ / ZWJ）：参与连字与 emoji 组合，删掉会改变字形；
 * - U+FE00–U+FE0F 及 U+E0100–U+E01EF（变体选择符）：控制 emoji 呈现方式。
 * 其余零宽/不可见字符不含任何语义，只用于干扰匹配，可安全忽略。
 */
const invisibleCharsRegex = /[\u00AD\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u115F\u1160\u3164\uFFA0]/g;

/**
 * 取节点名「可用于匹配」的形式：剥离零宽/不可见字符
 */
function toMatchableName(name) {
  return typeof name === 'string' ? name.replace(invisibleCharsRegex, '') : name;
}

/**
 * 节点匹配缓存，避免重复执行正则
 */
const nodeGroupMatchCache = new Map();
function getMatchedNodeGroups(proxyName) {
  if (nodeGroupMatchCache.has(proxyName)) {
    return nodeGroupMatchCache.get(proxyName);
  }

  const matchableName = toMatchableName(proxyName);
  const matchedNodeGroups = allNodeGroupDefinitions.filter((nodeGroupDef) => nodeGroupDef.regex.test(matchableName));
  nodeGroupMatchCache.set(proxyName, matchedNodeGroups);

  return matchedNodeGroups;
}

/**
 * 标准化节点名称：补全地区国旗、折叠多余空格，并预缓存匹配结果
 */
const flagRegex = /[\u{1F1E6}-\u{1F1FF}]{2}/u;
function normalizeProxyName(proxy) {
  const originalName = proxy.name;

  const flag = originalName.match(flagRegex)?.[0];

  const nameWithoutFlag = (flag ? originalName.replace(flag, '') : originalName).replace(/\s+/g, ' ').trim();

  const matchedNodeGroups = getMatchedNodeGroups(originalName);

  const regionFlag = flag || matchedNodeGroups.find((nodeGroupDef) => nodeGroupDef.flag)?.flag;

  const normalizedName = regionFlag ? `${regionFlag} ${nameWithoutFlag}` : nameWithoutFlag;

  if (normalizedName !== originalName) {
    nodeGroupMatchCache.set(normalizedName, matchedNodeGroups);
  }

  return normalizedName === originalName ? proxy : { ...proxy, name: normalizedName };
}

/**
 * 修复 dialer-proxy 引用：目标被重命名则更新，被移除或不存在则删除引用
 */
function fixDialerProxy(proxy, renameMap, normalizedProxyNames) {
  const target = proxy['dialer-proxy'];
  if (!target) return proxy;

  if (renameMap.has(target)) {
    return { ...proxy, 'dialer-proxy': renameMap.get(target) };
  }

  if (normalizedProxyNames.has(target)) {
    return proxy;
  }

  const copy = { ...proxy };
  delete copy['dialer-proxy'];
  return copy;
}

/**
 * 读取代理 IP 版本偏好：仅其中一个开关开启时返回对应偏好，
 * 同时开启或同时关闭时返回 null（不应用任何偏好，节点保持原样）
 */
function getIpVersionPreference() {
  const ipv4PreferEnabled = ruleOptionsEnable.代理IPV4优先;
  const ipv6PreferEnabled = ruleOptionsEnable.代理IPV6优先;

  if (ipv4PreferEnabled && !ipv6PreferEnabled) return 'ipv4-prefer';
  if (ipv6PreferEnabled && !ipv4PreferEnabled) return 'ipv6-prefer';
  return null;
}

/**
 * 过滤并标准化节点：剔除内置/信息节点、按配置过滤、去重、修复 dialer-proxy 引用，空列表时抛错
 */
function filterAndNormalizeProxies(config) {
  nodeGroupMatchCache.clear();

  const filterLowRateProxiesEnabled = ruleOptionsEnable.过滤低倍率节点;
  const filterHighRateProxiesEnabled = ruleOptionsEnable.过滤高倍率节点;
  const filterNonRegionProxiesEnabled = ruleOptionsEnable.过滤非地区节点;

  const originalProxies = config.proxies || [];

  const filteredRawProxies = originalProxies.filter((proxy) => {
    const type = String(proxy.type ?? '').toLowerCase();
    if (type === 'direct' || type === 'reject' || type === 'rematch') return false;

    const matchableName = toMatchableName(proxy.name);
    const matchedNodeGroups = getMatchedNodeGroups(proxy.name);
    const isRateFiltered =
      (filterLowRateProxiesEnabled &&
        matchedNodeGroups.some((nodeGroupDef) => nodeGroupDef.name === lowRateGroupName)) ||
      (filterHighRateProxiesEnabled &&
        matchedNodeGroups.some((nodeGroupDef) => nodeGroupDef.name === highRateGroupName));

    if (isRateFiltered) return false;

    if (!filterNonRegionProxiesEnabled) return true;

    const isRegionProxy = matchedNodeGroups.some((nodeGroupDef) => regionDefinitions.includes(nodeGroupDef));

    return isRegionProxy || !excludeFilter.test(matchableName);
  });

  const renameMap = new Map();
  const normalizedProxies = [];
  const uniqueNames = new Set();

  for (const rawProxy of filteredRawProxies) {
    const normalized = normalizeProxyName(rawProxy);
    if (normalized.name !== rawProxy.name) {
      renameMap.set(rawProxy.name, normalized.name);
    }
    if (!uniqueNames.has(normalized.name)) {
      uniqueNames.add(normalized.name);
      normalizedProxies.push(normalized);
    }
  }

  const normalizedProxyNames = new Set(normalizedProxies.map((p) => p.name));

  const filteredProxies = normalizedProxies.map((proxy) => fixDialerProxy(proxy, renameMap, normalizedProxyNames));

  if (!filteredProxies.length) {
    throw new Error('配置文件中未找到任何代理节点，请使用机场提供的配置文件进行覆写');
  }

  const ipVersionPreference = getIpVersionPreference();
  if (ipVersionPreference) {
    return filteredProxies.map((proxy) =>
      proxy['ip-version'] === ipVersionPreference ? proxy : { ...proxy, 'ip-version': ipVersionPreference },
    );
  }

  return filteredProxies;
}

// ---构建地区组和倍率组---

/**
 * 构建节点策略组（地区/倍率/家宽/其他），可附带自动选择组
 */
function createNodeGroup(name, icon, proxies) {
  const generateAutoSelectEnabled = ruleOptionsEnable.生成地区自动选择组;
  const hideManualSelectGroupEnabled = ruleOptionsEnable.隐藏地区手动选择组;

  if (generateAutoSelectEnabled) {
    const urlTestName = `${name}-自动选择`;
    return [
      {
        ...selectBaseOption,
        name,
        icon,
        proxies: [urlTestName, ...proxies],
        hidden: hideManualSelectGroupEnabled,
      },
      {
        ...urlTestBaseOption,
        name: urlTestName,
        proxies,
      },
    ];
  }
  return [
    {
      ...selectBaseOption,
      name,
      icon,
      proxies,
      hidden: hideManualSelectGroupEnabled,
    },
  ];
}

/**
 * 将节点按地区/倍率/家宽归类，构建地区、倍率、家宽策略组与“其他节点”组
 */
function buildNodeGroups(filteredProxies, customProxies) {
  const generateRateGroupEnabled = ruleOptionsEnable.生成高低倍率组;
  const generateHomeGroupEnabled = ruleOptionsEnable.生成家宽节点组;

  // 开关统一按真值语义：缺省/未定义视为关闭，与分流组开关保持一致
  const isRegionEnabled = (nodeGroupDef) => Boolean(ruleOptionsEnable[nodeGroupDef.name]);
  const isNodeGroupEnabled = (nodeGroupDef) =>
    regionDefinitions.includes(nodeGroupDef)
      ? isRegionEnabled(nodeGroupDef)
      : rateNodeGroupDefinitions.includes(nodeGroupDef)
        ? generateRateGroupEnabled
        : generateHomeGroupEnabled;

  const proxyNamesByNodeGroup = Object.fromEntries(allNodeGroupDefinitions.map(({ name }) => [name, []]));
  const otherProxyNames = [];

  for (const proxy of [...filteredProxies, ...customProxies]) {
    const matchedNodeGroups = getMatchedNodeGroups(proxy.name);
    const isRegionProxy = matchedNodeGroups.some(
      (nodeGroupDef) => regionDefinitions.includes(nodeGroupDef) && isRegionEnabled(nodeGroupDef),
    );

    for (const nodeGroupDef of matchedNodeGroups) {
      proxyNamesByNodeGroup[nodeGroupDef.name].push(proxy.name);
    }

    if (!isRegionProxy) {
      otherProxyNames.push(proxy.name);
    }
  }

  const generatedNodeGroups = allNodeGroupDefinitions
    .filter((nodeGroupDef) => proxyNamesByNodeGroup[nodeGroupDef.name].length > 0 && isNodeGroupEnabled(nodeGroupDef))
    .flatMap((nodeGroupDef) =>
      createNodeGroup(nodeGroupDef.name, nodeGroupDef.icon, proxyNamesByNodeGroup[nodeGroupDef.name]),
    );

  if (otherProxyNames.length > 0) {
    generatedNodeGroups.push(...createNodeGroup('其他节点', `${iconBaseUrl}WorldMap.svg`, otherProxyNames));
  }

  return generatedNodeGroups;
}

// ---构建自定义节点组---

/**
 * 处理自定义节点：标准化名称、与订阅节点重名时添加“自建-”前缀、内部去重，
 * 并构建“自建节点”策略组。
 * 自定义节点不参与订阅节点过滤，也不参与 hosts 改写及 DNS 域名处理。
 */
function buildCustomGroup(filteredProxies, customProxyList = customProxyConfigs) {
  const chainEnabled = ruleOptionsEnable.链式代理;

  if (!customProxyList.length) {
    if (chainEnabled) {
      throw new Error('启用失败，请在脚本中添加自定义节点后尝试');
    }
    return { customProxies: [], customProxyNames: [], customNodeGroup: null };
  }

  const usedNames = new Set(filteredProxies.map((p) => p.name));
  const customPrefix = '自建-';
  const customProxies = [];

  for (const proxy of customProxyList) {
    const normalized = normalizeProxyName(proxy);
    let name = normalized.name;
    while (usedNames.has(name)) {
      name = normalizeProxyName({ name: `${customPrefix}${name}` }).name.replace(`${customPrefix} `, customPrefix);
    }
    usedNames.add(name);

    let customProxy = name === normalized.name ? normalized : { ...normalized, name };
    if (chainEnabled && customProxy['dialer-proxy'] !== dialerProxyName) {
      customProxy = { ...customProxy, 'dialer-proxy': dialerProxyName };
    }
    customProxies.push(customProxy);
  }

  const customProxyNames = customProxies.map((p) => p.name);

  const customNodeGroup = {
    ...selectBaseOption,
    name: chainEnabled ? '链式落地' : '自建节点',
    proxies: customProxyNames,
    icon: `${iconBaseUrl}Server.svg`,
  };

  return {
    customProxies,
    customProxyNames,
    customNodeGroup,
  };
}

// ---构建基础策略组和分流策略组---

/**
 * 构建基础/分流策略组/部分节点组、GLOBAL 组与规则集，并汇总分流规则
 */
function buildFunctionalGroups(filteredProxies, generatedNodeGroups, customInfo) {
  const minimalModeEnabled = ruleOptionsEnable.极简国内外分流模式;
  const addAllNodesToServiceGroupsEnabled = ruleOptionsEnable.分流组添加所有节点;
  const chainEnabled = ruleOptionsEnable.链式代理;
  const hideManualSelectGroupEnabled = ruleOptionsEnable.隐藏地区手动选择组;

  const functionalGroups = [];
  const functionalRules = [];
  const functionalIpRules = [];
  const priorityRules = [];
  const finalRuleProviders = { ...baseRuleProviders };

  const serviceGroupConfigs = serviceConfigs.filter((svc) => !svc.isRegionGroup);
  const { customProxyNames = [], customNodeGroup = null } = customInfo || {};
  const filteredProxyNames = filteredProxies.map((p) => p.name);
  const allProxyNames = [...filteredProxyNames, ...customProxyNames];
  const selectNodeGroupNames = generatedNodeGroups.filter((g) => g.type === 'select').map((g) => g.name);
  const baseGroupNames = baseGroups.filter((g) => ruleOptionsEnable[g.name]).map((g) => g.name);
  const customNodeGroupNames = customNodeGroup ? [customNodeGroup.name] : [];

  const chainGroup =
    chainEnabled && customNodeGroup
      ? {
          ...selectBaseOption,
          name: dialerProxyName,
          proxies: filteredProxyNames,
          icon: `${iconBaseUrl}Bypass.svg`,
        }
      : null;

  if (minimalModeEnabled) {
    const autoSelectGroupEnabled = ruleOptionsEnable.自动选择;

    const defaultGroup = {
      ...selectBaseOption,
      name: '默认代理',
      proxies: [...allProxyNames, ...(autoSelectGroupEnabled ? ['自动选择'] : [])],
      icon: `${iconBaseUrl}Proxy.svg`,
    };

    const autoSelectGroup = {
      ...urlTestBaseOption,
      name: '自动选择',
      proxies: allProxyNames,
      hidden: true,
    };

    const directGroup = {
      ...selectBaseOption,
      name: '直连',
      proxies: [...directProxies.map((p) => p.name)],
      icon: `${iconBaseUrl}China.svg`,
      hidden: true,
    };

    const globalGroup = {
      ...selectBaseOption,
      name: 'GLOBAL',
      proxies: [
        '默认代理',
        ...customNodeGroupNames,
        ...(chainGroup ? [chainGroup.name] : []),
        ...(autoSelectGroupEnabled ? [autoSelectGroup.name] : []),
        '直连',
      ],
      icon: `${iconBaseUrl}Global.svg`,
    };

    return {
      globalGroup,
      functionalGroups: [defaultGroup, ...(autoSelectGroupEnabled ? [autoSelectGroup] : [])],
      functionalRules: [],
      functionalIpRules: [],
      priorityRules: [],
      finalRuleProviders,
      chainGroup,
      directGroup,
    };
  }

  functionalGroups.push({
    ...selectBaseOption,
    name: '默认代理',
    proxies: [...selectNodeGroupNames, ...baseGroupNames, ...customNodeGroupNames],
    icon: `${iconBaseUrl}Proxy.svg`,
  });

  for (const svc of serviceGroupConfigs) {
    if (!ruleOptionsEnable[svc.name]) continue;

    (svc.priority ? priorityRules : functionalRules).push(...(svc.rules || []));
    functionalIpRules.push(...(svc.ipRules || []));
    Object.assign(finalRuleProviders, svc.providers || {});

    const functionalGroupProxies = svc.includeAll
      ? [...allProxyNames]
      : svc.reject
        ? ['REJECT', 'REJECT-DROP', 'PASS']
        : [
            '默认代理',
            ...customNodeGroupNames,
            ...baseGroupNames,
            ...selectNodeGroupNames,
            ...(addAllNodesToServiceGroupsEnabled ? allProxyNames : []),
            ...(svc.direct ? ['直连'] : []),
          ];

    const selected = functionalGroupProxies.includes(svc.defaultSelected) ? svc.defaultSelected : undefined;

    functionalGroups.push({
      ...svc.baseOption,
      name: svc.name,
      ...(svc.icon && { icon: svc.icon }),
      proxies: functionalGroupProxies,
      ...(selected !== undefined && { 'default-selected': selected }),
    });
  }

  functionalGroups.push({
    ...selectBaseOption,
    name: '漏网之鱼',
    proxies: ['默认代理', '直连', ...selectNodeGroupNames],
    icon: `${iconBaseUrl}Stack.svg`,
  });

  const directGroup = {
    ...selectBaseOption,
    name: '直连',
    proxies: [...directProxies.map((p) => p.name)],
    icon: `${iconBaseUrl}China.svg`,
    hidden: hideManualSelectGroupEnabled,
  };

  const globalGroup = {
    ...selectBaseOption,
    name: 'GLOBAL',
    proxies: [
      ...functionalGroups.map((g) => g.name),
      ...customNodeGroupNames,
      ...(chainGroup ? [chainGroup.name] : []),
      directGroup.name,
      ...generatedNodeGroups.map((g) => g.name),
    ],
    icon: `${iconBaseUrl}Global.svg`,
  };

  return {
    globalGroup,
    functionalGroups,
    functionalRules,
    functionalIpRules,
    priorityRules,
    finalRuleProviders,
    chainGroup,
    directGroup,
  };
}

// ---dns和hosts相关处理---

// 常见的公共 DNS，用于过滤订阅中的公共 DNS：按 IP 与域名关键字分开维护，避免运行时逐条判断
// 公共 DNS 的 IP 列表（IPv4 / IPv6）；IPv6 经 canonicalIp 归一化后精确匹配
const commonDnsIps = new Set(
  [
    // ==================== 国内 ====================

    // 阿里 AliDNS（阿里云）
    '223.5.5.5',
    '223.6.6.6',
    '2400:3200::1',
    '2400:3200:baba::1',

    // 腾讯 DNSPod（腾讯云）
    '119.29.29.29',
    '119.28.28.28',
    '182.254.116.116',
    '182.254.118.118',
    '1.12.12.12',
    '120.53.53.53',
    '2402:4e00::',
    '2402:4e00:1::',

    // 114DNS（南京信风）
    '114.114.114.114',
    '114.114.115.115',
    '114.114.114.119',
    '114.114.115.119',
    '114.114.114.110',
    '114.114.115.110',

    // 百度 BaiduDNS
    '180.76.76.76',
    '2400:da00::6666',

    // CNNIC SDNS（中国互联网络信息中心）
    '1.2.4.8',
    '210.2.4.8',
    '2001:dc7:1000::1',

    // 360 安全 DNS
    '101.226.4.6',
    '218.30.118.6',
    '123.125.81.6',
    '140.207.198.6',
    '2400:8800:1::6',
    '2400:8800:2::6',

    // 火山引擎（字节跳动）
    '180.184.1.1',
    '180.184.2.2',

    // OneDNS（微步在线，拦截版/纯净版/家庭版）
    '117.50.11.11',
    '117.50.22.22',
    '52.80.66.66',
    '117.50.10.10',
    '52.80.52.52',
    '117.50.60.30',
    '52.80.60.30',
    '2400:7fc0:849e:200::4',
    '2404:c2c0:85d8:901::4',
    '2400:7fc0:849e:200::8',
    '2404:c2c0:85d8:901::8',

    // 清华大学 TUNA
    '101.6.6.6',
    '2001:da8::666',

    // 下一代互联网国家工程中心（IPv6 公共 DNS）
    '240c::6666',
    '240c::6644',

    // 中国科学技术大学（教育网防污染）
    '202.141.162.123',
    '202.141.178.13',

    // Quad101（TWNIC，中国台湾）
    '101.101.101.101',
    '101.102.103.104',
    '2001:de4::101',
    '2001:de4::102',

    // ==================== 国外 ====================

    // Cloudflare
    '1.1.1.1',
    '1.0.0.1',
    '1.1.1.2',
    '1.0.0.2',
    '1.1.1.3',
    '1.0.0.3',
    '2606:4700:4700::1111',
    '2606:4700:4700::1001',
    '2606:4700:4700::1112',
    '2606:4700:4700::1002',
    '2606:4700:4700::1113',
    '2606:4700:4700::1003',

    // Google Public DNS
    '8.8.8.8',
    '8.8.4.4',
    '2001:4860:4860::8888',
    '2001:4860:4860::8844',
    '2001:4860:4860::6464',
    '2001:4860:4860::64',

    // Quad9（推荐 Secure / Secured / Unsecured / ECS）
    '9.9.9.9',
    '9.9.9.10',
    '9.9.9.11',
    '149.112.112.9',
    '149.112.112.10',
    '149.112.112.11',
    '149.112.112.112',
    '2620:fe::fe',
    '2620:fe::9',
    '2620:fe::10',
    '2620:fe::11',

    // Cisco OpenDNS（含 FamilyShield/DoH）
    '208.67.222.222',
    '208.67.220.220',
    '208.67.222.123',
    '208.67.220.123',
    '146.112.41.2',
    '146.112.41.3',
    '146.112.41.4',
    '146.112.41.5',
    '2620:119:35::35',
    '2620:119:53::53',
    '2620:119:35::123',
    '2620:119:53::123',
    '2620:119:fc::2',
    '2620:119:fc::3',
    '2620:119:fc::4',
    '2620:119:fc::5',
    '2620:0:ccc::2',
    '2620:0:ccd::2',

    // AdGuard DNS（含家庭版/无过滤版）
    '94.140.14.14',
    '94.140.15.15',
    '94.140.14.15',
    '94.140.15.16',
    '94.140.14.140',
    '94.140.14.141',
    '2a10:50c0::ad1:ff',
    '2a10:50c0::ad2:ff',
    '2a10:50c0::bad1:ff',
    '2a10:50c0::bad2:ff',
    '2a10:50c0::1:ff',
    '2a10:50c0::2:ff',

    // Control D（免费解析 0-5 档 + DoH/DoT 引导端点）
    '76.76.2.0',
    '76.76.2.1',
    '76.76.2.2',
    '76.76.2.3',
    '76.76.2.4',
    '76.76.2.5',
    '76.76.2.11',
    '76.76.10.0',
    '76.76.10.1',
    '76.76.10.2',
    '76.76.10.3',
    '76.76.10.4',
    '76.76.10.5',
    '76.76.10.11',
    '76.76.19.19',
    '76.223.122.150',
    '2606:1a40::',
    '2606:1a40::1',
    '2606:1a40::2',
    '2606:1a40::3',
    '2606:1a40::4',
    '2606:1a40::5',
    '2606:1a40::11',
    '2606:1a40:1::',
    '2606:1a40:1::1',
    '2606:1a40:1::2',
    '2606:1a40:1::3',
    '2606:1a40:1::4',
    '2606:1a40:1::5',
    '2606:1a40:1::11',

    // CleanBrowsing（安全/家庭/成人版 IPv6）
    '185.228.168.9',
    '185.228.169.9',
    '185.228.168.10',
    '185.228.169.11',
    '185.228.168.168',
    '185.228.169.168',
    '2a0d:2a00:1::',
    '2a0d:2a00:1::1',
    '2a0d:2a00:1::2',
    '2a0d:2a00:2::',
    '2a0d:2a00:2::1',
    '2a0d:2a00:2::2',

    // Yandex DNS（Basic/Safe/Family）
    '77.88.8.8',
    '77.88.8.1',
    '77.88.8.88',
    '77.88.8.2',
    '77.88.8.7',
    '77.88.8.3',
    '2a02:6b8::feed:0ff',
    '2a02:6b8:0:1::feed:0ff',
    '2a02:6b8::feed:bad',
    '2a02:6b8:0:1::feed:bad',
    '2a02:6b8::feed:a11',
    '2a02:6b8:0:1::feed:a11',

    // Neustar UltraDNS
    '156.154.70.1',
    '156.154.71.1',
    '156.154.70.2',
    '156.154.71.2',
    '2610:a1:1018::1',
    '2610:a1:1019::1',

    // Mullvad DNS（无过滤/广告/base/extended/family/all，公共服务已于 2026-11 关停，保留历史条目）
    '194.242.2.2',
    '194.242.2.3',
    '194.242.2.4',
    '194.242.2.5',
    '194.242.2.6',
    '194.242.2.9',
    '2a07:e340::2',
    '2a07:e340::3',
    '2a07:e340::4',
    '2a07:e340::5',
    '2a07:e340::6',
    '2a07:e340::9',

    // Hurricane Electric
    '74.82.42.42',
    '2001:470:20::2',

    // DNS.SB
    '185.222.222.222',
    '45.11.45.11',
    '2a09::',
    '2a11::',

    // Level3 / Lumen
    '4.2.2.1',
    '4.2.2.2',
    '4.2.2.3',
    '4.2.2.4',
    '4.2.2.5',
    '4.2.2.6',

    // Comodo Secure DNS
    '8.26.56.26',
    '8.20.247.20',

    // Neustar UltraDNS（原 Verisign Public DNS，2020-12 转让至 Neustar）
    '64.6.64.6',
    '64.6.65.6',

    // Oracle OCI Recursive DNS（原 Dyn）
    '216.146.35.35',
    '216.146.36.36',
  ].map(canonicalIp),
);

// 公共 DNS 的域名关键字列表；host 包含任一关键字即视为公共 DNS（大小写不敏感）
const commonDnsKeywords = [
  // ==================== 国内 ====================

  // 阿里 AliDNS（阿里云）
  'alidns',

  // 腾讯 DNSPod（腾讯云）
  'doh.pub',
  'dot.pub',
  'dns.pub',
  'dnspod',

  // 百度 BaiduDNS
  'dns.baidu',

  // CNNIC SDNS（中国互联网络信息中心）
  'cnnic',

  // 360 安全 DNS
  'doh.360',
  'dot.360',
  'dns.360',

  // OneDNS（微步在线，拦截版/纯净版/家庭版）
  'onedns.net',

  // Quad101（TWNIC，中国台湾）
  'quad101',
  'twnic',

  // ==================== 国外 ====================

  // Cloudflare
  'dns.cloudflare',
  'cloudflare-dns',
  'one.one.one.one',

  // Google Public DNS
  'dns.google',

  // Quad9（推荐 Secure / Secured / Unsecured / ECS）
  'quad9',

  // Cisco OpenDNS（含 FamilyShield/DoH）
  'opendns',

  // AdGuard DNS（含家庭版/无过滤版）
  'adguard',

  // Control D（免费解析 0-5 档 + DoH/DoT 引导端点）
  'controld',

  // CleanBrowsing（安全/家庭/成人版 IPv6）
  'cleanbrowsing',

  // Yandex DNS（Basic/Safe/Family）
  'yandex',

  // Mullvad DNS（无过滤/广告/base/extended/family/all，公共服务已于 2026-11 关停，保留历史条目）
  'mullvad',

  // Hurricane Electric
  'ordns.he.net',

  // DNS.SB
  'dns.sb',
  'doh.sb',

  // Comodo Secure DNS
  'comodo',

  // NextDNS
  'nextdns',

  // Apple
  'dns.apple',
];

// 国内外 DNS 定义
const chinaDns = ['223.5.5.5#DIRECT', '119.29.29.29#DIRECT'];
const foreignDns = ['1.1.1.1#默认代理', 'https://dns.google/dns-query#默认代理'];
const defaultDns = ['114.114.114.114#DIRECT', 'tls://223.5.5.5#DIRECT', 'https://1.12.12.12/dns-query#DIRECT'];
const proxyServerDns = ['114.114.114.114#DIRECT', 'tls://223.5.5.5#DIRECT', 'https://doh.pub/dns-query#DIRECT'];

/**
 * hosts 匹配优先级：精确 > +. > . > *（同级按出现顺序）
 */
function hostSpecificity(pattern) {
  if (pattern.startsWith('+.')) return 2;
  if (pattern.startsWith('.')) return 1;
  if (pattern.includes('*')) return 0;
  return 3;
}

/**
 * 判断域名规则（精确/通配）是否匹配节点域名集合，忽略大小写
 */
function matchDomainPattern(pattern, domains) {
  pattern = pattern.toLowerCase();

  // 精确匹配
  if (!pattern.includes('*') && !pattern.startsWith('+.') && !pattern.startsWith('.')) {
    return typeof domains === 'string'
      ? domains.toLowerCase() === pattern
      : [...domains].some((d) => d.toLowerCase() === pattern);
  }

  const domainList = typeof domains === 'string' ? [domains.toLowerCase()] : [...domains].map((d) => d.toLowerCase());

  // +.example.com
  if (pattern.startsWith('+.')) {
    const suffix = pattern.slice(2);
    return domainList.some((domain) => domain === suffix || domain.endsWith(`.${suffix}`));
  }

  // .example.com
  if (pattern.startsWith('.')) {
    const suffix = pattern.slice(1);
    return domainList.some((domain) => domain !== suffix && domain.endsWith(`.${suffix}`));
  }

  // *.example.com、example.*.com 等
  const patternParts = pattern.split('.');
  return domainList.some((domain) => {
    const domainParts = domain.split('.');
    return (
      patternParts.length === domainParts.length &&
      patternParts.every((part, index) => part === '*' || part === domainParts[index])
    );
  });
}

/**
 * 预编译节点域名集合，返回「规则模式 → 是否命中」的匹配函数。
 * 精确 / `+.` / `.` 三类模式查预建集合；通配模式按「段数 + 通配位之后的固定后缀」分组后逐段比对，
 * 避免每个模式都遍历一遍整个域名集合（节点多时由 O(模式 × 域名) 降为近似 O(模式)）
 */
function createDomainMatcher(domains) {
  const exact = new Set();
  const suffixes = new Set();
  const properSuffixes = new Set();
  const splitDomains = [];

  for (const raw of domains) {
    const domain = raw.toLowerCase();
    if (exact.has(domain)) continue;
    exact.add(domain);
    const parts = domain.split('.');
    splitDomains.push(parts);
    suffixes.add(domain);
    for (let i = 1; i < parts.length; i++) {
      const suffix = parts.slice(i).join('.');
      suffixes.add(suffix);
      properSuffixes.add(suffix);
    }
  }

  let wildcardIndex = null;
  const candidatesOf = (key) => {
    if (!wildcardIndex) {
      wildcardIndex = new Map();
      for (const parts of splitDomains) {
        for (let i = 0; i <= parts.length; i++) {
          const indexKey = `${parts.length}:${parts.slice(i).join('.')}`;
          const list = wildcardIndex.get(indexKey);
          if (list) list.push(parts);
          else wildcardIndex.set(indexKey, [parts]);
        }
      }
    }
    return wildcardIndex.get(key) || [];
  };

  return (rawPattern) => {
    const pattern = String(rawPattern).toLowerCase();
    if (pattern.startsWith('+.')) return suffixes.has(pattern.slice(2));
    if (pattern.startsWith('.')) return properSuffixes.has(pattern.slice(1));
    if (!pattern.includes('*')) return exact.has(pattern);

    const patternParts = pattern.split('.');
    const key = `${patternParts.length}:${patternParts.slice(patternParts.lastIndexOf('*') + 1).join('.')}`;
    return candidatesOf(key).some((parts) =>
      patternParts.every((part, index) => part === '*' || part === parts[index]),
    );
  };
}

/**
 * 预编译 hosts 条目，返回「域名 → 命中条目」的查找函数。
 * 精确 / `+.` / `.` 三类按模式建索引，通配模式保底逐个比对；
 * 同类型命中时取 hosts 中靠前者，与「按优先级排序后线性查找」的结果保持一致。
 * 入参需已按 hostSpecificity 降序排列（同一键只保留最先出现的一条）
 */
function createHostFinder(hostEntries) {
  const exact = new Map();
  const plus = new Map();
  const dot = new Map();
  const wildcards = [];

  hostEntries.forEach((entry, index) => {
    const pattern = entry[0].toLowerCase();
    const level = hostSpecificity(pattern);
    if (level === 0) {
      wildcards.push(entry);
      return;
    }
    const [map, key] =
      level === 3 ? [exact, pattern] : level === 2 ? [plus, pattern.slice(2)] : [dot, pattern.slice(1)];
    if (!map.has(key)) map.set(key, { entry, index });
  });

  const firstOf = (map, keys) => {
    let found = null;
    for (const key of keys) {
      const item = map.get(key);
      if (item && (!found || item.index < found.index)) found = item;
    }
    return found?.entry;
  };

  return (domain) => {
    const exactEntry = exact.get(domain)?.entry;
    if (exactEntry) return exactEntry;

    const parts = domain.split('.');
    const suffixes = parts.map((_, i) => parts.slice(i).join('.'));
    return (
      firstOf(plus, suffixes) ??
      firstOf(dot, suffixes.slice(1)) ??
      wildcards.find(([pattern]) => matchDomainPattern(pattern, domain))
    );
  };
}

/**
 * 根据订阅 hosts 映射改写节点 server，改写后无需再复制 hosts 进新配置。
 * 支持链式映射（如 a: b、b: c 时节点 a 改写为 c）；
 * 回环映射（a: b、b: a）由内核校验拒绝，此处仅以已访问集合防御性终止
 */
function applyHostsToProxies(proxies, hosts) {
  if (!hosts || typeof hosts !== 'object') return proxies;

  const hostEntries = Object.entries(hosts)
    .filter(
      ([, value]) => (typeof value === 'string' && value.length > 0) || (Array.isArray(value) && value.length > 0),
    )
    .sort((a, b) => hostSpecificity(b[0]) - hostSpecificity(a[0]));

  if (hostEntries.length === 0) return proxies;

  const targetOf = (value) => {
    if (Array.isArray(value)) value = value.find((v) => typeof v === 'string' && v.length > 0);
    return typeof value === 'string' && value.length > 0 ? value : null;
  };

  const findHost = createHostFinder(hostEntries);
  const resolveCache = new Map();
  const resolve = (server) => {
    const cached = resolveCache.get(server);
    if (cached !== undefined) return cached;

    const seen = new Set();
    let current = server.toLowerCase();
    let result = server;
    while (!seen.has(current)) {
      seen.add(current);
      const entry = findHost(current);
      const target = entry && targetOf(entry[1]);
      if (!target) break;
      result = target;
      current = target.toLowerCase();
    }
    resolveCache.set(server, result);
    return result;
  };

  return proxies.map((proxy) => {
    if (typeof proxy.server !== 'string') return proxy;
    const server = resolve(proxy.server);
    if (server === proxy.server) return proxy;

    return { ...proxy, server };
  });
}

/**
 * 剥离 DNS 地址的 # 策略组后缀；
 * 参数包含 direct 或 直连 时，强制改为 #DIRECT；
 * 前缀为空（如仅写了 #DIRECT）时返回空串，避免无效条目被当成私有 DNS 保留
 */
function stripDnsSuffix(dns) {
  const str = String(dns);
  const hashIndex = str.indexOf('#');
  if (hashIndex === -1) return str;

  const prefix = str.slice(0, hashIndex).trim();
  if (prefix.length === 0) return '';

  const suffix = str
    .slice(hashIndex + 1)
    .toLowerCase()
    .trim();

  if (suffix.includes('direct') || suffix.includes('直连')) return prefix + '#DIRECT';

  return prefix;
}

/**
 * 判断节点 server 是否为 IP 地址（IPv4 / IPv6），用于从节点域名集合中排除 IP 类型的 server。
 * 严格校验：IPv4 每段 0-255 且不允许前导零；IPv6 支持压缩写法、方括号、zone id 与内嵌 IPv4。
 */
function isIpAddress(server) {
  if (typeof server !== 'string') return false;
  const value = server.trim();
  if (value.length === 0) return false;

  const isIpv4 = (str) => {
    const octets = str.split('.');
    return octets.length === 4 && octets.every((octet) => /^(?:0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255);
  };

  if (isIpv4(value)) return true;

  let candidate = value;
  if (candidate.startsWith('[') && candidate.endsWith(']')) {
    candidate = candidate.slice(1, -1);
  }
  const zoneIndex = candidate.indexOf('%');
  if (zoneIndex !== -1) {
    const zone = candidate.slice(zoneIndex + 1);
    if (zone.length === 0 || /[\s%]/.test(zone)) return false;
    candidate = candidate.slice(0, zoneIndex);
  }
  if (!candidate.includes(':')) return false;

  const sections = candidate.split('::');
  if (sections.length > 2) return false;

  const countGroups = (section, allowIpv4Tail) => {
    if (section.length === 0) return 0;

    const tokens = section.split(':');
    let groups = 0;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (i === tokens.length - 1 && allowIpv4Tail && token.includes('.')) {
        if (!isIpv4(token)) return null;
        groups += 2;
      } else if (/^[0-9a-fA-F]{1,4}$/.test(token)) {
        groups += 1;
      } else {
        return null;
      }
    }

    return groups;
  };

  if (sections.length === 2) {
    const headGroups = countGroups(sections[0], false);
    const tailGroups = countGroups(sections[1], true);
    return headGroups !== null && tailGroups !== null && headGroups + tailGroups <= 7;
  }

  return countGroups(candidate, true) === 8;
}

/**
 * 简化节点域名策略：将相同 DNS 的节点域名按后缀归类，至少三段的域名可合并为 . 后缀形式
 */
function simplifyDomainPolicy(policy) {
  const groups = new Map();

  for (const [domain, dns] of Object.entries(policy)) {
    const dnsKey = JSON.stringify(Array.isArray(dns) ? [...dns].sort() : dns);

    if (domain.startsWith('+.') || domain.startsWith('.') || domain.includes('*')) {
      groups.set(`keep:${domain}`, [{ domain, dns, dnsKey }]);
      continue;
    }

    const parts = domain.split('.');

    if (parts.length < 3) {
      groups.set(`keep:${domain}`, [{ domain, dns, dnsKey }]);
      continue;
    }

    const suffix = parts.slice(-2).join('.');

    if (!groups.has(suffix)) {
      groups.set(suffix, []);
    }

    groups.get(suffix).push({ domain, dns, dnsKey });
  }

  const result = {};

  for (const [suffix, domains] of groups) {
    const firstDnsKey = domains[0].dnsKey;
    const sameDns = domains.every(({ dnsKey }) => dnsKey === firstDnsKey);

    if (domains.length >= 2 && sameDns) {
      result[`.${suffix}`] = domains[0].dns;
    } else {
      for (const { domain, dns } of domains) {
        result[domain] = dns;
      }
    }
  }

  return result;
}

/**
 * IPv6 地址归一化：展开压缩写法、统一小写，便于等价比较（如 2A09:: 与 2a09:0:0:0:0:0:0:0）；
 * 非 IPv6 或非法写法原样返回
 */
function canonicalIp(ip) {
  if (typeof ip !== 'string' || !ip.includes(':')) return ip;

  const halves = ip.trim().toLowerCase().split('::');
  if (halves.length > 2) return ip;

  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = 8 - head.length - tail.length;
  if (halves.length === 2 ? fill < 1 : fill !== 0) return ip;

  const groups = [...head, ...Array(halves.length === 2 ? fill : 0).fill('0'), ...tail];
  if (!groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) return ip;

  const parts = groups.map((group) => parseInt(group, 16).toString(16));
  let bestStart = -1;
  let bestLength = 1;
  for (let i = 0; i < 8;) {
    if (parts[i] !== '0') {
      i++;
      continue;
    }
    let end = i;
    while (end < 8 && parts[end] === '0') end++;
    if (end - i > bestLength) {
      bestStart = i;
      bestLength = end - i;
    }
    i = end;
  }

  if (bestStart < 0) return parts.join(':');
  return `${parts.slice(0, bestStart).join(':')}::${parts.slice(bestStart + bestLength).join(':')}`;
}

/**
 * 统一列表字段写法：数组原样、单值包成数组、空值忽略，并剔除空白项
 */
function toNonEmptyList(raw) {
  return (Array.isArray(raw) ? raw : raw === undefined || raw === null ? [] : [raw]).filter(
    (value) => String(value ?? '').trim() !== '',
  );
}

/**
 * 解析 DNS 地址的 host 与端口，兼容 scheme / userinfo / 方括号 IPv6 / 端口 / 路径 / 查询，
 * 并忽略 #策略组后缀；未写端口时统一按 53 处理
 */
function parseDnsAddress(dns) {
  const value = String(dns ?? '')
    .trim()
    .toLowerCase()
    .split('#', 1)[0]
    .trim();
  if (value.length === 0) return { host: '', port: '' };

  const schemeMatch = value.match(/^([a-z][a-z0-9+.-]*):\/\//);

  let rest = (schemeMatch ? value.slice(schemeMatch[0].length) : value).split(/[/?]/, 1)[0];
  rest = rest.slice(rest.lastIndexOf('@') + 1);
  if (rest.length === 0) return { host: '', port: '' };

  const bracketed = rest.match(/^\[([^\]]*)\](?::(\d+))?$/);
  if (bracketed) return { host: canonicalIp(bracketed[1]), port: bracketed[2] || '53' };

  if (rest.indexOf(':') === rest.lastIndexOf(':')) {
    const [host, port] = rest.split(':');
    return { host: canonicalIp(host), port: port || '53' };
  }

  return { host: canonicalIp(rest), port: '53' };
}

/**
 * 解析 listen 值（如 127.0.0.1:7874、[::1]:7874），返回归一化后的 { host, port }
 */
function parseListenValue(listenValue) {
  if (typeof listenValue !== 'string') return { host: '', port: '' };

  const value = listenValue.trim().toLowerCase();
  if (value.length === 0) return { host: '', port: '' };

  const match = value.match(/^(?:\[([^\]]*)\]|([^:\]]*))(?::(\d+))?$/);
  if (!match) return { host: '', port: '' };

  return { host: canonicalIp((match[1] ?? match[2] ?? '').trim()), port: match[3] ?? '' };
}

/**
 * 回环地址：127.0.0.0/8、::1、::ffff:127.0.0.1、localhost
 */
function isLoopbackHost(host) {
  return (
    host === 'localhost' ||
    host === '::1' ||
    host === '::ffff:127.0.0.1' ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)
  );
}

/**
 * 判断已解析的 DNS 目标是否指向本地 listen 监听：
 * 1. listen 必须写成 host:port，未写端口时一律不判定为本地监听；
 * 2. DNS 端口需与 listen 端口一致（DNS 未写端口时按 53）；
 * 3. host 与 listen 的 host 相同；或 DNS 为回环地址且 listen 为通配（0.0.0.0 / ::）或回环地址。
 */
function isLocalListenTarget(target, listen) {
  if (!listen || listen.port.length === 0) return false;
  if (target.host.length === 0 || target.port !== listen.port) return false;
  if (target.host === listen.host) return true;

  const listenHost = listen.host;
  return (
    isLoopbackHost(target.host) &&
    (listenHost.length === 0 || listenHost === '0.0.0.0' || listenHost === '::' || isLoopbackHost(listenHost))
  );
}

/**
 * 判断 policy 条目的 DNS 配置是否「有且仅有一条且指向本地 listen 监听」，用于 hosts 改写判定
 */
function isSingleLocalListenDns(dnsValue, listen) {
  const dnsList = toNonEmptyList(dnsValue);
  if (dnsList.length !== 1) return false;

  return isLocalListenTarget(parseDnsAddress(dnsList[0]), listen);
}

/**
 * 构建 DNS 与 hosts：保留私有 DNS、节点域名 policy/fake-ip-filter，并按 hosts 改写节点 server
 * hosts 改写条件（满足任意一个即可）：
 * 1. proxy-server-nameserver 不存在或为空
 * 2. proxy-server-nameserver 有且仅有一个 DNS，且该 DNS 指向本地监听（listen 需写出端口且端口一致；
 *    host 相同，或 DNS 为回环地址且 listen 为通配 0.0.0.0 / :: 或回环地址）
 * 3. 节点域名的 policy 条目有且仅有一条 DNS，且该 DNS 指向本地监听
 */
function buildDnsAndHostsConfig(config, filteredProxies) {
  const originalDnsConfig = config.dns || {};
  const listen = parseListenValue(originalDnsConfig['listen']);

  const proxyServerNameservers = toNonEmptyList(originalDnsConfig['proxy-server-nameserver']);

  const policyEntries = Object.entries({
    ...originalDnsConfig['nameserver-policy'],
    ...originalDnsConfig['proxy-server-nameserver-policy'],
  });

  const originalProxyDomains = new Set(
    filteredProxies
      .filter((proxy) => typeof proxy.server === 'string')
      .map((proxy) => proxy.server.toLowerCase())
      .filter((server) => !isIpAddress(server)),
  );
  const isOriginalProxyDomain = createDomainMatcher(originalProxyDomains);

  const shouldRewriteByProxyNameserver = isSingleLocalListenDns(proxyServerNameservers, listen);

  const shouldRewriteByPolicy = policyEntries.some(
    ([domain, dns]) => isOriginalProxyDomain(domain) && isSingleLocalListenDns(dns, listen),
  );

  const shouldRewriteByHosts =
    proxyServerNameservers.length === 0 || shouldRewriteByProxyNameserver || shouldRewriteByPolicy;

  const mappedProxies = shouldRewriteByHosts ? applyHostsToProxies(filteredProxies, config.hosts) : filteredProxies;

  const proxyDomains = new Set(
    mappedProxies
      .filter((proxy) => typeof proxy.server === 'string')
      .map((proxy) => proxy.server.toLowerCase())
      .filter((server) => !isIpAddress(server)),
  );

  const matchProxyDomain = createDomainMatcher(proxyDomains);

  const isCommonDns = (dns) => {
    const value = String(dns ?? '')
      .trim()
      .toLowerCase();
    if (value.length === 0) return false;
    if (value === 'system' || value === 'system://') return true;

    const target = parseDnsAddress(value);
    if (isLocalListenTarget(target, listen)) return true;

    return (
      target.host.length > 0 &&
      (commonDnsIps.has(target.host) || commonDnsKeywords.some((keyword) => target.host.includes(keyword)))
    );
  };

  const privateDns = [
    ...new Set(
      [...toNonEmptyList(originalDnsConfig['nameserver']), ...proxyServerNameservers]
        .map(stripDnsSuffix)
        .filter((dns) => dns.length > 0 && !isCommonDns(dns)),
    ),
  ];

  const nodeDomainPolicies = {};
  for (const [domain, dns] of policyEntries) {
    if (!matchProxyDomain(domain) || dns == null) continue;

    const dnsList = toNonEmptyList(dns)
      .map(stripDnsSuffix)
      .filter((item) => item.length > 0);
    if (dnsList.length === 0 || dnsList.some((item) => isLocalListenTarget(parseDnsAddress(item), listen))) continue;

    nodeDomainPolicies[domain] = Array.isArray(dns) ? dnsList : dnsList[0];
  }

  if (privateDns.length > 0) {
    const coveredPatterns = Object.keys(nodeDomainPolicies);
    for (const domain of proxyDomains) {
      if (!coveredPatterns.some((pattern) => matchDomainPattern(pattern, domain))) {
        nodeDomainPolicies[domain] = privateDns;
      }
    }
  }

  const matchedPolicyDomains = Object.keys(nodeDomainPolicies);
  const proxyServerPolicy =
    proxyDomains.size === matchedPolicyDomains.length &&
    matchedPolicyDomains.every((domain) => proxyDomains.has(domain.toLowerCase()))
      ? simplifyDomainPolicy(nodeDomainPolicies)
      : nodeDomainPolicies;

  const originalFakeIpFilter = toNonEmptyList(originalDnsConfig['fake-ip-filter']);
  const proxyFakeIpFilter = originalFakeIpFilter.filter((pattern) => matchProxyDomain(pattern));

  const dns = {
    enable: true,
    ipv6: true,
    'use-hosts': true,
    'cache-algorithm': 'arc',
    'use-system-hosts': true,
    'enhanced-mode': 'fake-ip',
    'fake-ip-range': '198.18.0.1/15',
    'fake-ip-range6': '2001:2::1/48',
    'fake-ip-filter': ['rule-set:private', 'rule-set:fakeip_filter', 'rule-set:cn', ...proxyFakeIpFilter],
    'default-nameserver': defaultDns,
    'proxy-server-nameserver': proxyServerDns,
    ...(Object.keys(proxyServerPolicy).length > 0 && {
      'proxy-server-nameserver-policy': proxyServerPolicy,
    }),
    nameserver: foreignDns,
    'nameserver-policy': {
      '*': 'system',
      'rule-set:private': 'system',
      'rule-set:douyin': ['180.184.1.1#DIRECT', '180.184.2.2#DIRECT'],
      'rule-set:cn': chinaDns,
    },
    'direct-nameserver': chinaDns,
    'direct-nameserver-follow-policy': true,
  };

  const hosts = {
    'doh.pub': ['1.12.12.12', '120.53.53.53'],
    'dns.google': ['8.8.8.8', '8.8.4.4'],

    // 解决谷歌商店无法下载的问题
    'services.googleapis.cn': 'services.googleapis.com',

    // 屏蔽哔哩哔哩PCDN，解决访问视频/直播卡顿问题
    '+.mcdn.bilivideo.com': ['0.0.0.0'],
    '+.mcdn.bilivideo.cn': ['0.0.0.0'],
    '+.edge.mountaintoys.cn': ['0.0.0.0'],
    '+.h2.smtcdns.net': ['0.0.0.0'],
  };

  return { dns, hosts, proxies: mappedProxies };
}

// --- 主入口 ---

/**
 * 主入口：覆写机场订阅配置，生成完整 mihomo 配置
 */
function main(config) {
  const newConfig = {};

  const filteredProxies = filterAndNormalizeProxies(config);

  const { customProxies, customProxyNames, customNodeGroup } = buildCustomGroup(filteredProxies);

  const generatedNodeGroups = ruleOptionsEnable.极简国内外分流模式
    ? []
    : buildNodeGroups(filteredProxies, customProxies);

  const {
    globalGroup,
    functionalGroups,
    functionalRules,
    functionalIpRules,
    priorityRules,
    finalRuleProviders,
    chainGroup,
    directGroup,
  } = buildFunctionalGroups(filteredProxies, generatedNodeGroups, { customProxyNames, customNodeGroup });

  const { dns, hosts, proxies: mappedProxies } = buildDnsAndHostsConfig(config, filteredProxies);

  newConfig['dns'] = dns;
  newConfig['hosts'] = hosts;

  newConfig['rules'] = [
    ...priorityRules,
    ...prefixRules,
    ...(ruleOptionsEnable.屏蔽代理QUIC流量 ? blockForeignQuicRules : []),
    ...functionalRules,
    'RULE-SET,geolocation-!cn,默认代理',
    'RULE-SET,cn_ip,直连',
    'RULE-SET,private_ip,DIRECT',
    ...functionalIpRules,
    `MATCH,${ruleOptionsEnable.极简国内外分流模式 ? '默认代理' : '漏网之鱼'}`,
    // 当代理 UDP 流量没有匹配上支持 UDP 的节点时，会继续往 MATCH 后面匹配，内核默认行为是 DIRECT，此处做拒绝处理
    'NETWORK,UDP,REJECT',
  ];

  newConfig['mixed-port'] = 7890;
  newConfig['allow-lan'] = true;
  newConfig['ipv6'] = true;
  newConfig['mode'] = 'rule';
  newConfig['log-level'] = 'info';
  newConfig['bind-address'] = '*';
  newConfig['unified-delay'] = true;
  newConfig['tcp-concurrent'] = true;
  newConfig['keep-alive-interval'] = 60;
  newConfig['find-process-mode'] = 'strict';

  newConfig['external-controller'] = '127.0.0.1:9090';
  newConfig['external-ui'] = 'ui';
  newConfig['external-ui-url'] = 'https://github.com/Zephyruso/zashboard/releases/latest/download/dist.zip';

  newConfig['profile'] = {
    'store-selected': true,
    'store-fake-ip': true,
  };

  newConfig['ntp'] = {
    enable: true,
    'write-to-system': false,
    server: 'ntp.aliyun.com',
    port: 123,
    interval: 360,
  };

  newConfig['tun'] = {
    enable: true,
    stack: 'mips',
    'auto-route': true,
    'strict-route': true,
    'auto-redirect': true,
    'auto-detect-interface': true,
    'congestion-controller': 'bbr3',
    'dns-hijack': ['any:53', 'tcp://any:53'],
  };

  newConfig['proxies'] = [...mappedProxies, ...customProxies, ...directProxies];
  newConfig['proxy-groups'] = [
    globalGroup,
    ...functionalGroups,
    ...(customNodeGroup ? [customNodeGroup] : []),
    ...(chainGroup ? [chainGroup] : []),
    directGroup,
    ...generatedNodeGroups,
  ];
  newConfig['rule-providers'] = finalRuleProviders;

  return newConfig;
}

/* ===== 以下内容由个人仓库自动追加 ===== */

/*
 * MyClash Discord 持久化补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 */
(() => {
  ruleOptionsEnable.Discord = true;

  const discordProvider = {
    ...domainRuleProviderBase,
    url: 'https://fastly.jsdelivr.net/gh/appshubcc/bett-rules@meta/geo/geosite/discord.mrs',
    path: './ruleset/discord.mrs',
    'path-in-bundle': 'geo/geosite/discord.mrs',
  };

  const discordRules = [
    'RULE-SET,discord,Discord',
    'PROCESS-NAME,Discord.exe,Discord',
    'PROCESS-NAME,DiscordPTB.exe,Discord',
    'PROCESS-NAME,DiscordCanary.exe,Discord',
    'PROCESS-NAME,Discord,Discord',
    'PROCESS-NAME,com.discord,Discord',
  ];

  const discordIcon = 'https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Discord.png';

  const existingIndex = serviceConfigs.findIndex((service) => service.name === 'Discord');

  let discordService;

  if (existingIndex >= 0) {
    discordService = serviceConfigs[existingIndex];
    serviceConfigs.splice(existingIndex, 1);
  } else {
    discordService = {
      name: 'Discord',
    };
  }

  discordService.baseOption = discordService.baseOption || selectBaseOption;

  discordService.providers = {
    ...(discordService.providers || {}),
    discord: discordProvider,
  };

  discordService.rules = [...new Set([...discordRules, ...(discordService.rules || [])])];

  discordService.icon = discordService.icon || discordIcon;

  // 放在基础策略组之后、Google 等宽泛规则之前，
  // 防止 Discord 附件域名被 Google 规则提前匹配。
  serviceConfigs.splice(baseGroups.length, 0, discordService);
})();

/*
 * MyClash Apple 分流补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 结构与上游全量版的 Apple 组一致（精简版砍掉了该组）：
 *   - 域名规则：geosite/apple.mrs → 「Apple」组
 *   - IP 规则：geoip/apple.mrs（no-resolve，不做 DNS 解析）→ 「Apple」组
 *
 * 规则集来源为 appshubcc/bett-rules（MetaCubeX/meta-rules-dat 的 fork）：
 * 父仓库没有 geoip/apple.mrs，直接引用会 404，内核运行时报 initial rule provider 失败。
 *
 * 规则顺序说明：prefixRules 中已存在 RULE-SET,apple_cn,直连（中国区 Apple 域名直连），
 * 它优先于本组在分流区的规则，所以中国区 CDN 保持直连，本组只接管其余 Apple 流量。
 *
 * 该策略组默认选中「直连」，默认行为与改动前一致；
 * 需要走代理（如美区账号 / Apple Intelligence）时在面板切换即可。
 */
(() => {
  const serviceName = 'Apple';

  // 上游按 ruleOptionsEnable[组名] 决定是否生成该分流组、是否注册其 rule-provider，
  // 新增的组必须在这里打开开关，否则组与 provider 都不会生成。
  ruleOptionsEnable[serviceName] = true;

  const appleService = {
    name: serviceName,
    baseOption: selectBaseOption,
    // 让组内附带「直连」选项（与 FCM / Microsoft 等组一致）
    direct: true,
    defaultSelected: '直连',
    providers: {
      apple: {
        ...domainRuleProviderBase,
        url: 'https://cdn.jsdmirror.com/gh/appshubcc/bett-rules@meta/geo/geosite/apple.mrs',
        path: './ruleset/apple.mrs',
        'path-in-bundle': 'geo/geosite/apple.mrs',
      },
      apple_ip: {
        ...ipCidrRuleProviderBase,
        url: 'https://cdn.jsdmirror.com/gh/appshubcc/bett-rules@meta/geo/geoip/apple.mrs',
        path: './ruleset/apple_ip.mrs',
        'path-in-bundle': 'geo/geoip/apple.mrs',
      },
    },
    icon: 'https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Apple.png',
    // 规则放分流区（在 apple_cn 直连规则之后执行），接管非中国区的 Apple 流量
    rules: [`RULE-SET,apple,${serviceName}`, `RULE-SET,apple_ip,${serviceName},no-resolve`],
  };

  const existingIndex = serviceConfigs.findIndex((service) => service.name === serviceName);

  if (existingIndex >= 0) {
    serviceConfigs.splice(existingIndex, 1);
  }

  serviceConfigs.push(appleService);
})();

/*
 * MyClash DNS 策略补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 作用：
 *   统一「国内直连」场景的解析器，优先使用 114 DNS：
 *      - nameserver-policy:cn（国内域名策略）与 direct-nameserver（直连出口）统一为
 *        「114 优先、阿里 DNS（223.5.5.5）备用」；
 *      - 引导层（default-nameserver）与节点域名解析（proxy-server-nameserver）
 *        分开维护（当前同值：114 / 阿里）；
 *      - 不再使用上游默认的 1.12.12.12、doh.pub。
 *
 * 刻意不动的部分：
 *   - nameserver（默认解析器 = 走代理的 Cloudflare / Google DoH）：它是防 DNS 泄露的关键。
 *   - nameserver-policy['rule-set:private'] = system：局域网/私有域名只能交给本机解析器。
 *   - nameserver-policy['rule-set:douyin']：上游为抖音 CDN 调度特意配置的 system + 字节 DNS。
 *
 * 实现说明：defaultDns / proxyServerDns 是上层脚本里的 const 数组，
 * 生成的 dns 块直接引用这两个数组对象，所以这里改数组内容即可生效。
 */
(() => {
  // 国内直连解析器：114 DNS 首选、阿里 DNS（223.5.5.5）备选。
  //    注意：内核是并发查询、取先返回者，"首选"只是配置顺序，不保证一定用 114；
  //    好处是抗故障——114 不可用时自动采用阿里的结果，不会因此断网。
  //    说明：备用只在主解析器完全无响应（超时 / SERVFAIL）时才会被采用；
  //    若主解析器返回了内容（哪怕是一条失效 IP），内核不会改用备用，IP 质量靠 tcp-concurrent 兜底。
  //    改写 chinaDns 会让 nameserver-policy:cn 与 direct-nameserver 一并生效（它们引用同一数组）。
  const domesticDns = ['114.114.114.114#DIRECT', '223.5.5.5#DIRECT'];

  //    引导层（解析 DoH 服务器域名）与节点域名解析：与国内直连分开维护，当前同值。
  const bootstrapDns = ['114.114.114.114#DIRECT', '223.5.5.5#DIRECT'];

  chinaDns.splice(0, chinaDns.length, ...domesticDns);
  defaultDns.splice(0, defaultDns.length, ...bootstrapDns);
  proxyServerDns.splice(0, proxyServerDns.length, ...bootstrapDns);
})();

/*
 * MyClash 默认选中补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 作用：改写指定分流策略组的 default-selected。
 *
 * 说明：mihomo 的 select 组支持 default-selected（见源码 SelectorOption），
 *       仅在客户端没有保存过该组的选择时生效；一旦在面板里选过，
 *       profile.store-selected 的缓存会覆盖它。若该名称不在组的 proxies
 *       列表中，内核会静默回落到列表第一项，所以构建脚本会额外断言目标名称存在。
 *
 * 本补丁必须在 discord.js 之后执行，否则看不到它插入的 Discord 策略组。
 */
(() => {
  // 策略组名 -> 默认选中的选项
  const defaultSelectedMap = {
    AI: '日本',
    Discord: '手动选择',
  };

  for (const service of serviceConfigs) {
    const target = defaultSelectedMap[service.name];

    if (target !== undefined) {
      service.defaultSelected = target;
    }
  }

  // 地区组仅在有匹配节点时生成，且上游可能命名为「台湾省」。
  // 根据实际输出设置 Google 默认值，避免无台湾节点时指向不存在的组。
  const originalMain = main;
  main = function (config) {
    const output = originalMain(config);
    const groups = output && output['proxy-groups'];
    if (Array.isArray(groups)) {
      const google = groups.find((group) => group.name === 'Google');
      const taiwan = allNodeGroupDefinitions.find((region) => region.name.includes('台湾'));
      if (google && taiwan && google.proxies.includes(taiwan.name)) {
        google['default-selected'] = taiwan.name;
      }
    }
    return output;
  };
})();

/*
 * MyClash Anthropic 分流补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 规则集：geosite/anthropic.mrs，覆盖 claude.ai / claude.com / anthropic.com，
 * 以及 Anthropic 的 CDN 与 Claude Code 遥测域名。
 *
 * 规则顺序说明：上游 AI 组使用的 category-ai-!cn 已 include:anthropic，
 * 若 AI 规则先执行，Claude 域名会被 AI 组提前匹配，本组永远无法命中。
 * 因此本组插入 serviceConfigs 中 AI 之前，让 Claude 域名优先由「Anthropic」组
 * 接管，其余 AI 服务仍走 AI 组。
 *
 * 默认选中「家宽节点」（住宅/原生 IP 组）；没有家宽节点时内核不会写入该默认值
 * （buildFunctionalGroups 仅在目标存在于 proxies 中时才输出 default-selected）。
 */
(() => {
  const serviceName = 'Anthropic';

  // 上游按 ruleOptionsEnable[组名] 决定是否生成该分流组、是否注册其 rule-provider，
  // 新增的组必须在这里打开开关，否则组与 provider 都不会生成。
  ruleOptionsEnable[serviceName] = true;

  const anthropicService = {
    name: serviceName,
    baseOption: selectBaseOption,
    defaultSelected: '家宽节点',
    providers: {
      anthropic: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/anthropic.mrs`,
        path: './ruleset/anthropic.mrs',
        'path-in-bundle': 'geo/geosite/anthropic.mrs',
      },
    },
    rules: [`RULE-SET,anthropic,${serviceName}`],
  };

  const existingIndex = serviceConfigs.findIndex((service) => service.name === serviceName);

  if (existingIndex >= 0) {
    serviceConfigs.splice(existingIndex, 1);
  }

  const aiIndex = serviceConfigs.findIndex((service) => service.name === 'AI');

  if (aiIndex >= 0) {
    serviceConfigs.splice(aiIndex, 0, anthropicService);
  } else {
    serviceConfigs.push(anthropicService);
  }
})();

/*
 * MyClash 学术资源补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 背景：主流出版商（Elsevier/ScienceDirect、IEEE、Wiley、Springer 等）按源 IP
 * 识别机构订阅，校园网出口 IP 一旦被代理替换就会失去访问权限。因此这里把海外
 * 学术域名交给「Scholar」组，该组默认选中「直连」，保留机构 IP 认证；
 * 在面板把 Scholar 组切到代理后，所有出版商站点随之走代理。
 *
 * 规则顺序（priorityRules 先于 prefixRules 与分流区规则执行）：
 *   1. RULE-SET,google_scholar,默认代理  —— Google Scholar 被墙，单独走代理
 *   2. RULE-SET,scholar,Scholar          —— 全部学术域名交给 Scholar 组
 *
 * 注意：category-scholar-!cn 已 include:google-scholar，若第 2 条先命中，
 * Google Scholar 会被 Scholar 组默认的「直连」截走而无法访问，所以第 1 条必须前置。
 *
 * 国内学术站点（知网、万方等）由 geolocation-cn 直连覆盖，不在这里处理。
 * 校外访问时认证方式换成 CARSI / 校园 VPN，直连规则依然适用。
 */
(() => {
  const serviceName = 'Scholar';

  // 上游按 ruleOptionsEnable[组名] 决定是否生成该分流组、是否注册其 rule-provider
  ruleOptionsEnable[serviceName] = true;

  const scholarService = {
    name: serviceName,
    baseOption: selectBaseOption,
    // 默认直连以保留校园网 IP 的机构订阅认证；切换到代理后所有学术站点走代理
    defaultSelected: '直连',
    direct: true,
    // priority 规则先于分流区规则执行，确保 Google Scholar 不被 Scholar 组的直连截走
    priority: true,
    providers: {
      google_scholar: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/google-scholar.mrs`,
        path: './ruleset/google_scholar.mrs',
        'path-in-bundle': 'geo/geosite/google-scholar.mrs',
      },
      scholar: {
        ...domainRuleProviderBase,
        url: `${ruleSetBaseUrl}geosite/category-scholar-!cn.mrs`,
        path: './ruleset/scholar.mrs',
        'path-in-bundle': 'geo/geosite/category-scholar-!cn.mrs',
      },
    },
    rules: [`RULE-SET,google_scholar,默认代理`, `RULE-SET,scholar,${serviceName}`],
  };

  const existingIndex = serviceConfigs.findIndex((service) => service.name === serviceName);

  if (existingIndex >= 0) {
    serviceConfigs.splice(existingIndex, 1);
  }

  serviceConfigs.push(scholarService);
})();

/*
 * MyClash 地区调整补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 作用：增删地区策略组（当前保留 新加坡 与 台湾，台湾在上游缺失时补齐），
 *       并默认关闭地区自动选择子组，
 *       被移除地区的节点不会被丢弃，而是归入「其他节点」。
 *
 * 移除与去重都按“关键词”而非“完整名称”匹配：上游曾把「台湾省」改名为「台湾」，
 * 一旦改名，按旧名匹配就会静默失效（移除失效 / 重复建组），改用关键词可自动兼容。
 *
 * 注意：脚本内有两个数组——
 *   regionDefinitions        用于判定“是否地区节点”（影响节点过滤与「其他节点」归类）
 *   allNodeGroupDefinitions  用于节点匹配与策略组生成，在加载时已复制为
 *                            [...regionDefinitions, ...rateNodeGroupDefinitions, ...homeNodeGroupDefinitions]
 * 所以增删地区都必须同时处理两者，否则会出现
 * 「地区组没有生成、节点却仍被当作地区节点」或「节点匹配不到地区」的问题。
 */
(() => {
  // 需要移除的地区关键词（当前为空：香港 / 日本 / 美国 / 新加坡 / 台湾 均保留）
  const removedRegionKeywords = [];

  // 需要追加的地区，字段与上游 regionDefinitions 保持一致。
  // 台湾：上游精简版自带的地区定义随时可能被上游删改，这里做兜底——
  // 上游已有（含「台湾省」等旧名，按关键词去重）时不重复建组，缺失时补上。
  const extraRegions = [
    {
      name: '台湾',
      flag: '🇹🇼',
      regex: /🇹🇼|台湾|台北|高雄|(?<![A-Za-z])TWN?(?![A-Za-z])|taiwan/i,
      icon: 'https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Taiwan.png',
    },
  ];

  const shouldRemove = (region) => removedRegionKeywords.some((keyword) => region.name.includes(keyword));

  // 0) 默认关闭地区自动选择子组：地区组内不再附带「X-自动选择」url-test 组，
  //    组内只保留节点列表（默认选中第一项）。仍可在脚本开关或客户端里重新打开。
  ruleOptionsEnable.生成地区自动选择组 = false;

  // 1) 移除地区定义（两个数组都要处理）
  for (const definitions of [regionDefinitions, allNodeGroupDefinitions]) {
    for (let i = definitions.length - 1; i >= 0; i -= 1) {
      if (shouldRemove(definitions[i])) definitions.splice(i, 1);
    }
  }

  // 2) 清理指向被移除地区的默认选中，避免生成指向不存在策略组的配置
  for (const service of serviceConfigs) {
    if (
      typeof service.defaultSelected === 'string' &&
      removedRegionKeywords.some((keyword) => service.defaultSelected.includes(keyword))
    ) {
      delete service.defaultSelected;
    }
  }

  // 3) 追加地区：插到倍率组之前，保持「地区组 → 倍率组」的顺序与全量版一致
  for (const region of extraRegions) {
    // 名称按关键词去重：上游可能用「台湾省」，也可能是「台湾」，任一存在即跳过
    const alreadyDefined = (item) => item.name.includes(region.name) || region.name.includes(item.name);

    if (regionDefinitions.some(alreadyDefined) || allNodeGroupDefinitions.some(alreadyDefined)) continue;

    regionDefinitions.push(region);

    const rateStartIndex = allNodeGroupDefinitions.findIndex((item) => rateNodeGroupDefinitions.includes(item));

    if (rateStartIndex >= 0) {
      allNodeGroupDefinitions.splice(rateStartIndex, 0, region);
    } else {
      allNodeGroupDefinitions.push(region);
    }
  }
})();
