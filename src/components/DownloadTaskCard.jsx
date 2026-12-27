import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  LinearProgress,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useTheme,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import DeleteIcon from '@mui/icons-material/Delete';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useAria2 } from '../hooks/useAria2';

/**
 * 下载任务卡片组件（集成实际数据）
 */
export default function DownloadTaskCard({ task }) {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const { pauseTask, unpauseTask, removeTask } = useAria2();

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handlePause = async () => {
    handleMenuClose();
    try {
      await pauseTask(task.gid);
    } catch (err) {
      console.error('Failed to pause task:', err);
    }
  };

  const handleUnpause = async () => {
    handleMenuClose();
    try {
      await unpauseTask(task.gid);
    } catch (err) {
      console.error('Failed to resume task:', err);
    }
  };

  const handleRemove = async () => {
    handleMenuClose();
    try {
      await removeTask(task.gid);
    } catch (err) {
      console.error('Failed to remove task:', err);
    }
  };

  // 获取状态图标和颜色
  const getStatusInfo = () => {
    switch (task.status) {
      case 'active':
        return {
          icon: <InsertDriveFileIcon />,
          color: theme.palette.success.main,
          label: 'Downloading',
        };
      case 'paused':
        return {
          icon: <HourglassEmptyIcon />,
          color: theme.palette.warning.main,
          label: 'Paused',
        };
      case 'complete':
        return {
          icon: <CheckCircleIcon />,
          color: theme.palette.success.main,
          label: 'Complete',
        };
      case 'error':
        return {
          icon: <ErrorIcon />,
          color: theme.palette.error.main,
          label: 'Error',
        };
      default:
        return {
          icon: <InsertDriveFileIcon />,
          color: theme.palette.text.secondary,
          label: task.status,
        };
    }
  };

  const statusInfo = getStatusInfo();
  const isActive = task.status === 'active';
  const isComplete = task.status === 'complete';
  const isError = task.status === 'error';

  return (
    <Card className="download-card">
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
            <Box sx={{ color: statusInfo.color, display: 'flex' }}>
              {statusInfo.icon}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="h6" noWrap title={task.filenames?.join(', ') || 'Unknown file'}>
                {task.filenames?.[0] || 'Unknown file'}
              </Typography>
              <Chip
                label={statusInfo.label}
                size="small"
                sx={{
                  bgcolor: `${statusInfo.color}20`,
                  color: statusInfo.color,
                  fontWeight: 500,
                  mt: 0.5,
                }}
              />
            </Box>
          </Box>
          
          <Tooltip title="More actions">
            <IconButton size="small" onClick={handleMenuOpen}>
              <MoreVertIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Progress bar */}
        {!isComplete && !isError && (
          <LinearProgress
            variant="determinate"
            value={task.progress}
            sx={{
              height: 20,
              borderRadius: 1,
              backgroundColor: '#e0e0e0',
              '& .MuiLinearProgress-bar': {
                backgroundColor: task.status === 'active' 
                  ? theme.palette.success.main 
                  : theme.palette.warning.main,
              },
            }}
          />
        )}

        {/* Task details */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, fontSize: '0.875rem' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Tooltip title="Completed / Total size">
              <Typography color="text.secondary">
                {task.completedFormatted} / {task.totalFormatted}
              </Typography>
            </Tooltip>
            
            {!isComplete && (
              <Tooltip title="Download speed">
                <Typography color="text.secondary">
                  {task.downloadSpeedFormatted}
                </Typography>
              </Tooltip>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            {!isComplete && (
              <Tooltip title="Time elapsed / remaining">
                <Typography color="text.secondary">
                  {task.elapsedTime} / {task.remainingTime}
                </Typography>
              </Tooltip>
            )}
            
            {isComplete && (
              <Typography color="success.main" sx={{ fontWeight: 500 }}>
                ✓ Completed
              </Typography>
            )}
            
            {isError && (
              <Typography color="error.main" sx={{ fontWeight: 500 }}>
                ✗ {task.errorMessage || 'Download failed'}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Additional info for active tasks */}
        {isActive && (
          <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label={`${task.connections} connections`}
              size="small"
              variant="outlined"
              sx={{ fontSize: '0.75rem' }}
            />
            {task.dir && (
              <Tooltip title={task.dir}>
                <Chip
                  label={task.dir.split('/').pop() || task.dir}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: '0.75rem', maxWidth: 200 }}
                />
              </Tooltip>
            )}
          </Box>
        )}

        {/* Action menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {isActive && (
            <MenuItem onClick={handlePause}>
              <ListItemIcon>
                <PauseIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Pause</ListItemText>
            </MenuItem>
          )}
          
          {task.status === 'paused' && (
            <MenuItem onClick={handleUnpause}>
              <ListItemIcon>
                <PlayArrowIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Resume</ListItemText>
            </MenuItem>
          )}
          
          <MenuItem onClick={handleRemove}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Remove</ListItemText>
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
}