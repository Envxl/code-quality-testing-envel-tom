import axios from 'axios';
import { useCallback, useState } from 'react';
import type { AxiosRequestConfig } from 'axios';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async (config: AxiosRequestConfig): Promise<unknown> => {
    const token = localStorage.getItem('token');

    try {
      setLoading(true);
      setError(null);

      const response = await axios({
        ...config,
        headers: {
          ...config.headers,
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      return response.data;
    } catch (error_: unknown) {
      const responseData: unknown =
        typeof axios.isAxiosError === 'function' && axios.isAxiosError(error_)
          ? error_.response?.data
          : typeof error_ === 'object' &&
              error_ !== null &&
              'response' in error_ &&
              typeof error_.response === 'object' &&
              error_.response !== null &&
              'data' in error_.response
            ? error_.response.data
            : undefined;
      const message =
        typeof responseData === 'object' &&
        responseData !== null &&
        'error' in responseData &&
        typeof responseData.error === 'string'
          ? responseData.error
          : undefined;
      setError(message || 'An error occurred');
      throw error_;
    } finally {
      setLoading(false);
    }
  }, []);

  const get = (url: string) => request({ method: 'GET', url });
  const post = (url: string, data: unknown) => request({ data, method: 'POST', url });
  const put = (url: string, data: unknown) => request({ data, method: 'PUT', url });
  const del = (url: string) => request({ method: 'DELETE', url });

  return {
    delete: del,
    error,
    get,
    loading,
    post,
    put,
    request
  };
};
