/* 第 15 周框架交流 demo：同一棵 BST，原生 SVG 与 D3 data join 的对照。
   两棵树共用同一份数据和同一个布局函数，只替换“数据 → DOM”这一段。 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var INITIAL = [50, 30, 70, 20, 40, 60, 80, 65];
  var VIEW_W = 560;
  var VIEW_H = 360;
  var root = null;
  var selected = null;
  var lastMessage = "";
  var prevD3Values = new Set();

  var el = {
    input: document.getElementById("value-input"),
    insert: document.getElementById("btn-insert"),
    delete: document.getElementById("btn-delete"),
    random: document.getElementById("btn-random"),
    reset: document.getElementById("btn-reset"),
    status: document.getElementById("status"),
    nativeSvg: document.getElementById("native-svg"),
    nativeNote: document.getElementById("native-note"),
    d3Note: document.getElementById("d3-note"),
    count: document.getElementById("stat-count"),
    height: document.getElementById("stat-height"),
    selected: document.getElementById("stat-selected")
  };

  /* ---------- BST 数据层（与渲染无关） ---------- */

  function newNode(value) {
    return { value: value, left: null, right: null };
  }

  function build(values) {
    var r = null;
    values.forEach(function (value) {
      r = insertNode(r, value).node;
    });
    return r;
  }

  function insertNode(node, value) {
    if (!node) return { node: newNode(value), inserted: true };
    if (value === node.value) return { node: node, inserted: false };
    if (value < node.value) {
      var left = insertNode(node.left, value);
      node.left = left.node;
      return { node: node, inserted: left.inserted };
    }
    var right = insertNode(node.right, value);
    node.right = right.node;
    return { node: node, inserted: right.inserted };
  }

  function removeNode(node, value) {
    if (!node) return { node: null, removed: false };
    if (value < node.value) {
      var left = removeNode(node.left, value);
      node.left = left.node;
      return { node: node, removed: left.removed };
    }
    if (value > node.value) {
      var right = removeNode(node.right, value);
      node.right = right.node;
      return { node: node, removed: right.removed };
    }
    if (!node.left) return { node: node.right, removed: true };
    if (!node.right) return { node: node.left, removed: true };
    var successor = node.right;
    while (successor.left) successor = successor.left;
    node.value = successor.value;
    node.right = removeNode(node.right, successor.value).node;
    return { node: node, removed: true };
  }

  function inorder(node, out) {
    if (!node) return out;
    inorder(node.left, out);
    out.push(node.value);
    inorder(node.right, out);
    return out;
  }

  function findPath(node, value, path) {
    if (!node) return null;
    path.push(node.value);
    if (value === node.value) return path.slice();
    var next = value < node.value ? node.left : node.right;
    var found = findPath(next, value, path);
    path.pop();
    return found;
  }

  function treeHeight(node) {
    if (!node) return 0;
    return 1 + Math.max(treeHeight(node.left), treeHeight(node.right));
  }

  /* ---------- 布局：中序序号当 x，深度当 y ---------- */

  function layoutTree(node) {
    var ordered = inorder(node, []);
    var index = new Map();
    ordered.forEach(function (value, i) { index.set(value, i); });
    var height = treeHeight(node);
    var nodes = [];
    var edges = [];
    var rowGap = height > 1 ? Math.min(66, 276 / (height - 1)) : 0;

    function walk(current, depth, parent) {
      if (!current) return;
      var i = index.get(current.value);
      var x = ordered.length > 1
        ? 36 + (i * (VIEW_W - 72)) / (ordered.length - 1)
        : VIEW_W / 2;
      var entry = { value: current.value, x: x, y: 38 + depth * rowGap, depth: depth };
      nodes.push(entry);
      if (parent) {
        edges.push({
          id: parent.value + "-" + current.value,
          parent: parent.value,
          child: current.value,
          x1: parent.x,
          y1: parent.y,
          x2: x,
          y2: entry.y
        });
      }
      walk(current.left, depth + 1, entry);
      walk(current.right, depth + 1, entry);
    }

    walk(node, 0, null);
    return { nodes: nodes, edges: edges, height: height, count: ordered.length };
  }

  /* ---------- 原生 SVG：清空后整棵重建 ---------- */

  function renderNative(layout, pathValues) {
    var svg = el.nativeSvg;
    svg.innerHTML = "";
    var path = new Set(pathValues || []);

    layout.edges.forEach(function (edge) {
      var line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", edge.x1);
      line.setAttribute("y1", edge.y1);
      line.setAttribute("x2", edge.x2);
      line.setAttribute("y2", edge.y2);
      if (path.has(edge.parent) && path.has(edge.child)) {
        line.setAttribute("class", "on-path");
      }
      svg.appendChild(line);
    });

    layout.nodes.forEach(function (node) {
      var group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "node" +
        (node.value === selected ? " active" : "") +
        (path.has(node.value) ? " on-path" : ""));
      group.setAttribute("transform", "translate(" + node.x + ", " + node.y + ")");

      var circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("r", "21");
      group.appendChild(circle);

      var text = document.createElementNS(SVG_NS, "text");
      text.textContent = node.value;
      group.appendChild(text);

      group.addEventListener("click", function () {
        selectNode(node.value);
      });
      svg.appendChild(group);
    });

    el.nativeNote.textContent =
      "本次清空后重新创建：" + layout.nodes.length + " 个节点、" + layout.edges.length + " 条边。";
  }

  /* ---------- D3：data join，enter / update / exit ---------- */

  function renderD3(layout, pathValues) {
    if (!window.d3) {
      el.d3Note.textContent = "本地 d3.v7.min.js 未加载，无法运行 data join。";
      return;
    }

    var path = new Set(pathValues || []);
    var g = d3.select("#d3-svg").select("g.plot");
    var current = new Set(layout.nodes.map(function (n) { return n.value; }));
    var enterCount = 0;
    var exitCount = 0;
    current.forEach(function (value) { if (!prevD3Values.has(value)) enterCount++; });
    prevD3Values.forEach(function (value) { if (!current.has(value)) exitCount++; });
    var updateCount = current.size - enterCount;

    var links = g.selectAll("line.link")
      .data(layout.edges, function (d) { return d.id; })
      .join(
        function (enter) {
          return enter.append("line")
            .attr("class", "link")
            .attr("x1", function (d) { return d.x1; })
            .attr("y1", function (d) { return d.y1; })
            .attr("x2", function (d) { return d.x2; })
            .attr("y2", function (d) { return d.y2; });
        },
        function (update) { return update; },
        function (exit) { return exit.remove(); }
      );

    links
      .attr("class", function (d) {
        return "link" + (path.has(d.parent) && path.has(d.child) ? " on-path" : "");
      })
      .transition()
      .duration(380)
      .attr("x1", function (d) { return d.x1; })
      .attr("y1", function (d) { return d.y1; })
      .attr("x2", function (d) { return d.x2; })
      .attr("y2", function (d) { return d.y2; });

    var nodes = g.selectAll("g.node")
      .data(layout.nodes, function (d) { return d.value; })
      .join(
        function (enter) {
          var group = enter.append("g")
            .attr("class", "node")
            .attr("transform", function (d) {
              return "translate(" + d.x + ", " + d.y + ")";
            });
          group.append("circle").attr("r", 21);
          group.append("text").text(function (d) { return d.value; });
          return group;
        },
        function (update) { return update; },
        function (exit) { return exit.transition().duration(180).style("opacity", 0).remove(); }
      );

    nodes
      .attr("class", function (d) {
        return "node" +
          (d.value === selected ? " active" : "") +
          (path.has(d.value) ? " on-path" : "");
      })
      .on("click", function (event, d) {
        selectNode(d.value);
      });

    nodes.select("text").text(function (d) { return d.value; });

    nodes
      .transition()
      .duration(380)
      .attr("transform", function (d) {
        return "translate(" + d.x + ", " + d.y + ")";
      });

    el.d3Note.innerHTML =
      "本次 data join：<b>enter " + enterCount + "</b> / update " + updateCount +
      " / <b>exit " + exitCount + "</b>，其余元素保留并过渡到新位置。";
    prevD3Values = current;
  }

  /* ---------- 交互 ---------- */

  function selectedPath() {
    return selected == null ? [] : (findPath(root, selected, []) || []);
  }

  function render(message) {
    var layout = layoutTree(root);
    var path = selectedPath();
    renderNative(layout, path);
    renderD3(layout, path);

    el.count.textContent = layout.count;
    el.height.textContent = layout.height;
    el.selected.textContent = selected == null ? "—" : selected;

    if (message) {
      lastMessage = message;
      el.status.textContent = message;
    }
    if (!root) {
      el.nativeNote.textContent = "树为空。输入一个值并点「插入」重新开始。";
      if (window.d3) el.d3Note.textContent = "树为空，data join 会移除全部节点。";
    }
  }

  function selectNode(value) {
    selected = value;
    var path = findPath(root, value, []) || [];
    render("选中 " + value + "：根节点到该节点的路径为 " + path.join(" → ") + "。");
  }

  function readInput() {
    var value = parseInt(el.input.value, 10);
    if (!Number.isFinite(value) || value < 1 || value > 99) {
      render("请输入 1—99 的整数。");
      return null;
    }
    return value;
  }

  function insertValue(value) {
    var result = insertNode(root, value);
    root = result.node;
    if (!result.inserted) {
      selected = null;
      render("值 " + value + " 已经存在，BST 不重复插入。");
      return;
    }
    selected = value;
    render("插入 " + value + "：原生整棵重建；D3 只 enter 新节点并 update 原有节点。");
  }

  function deleteValue(value) {
    if (!root) {
      render("树为空，没有可删除的节点。");
      return;
    }
    var result = removeNode(root, value);
    root = result.node;
    if (!result.removed) {
      render("值 " + value + " 不在树里。");
      return;
    }
    if (selected === value) selected = null;
    render("删除 " + value + "：原生重绘整棵树；D3 用 exit 移除对应节点。");
  }

  function randomUnused() {
    var used = new Set(inorder(root, []));
    var candidates = [];
    for (var i = 1; i <= 99; i++) if (!used.has(i)) candidates.push(i);
    if (!candidates.length) {
      render("1—99 已经全部插满了，先重置或删除几个节点。");
      return;
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  /* ---------- 事件绑定 ---------- */

  el.insert.addEventListener("click", function () {
    var value = readInput();
    if (value != null) insertValue(value);
  });

  el.delete.addEventListener("click", function () {
    var value = readInput();
    if (value != null) deleteValue(value);
  });

  el.random.addEventListener("click", function () {
    var value = randomUnused();
    if (value == null) return;
    el.input.value = value;
    insertValue(value);
  });

  el.reset.addEventListener("click", function () {
    root = build(INITIAL);
    selected = null;
    el.input.value = 35;
    render("已重置为初始树：50 / 30 / 70 / 20 / 40 / 60 / 80 / 65。");
  });

  el.input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      var value = readInput();
      if (value != null) insertValue(value);
    }
  });

  root = build(INITIAL);
  render("初始树：50 / 30 / 70 / 20 / 40 / 60 / 80 / 65。点节点可高亮根到该节点的路径。");
})();
