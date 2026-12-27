import { Box, Card, CardContent, LinearProgress, Typography, useTheme } from '@mui/material';
import React from 'react';
import './App.css';

export default function DownloadTask({ task }) {
  const theme = useTheme();
  const { title, progress, speed, remainingTime, elapsed } = task;

  return (
    <Card className="download-card">
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6">{title}</Typography>
        </Box>
        
        <LinearProgress 
          variant="determinate" 
          value={progress.percentage}
          sx={{ 
            height: 20,
            borderRadius: 1,
            backgroundColor: '#e0e0e0',
            '& .MuiLinearProgress-bar': {
              backgroundColor: theme.palette.success.main,
            }
          }}
        />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, fontSize: '0.875rem' }}>
          <Typography color="text.secondary">
            {progress.completed} / {progress.total}
          </Typography>
          <Typography color="text.secondary">
            {speed}
          </Typography>
          <Typography color="text.secondary">
            {elapsed} / {remainingTime}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}