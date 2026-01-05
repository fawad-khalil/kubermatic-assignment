import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  InputAdornment,
  TableSortLabel
} from '@mui/material';
import { Search, Edit, Delete, Add } from '@mui/icons-material';
import { clustersApi, metadataApi } from '../../services/api';
import type { Cluster, Region } from '../../types';
import StatusIcon from '../common/StatusIcon';
import EditClusterDialog from '../EditClusterDialog/EditClusterDialog';

type SortDirection = 'asc' | 'desc';

export default function ClustersList() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [clusterToEdit, setClusterToEdit] = useState<Cluster | null>(null);

  useEffect(() => {
    if (projectId) {
      loadData();
    }
  }, [projectId]);

  const loadData = async () => {
    if (!projectId) return;
    try {
      const [clustersData, regionsData] = await Promise.all([
        clustersApi.getByProject(projectId),
        metadataApi.getRegions()
      ]);
      setClusters(clustersData);
      setRegions(regionsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRegionName = (regionCode: string): string => {
    const region = regions.find(r => r.id === regionCode);
    return region ? region.name : regionCode;
  };

  const handleSort = () => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const sortedClusters = [...clusters].sort((a, b) => {
    const comparison = a.name.localeCompare(b.name);
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const filteredClusters = sortedClusters.filter(cluster => {
    const matchesName = cluster.name.toLowerCase().includes(searchQuery.toLowerCase());
    const regionName = getRegionName(cluster.region).toLowerCase();
    const matchesRegion = regionName.includes(searchQuery.toLowerCase());
    return matchesName || matchesRegion;
  });

  const handleDeleteClick = (cluster: Cluster) => {
    setClusterToDelete(cluster);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (clusterToDelete && projectId) {
      try {
        await clustersApi.delete(projectId, clusterToDelete.id);
        await loadData();
        setDeleteDialogOpen(false);
        setClusterToDelete(null);
      } catch (error) {
        console.error('Error deleting cluster:', error);
      }
    }
  };

  const handleEditClick = (cluster: Cluster) => {
    setClusterToEdit(cluster);
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setClusterToEdit(null);
    loadData();
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Clusters
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            placeholder="Search by name or region..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
            sx={{ minWidth: 300 }}
          />
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate(`/projects/${projectId}/clusters/new`)}
          >
            Create New
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Status</TableCell>
              <TableCell>
                <TableSortLabel
                  active={true}
                  direction={sortDirection}
                  onClick={handleSort}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell>Region</TableCell>
              <TableCell>Version</TableCell>
              <TableCell>Node Count</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredClusters.map((cluster) => (
              <TableRow key={cluster.id}>
                <TableCell>
                  <StatusIcon status={cluster.status} />
                </TableCell>
                <TableCell>{cluster.name}</TableCell>
                <TableCell>{getRegionName(cluster.region)}</TableCell>
                <TableCell>{cluster.version}</TableCell>
                <TableCell>{cluster.nodeCount}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => handleEditClick(cluster)}
                    color="primary"
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteClick(cluster)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredClusters.length === 0 && (
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mt: 4 }}>
          {searchQuery ? 'No clusters found matching your search.' : 'No clusters available.'}
        </Typography>
      )}

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Cluster</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete cluster "{clusterToDelete?.name}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {clusterToEdit && (
        <EditClusterDialog
          open={editDialogOpen}
          onClose={handleEditClose}
          cluster={clusterToEdit}
          projectId={projectId!}
        />
      )}
    </Container>
  );
}


