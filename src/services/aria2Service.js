// aria2 RPC 客户端 - 使用原生 HTTP 请求
class Aria2RpcClient {
  constructor(options = {}) {
    this.host = options.host || 'localhost';
    this.port = options.port || 6800;
    this.secure = options.secure || false;
    this.secret = options.secret || '';
    this.path = options.path || '/jsonrpc';
    this.idCounter = 0;
  }

  // 生成请求 ID
  _getId() {
    return `aria2-${Date.now()}-${++this.idCounter}`;
  }

  // 构建 JSON-RPC 请求
  _buildRequest(method, params = []) {
    const request = {
      jsonrpc: '2.0',
      id: this._getId(),
      method: method,
      params: params
    };
    
    // 如果有 secret，添加到 params 前面
    if (this.secret && params.length > 0) {
      request.params = [`token:${this.secret}`, ...params];
    }
    
    return request;
  }

  // 发送 HTTP 请求
  async _send(request) {
    const protocol = this.secure ? 'https' : 'http';
    const url = `${protocol}://${this.host}:${this.port}${this.path}`;
    
    console.log('[Aria2 RPC] Sending request to:', url);
    console.log('[Aria2 RPC] Request:', JSON.stringify(request));
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
      });

      console.log('[Aria2 RPC] Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Aria2 RPC] Error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}\n${errorText}`);
      }

      const responseText = await response.text();
      console.log('[Aria2 RPC] Raw response:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('[Aria2 RPC] JSON parse error:', parseError);
        throw new Error('Invalid JSON response from aria2');
      }
      
      // 检查 RPC 错误
      if (data.error) {
        console.error('[Aria2 RPC] RPC Error:', data.error);
        throw new Error(data.error.message || 'RPC Error');
      }

      console.log('[Aria2 RPC] Success:', data.result);
      return data.result;
      
    } catch (networkError) {
      console.error('[Aria2 RPC] Network error:', networkError);
      throw networkError;
    }
  }

  // 调用 RPC 方法
  async call(method, params = []) {
    const request = this._buildRequest(method, params);
    return this._send(request);
  }

  // 批量调用
  async batch(calls) {
    const requests = calls.map(([method, params]) => 
      this._buildRequest(method, params)
    );
    
    const protocol = this.secure ? 'https' : 'http';
    const url = `${protocol}://${this.host}:${this.port}${this.path}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requests)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const results = await response.json();
    
    // 检查每个结果
    return results.map(result => {
      if (result.error) {
        throw new Error(result.error.message || 'RPC Error');
      }
      return result.result;
    });
  }
}

// 下载任务管理服务
class Aria2Service {
  constructor() {
    this.client = new Aria2RpcClient({
      host: 'localhost',
      port: 6800,
      secure: false,
      secret: '', // 如果有 rpc-secret，在这里填写
      path: '/jsonrpc',
    });
    this.listeners = new Set();
    this.connected = false;
  }

  // 连接 aria2 服务
  async connect() {
    try {
      // 测试连接 - 调用 getVersion
      await this.client.call('aria2.getVersion', []);
      this.connected = true;
      console.log('✅ Connected to aria2 via HTTP');
      this.notifyListeners({ type: 'connected' });
      
      // 设置事件监听（使用轮询模拟）
      this.startPolling();
    } catch (error) {
      console.error('❌ Failed to connect to aria2:', error);
      this.connected = false;
      this.notifyListeners({ type: 'error', error });
      throw error;
    }
  }

  // 断开连接
  disconnect() {
    this.connected = false;
    this.stopPolling();
    console.log('🔌 Disconnected from aria2');
    this.notifyListeners({ type: 'disconnected' });
  }

  // 开始轮询（模拟 WebSocket 事件）
  startPolling() {
    if (this.pollingInterval) return;
    
    this.pollingInterval = setInterval(async () => {
      if (!this.connected) return;
      
      try {
        const tasks = await this.getAllTasks();
        this.notifyListeners({ type: 'tasksUpdated', tasks });
      } catch (error) {
        // 静默处理轮询错误
      }
    }, 2000); // 每 2 秒更新一次
  }

  // 停止轮询
  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  // 获取所有活跃任务
  async getActiveTasks() {
    try {
      // aria2.tellActive 接受空数组参数
      const tasks = await this.client.call('aria2.tellActive', []);
      return tasks.map(this.formatTask);
    } catch (error) {
      console.error('Error fetching active tasks:', error);
      throw error;
    }
  }

  // 获取等待中的任务
  async getWaitingTasks() {
    try {
      // aria2.tellWaiting 需要参数 [offset, num]
      const tasks = await this.client.call('aria2.tellWaiting', [0, 9999]);
      return tasks.map(this.formatTask);
    } catch (error) {
      console.error('Error fetching waiting tasks:', error);
      throw error;
    }
  }

  // 获取已停止的任务
  async getStoppedTasks() {
    try {
      // aria2.tellStopped 需要参数 [offset, num]
      const tasks = await this.client.call('aria2.tellStopped', [0, 9999]);
      return tasks.map(this.formatTask);
    } catch (error) {
      console.error('Error fetching stopped tasks:', error);
      throw error;
    }
  }

  // 获取所有任务（活跃 + 等待 + 停止）
  async getAllTasks() {
    try {
      const [active, waiting, stopped] = await Promise.all([
        this.getActiveTasks(),
        this.getWaitingTasks(),
        this.getStoppedTasks(),
      ]);
      return [...active, ...waiting, ...stopped];
    } catch (error) {
      console.error('Error fetching all tasks:', error);
      throw error;
    }
  }

  // 添加下载任务
  async addTask(uri, options = {}) {
    try {
      // addUri 的正确参数格式：第一个参数是 URI 数组，第二个是选项对象
      // 测试确认：params: [[uri], options] 返回 200，params: [uri, options] 返回 400
      const uriList = Array.isArray(uri) ? uri : [uri];
      const gid = await this.client.call('aria2.addUri', [uriList, options]);
      console.log('✅ Task added with GID:', gid);
      this.notifyListeners({ type: 'taskAdded', gid });
      return gid;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  }

  // 暂停任务
  async pauseTask(gid) {
    try {
      await this.client.call('aria2.pause', [gid]);
      console.log('⏸️ Task paused:', gid);
      this.notifyListeners({ type: 'taskPaused', gid });
    } catch (error) {
      console.error('Error pausing task:', error);
      throw error;
    }
  }

  // 继续任务
  async unpauseTask(gid) {
    try {
      await this.client.call('aria2.unpause', [gid]);
      console.log('▶️ Task resumed:', gid);
      this.notifyListeners({ type: 'taskUnpaused', gid });
    } catch (error) {
      console.error('Error resuming task:', error);
      throw error;
    }
  }

  // 删除任务
  async removeTask(gid) {
    try {
      await this.client.call('aria2.remove', [gid]);
      console.log('🗑️ Task removed:', gid);
      this.notifyListeners({ type: 'taskRemoved', gid });
    } catch (error) {
      console.error('Error removing task:', error);
      throw error;
    }
  }

  // 清除已完成的下载
  async clearCompleted() {
    try {
      const stoppedTasks = await this.getStoppedTasks();
      const completedTasks = stoppedTasks.filter(task => task.status === 'complete');
      
      await Promise.all(
        completedTasks.map(task => this.removeTask(task.gid))
      );
      
      console.log('🧹 Cleared completed tasks');
      this.notifyListeners({ type: 'tasksCleared' });
    } catch (error) {
      console.error('Error clearing completed tasks:', error);
      throw error;
    }
  }

  // 格式化任务数据
  formatTask = (task) => {
    const totalLength = parseInt(task.totalLength, 10);
    const completedLength = parseInt(task.completedLength, 10);
    const downloadSpeed = parseInt(task.downloadSpeed, 10);
    const uploadSpeed = parseInt(task.uploadSpeed, 10);

    return {
      gid: task.gid,
      status: task.status,
      files: task.files?.map(f => ({
        path: f.path,
        length: parseInt(f.length, 10),
        completedLength: parseInt(f.completedLength, 10),
      })) || [],
      // 计算进度百分比
      progress: totalLength > 0 ? (completedLength / totalLength) * 100 : 0,
      completedLength,
      totalLength,
      // 格式化显示
      completedFormatted: this.formatBytes(completedLength),
      totalFormatted: this.formatBytes(totalLength),
      // 速度信息
      downloadSpeed,
      uploadSpeed,
      downloadSpeedFormatted: this.formatSpeed(downloadSpeed),
      uploadSpeedFormatted: this.formatSpeed(uploadSpeed),
      // 时间信息
      elapsedTime: task.elapsedTime,
      remainingTime: this.formatTime(parseInt(task.remainingTime, 10)),
      // 连接信息
      connections: task.connections,
      errorCode: task.errorCode,
      errorMessage: task.errorMessage,
      // 文件信息
      dir: task.dir,
      filenames: task.files?.map(f => f.path.split('/').pop()) || [],
      bitfield: task.bitfield,
    };
  };

  // 格式化字节大小
  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i) * 100) / 100) + ' ' + sizes[i];
  }

  // 格式化速度
  formatSpeed(bytesPerSecond) {
    if (bytesPerSecond === 0) return '0 B/s';
    return this.formatBytes(bytesPerSecond) + '/s';
  }

  // 格式化时间（秒转为 HH:MM:SS）
  formatTime(seconds) {
    if (seconds === -1) return '--:--:--';
    
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
  }

  // 监听器管理
  addListener(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners(event) {
    this.listeners.forEach(callback => callback(event));
  }
}

// 导出单例
export const aria2Service = new Aria2Service();

// 导出 Hook 用于 React 组件
export { aria2Service as default };