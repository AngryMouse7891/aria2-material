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
          <Typography variant="h6">Add Download Task</Typography>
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
            label="Download URI"
            placeholder="https://example.com/file.zip or magnet:?xt=..."
            value={uri}
            onChange={(e) => setUri(e.target.value)}
            fullWidth
            multiline
            rows={3}
            disabled={loading}
            helperText="Enter HTTP/HTTPS/FTP URL, magnet link, or torrent info hash"
          />
          
          <TextField
            label="Download Directory (optional)"
            placeholder="/path/to/download"
            value={dir}
            onChange={(e) => setDir(e.target.value)}
            fullWidth
            disabled={loading}
            helperText="Leave empty for default download directory"
          />
          
          <Alert severity="info">
            <Typography variant="body2">
              <strong>Supported protocols:</strong> HTTP, HTTPS, FTP, SFTP, Magnet, Torrent
            </Typography>
          </Alert>
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading || !uri.trim()}
        >
          {loading ? 'Adding...' : 'Add Task'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}