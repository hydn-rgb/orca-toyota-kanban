# Toyota Retrospective

丰田生产看板风格的任务复盘插件（Orca sidebar panel）：**安灯 andon 状态 + 完成度 1–10 打分 + 左右滑动卡片 + 五因（直接/间接/根本/内部/外部）+ 三泳道看板 + 老牌黑客社区元认知四步草案**。

![Toyota Retrospective](assets/screenshot.png)

## 功能

- **左右滑动小卡片**：拖动、点“上一张/下一张”、点圆点，或聚焦后按 `←` / `→`；每张卡显示任务、状态、完成度 1–10、五因和来源。
- **丰田看板**：停滞 / 进行中 / 已完成三条泳道，点卡片跳到上方卡片查看。
- **筛选**：全部 / 停滞 / 进行中 / 已完成。
- **元认知四步**：先写下来 → 最小可验证实验 → 同侪挑错/无责复盘 → 改流程而非只改结果。
- **本地 JSON 导入导出**：插件只自带演示数据，不包含任何私人信息；导入的数据仅保存在本机浏览器 `localStorage`，不会上传。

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
      "external": "外部原因"
    }
  ],
  "steps": [
    { "n": 1, "title": "先写下来", "desc": "把问题、假设、证据和卡点写下来。" }
  ]
}
```

`bucket` 取 `stalled` / `active` / `done`，`score` 为 1–10；也支持直接导入卡片数组；`steps` 可省略（使用内置默认）。导出的 JSON 可再导回。

## 隐私与权限

- 仅 `sandboxed-ui`，**不需要任何 host 能力**（`capabilities: []`）；不读取工作区、终端或文件。
- 发布仓库只含演示数据；不要把你自己的复盘 JSON 提交到公开仓库。

## 开发

```sh
orca plugin validate .
orca plugin test . --json
orca plugin dev watch . --check --shot .orca/shots --json
```

## License

MIT © 2026 hydn-rgb
