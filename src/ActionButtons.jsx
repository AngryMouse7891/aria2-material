import { Fab, SpeedDial, SpeedDialAction } from '@mui/material';
import React, { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import DeleteIcon from '@mui/icons-material/Delete';
import AddTaskDialog from './components/AddTaskDialog';
import { useAria2 } from './hooks/useAria2';

export default function ActionButtons() {
  const [open, setOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const { tasks, pauseTask, unpauseTask, removeTask } = useAria2();

  const activeTasks = tasks.filter(t => t.status === 'active');
  const pausedTasks = tasks.filter(t => t.status === 'paused');

  const actions = [
    { 
      icon: <PlayArrowIcon />, 
      name: '开始所有', 
      onClick: () => {
        pausedTasks.forEach(task => unpauseTask(task.gid));
        setOpen(false);
      },
      disabled: pausedTasks.length === 0
    },
    { 
      icon: <PauseIcon />, 
      name: '暂停所有', 
      onClick: () => {
        activeTasks.forEach(task => pauseTask(task.gid));
        setOpen(false);
      },
      disabled: activeTasks.length === 0
    },
    { 
      icon: <DeleteIcon />, 
      name: '清除已完成', 
      onClick: () => {
        const completed = tasks.filter(t => t.status === 'complete');
        completed.forEach(task => removeTask(task.gid));
        setOpen(false);
      },
      disabled: tasks.filter(t => t.status === 'complete').length === 0
    },
    {
      icon: <AddIcon />,
      name: '添加任务',
      onClick: () => {
        setAddTaskOpen(true);
        setOpen(false);
      }
    },
  ];

  return (
    <>
      <Fab
        color="success"
        aria-label="add"
        className="fab-button"
        onClick={() => setOpen(!open)}
      >
        <AddIcon />
      </Fab>

      <SpeedDial
        ariaLabel="SpeedDial action buttons"
        sx={{ 
          position: 'fixed',
          bottom: 88,
          right: 24,
          zIndex: 1000,
        }}
        FabProps={{
          size: 'small',
          sx: { 
            bgcolor: '#689f38',
            '&:hover': { bgcolor: '#558b2f' }
          }
        }}
        open={open}
        onClose={() => setOpen(false)}
        direction="up"
      >
        {actions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.onClick}
            disabled={action.disabled}
          />
        ))}
      </SpeedDial>

      <AddTaskDialog 
        open={addTaskOpen} 
        onClose={() => setAddTaskOpen(false)} 
      />
    </>
  );
}