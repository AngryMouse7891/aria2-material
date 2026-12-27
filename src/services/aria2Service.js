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

  async _send(request) {
    const protocol = this.secure ? 'https' : 'http';
    const url = `${protocol}://${this.host}:${this.port}${this.path}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${response.statusText}\n${errorText}`);
      }

      const responseText = await response.text();
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error('Invalid JSON response from aria2');
      }
      
      // 检查 RPC 错误
      if (data.error) {
        throw new Error(data.error.message || 'RPC Error');
      }

      return data.result;
      
    } catch (networkError) {
      throw networkError;
    }
  }

  async call(method, params = []) {
    const request = this._buildRequest(method, params);
    return this._send(request);
  }

  async batch(calls) {
    const requests = calls.map(({ method, params }) => this._buildRequest(method, params));
    return this._send(requests);
  }
}

class Aria2Service {
  constructor() {
    this.client = new Aria2RpcClient({
      host: 'localhost',
      port: 6800,
      secure: false,
      secret: '', // 如果有 rpc-secret，在这里填写
      path: '/jsonrpc',
    });
    this._connected = false;
    this._pollingInterval = null;
    this._referenceCount = 0;

    // 全局状态（useSyncExternalStore 要求快照引用稳定）
    this._tasks = [];
    this._loading = false;
    this._error = null;
    this._listeners = new Set();
    this._stateListeners = new Set();
  }

  // ---- 全局状态访问（供 useSyncExternalStore 使用） ----

  getTasks() { return this._tasks; }
  getLoading() { return this._loading; }
  getError() { return this._error; }
  getConnected() { return this._connected; }

  // 连接 aria2 服务（引用计数，避免多组件卸载时误断开）
  async connect() {
    this._referenceCount++;
    try {
      await this.client.call('aria2.getVersion', []);
      this._connected = true;
      console.log('✅ Connected to aria2 via HTTP');
      this._notifyListeners({ type: 'connected' });
      this.startPolling();
    } catch (error) {
      console.error('❌ Failed to connect to aria2:', error);
      this._connected = false;
      this._notifyListeners({ type: 'error', error });
      this._referenceCount--;
      throw error;
    }
  }

  // 断开连接（仅当引用计数归零时才真正断开）
  disconnect() {
    this._referenceCount--;
    if (this._referenceCount <= 0) {
      this._referenceCount = 0;
      this._connected = false;
      this.stopPolling();
      this._tasks = [];
      console.log('🔌 Disconnected from aria2');
      this._notifyListeners({ type: 'disconnected' });
      this._notifyStateChange();
    }
  }

  // ---- 轮询 ----

  startPolling() {
    if (this._pollingInterval) return;

    this._pollingInterval = setInterval(async () => {
      if (!this._connected) return;

      try {
        const tasks = await this.getAllTasks();
        this._tasks = tasks;
        this._notifyListeners({ type: 'tasksUpdated', tasks });
        this._notifyStateChange();
      } catch (error) {
        // 静默处理轮询错误
      }
    }, 1000); // 每 1 秒更新一次
  }

  stopPolling() {
    if (this._pollingInterval) {
      clearInterval(this._pollingInterval);
      this._pollingInterval = null;
    }
  }

  // ---- 任务数据获取 ----

  async getActiveTasks() {
    const tasks = await this.client.call('aria2.tellActive', []);
    return tasks.map(this.formatTask);
  }

  async getWaitingTasks() {
    const tasks = await this.client.call('aria2.tellWaiting', [0, 9999]);
    return tasks.map(this.formatTask);
  }

  async getStoppedTasks() {
    const tasks = await this.client.call('aria2.tellStopped', [0, 9999]);
    return tasks.map(this.formatTask);
  }

  async getAllTasks() {
    const [active, waiting, stopped] = await Promise.all([
      this.getActiveTasks(),
      this.getWaitingTasks(),
      this.getStoppedTasks(),
    ]);
    return [...active, ...waiting, ...stopped];
  }

  // ---- 任务操作 ----

