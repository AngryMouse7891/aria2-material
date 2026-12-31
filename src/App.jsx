import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import { Download, Settings, Info, CloudOff, Sync, Warning } from '@mui/icons-material';
import { AppBar, Box, Toolbar, Typography, createTheme, ThemeProvider, List, ListItem, ListItemIcon, ListItemText, Divider, Avatar, Button, CircularProgress } from '@mui/material';
import React, { useState, useEffect } from 'react';
import DownloadTaskCard from './components/DownloadTaskCard';
import ActionButtons from './ActionButtons';
import BottomToolbar from './BottomToolbar';
import AddTaskDialog from './components/AddTaskDialog';
import { useAria2 } from './hooks/useAria2';
import './App.css';
import stamp0239 from './assets/stamp0239.png';
import appicon from './assets/favicon.svg';
import { Live2D } from 'live2d-react';

const drawerWidth = 240;

const Stamp0239 = () => {
  return <img src={stamp0239} alt="miku:下次见" style={{ width: '10%', height: 'auto' }}/>;
};

const AppIcon = () => {
  return <img src={appicon} ali="Material for Aria2" style={{ width: '2%', height: 'auto' }}/>;
}

const theme = createTheme({
  palette: {
    success: {
      main: '#689f38',
      light: '#9ccc65',
      dark: '#558b2f',
    },
    error: {
      main: '#f44336',
      light: '#ef5350',
      dark: '#d32f2f',
    },
    warning: {
      main: '#ff9800',
      light: '#ffa726',
      dark: '#f57c00',
    },
  },
  typography: {
    fontFamily: '"LXGW WenKai", sans-serif',
  },
});

// Mock data - 模拟下载任务
const mockTasks = [
  {
    id: 1,
    title: 'stamp0238.png',
    progress: {
      completed: '59.7k',
      total: '80.0k',
      percentage: 74.6,
    },
    speed: '0kB/s',
    elapsed: '00:44',
    remainingTime: '00:14',
    status: 'downloading',
  },
];

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const { tasks, loading, error, connected, connect, loadTasks, addTask } = useAria2();

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  // 组件挂载时尝试连接 aria2
  useEffect(() => {
    connect().catch(err => {
      console.warn('Could not connect to aria2:', err);
    });
  }, [connect]);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ flexGrow: 1, height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AppBar position="static">
          <Toolbar>
            <IconButton
              size="large"
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ mr: 2 }}
              onClick={toggleDrawer(true)}
            >
              <MenuIcon />
            </IconButton>
            <AppIcon />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Material for Aria2
            </Typography>
            
            {/* Connection status indicator */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
              {connected ? (
                <>
                  <Sync fontSize="small" />
                  <Typography variant="caption">已连接</Typography>
                </>
              ) : (
                <>
                  <CloudOff fontSize="small" />
                  <Typography variant="caption">未连接</Typography>
                  <Button 
                    size="small" 
                    color="inherit"
                    onClick={connect}
                    startIcon={<Sync />}
                  >
                    重连
                  </Button>
                </>
              )}
            </Box>
            
            <Avatar sx={{ bgcolor: '#d32f2f', ml: 2 }}>👤</Avatar>
          </Toolbar>
        </AppBar>

        <Box sx={{ flexGrow: 1, overflow: 'auto', position: 'relative' }}>
          {/* Main content area */}
          <Box sx={{ p: 2, pb: 8 }}>
            {error && (
              <Box sx={{ mb: 2, p: 2, bgcolor: '#ffebee', borderRadius: 1, border: '1px solid #ef5350' }}>
                <Warning />
                <Typography color="error.main" variant="body2">
                  {error}
                </Typography>
                <Button 
                  size="small" 
                  onClick={loadTasks}
                  sx={{ mt: 1 }}
                >
                  Retry
                </Button>
              </Box>
            )}
            
            {loading && tasks.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>加载任务ing……</Typography>
              </Box>
            ) : tasks.length === 0 ? (
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column',
                justifyContent: 'center', 
                alignItems: 'center', 
                height: 300,
                gap: 2 
              }}>
                <Stamp0239 />
                <Typography variant="h6" color="text.secondary">
                  没有下载任务
                </Typography>
                <Typography variant="body2" color="text.disabled">
                  点击+按钮添加新的下载
                </Typography>
                <Button 
                  variant="contained" 
                  onClick={() => setAddTaskOpen(true)}
                  startIcon={<Download />}
                >
                  添加下载
                </Button>
              </Box>
            ) : (
              tasks.map((task) => (
                <DownloadTaskCard key={task.gid} task={task} />
              ))
            )}
          </Box>

          {/* Bottom toolbar */}
          <BottomToolbar />

          {/* Action buttons */}
          <ActionButtons />
        </Box>

        {/* Add task dialog */}
        <AddTaskDialog 
          open={addTaskOpen} 
          onClose={() => setAddTaskOpen(false)} 
        />

        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={toggleDrawer(false)}
        >
          <Box
            sx={{ width: drawerWidth }}
            role="presentation"
            onClick={toggleDrawer(false)}
            onKeyDown={toggleDrawer(false)}
          >
            <List>
                <ListItem button key="下载任务">
                  <ListItemIcon>
                    <Download />
                  </ListItemIcon>
                  <ListItemText primary="下载任务" />
                </ListItem>
            </List>
            <Divider />
            <List>
              {['设置', '关于'].map((text) => (
                <ListItem button key={text}>
                  <ListItemIcon>
                    {text === '设置' || text === '关于' ? <Settings /> : <Info />}
                  </ListItemIcon>
                  <ListItemText primary={text} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>
        <Live2D
          modelJsonPath="/public/Resources/21miku_normal_3.0_f_t06.physics3.json"
          coreScriptSrc="https://fastly.jsdelivr.net/gh/chendishen/react-live2d@HEAD/Core/live2dcubismcore.min.js"
          style={{ width: 420, height: 420 }}
          renderOptions={{
            fitMode: 'height',
            anchorY: 'bottom'
          }}
        />
      </Box>
    </ThemeProvider>
  );
}
