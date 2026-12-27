# Material for Aria2 WebUI

> [!NOTE]
> 该项目99%使用AI辅助。<br>
> 该项目的名字来自于[Material for MkDocs](http://squidfunk.github.io/mkdocs-material/)。<br>
> 该项目因[binux/yaaw](https://github.com/binux/yaaw)而受启发 <br>
> Miku表情包来自世界计划，在<https://sekai.best/stamp>下载

基于 MUI (Material-UI) 实现的 Aria2 下载管理器 Web 界面。

## 功能特性

### 1. 顶部导航栏

- Material Design 风格的 AppBar
- 菜单按钮触发侧边抽屉导航
- 应用标题显示
- 连接状态指示器（已连接/未连接）
- 重连按钮
- 用户头像区域

### 2. 侧边抽屉菜单

- **下载任务** - 查看当前下载任务列表
- **设置** - 应用配置选项
- **关于** - 应用信息

### 3. 下载任务卡片

- 显示文件名和状态图标
- 实时进度条（绿色渐变）
- 详细信息显示:
  - 已完成/总大小（如: 59.7k/80.0k）
  - 下载速度（如: 0kB/s）
  - 时间信息（已用时间/剩余时间）
- 状态标识（下载中/暂停/完成/错误）
- 连接数显示
- 下载目录显示
- 任务操作菜单（暂停/继续/删除）
- 悬停阴影效果增强交互

### 4. 底部工具栏

固定在底部的快捷操作栏，包含以下功能图标:

- ⚡ 快速添加任务
- 📄 日志查看
- ⚙️ 设置
- ⬇️ 下载管理
- ⚡ 速度测试
- ✅ 清除已完成任务
- 任务计数显示

### 5. 悬浮操作按钮 (FAB)

右下角的绿色"+"按钮，点击后展开速度拨号菜单:
- ▶️ 开始所有暂停任务
- ⏸️ 暂停所有活跃任务
- 🗑️ 清除已完成任务
- ➕ 添加新任务

### 6. 添加下载任务对话框

- URI 输入框（支持 HTTP/HTTPS/FTP/SFTP/Magnet/Torrent）
- 下载目录选项
- 实时验证和错误提示
- 支持的协议说明

### 7. 清除完成确认对话框

- 显示已完成任务数量
- 警告提示信息
- 确认/取消操作

## 技术栈

- **React 19** - 用户界面库
- **MUI 9** - Material Design 组件库
- **Vite 8** - 构建工具
- **LXGW WenKai** - 中文字体支持
- **aria2 5.0.0** - aria2 JSON-RPC 客户端库

## 项目结构

```
src/
├── App.jsx                      # 主应用组件
├── App.css                     # 全局样式
├── BottomToolbar.jsx         # 底部工具栏组件
├── ActionButtons.jsx        # 悬浮操作按钮组件
├── components/
│   ├── DownloadTaskCard.jsx  # 下载任务卡片组件
│   ├── AddTaskDialog.jsx     # 添加任务对话框
│   └── ClearCompletedDialog.jsx # 清除完成对话框
├── hooks/
│   └── useAria2.js         # aria2 状态管理 Hook
└── services/
    └── aria2Service.js    # aria2 RPC 服务封装
```

## 安装与运行

```bash
# 安装依赖
pnpm install

# 启动 aria2 服务（需要先安装 aria2）
aria2c --enable-rpc --rpc-listen-all=true --rpc-allow-origin-all

# 开发模式运行
pnpm dev

# 构建生产版本
pnpm build

# 预览生产版本
pnpm preview
```

## aria2 配置

### 启动 aria2 服务

```bash
# 基本启动命令
aria2c --enable-rpc --rpc-listen-all=true --rpc-allow-origin-all

# 自定义端口
aria2c --enable-rpc --rpc-listen-port=6800 --rpc-listen-all=true

# 设置 RPC 密钥（可选）
aria2c --enable-rpc --rpc-listen-all=true --rpc-secret=your-secret-token
```

### 配置连接

在 `src/services/aria2Service.js` 中修改连接配置:

```javascript
const aria2Client = new Aria2({
  host: 'localhost',    // aria2 服务器地址
  port: 6800,           // RPC 端口
  secure: false,        // 是否使用 HTTPS/WSS
  secret: '',         // RPC 密钥（如果有）
  path: '/jsonrpc',    // RPC 路径
});
```

## 主要功能

### 任务管理

- ✅ 添加下载任务（HTTP/FTP/Magnet/Torrent）
- ✅ 暂停/继续下载
- ✅ 删除任务
- ✅ 清除已完成任务
- ✅ 实时进度更新
- ✅ 速度和时间估算

### 状态显示

- 📊 下载进度条
- 📈 实时下载速度
- ⏱️ 剩余时间估算
- 📁 文件信息显示
- 🔗 连接数显示
- ✅ 完成/错误状态标识

### 连接管理

- 🔄 WebSocket 实时连接
- 📡 事件监听和自动更新
- 🔌 连接状态指示
- 🔁 自动重连支持

## 主题定制

应用使用自定义的 MUI 主题，包含以下配色:

- **Success** (成功/绿色): `#689f38` - 用于进度条和 FAB
- **Error** (错误/红色): `#f44336` - 用于删除操作和错误提示
- **Warning** (警告/橙色): `#ff9800` - 用于暂停操作和警告

## 样式特点

### 全局样式

- 响应式设计
- 自定义滚动条样式
- 字体优化（LXGW WenKai）
- 抗锯齿渲染

### 组件样式

- 卡片悬停效果
- 进度条圆角设计
- 按钮悬停反馈
- 状态指示器动画
- 速度拨号菜单动画

## API 参考

### useAria2 Hook

```javascript
const {
  tasks,           // 任务列表
  loading,         // 加载状态
  error,          // 错误信息
  connected,      // 连接状态
  connect,       // 连接方法
  disconnect,   // 断开方法
  loadTasks,   // 重新加载任务
  addTask,       // 添加任务
  pauseTask,   // 暂停任务
  unpauseTask, // 继续任务
  removeTask,  // 删除任务
  clearCompleted, // 清除已完成
} = useAria2();
```

### aria2Service API

```javascript
// 连接管理
await aria2Service.connect();
aria2Service.disconnect();

// 任务操作
const tasks = await aria2Service.getAllTasks();
const gid = await aria2Service.addTask(uri, options);
await aria2Service.pauseTask(gid);
await aria2Service.unpauseTask(gid);
await aria2Service.removeTask(gid);
await aria2Service.clearCompleted();
```

## 开发说明

### 支持的功能

- ✅ 完整的 aria2 RPC 集成
- ✅ WebSocket 实时通信
- ✅ 任务状态管理
- ✅ 实时进度更新
- ✅ 错误处理和重试

### 待扩展功能

- [ ] 深色模式切换
- [ ] 多语言支持
- [ ] 任务筛选和排序
- [ ] 批量操作
- [ ] 下载历史记录
- [ ] 速度限制设置
- [ ] 代理配置

## 故障排除

### 无法连接到 aria2

1. 检查 aria2 服务是否运行: `aria2c --version`
2. 确认 RPC 已启用: 启动时包含 `--enable-rpc`
3. 检查端口: 默认 6800，确认未被占用
4. 防火墙设置: 允许 6800 端口

### 任务添加失败

1. 检查 URI 格式是否正确
2. 确认网络可访问目标地址
3. 检查下载目录权限
4. 查看浏览器控制台错误信息

### WebSocket 连接问题

1. 浏览器控制台检查连接状态
2. 确认 aria2 支持 WebSocket
3. 检查网络安全策略

## 许可证

MIT

---

**Material for Aria2** - 现代化的下载管理器界面  
*Powered by aria2.js - The next generation download utility*
