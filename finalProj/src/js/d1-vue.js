/**
 * d1-vue.js —— 难点 1 右侧参数面板的 Vue 3 版本
 *
 * 只负责参数滑块的渲染与输入事件；树的算法、SVG 渲染仍在 d1.js / tree.js。
 * D1 通过 window.D1Panel 把候选数、播放状态写进响应式 ref，
 * 再由 Vue 的 watchEffect 同步到页面上原有的 #panel-candidates / #status。
 */
(function (global) {
  "use strict";

  if (!global.Vue) {
    global.D1Panel = null;
    return;
  }

  var Vue = global.Vue;

  function mount(box, onChange) {
    var state = Vue.reactive({
      params: [],
      values: {},
      candidates: "—",
      status: "第 1 / 1 步",
    });

    var app = Vue.createApp({
      setup: function () {
        function input(key) {
          onChange(key, Number(state.values[key]));
        }

        Vue.watchEffect(function () {
          var candidateEl = document.getElementById("panel-candidates");
          if (candidateEl) candidateEl.textContent = String(state.candidates);
          var statusEl = document.getElementById("status");
          if (statusEl) statusEl.textContent = state.status;
        });

        return { state: state, input: input };
      },
      template: `
        <div class="param" v-for="p in state.params" :key="p.key">
          <label :for="'param-' + p.key">{{ p.label }}</label>
          <input
            type="range"
            :id="'param-' + p.key"
            :min="p.min"
            :max="p.max"
            :step="p.step"
            v-model.number="state.values[p.key]"
            @input="input(p.key)"
          />
          <span class="readout">{{ state.values[p.key] }}</span>
        </div>
      `,
    });

    app.mount(box);

    return {
      setParams: function (params, values) {
        state.params = params;
        state.values = Object.assign({}, values);
      },
      setCandidate: function (value) {
        state.candidates = String(value);
      },
      setStatus: function (value) {
        state.status = value;
      },
    };
  }

  global.D1Panel = { mount: mount };
})(window);
