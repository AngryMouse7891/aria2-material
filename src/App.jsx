import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import { Download, Settings, Info } from '@mui/icons-material';
import { AppBar, Box, Toolbar, Typography, createTheme, ThemeProvider, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import React, { useState } from 'react';
import './App.css';

const drawerWidth = 240;

const theme = createTheme({
  typography: {
    fontFamily: '"LXGW WenKai", sans-serif',
  },
});

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ flexGrow: 1 }}>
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
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Material for Aria2
            </Typography>
          </Toolbar>
        </AppBar>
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
      </Box>
    </ThemeProvider>
  );
}