  async addTask(uri, options = {}) {
    try {
      const uriList = Array.isArray(uri) ? uri : [uri];
      const gid = await this.client.call('aria2.addUri', [uriList, options]);
      console.log('✅ Task added with GID:', gid);
      this._notifyListeners({ type: 'taskAdded', gid });
      await this._refreshTasks();
      return gid;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  }

  async pauseTask(gid) {
    try {
      await this.client.call('aria2.pause', [gid]);
      console.log('⏸️ Task paused:', gid);
      this._notifyListeners({ type: 'taskPaused', gid });
      await this._refreshTasks();
    } catch (error) {
      console.error('Error pausing task:', error);
      throw error;
    }
  }

  async unpauseTask(gid) {
    try {
      await this.client.call('aria2.unpause', [gid]);
      console.log('▶️ Task resumed:', gid);
      this._notifyListeners({ type: 'taskUnpaused', gid });
      await this._refreshTasks();
    } catch (error) {
      console.error('Error resuming task:', error);
      throw error;
    }
  }

  async removeTask(gid) {
    try {
      await this.client.call('aria2.remove', [gid]);
      console.log('🗑️ Task removed:', gid);
      this._notifyListeners({ type: 'taskRemoved', gid });
      await this._refreshTasks();
    } catch (error) {
      console.error('Error removing task:', error);
      throw error;
    }
  }

  async clearCompleted() {
    try {
      const stoppedTasks = await this.getStoppedTasks();
      const completedTasks = stoppedTasks.filter(task => task.status === 'complete');

      await Promise.all(
        completedTasks.map(task => this.client.call('aria2.remove', [task.gid]))
      );

      console.log('🧹 Cleared completed tasks');
      this._notifyListeners({ type: 'tasksCleared' });
      await this._refreshTasks();
    } catch (error) {
      console.error('Error clearing completed tasks:', error);
      throw error;
    }
  }

  // 内部刷新：获取最新任务并通知所有订阅者
  async _refreshTasks() {
    try {
      this._loading = true;
      this._error = null;
      const tasks = await this.getAllTasks();
      this._tasks = tasks;
      this._notifyStateChange();
    } catch (err) {
      this._error = err.message || 'Failed to load tasks';
      this._notifyStateChange();
      throw err;
    } finally {
      this._loading = false;
      this._notifyStateChange();
    }
  }

  // 首次加载（connect 后调用）
  async loadTasks() {
    try {
      this._loading = true;
      this._error = null;
      this._notifyStateChange();
      const tasks = await this.getAllTasks();
      this._tasks = tasks;
      this._notifyStateChange();
    } catch (err) {
      this._error = err.message || 'Failed to load tasks';
      this._notifyStateChange();
      throw err;
    } finally {
      this._loading = false;
      this._notifyStateChange();
    }
  }

  // ---- 格式化 ----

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
      progress: totalLength > 0 ? (completedLength / totalLength) * 100 : 0,
      completedLength,
      totalLength,
      completedFormatted: this.formatBytes(completedLength),
      totalFormatted: this.formatBytes(totalLength),
      downloadSpeed,
      uploadSpeed,
      downloadSpeedFormatted: this.formatSpeed(downloadSpeed),
      uploadSpeedFormatted: this.formatSpeed(uploadSpeed),
      elapsedTime: task.elapsedTime,
      remainingTime: this.formatTime(parseInt(task.remainingTime, 10)),
      connections: task.connections,
      errorCode: task.errorCode,
      errorMessage: task.errorMessage,
      dir: task.dir,
      filenames: task.files?.map(f => f.path.split('/').pop()) || [],
      bitfield: task.bitfield,
    };
  };

  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i) * 100) / 100) + ' ' + sizes[i];
  }

  formatSpeed(bytesPerSecond) {
    if (bytesPerSecond === 0) return '0 B/s';
    return this.formatBytes(bytesPerSecond) + '/s';
  }

  formatTime(seconds) {
    if (seconds === -1) return '--:--:--';

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
  }

  // ---- 事件监听 ----

  addListener(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _notifyListeners(event) {
    this._listeners.forEach(callback => callback(event));
  }

  // ---- 状态订阅（供 useSyncExternalStore 使用） ----

  subscribeToState(callback) {
    this._stateListeners.add(callback);
    return () => this._stateListeners.delete(callback);
  }

  _notifyStateChange() {
    this._stateListeners.forEach(cb => cb());
  }
}

// 导出单例
export const aria2Service = new Aria2Service();

// 导出 Hook 用于 React 组件
export { aria2Service as default };