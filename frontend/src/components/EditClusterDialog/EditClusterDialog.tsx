import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { clustersApi, metadataApi } from '../../services/api';
import type { Cluster, Version, UpdateClusterRequest } from '../../types';

interface EditClusterDialogProps {
  open: boolean;
  onClose: () => void;
  cluster: Cluster;
  projectId: string;
}

export default function EditClusterDialog({
  open,
  onClose,
  cluster,
  projectId
}: EditClusterDialogProps) {
  const [version, setVersion] = useState(cluster.version);
  const [nodeCount, setNodeCount] = useState(cluster.nodeCount);
  const [status, setStatus] = useState<Cluster['status']>(cluster.status);
  const [labels, setLabels] = useState<Record<string, string>>(cluster.labels || {});
  const [versions, setVersions] = useState<Version[]>([]);
  const [labelKey, setLabelKey] = useState('');
  const [labelValue, setLabelValue] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVersions();
  }, []);

  const loadVersions = async () => {
    try {
      const data = await metadataApi.getVersions();
      setVersions(data);
    } catch (error) {
      console.error('Error loading versions:', error);
    }
  };

  const handleAddLabel = () => {
    if (labelKey.trim() && labelValue.trim() && !labels[labelKey]) {
      setLabels(prev => ({ ...prev, [labelKey]: labelValue }));
      setLabelKey('');
      setLabelValue('');
    }
  };

  const handleRemoveLabel = (key: string) => {
    const newLabels = { ...labels };
    delete newLabels[key];
    setLabels(newLabels);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const updates: UpdateClusterRequest = {
        version,
        nodeCount,
        status,
        labels
      };
      await clustersApi.update(projectId, cluster.id, updates);
      onClose();
    } catch (error) {
      console.error('Error updating cluster:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Cluster: {cluster.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as Cluster['status'])}
              label="Status"
            >
              <MenuItem value="running">Running</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="error">Error</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Version</InputLabel>
            <Select
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              label="Version"
            >
              {versions.map((v) => (
                <MenuItem key={v.version} value={v.version}>
                  {v.version} ({v.supportStatus})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Node Count"
            type="number"
            value={nodeCount}
            onChange={(e) => setNodeCount(parseInt(e.target.value) || 1)}
            inputProps={{ min: 1, max: 100 }}
            fullWidth
          />

          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Labels
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField
                placeholder="Key"
                value={labelKey}
                onChange={(e) => setLabelKey(e.target.value)}
                size="small"
                disabled={!!labels[labelKey]}
              />
              <TextField
                placeholder="Value"
                value={labelValue}
                onChange={(e) => setLabelValue(e.target.value)}
                size="small"
              />
              <Button
                variant="outlined"
                onClick={handleAddLabel}
                disabled={!labelKey.trim() || !labelValue.trim() || !!labels[labelKey]}
              >
                Add
              </Button>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {Object.entries(labels).map(([key, value]) => (
                <Chip
                  key={key}
                  label={`${key}: ${value}`}
                  onDelete={() => handleRemoveLabel(key)}
                  deleteIcon={<DeleteIcon />}
                />
              ))}
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={loading}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}


