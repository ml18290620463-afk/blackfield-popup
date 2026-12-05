# 最新 Hero 验收：白色兜帽小女孩

用户最新变更：取消双麻花辫，戴起白色兜帽。角色 20 片厚卡纸，高约 3.6，厚度 0.055；保留五组上下两段斗篷铰链、速度扬起、转身惯性、FlapSpring 回荡与地面足迹。

固定时钟：静态 3.2 秒；行走后 0.35 / 0.75 秒；停止后回头 0.85 秒，随后每 0.1 秒检测共 18 次。所有 `__papercraft.clips()` 结果为空，控制台错误为 0。capture.py 最终输出：no card cuts into another, standing or walking。

验证图：qa/hero/front.png、side.png、back.png、walk-1.png、walk-2.png、turn.png、field-0.png、field-180.png。近景隐藏植物，完整花海截图保留植物。

高光测量：8 张图 RGB 三通道均 >=250 的像素占比均为 0%；这是全帧阈值统计，非独立材质掩码测量。采样验收不构成所有可能输入的数学无交证明。

详细机器记录：qa/hero/validation.json、highlights.json。早期 qa 目录其他截图为旧角色，仅本目录 hero 的顶层截图和 capture-final 是本次结果。
