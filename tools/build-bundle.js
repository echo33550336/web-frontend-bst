/**
 * tools/build-bundle.js —— 生成 file:// 离线双击版的数据包
 *
 * GitHub Pages / 本地服务器仍然 fetch data/*.json；
 * 教师机没有 Python/Node 时，可直接双击 matrix/index.html。
 * 浏览器在 file:// 下会拦截 fetch，common.js 就会回退读取这里内联的数据。
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const keys = ["d1", "d2", "d3"];

function build(dir, outFile) {
  const all = {};
  for (const key of keys) {
    all[key] = JSON.parse(fs.readFileSync(path.join(ROOT, dir, key + ".json"), "utf8"));
  }
  const body = "/* 由 tools/build-bundle.js 生成；改 data/*.json 后运行 npm run bundle */\n" +
    "window.__BST_DATA__ = " + JSON.stringify(all) + ";\n";
  fs.writeFileSync(path.join(ROOT, outFile), body, "utf8");
  console.log("wrote " + outFile + " (" + Buffer.byteLength(body) + " bytes)");
}

build("data", "data/bundle.js");
build("matrix/data", "matrix/data/bundle.js");
