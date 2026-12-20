# 雨夜便利店街角 · Rainy Konbini Diorama

**[下载单文件，离线体验 ↓](https://github.com/Ma-Jt/rainy-konbini-diorama/releases/latest/download/Rainy-Konbini-Diorama.html)**　·　[在线观看](https://ma-jt.github.io/rainy-konbini-diorama/)　·　[查看 Releases](https://github.com/Ma-Jt/rainy-konbini-diorama/releases/latest)

**Rainy-Konbini-Diorama.html**（1.40 MiB）　双击文件，在支持 WebGL 2 的浏览器中即可断网观赏，全程无任何 UI 界面遮挡。

[![雨夜便利店街角三渲二微缩三维模型全景](showcase/cover.jpg)](https://ma-jt.github.io/rainy-konbini-diorama/)

## 雨落星夜マート，一座可旋转收藏的街角微缩景观

整座街角被收进一块完整的正方形底座里。视觉中心是彻夜亮灯的日式便利店「星夜マート 24H」：薄荷绿、暖白与珊瑚橙三色招牌在雨幕下发着柔和的光，透过橱窗能看见杂志架、彩色货架、收银台、热食柜与冷饮冰柜。

门廊雨棚下停着薄荷色通勤自行车、三分类回收箱、雨伞架与手冲咖啡立牌；右侧紧贴冷热两台发光自动贩卖机与带车轮挡块的 `軽` / `P` 停车位；左侧是由二层日式公寓切片、町内会公告栏、凸面镜、暖灯与空调外机围合出的社区小巷入口。转角处的路灯洒下暖金色雨雾光锥，与两道湿滑反光斑马线、排水沟格栅、电线杆垂坠电线及路面实时积水倒影构成安静的二次元雨夜一角。

| 橱窗陈列、自动门与湿滑街角近景 | 社区小巷入口、公告栏与二层暖窗 |
| :---: | :---: |
| [![橱窗陈列、自动门与湿滑街角近景](showcase/detail.jpg)](showcase/detail.jpg) | [![社区小巷入口、公告栏与二层暖窗](showcase/scene.jpg)](showcase/scene.jpg) |
| **冷热自动贩卖机、停车位与屋后细节** | **全景微缩底座与实时水洼倒影** |
| [![冷热自动贩卖机、停车位与屋后细节](showcase/rear.jpg)](showcase/rear.jpg) | [![全景微缩底座与实时水洼倒影](showcase/cover.jpg)](showcase/cover.jpg) |

## 操作

| 动作 | 操作方式 |
| --- | --- |
| 环绕旋转 | 按住鼠标左键拖动（或单指滑动） |
| 缩放拉近 / 拉远 | 滚动鼠标滚轮（或双指捏合） |
| 平移视角 | 按住鼠标右键拖动（或双指拖动） |
| 复位默认视角 | 双击画面 |

## 工程与版本

[离线单文件网页](雨夜便利店街角.html)内嵌 Three.js r160、三渲二自定义着色与轮廓线管线、实时平面镜面水洼反射、程序化日式贴图与霓虹辉光后处理；仓库同时保留模块化源码 [index.html](index.html)、[src/](src/)、[vendor/](vendor/)、[build_standalone.py](build_standalone.py) 与本地启动脚本 [启动.command](启动.command)。

在项目根目录执行 `python3 build_standalone.py` 可重新构建 `雨夜便利店街角.html` 与 GitHub Pages 发布的 `docs/index.html`。可比较同系列微缩/建筑 3D 场景[《松溪山居》](https://github.com/Ma-Jt/pinebrook-forest-cottage)、[《夕凪坂》](https://github.com/Ma-Jt/yunagizaka)与[《瓶中沧海》](https://github.com/Ma-Jt/ocean-in-a-bottle)。

制作模型　`Gemini 4 Neon`
