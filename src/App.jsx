import { useState } from 'react';
import { Box, Button, Container, LinearProgress, Typography, Paper, Alert, TextField } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { downloadSampleExcel, optimizeExcel } from './api';
// import './App.css';

const defaultIopList = '96.8,111.6,125,142.8,160.8,178.6,201,223.4,250.4,314.8,366,416.4,466.8,518,619.6,700,800,900,1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2000,2100,2200,2300,2400,2500';


function App() {
  const [file, setFile] = useState(null);
  const [minVel, setMinVel] = useState(0.6);
  const [maxVel, setMaxVel] = useState(3);
  const [minPipeRhae, setMinPipeRhae] = useState(0);
  const [minVillageRhae, setMinVillageRhae] = useState(28);
  const [iopList, setIopList] = useState(defaultIopList);
  const [showFullIopList, setShowFullIopList] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);


  // Helper function to format IOP list for display
  const formatIopDisplay = (list) => {
    const values = list.split(',');
    if (showFullIopList || values.length <= 10) {
      return list;
    }
    return `${values.slice(0, 3).join(', ')}, ..., ${values.slice(-3).join(', ')}`;
  };

  // Validate IOP list input
  const validateIopList = (value) => {
    if (value === '') return true; // Allow empty
    return value.split(',').every(item => {
      const num = parseFloat(item.trim());
      return !isNaN(num) && num > 0;
    });
  };


  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleDownloadSample = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await downloadSampleExcel();
      setSuccess('Sample file downloaded successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file first');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      await optimizeExcel(file, minVel, maxVel, minPipeRhae, minVillageRhae, iopList);
      setSuccess('File processed and downloaded successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Pipe ID Optimizer
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {isLoading && <LinearProgress sx={{ mb: 2 }} />}

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Step 1: Download Sample Excel
          </Typography>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadSample}
            disabled={isLoading}
          >
            Download Sample Excel
          </Button>
        </Box>

        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="h6" gutterBottom>
            Step 2: Upload Filled Excel
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" gutterBottom>
              Select your parameters:
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="body2">Min Velocity</Typography>
                <input
                  type="number"
                  step="0.1"
                  value={minVel}
                  onChange={(e) => setMinVel(parseFloat(e.target.value))}
                  style={{ width: '80px' }}
                />
              </Box>
              <Box>
                <Typography variant="body2">Max Velocity</Typography>
                <input
                  type="number"
                  step="0.1"
                  value={maxVel}
                  onChange={(e) => setMaxVel(parseFloat(e.target.value))}
                  style={{ width: '80px' }}
                />
              </Box>
              <Box>
                <Typography variant="body2">Min Pipe RHAE</Typography>
                <input
                  type="number"
                  step="1"
                  value={minPipeRhae}
                  onChange={(e) => setMinPipeRhae(parseInt(e.target.value))}
                  style={{ width: '80px' }}
                />
              </Box>
              <Box>
                <Typography variant="body2">Min Village RHAE</Typography>
                <input
                  type="number"
                  step="1"
                  value={minVillageRhae}
                  onChange={(e) => setMinVillageRhae(parseInt(e.target.value))}
                  style={{ width: '80px' }}
                />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" gutterBottom sx={{ fontWeight: 'bold' }}>
                  IOP List (comma-separated)
                </Typography>
                <TextField
                  fullWidth
                  variant="outlined"
                  value={iopList}
                  onChange={(e) => {
                    if (validateIopList(e.target.value)) {
                      setIopList(e.target.value);
                    }
                  }}
                  placeholder="Enter comma-separated numbers"
                  helperText={
                    <Box component="span" sx={{ fontSize: '0.75rem' }}>
                      {validateIopList(iopList) ? (
                        <>
                          Current values: {formatIopDisplay(iopList)}
                          {iopList.split(',').length > 10 && (
                            <Button
                              size="small"
                              onClick={() => setShowFullIopList(!showFullIopList)}
                              sx={{ ml: 1, minWidth: 0, padding: '0 4px' }}
                            >
                              {showFullIopList ? 'Show less' : 'Show all'}
                            </Button>
                          )}
                        </>
                      ) : 'Please enter valid numbers separated by commas'}
                    </Box>
                  }
                  error={!validateIopList(iopList)}
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <Button
                        size="small"
                        onClick={() => setIopList(defaultIopList)}
                        sx={{ minWidth: 0 }}
                      >
                        Reset
                      </Button>
                    ),
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <input
              type="file"
              accept=".xlsx, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={handleFileChange}
              disabled={isLoading}
            />
          </Box>

          <Button
            variant="contained"
            color="success"
            type="submit"
            startIcon={<UploadIcon />}
            disabled={isLoading || !file}
          >
            Optimize and Download
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

export default App;