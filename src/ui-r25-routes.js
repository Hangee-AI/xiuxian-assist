/* R25-B-1 · 入口路由配置（原型 / 落地共用）
 * 目的：把「后山秘境 / 御剑云游」的落点从 UI 里抽出来，
 * 兼容 main 现状（shijing / yujian）与 B6 切换（backhill / yunjian），
 * 不在任何界面模板里写死 shijing.html。
 */
(function (global) {
  'use strict';

  var ROUTE_PROFILES = {
    main: {
      id: 'main',
      label: 'main · shijing / yujian',
      routes: {
        backhill: './shijing.html',
        yunjian: './yujian.html?from=scenes'
      }
    },
    b6: {
      id: 'b6',
      label: 'B6 · backhill / yunjian',
      routes: {
        backhill: './backhill.html?from=lingxu2d',
        yunjian: './yunjian.html?from=scenes'
      }
    }
  };

  var DEFAULT_PROFILE = 'main';

  function getProfile(id) {
    return ROUTE_PROFILES[id] || ROUTE_PROFILES[DEFAULT_PROFILE];
  }

  function resolveRoute(profileId, key) {
    var profile = getProfile(profileId);
    if (!profile || !profile.routes) return '';
    return profile.routes[key] || '';
  }

  global.R25Routes = {
    profiles: ROUTE_PROFILES,
    defaultProfile: DEFAULT_PROFILE,
    getProfile: getProfile,
    resolve: resolveRoute
  };
})(window);
