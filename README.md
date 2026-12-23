# 计量箱巡视建档 · 数字孪生演示

这是一个可离线打开的 Three.js 单页演示，以郑州市作业总览为入口，支持区县、作业台区逐级下钻到巡视工作台，并融合：

- `meterBoxFiling-commonDB`：计量箱、电能表、开关、互感器、采集终端等建档数据结构；
- `meterBoxFiling-chargingPile-充电桩`：巡视计划、工单下载、现场检查、离线提交与服务端同步流程。

## 技术栈

- Three.js（来自参考项目的离线运行时）
- OrbitControls 交互视角
- 程序化构建计量箱、箱门、电能表、开关、互感器、采集终端
- HTML 信息层负责业务状态与流程交互

## 打开方式

直接双击 `index.html`，或在当前目录启动任意静态服务器：

```bash
python3 -m http.server 8765
```

然后访问 `http://127.0.0.1:8765/`。

GitHub Pages 在线预览：<https://blues-web.github.io/meter-box-patrol-digital-twin/>

## 演示流程

1. 从郑州市全域统计总览开始，通过地图或列表下钻到区县与作业台区；
2. 管理端创建并下发当前台区的巡视计划；
3. 系统生成工单并派发给台区巡视作业人员；
4. 现场人员依次确认到达台区、扫描箱表条码，再逐项完成箱体外观、电能表、开关、互感器、采集终端和运行环境检查；
5. 现场数据提交至巡视前置服务，并同步到用电信息采集服务器；
6. 更新档案、箱表关系、采集关系和拓扑关系，工单归档，巡视计划完成。

页面还包含：

- 一键演示：按最小操作粒度执行 13 个业务动作，默认每步 5 秒，运行环境 360° 环绕检查单独等待 10 秒，可随时暂停或继续；
- 台区计量箱三维数字孪生场景；
- 真实箱内布局：电能表位于中部，表前/表后开关位于电能表下方，采集终端与端子排位于底部；
- 业务事件流和执行链路状态；
- 模拟网络异常、离线待上传队列与恢复重传；
- 演示报告导出。

## 对应的真实业务接口示意

- `order/getOrderInfo`
- `order/getTgInfoList`
- `order/getOrderDetailInfo`
- `/chargingPiles/submitPatrolInfo`
- `patrol/patrolOrderArch`
- `taskHistory/queryDevPatrolHistory`

页面中的数据均为模拟数据，不连接真实生产系统。
