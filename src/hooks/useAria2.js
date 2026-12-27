import { useState, useEffect, useCallback } from 'react';
import { aria2Service } from '../services/aria2Service';

/**
 * 下载任务管理 Hook
 * 管理与 aria2 服务的交互
 */
export function useAria2() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  // 加载所有任务
  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allTasks = await aria2Service.getAllTasks();
      setTasks(allTasks);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
      console.error('Load tasks error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 连接 aria2 服务
  const connect = useCallback(async () => {
    try {
      await aria2Service.connect();
      setConnected(true);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to connect to aria2');
      console.error('Connection error:', err);
      setConnected(false);
    }
  }, [loadTasks]);

  // 断开连接
  const disconnect = useCallback(() => {
    aria2Service.disconnect();
    setConnected(false);
    setTasks([]);
  }, []);

  // 添加下载任务
  const addTask = useCallback(async (uri, options = {}) => {
    try {
      const gid = await aria2Service.addTask(uri, options);
      await loadTasks(); // 重新加载任务列表
      return gid;
    } catch (err) {
      setError(err.message || 'Failed to add task');
      console.error('Add task error:', err);
      throw err;
    }
  }, [loadTasks]);

  // 暂停任务
  const pauseTask = useCallback(async (gid) => {
    try {
      await aria2Service.pauseTask(gid);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to pause task');
      console.error('Pause task error:', err);
      throw err;
    }
  }, [loadTasks]);

  // 继续任务
  const unpauseTask = useCallback(async (gid) => {
    try {
      await aria2Service.unpauseTask(gid);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to resume task');
      console.error('Resume task error:', err);
      throw err;
    }
  }, [loadTasks]);

  // 删除任务
  const removeTask = useCallback(async (gid) => {
    try {
      await aria2Service.removeTask(gid);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to remove task');
      console.error('Remove task error:', err);
      throw err;
    }
  }, [loadTasks]);

  // 清除已完成任务
  const clearCompleted = useCallback(async () => {
    try {
      await aria2Service.clearCompleted();
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to clear completed tasks');
      console.error('Clear completed error:', err);
      throw err;
    }
  }, [loadTasks]);

  // 监听服务事件
  useEffect(() => {
    const unsubscribe = aria2Service.addListener((event) => {
      console.log('📡 Service event:', event);
      
      // 当事件发生时重新加载任务列表
      if (['taskAdded', 'taskPaused', 'taskUnpaused', 'taskRemoved', 'tasksCleared',
           'onDownloadStart', 'onDownloadComplete', 'onDownloadError', 'onDownloadStop'].includes(event.type)) {
        loadTasks();
      }
    });

    return unsubscribe;
  }, [loadTasks]);

  // 组件挂载时自动连接（可选）
  useEffect(() => {
    // 注释掉自动连接，让组件自己决定是否连接
    // connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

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