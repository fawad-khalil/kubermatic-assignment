import { CheckCircle, HourglassEmpty, Error as ErrorIcon } from '@mui/icons-material';
import { Chip } from '@mui/material';
import type { Cluster } from '../../types';

interface StatusIconProps {
  status: Cluster['status'];
}

export default function StatusIcon({ status }: StatusIconProps) {
  const getIcon = () => {
    switch (status) {
      case 'running':
        return <CheckCircle color="success" />;
      case 'pending':
        return <HourglassEmpty color="warning" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <HourglassEmpty />;
    }
  };

  const getLabel = () => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <Chip
      icon={getIcon()}
      label={getLabel()}
      size="small"
      variant="outlined"
    />
  );
}


