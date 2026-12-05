# Clean sheets 接入验收

已切换到六张 flora-clean 原图，依从左到右顺序输出 24 对彩面/黑面 PNG。实际来源为 blackfield-refs 根目录（clean-sheets 子目录不存在）。300 株、24 物种，双面 imageCard，厚度为高度的 1.8%，轮廓侧壁包括镂空孔洞，Alpha 深度阴影；保留现有红笠主角和无文字界面。

24/24 对 Alpha 逐像素一致。体检图未见明显地面残影或邻株碎片，13/14 已分离，11 已增加浅色花瓣内部保护，15/24 浅色部位保留。白底 JPEG 无法唯一反推原始 Alpha，细小亮边仍可见，不能宣称数学无损或逐像素零白边。

固定时钟：初始 3.2 秒；步行追加 0.7 秒；转向追加 0.85 秒及 18 次 0.1 秒扫描。所有记录 clips=[]，控制台错误 0。clips 检查针对已注册主角卡纸，不覆盖植物透明像素轮廓碰撞；因此不是全场所有几何的零穿模证明。截图检查未见明显背面透色；单帧截图不能证明全时域无闪烁。

透光采用哑光发光贴图近似与 Alpha 覆盖，不是物理薄纸透射模拟。场景灯光、褐色切边和曝光会改变原图在屏幕上的颜色，不能称最终画面与原图像素完全相同。

## measure.py

|画面|过曝像素|沙地留白|警告|
|---|---:|---:|---|
|桌面黑面|0%|26.1%|chromaP95=11.3、shadowWarmth=-0.133：对应低彩冷色方向|
|桌面彩面|0%|29.3%|lumaP50=0.753，略高于默认 0.75|
|390px 彩面|0.03%|44.3%|lumaP50=0.803；toothRms=0.0097，颗粒低于默认范围|

以上警告保留，未改写为全部通过。1440×900 与 390×844 均成功渲染。

## 所有截图

- [六株黑面](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/test-0.png)
- [六株切边](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/test-90.png)
- [六株彩面](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/test-180.png)
- [低角度裁片与投影](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/test-shadow.png)
- [黑面全景](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/field-0.png)
- [侧面临界全景](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/field-90.png)
- [彩面全景](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/field-180.png)
- [行进前](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/walk-before.png)
- [行进后](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/walk-after.png)
- [转向](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/turn.png)
- [蹲下微距](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/macro.png)
- [390px 黑面](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/mobile-0.png)
- [390px 彩面](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/mobile-180.png)
- [官方 capture 全景](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/overview.png)

## 数据与体检

- [彩面体检](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/cutouts_check.png)
- [黑面体检](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/black_cutouts_check.png)
- [提取验证](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/cutouts_validation.json)
- [运行验证](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/validation.json)
- [完整指标](/Users/leeyto/Documents/Codex/2026-12-05/codex-add-dir-users-leeyto-agents/outputs/blackfield-popup/frames/clean-qa/measurements.json)
