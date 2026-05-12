import { useEffect, useState } from 'react';
import { $host,$authHost } from '../http/index'

const useFetchData = (url, options = {}) => {
  const { auth = false, params = {}, immediate = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate); 
  const [error, setError] = useState(null);

  const axiosInstance = auth ? $authHost : $host;

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get(url, { params });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [url, JSON.stringify(params), auth, immediate]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

export default useFetchData;