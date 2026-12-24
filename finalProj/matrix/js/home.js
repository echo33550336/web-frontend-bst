/**
 * home.js —— 首页的 Vue 3 应用
 *
 * 用 Vue 渲染三张难点卡片、开始按钮和学习进度；星云、启幕、转场仍由原生脚本负责。
 */
(function (global) {
  "use strict";

  if (!global.Vue) return;

  var names = { d1: "① 插入路径", d2: "② 删除双孩子", d3: "③ 插入顺序" };

  var cards = [
    {
      key: "d1",
      href: "d1.html",
      title: "① 插入时的比较路径",
      body: "拖动插入值，看区间怎么收窄、候选位置怎么从 8 个掉到 1 个——路径唯一，位置就被确定了。",
      go: "进入难点 1",
      art: `<svg viewBox="0 0 160 92">
        <line class="e" x1="80" y1="16" x2="45" y2="46"/>
        <line class="e hot" x1="80" y1="16" x2="115" y2="46"/>
        <line class="e" x1="45" y1="46" x2="28" y2="76"/>
        <line class="e" x1="45" y1="46" x2="62" y2="76"/>
        <line class="e" x1="115" y1="46" x2="98" y2="76"/>
        <line class="e hot" x1="115" y1="46" x2="132" y2="76"/>
        <circle class="n" cx="80" cy="16" r="7"/>
        <circle class="n" cx="45" cy="46" r="6"/>
        <circle class="n hot" cx="115" cy="46" r="6"/>
        <circle class="n" cx="28" cy="76" r="5"/>
        <circle class="n" cx="62" cy="76" r="5"/>
        <circle class="n hot" cx="98" cy="76" r="5"/>
        <circle class="n" cx="132" cy="76" r="5"/>
      </svg>`,
    },
    {
      key: "d2",
      href: "d2.html",
      title: "② 删除双孩子：为什么用后继替换",
      body: "一步一步走：进右子树、一路向左、摘下后继、挂到被删位置。中途要你选候选，选错当场演示后果。",
      go: "进入难点 2",
      art: `<svg viewBox="0 0 160 92">
        <line class="e" x1="80" y1="16" x2="45" y2="46"/>
        <line class="e hot" x1="80" y1="16" x2="115" y2="46"/>
        <line class="e" x1="45" y1="46" x2="28" y2="76"/>
        <line class="e" x1="45" y1="46" x2="62" y2="76"/>
        <line class="e hot" x1="115" y1="46" x2="92" y2="76"/>
        <circle class="n target" cx="80" cy="16" r="8"/>
        <circle class="n" cx="45" cy="46" r="6"/>
        <circle class="n hot" cx="115" cy="46" r="6"/>
        <circle class="n" cx="28" cy="76" r="5"/>
        <circle class="n" cx="62" cy="76" r="5"/>
        <circle class="n hot" cx="92" cy="76" r="5"/>
      </svg>`,
    },
    {
      key: "d3",
      href: "d3.html",
      title: "③ 插入顺序与树退化",
      body: "同一批数据，两棵树同步长高。随机顺序和升序插入，树高和查找步数差多少，一眼看出来。",
      go: "进入难点 3",
      art: `<svg viewBox="0 0 160 92">
        <line class="e" x1="34" y1="18" x2="22" y2="40"/>
        <line class="e" x1="34" y1="18" x2="46" y2="40"/>
        <line class="e" x1="46" y1="40" x2="58" y2="60"/>
        <line class="e hot" x1="116" y1="18" x2="128" y2="40"/>
        <line class="e hot" x1="128" y1="40" x2="140" y2="62"/>
        <circle class="n" cx="34" cy="18" r="6"/>
        <circle class="n" cx="22" cy="40" r="5"/>
        <circle class="n" cx="46" cy="40" r="5"/>
        <circle class="n" cx="58" cy="60" r="5"/>
        <circle class="n hot" cx="116" cy="18" r="6"/>
        <circle class="n hot" cx="128" cy="40" r="5"/>
        <circle class="n hot" cx="140" cy="62" r="5"/>
      </svg>`,
    },
  ];

  var app = global.Vue.createApp({
    data: function () {
      return {
        cards: cards,
        startHref: "d1.html",
        startLabel: "开始：难点 1 · 插入比较路径 →",
        done: [],
      };
    },
    computed: {
      progressText: function () {
        var self = this;
        var labels = this.done.map(function (key) {
          return names[key] || key;
        });
        return "学习进度：" + this.done.length + " / 3 个难点已经探索过（" +
          labels.join("、") + "）。换台设备或清空浏览器数据会重置。";
      },
    },
    mounted: function () {
      if (global.App && global.App.progress) {
        this.done = global.App.progress.summary(["d1", "d2", "d3"]).done;
      }
    },
  });

  app.mount("#home-app");
})(window);
