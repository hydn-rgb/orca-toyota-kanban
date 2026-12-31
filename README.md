# Toyota Retrospective

丰田生产看板风格的任务复盘插件（Orca sidebar panel）：**安灯 andon 状态 + 完成度 1–10 打分 + 左右滑动卡片 + 五因（直接/间接/根本/内部/外部）+ 三泳道看板 + 老牌黑客社区元认知四步草案**。

![Toyota Retrospective](assets/screenshot.png)

## 功能

- **左右滑动小卡片**：拖动、点“上一张/下一张”、点圆点，或聚焦后按 `←` / `→`；每张卡显示任务、状态、完成度 1–10、五因和来源。
- **「?」解释区（v0.1.1）**：五因每行末尾有小问号按钮，点开在卡片内展开解释区：这条是什么（五因层级说明）+ 术语解释（内置词表本地匹配，不联网）+ 关联推理（把五因串成一条链并给头脑风暴方向）。如果你在导入的 JSON 里为某条原因自带 `explain`，则优先展示你写的那段解释。
- **丰田看板**：停滞 / 进行中 / 已完成三条泳道，点卡片跳到上方卡片查看。
- **筛选**：全部 / 停滞 / 进行中 / 已完成。
- **元认知四步**：先写下来 → 最小可验证实验 → 同侪挑错/无责复盘 → 改流程而非只改结果。
- **KPI 动态统计**：任务数 / 停滞 / 完成 / 均分（以及三泳道计数）都由当前卡片现算，导入或恢复演示数据后自动更新，不再手写计数。
- **复制日报摘要**：点「复制日报摘要」在本地生成给早报/晚报用的纯文本（ISO 日期、统计、停滞卡清单含标题/完成度/date/来源；`date` 是 `YYYY-MM-DD` 时附带停滞天数，其他写法原样输出），写入剪贴板；剪贴板不可用时在面板内显示文本供手动复制。不联网。
- **本地 JSON 导入导出**：插件只自带演示数据，不包含任何私人信息；导入的数据仅保存在本机浏览器 `localStorage`，不会上传。导入会校验（必须含至少一张卡的 `cards` 数组），失败给出可读提示且保留当前数据；导出文件名带日期 `toyota-kanban-export-YYYY-MM-DD.json`。

## 安装

从 Orca 社区目录（Orca Market）搜索 **Toyota Retrospective**，或直接：

```sh
orca plugin install hydn-rgb/orca-toyota-kanban
```

本地开发：

```sh
orca plugin validate .
orca plugin dev load .
orca plugin open hydn-rgb.toyota-retrospective --panel toyota-retrospective
```

打开右侧栏插件面板后即可使用。

## 导入自己的复盘数据

在面板底部点 **导入 JSON**，选择类似下面的 JSON（只读本地）：

```json
{
  "cards": [
    {
      "id": 1,
      "title": "任务名",
      "date": "12-31",
      "status": "stalled",
      "bucket": "stalled",
      "score": 4,
      "source": "Item / worklog",
      "direct": "直接原因",
      "indirect": "间接原因",
      "root": "根本原因",
      "internal": "内部原因",
      "external": "外部原因",
      "explain": {
        "root": "这条根本原因的通俗解释（可选）",
        "direct": { "text": "术语解释正文", "link": "关联推理 / 头脑风暴方向（可选）" }
      }
    }
  ],
  "steps": [
    { "n": 1, "title": "先写下来", "desc": "把问题、假设、证据和卡点写下来。" }
  ]
}
```

`bucket` 取 `stalled` / `active` / `done`，`score` 为 1–10；也支持直接导入卡片数组；`steps` 可省略（使用内置默认）。导入后可再导出；导出 JSON 里的 `counts` 按卡片重新计算，旧文件里带的手写 `counts` 会被忽略。导入非法 JSON 或缺少 `cards` 时只提示、不改动当前数据。

### 日报摘要格式

「复制日报摘要」生成固定的纯文本，首行是 ISO 日期（如 `2026-12-31`），第二段是 `总卡数 / 停滞 / 进行中 / 完成 / 均分`（与 KPI 同源），然后是停滞卡清单（最多 10 张，不足全列）：`序号. 标题｜完成度 x/10｜date …｜来源 …`；`date` 为 ISO 日期时显示 `（停滞 N 天）`。

### 可选字段 `explain`

每张卡可以为五因任意一条（`direct` / `indirect` / `root` / `internal` / `external`）自带解释，值是字符串，或 `{ "text": "…", "link": "…" }`。有自带解释时，点「?」优先显示它（`link` 显示在“关联推理”段）；没带时走内置词表 + 五因链路自动生成。`explain` 随导入导出一并保留。

## 隐私与权限

- 仅 `sandboxed-ui`，**不需要任何 host 能力**（`capabilities: []`）；不读取工作区、终端或文件。
- 发布仓库只含演示数据；不要把你自己的复盘 JSON 提交到公开仓库。

## 开发

```sh
orca plugin validate .
orca plugin test . --json
orca plugin dev watch . --check --shot .orca/shots --json
```

`orca plugin test` 会跑 `tests/panel.test.mjs`（node:test）：覆盖 `computeCounts` / `normalize`（演示 KPI 12/4/6/6.4、陈旧 `counts` 被重算、`explain` 往返不丢）、`normExplain`、日报摘要内容与导入校验、面板无网络调用。

## License

MIT © 2026 hydn-rgb
