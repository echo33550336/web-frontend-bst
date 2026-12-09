/**
 * home-vue.js —— 正式版的首页 Vue 3 应用
 *
 * 三张难点卡片、开始按钮、学习进度由 Vue 渲染；
 * 星云和页面转场仍由 style.css / common.js 负责。
 */
(function (global) {
  "use strict";

  if (!global.Vue) return;

  var names = { d1: "① 插入路径", d2: "② 删除双孩子", d3: "③ 插入顺序" };
  var cards = [
    {
      key: "d1",
      href: "d1.html",
      type: "参数探索型 · 约 2 分钟",
      title: "① 插入时的比较路径",
      body: "拖动插入值，看区间怎么收窄、候选位置怎么从 8 个掉到 1 个——路径唯一，位置就被确定了。",
      go: "进入难点 1"
    },
    {
      key: "d2",
      href: "d2.html",
      type: "步进推演型 + 操作判定 · 约 4 分钟",
      title: "② 删除双孩子：为什么用后继替换",
      body: "一步一步走：进右子树、一路向左、摘下后继、挂到被删位置。中途要你选候选，选错当场演示后果。",
      go: "进入难点 2"
    },
    {
      key: "d3",
      href: "d3.html",
      type: "对照比较型 · 约 3 分钟",
      title: "③ 插入顺序与树退化",
      body: "同一批数据，两棵树同步长高。随机顺序和升序插入，树高和查找步数差多少，一眼看出来。",
      go: "进入难点 3"
    }
  ];

  global.Vue.createApp({
    data: function () {
      return {
        cards: cards,
        startHref: "d1.html",
        startLabel: "开始：难点 1 · 插入比较路径 →",
        done: []
      };
    },
    computed: {
      progressText: function () {
        if (!this.done.length) return "";
        return "学习进度：" + this.done.length + " / 3 个难点已经探索过（" +
          this.done.map(function (key) { return names[key] || key; }).join("、") +
          "）。换台设备或清空浏览器数据会重置。";
      }
    },
    mounted: function () {
      if (!global.App || !App.progress) return;
      var s = App.progress.summary(["d1", "d2", "d3"]);
      this.done = s.done || [];
    }
  }).mount("#home-app");
})(window);
