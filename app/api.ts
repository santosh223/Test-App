import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: 'http://localhost:5001/api', // ✅ IP for mobile
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await AsyncStorage.getItem("token");

    if (token) {
      // ✅ mutate headers (DON'T replace)
      config.headers.Authorization = `Bearer ${token}`;
      console.log("ATTACHING TOKEN:", token);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
