import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useAria2 } from '../hooks/useAria2';

/**
 * 添加下载任务对话框
 */
export default function AddTaskDialog({ open, onClose }) {
  const [uri, setUri] = useState('');
  const [dir, setDir] = useState('');
  const [error, setError] = useState(null);
  const { addTask, loading } = useAria2();

  const handleSubmit = async () => {
    if (!uri.trim()) {
      setError('Please enter a download URI');
      return;
    }

    setError(null);
    try {
      const options = {};
      if (dir.trim()) {
        options.dir = dir.trim();
      }
      
      await addTask(uri.trim(), options);
      
      // 重置表单并关闭对话框
      setUri('');
      setDir('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add task');
    }
  };

  const handleClose = () => {
    setUri('');
    setDir('');
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">添加下载任务</Typography>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}
          
          <TextField
            autoFocus
            label="下载链接"
            placeholder="https://example.com/file.zip 或者 magnet:?xt=..."
            value={uri}
            onChange={(e) => setUri(e.target.value)}
            fullWidth
            multiline
            rows={3}
            disabled={loading}
            helperText="输入 HTTP/HTTPS/FTP URL、磁力链接或种子信息哈希"
          />
          
          <TextField
            label="下载目录（可选）"
            placeholder="/path/to/download"
            value={dir}
            onChange={(e) => setDir(e.target.value)}
            fullWidth
            disabled={loading}
            helperText="留空以使用默认下载目录"
          />
          
          <Alert severity="info">
            <Typography variant="body2">
              <strong>支持的协议：</strong> HTTP、HTTPS、FTP、SFTP、磁力链接、种子
            </Typography>
          </Alert>
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          取消
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading || !uri.trim()}
        >
          {loading ? '正在添加' : '添加任务'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}