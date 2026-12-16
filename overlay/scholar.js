/*
 * MyClash 学术资源补丁
 *
 * 本文件不会修改上游 Script.js。
 * tools/build.mjs 会把本补丁追加到最新版上游脚本末尾。
 *
 * 背景：主流出版商（Elsevier/ScienceDirect、IEEE、Wiley、Springer 等）按源 IP
 * 识别机构订阅，校园网出口 IP 一旦被代理替换就会失去访问权限。因此这里把海外
 * 学术域名整体直连，只把必须代理的 Google Scholar 单独前置。
 *
 * 规则顺序（priorityRules 先于 prefixRules 执行）：
 *   1. RULE-SET,google_scholar,Scholar  —— priority 规则，最先命中
 *   2. RULE-SET,scholar,直连             —— 其余学术域名直连，保留机构 IP 认证
 *
 * 注意：category-scholar-!cn 已 include:google-scholar，若直连规则先执行，
 * Scholar 会被直连并因被墙而无法访问，所以第 1 条必须走 priority。
 *
 * 国内学术站点（知网、万方等）由 geolocation-cn 直连覆盖，不在这里处理。
 * 校外访问时认证方式换成 CARSI / 校园 VPN，直连规则依然适用。
 */
(() => {
  const serviceName = 'Scholar';

  // 上游按 ruleOptionsEnable[组名] 决定是否生成该分流组、是否注册其 rule-provider
  ruleOptionsEnable[serviceName] = true;

  // 直连规则不随「Scholar」开关关闭而消失，所以该 provider 挂在 baseRuleProviders 上
  baseRuleProviders.scholar = {
    ...ruleProviderCommonDomain,
    url: `${ruleSetBaseUrl}geosite/category-scholar-!cn.mrs`,
    path: './ruleset/scholar.mrs',
    'path-in-bundle': 'geo/geosite/category-scholar-!cn.mrs',
  };

  const scholarProxyService = {
    name: serviceName,
    baseOption: selectBaseOption,
    defaultSelected: '默认代理',
    // 组内附带「直连」选项（与 FCM / Microsoft 等组一致），默认仍走「默认代理」
    direct: true,
    // priority 规则先于 prefixRules 执行，确保 Scholar 不被下面的直连规则截走
    priority: true,
    providers: {
      google_scholar: {
        ...ruleProviderCommonDomain,
        url: `${ruleSetBaseUrl}geosite/google-scholar.mrs`,
        path: './ruleset/google_scholar.mrs',
        'path-in-bundle': 'geo/geosite/google-scholar.mrs',
      },
    },
    rules: [`RULE-SET,google_scholar,${serviceName}`],
  };

  const existingIndex = serviceConfigs.findIndex((service) => service.name === serviceName);

  if (existingIndex >= 0) {
    serviceConfigs.splice(existingIndex, 1);
  }

  serviceConfigs.push(scholarProxyService);

  const scholarDirectRule = 'RULE-SET,scholar,直连';

  if (!prefixRules.includes(scholarDirectRule)) {
    const cnRuleIndex = prefixRules.indexOf('RULE-SET,geolocation-cn,直连');

    prefixRules.splice(cnRuleIndex >= 0 ? cnRuleIndex : 0, 0, scholarDirectRule);
  }
})();
