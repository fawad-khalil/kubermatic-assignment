import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Chip
} from '@mui/material';
import { Delete as DeleteIcon, ArrowBack, ArrowForward } from '@mui/icons-material';
import { clustersApi, metadataApi } from '../../services/api';
import type { Region, Version, CreateClusterRequest } from '../../types';

const steps = ['Basics', 'Capacity', 'Summary'];

const COMMON_LABELS = [
  { key: 'environment', value: 'production' },
  { key: 'environment', value: 'staging' },
  { key: 'environment', value: 'development' },
  { key: 'team', value: 'platform' },
  { key: 'team', value: 'development' },
  { key: 'team', value: 'sre' },
  { key: 'cost-center', value: 'engineering' },
  { key: 'project', value: 'web-app' }
];

export default function ClusterWizard() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [regions, setRegions] = useState<Region[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [version, setVersion] = useState('');
  const [nodeCount, setNodeCount] = useState(4);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [labelKey, setLabelKey] = useState('');
  const [labelValue, setLabelValue] = useState('');

  useEffect(() => {
    loadMetadata();
  }, []);

  const loadMetadata = async () => {
    try {
      const [regionsData, versionsData] = await Promise.all([
        metadataApi.getRegions(),
        metadataApi.getVersions()
      ]);
      setRegions(regionsData);
      setVersions(versionsData);
      
      // Set default version
      const defaultVersion = versionsData.find(v => v.isDefault);
      if (defaultVersion) {
        setVersion(defaultVersion.version);
      }
    } catch (error) {
      console.error('Error loading metadata:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (activeStep === 0) {
      // Validate step 1
      if (!name || !region || !version) {
        return;
      }
    } else if (activeStep === 1) {
      // Validate step 2
      if (nodeCount < 1 || nodeCount > 100) {
        return;
      }
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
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

  const handleCommonLabelClick = (key: string, value: string) => {
    if (!labels[key]) {
      setLabels(prev => ({ ...prev, [key]: value }));
    }
  };

  const handleCreate = async () => {
    if (!projectId) return;
    
    setSubmitting(true);
    try {
      const clusterData: CreateClusterRequest = {
        name,
        region,
        version,
        nodeCount,
        labels: Object.keys(labels).length > 0 ? labels : undefined
      };
      
      await clustersApi.create(projectId, clusterData);
      navigate(`/projects/${projectId}/clusters`);
    } catch (error) {
      console.error('Error creating cluster:', error);
      const err = error as { response?: { data?: { error?: string } } };
      alert(err.response?.data?.error || 'Error creating cluster');
      setSubmitting(false);
    }
  };

  const getRegionName = (regionCode: string): string => {
    const regionObj = regions.find(r => r.id === regionCode);
    return regionObj ? regionObj.name : regionCode;
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 3 }}>
            <TextField
              label="Cluster Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Region</InputLabel>
              <Select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                label="Region"
              >
                {regions.map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth required>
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
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 3 }}>
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Node Count
              </Typography>
              <TextField
                type="number"
                value={nodeCount}
                onChange={(e) => setNodeCount(parseInt(e.target.value) || 1)}
                inputProps={{ min: 1, max: 100 }}
                fullWidth
              />
              <Typography variant="caption" color="text.secondary">
                Range: 1-100
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle1" gutterBottom>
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

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Common Labels
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {COMMON_LABELS.map((label, idx) => (
                    <Chip
                      key={`${label.key}-${label.value}-${idx}`}
                      label={`${label.key}: ${label.value}`}
                      onClick={() => handleCommonLabelClick(label.key, label.value)}
                      disabled={!!labels[label.key]}
                      clickable
                    />
                  ))}
                </Box>
              </Box>

              <Typography variant="subtitle2" gutterBottom>
                Current Labels ({Object.keys(labels).length})
              </Typography>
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
        );

      case 2:
        return (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Basic Information
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography><strong>Cluster Name:</strong> {name}</Typography>
              <Typography><strong>Region:</strong> {getRegionName(region)} ({region})</Typography>
              <Typography><strong>Kubernetes Version:</strong> v{version}</Typography>
            </Box>

            <Typography variant="h6" gutterBottom>
              Capacity
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography><strong>Node Count:</strong> {nodeCount}</Typography>
            </Box>

            <Typography variant="h6" gutterBottom>
              Labels ({Object.keys(labels).length})
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {Object.entries(labels).map(([key, value]) => (
                <Chip key={key} label={`${key}: ${value}`} />
              ))}
              {Object.keys(labels).length === 0 && (
                <Typography variant="body2" color="text.secondary">No labels</Typography>
              )}
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Create Cluster
        </Typography>
        <Stepper activeStep={activeStep} sx={{ mt: 4, mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box>{renderStepContent()}</Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            startIcon={<ArrowBack />}
          >
            Back
          </Button>
          <Box>
            {activeStep === steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleCreate}
                disabled={submitting}
              >
                {submitting ? 'Creating...' : 'Create Cluster'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<ArrowForward />}
                disabled={
                  (activeStep === 0 && (!name || !region || !version)) ||
                  (activeStep === 1 && (nodeCount < 1 || nodeCount > 100))
                }
              >
                Next
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}


