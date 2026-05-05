import axios from 'axios';

// Khởi tạo Axios kết nối với Somee
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// INTERCEPTOR GỬI: Tự động nhét Token vào Header
api.interceptors.request.use(
  (config) => {
    // Tạm thời lấy trực tiếp từ localStorage cho dễ đồng bộ
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// INTERCEPTOR TRẢ VỀ: Xử lý lỗi 401 (Hết hạn Token)
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      // Đá văng ra trang login nếu token chết
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export const request = api;
export default api;