# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

520 浪漫卡片 — 一个表白场景的互动页面，包含网页版和微信小程序版。

## Dual Version Architecture

本项目同时维护两个版本：

- **网页版**: `index.html` — 纯 HTML/CSS/JS 单文件，直接浏览器打开
- **小程序版**: `miniprogram/` — 微信小程序工程，用微信开发者工具导入运行

两者功能一致（星空、花瓣、心跳、粒子、打字机情话、音乐），但实现方式不同：

| 功能 | 网页版 | 小程序版 |
|------|--------|----------|
| 星空/粒子 | Canvas 2D + requestAnimationFrame | Canvas 2D（`<canvas type="2d">`）|
| 花瓣飘落 | 动态创建 DOM + CSS animation | `wx:for` 渲染 + CSS animation |
| 心形 | SVG path + CSS animation | 纯 CSS（::before/::after + rotate45deg）|
| 打字机情话 | setTimeout + DOM textContent | setInterval + `this.setData()` |
| 音乐 | Web Audio API 合成 | `wx.createInnerAudioContext()` + 本地 mp3 |

## Mini Program Structure

```
miniprogram/
├── app.js / app.json / app.wxss    # 全局入口和配置
├── project.config.json              # 开发者工具项目配置 (appid: wx41b5ab65e4122671)
├── assets/bgm.mp3                   # 本地背景音乐（月亮代表我的心钢琴版，~251KB）
└── pages/index/                     # 单页应用，所有功能在一个页面
    ├── index.wxml                   # 模板
    ├── index.wxss                   # 样式（含 @keyframes 动画）
    ├── index.js                     # 逻辑（Canvas、打字机、音乐控制）
    └── index.json                   # 页面配置
```

## Development

**网页版**: 直接用浏览器打开 `index.html`

**小程序版**: 用微信开发者工具导入 `miniprogram/` 目录，使用测试号或已配置的 appid

## Key Implementation Notes

- 小程序使用自定义导航栏（`"navigationStyle": "custom"`），音乐按钮通过 `wx.getMenuButtonBoundingClientRect()` 动态定位以避开系统胶囊按钮
- Canvas 使用新版 2D 接口，需在 `onReady` 后通过 `wx.createSelectorQuery()` 获取节点
- 音乐按钮固定在左侧（`left: 30rpx`），避免与右侧胶囊按钮冲突
- 花瓣数据在 `onLoad` 中一次性生成到 data 数组，由 WXML `wx:for` 渲染
- 心形使用纯 CSS 绘制（正方形 + ::before/::after 两个圆形 + rotate(45deg)），小程序不支持 SVG
