import { useCallback, useSyncExternalStore } from 'react';
import { aria2Service } from '../services/aria2Service';

// 稳定快照（useSyncExternalStore 要求 getSnapshot 返回缓存引用）
let _snapshot = {
  tasks: [],
  loading: false,
  error: null,
  connected: false,
};

function getSnapshot() {
  const next = {
    tasks: aria2Service.getTasks(),
    loading: aria2Service.getLoading(),
    error: aria2Service.getError(),
    connected: aria2Service.getConnected(),
  };

  // 引用相等检查：避免每次渲染创建新对象导致无限重渲染
  if (
    _snapshot.tasks === next.tasks &&
    _snapshot.loading === next.loading &&
    _snapshot.error === next.error &&
    _snapshot.connected === next.connected
  ) {
    return _snapshot;
  }

  _snapshot = next;
  return _snapshot;
}

function subscribe(callback) {
  return aria2Service.subscribeToState(callback);
}

/**
 * 下载任务管理 Hook
 * 管理与 aria2 服务的交互（全局单例状态）
 */
export function useAria2() {
  const { tasks, loading, error, connected } = useSyncExternalStore(subscribe, getSnapshot);

  // 连接 aria2 服务
  const connect = useCallback(async () => {
    try {
      await aria2Service.connect();
      await aria2Service.loadTasks();
    } catch (err) {
      console.error('Connection error:', err);
    }
  }, []);

  // 断开连接
  const disconnect = useCallback(() => {
    aria2Service.disconnect();
  }, []);

  // 重新加载任务
  const loadTasks = useCallback(async () => {
    try {
      await aria2Service.loadTasks();
    } catch (err) {
      console.error('Load tasks error:', err);
    }
  }, []);

  // 添加下载任务
  const addTask = useCallback(async (uri, options = {}) => {
    return aria2Service.addTask(uri, options);
  }, []);

  // 暂停任务
  const pauseTask = useCallback(async (gid) => {
    return aria2Service.pauseTask(gid);
  }, []);

  // 继续任务
  const unpauseTask = useCallback(async (gid) => {
    return aria2Service.unpauseTask(gid);
  }, []);

  // 删除任务
  const removeTask = useCallback(async (gid) => {
    return aria2Service.removeTask(gid);
  }, []);

  // 清除已完成任务
  const clearCompleted = useCallback(async () => {
    return aria2Service.clearCompleted();
  }, []);

  return {
    // 状态
    tasks,
    loading,
    error,
    connected,

    // 方法
    connect,
    disconnect,
    loadTasks,
    addTask,
    pauseTask,
    unpauseTask,
    removeTask,
    clearCompleted,
  };
}

export default useAria2;