import { Box, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import React, { useState } from 'react';
import BoltIcon from '@mui/icons-material/Bolt';
import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import BoltSharpIcon from '@mui/icons-material/BoltSharp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useAria2 } from './hooks/useAria2';
import AddTaskDialog from './components/AddTaskDialog';
import ClearCompletedDialog from './components/ClearCompletedDialog';

export default function BottomToolbar() {
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [clearCompletedOpen, setClearCompletedOpen] = useState(false);
  const { tasks, clearCompleted } = useAria2();

  const completedCount = tasks.filter(t => t.status === 'complete').length;

  const tools = [
    { 
      icon: <BoltIcon />, 
      label: 'Quick Add',
      onClick: () => setAddTaskOpen(true)
    },
    { 
      icon: <DescriptionIcon />, 
      label: 'Logs',
      onClick: () => {/* TODO: Show logs */}
    },
    { 
      icon: <SettingsIcon />, 
      label: 'Settings',
      onClick: () => {/* TODO: Show settings */}
    },
    { 
      icon: <ArrowDownwardIcon />, 
      label: 'Downloads',
      onClick: () => {/* Scroll to downloads */}
    },
    { 
      icon: <BoltSharpIcon />, 
      label: 'Speed Test',
      onClick: () => {/* TODO: Speed test */}
    },
    { 
      icon: <CheckCircleIcon />, 
      label: `Clear Completed (${completedCount})`,
      onClick: () => setClearCompletedOpen(true),
      disabled: completedCount === 0
    },
  ];

  return (
    <>
      <Toolbar className="bottom-toolbar">
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {tools.map((tool, index) => (
            <Tooltip key={index} title={tool.label}>
              <span>
                <IconButton 
                  size="small" 
                  color="inherit"
                  onClick={tool.onClick}
                  disabled={tool.disabled}
                >
                  {tool.icon}
                </IconButton>
              </span>
            </Tooltip>
          ))}
          
          <Typography variant="caption" sx={{ ml: 'auto', opacity: 0.7 }}>
            {tasks.length} tasks
          </Typography>
        </Box>
      </Toolbar>

      <AddTaskDialog 
        open={addTaskOpen} 
        onClose={() => setAddTaskOpen(false)} 
      />
      
      <ClearCompletedDialog
        open={clearCompletedOpen}
        onClose={() => setClearCompletedOpen(false)}
        completedCount={completedCount}
        onConfirm={clearCompleted}
      />
    </>
  );
}