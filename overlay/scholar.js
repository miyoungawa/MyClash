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
        ...ruleProviderCommonDomain,
        url: `${ruleSetBaseUrl}geosite/google-scholar.mrs`,
        path: './ruleset/google_scholar.mrs',
        'path-in-bundle': 'geo/geosite/google-scholar.mrs',
      },
      scholar: {
        ...ruleProviderCommonDomain,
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
