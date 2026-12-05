# GLB 主角接入验收

唯一主角来源：assets/hero/hero.glb，复制自 /Users/leeyto/Desktop/blackfield-refs/hero.glb。用户指定的 clean-sheets 子目录不存在，使用同一参考目录下的实际文件。

旧 hero.js 拼装实现已全部替换，旧角色裁图脚本已移除。Three.js 与官方 GLTFLoader 均为 r187。Box3 等比校准静态高度 3.6，鞋底最低点 0，正面 +Z。原始颜色贴图不修改。材质 roughness=0.94、metalness=0、envMapIntensity=0.08，禁用原粗糙度/金属度贴图以确保参数生效。

模型为单网格、274176 顶点，无动画。已实现兼容 AnimationMixer 分支、连续空间风场、静止微风/速度后扬/转向侧甩与微小根节点轻颠。深度与距离阴影使用相同风场。源模型没有独立衣物/丝带标签，区域由连续空间遮罩近似选取；不是独立布料模拟或骨骼步行动画。

固定时钟截图：front.png、side.png（行进）、back.png、walk-1.png、walk-2.png、turn.png；field-0.png、field-180.png（1440×900）；mobile-0.png、mobile-180.png（390×844）。three-views.png 为三视图，reference-comparison.png 由 ab_sheet.py 生成。官方 capture.py 输出 capture/overview.png。

validation.json：控制台错误为 0；所有采样 clips()=[]。注意 cardClips 仅检测注册纸片，不能验证 GLB 内部三角形自交，因此不构成 GLB 零穿模证明。已查看代表正侧面和全景，未见风场撕裂；源模型的几何和原始绘制细节保持原样。

measure.json / measure.txt：12 PASS，8 WARN；近景留白、景深、纸纹密度等通用纸艺阈值未全部通过。没有为了指标重绘用户贴图。

保持原有 24 种、300 株花海、沙地、足迹、回头运镜、无字图标界面和音效代码。
