import axios from 'axios';
import { saveAs } from 'file-saver';

const API_BASE_URL = 'https://edgeyabstsnqbrqorpjkal3gb40udogw.lambda-url.ap-south-1.on.aws';

export const downloadSampleExcel = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/download-sample-excel`, {
      responseType: 'blob',
    });
    saveAs(response.data, 'pipe-id-optimizer-sample.xlsx');
  } catch (error) {
    throw new Error('Failed to download sample file');
  }
};

export const optimizeExcel = async (file, minVel, maxVel, minPipeRhae, minVillageRhae, iopList = null) => {
  try {
    const formData = new FormData();
    formData.append('xl_file', file);
    
    let url = `${API_BASE_URL}/optimize?min_vel=${minVel}&max_vel=${maxVel}&min_pipe_rhae=${minPipeRhae}&min_village_rhae=${minVillageRhae}`;
    
    // Add iop_list parameter if provided
    if (iopList && iopList.trim() !== '') {
      url += `&iop_list=${encodeURIComponent(iopList)}`;
    }
    
    const response = await axios.post(
      url,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'blob',
      }
    );
    
    saveAs(response.data, `optimized-${file.name}`);
  } catch (error) {
    throw new Error('Failed to process file: ' + (error.response?.data?.message || error.message));
  }
};