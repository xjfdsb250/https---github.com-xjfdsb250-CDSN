import axios from "axios";
import { _clearToken, _getToken, _getTokenType } from "@/utils";
import { API_BASE_URL } from "@/constants";

const request = axios.create({
    baseURL: API_BASE_URL,
    timeout: 5000,
});

request.interceptors.request.use(
    (config) => {
        if (!(config.data instanceof FormData)) {
            config.headers['Content-Type'] = 'application/json';
        }
        const token = _getToken();
        const tokenType = _getTokenType();
        if (token) {
            config.headers['Authorization'] = `${tokenType} ${token}`;
        }
        return config;
    },
    (error) => {
        // 处理请求错误
        return Promise.reject(error);
    }
);

request.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        console.log("Request failed:", error);
        const status = error.response?.status;
        if (status === 401) {
            _clearToken();
            window.dispatchEvent(new Event("open-login-modal"));
        }
        if (status === 500) {
            return Promise.reject(new Error("服务器错误，请稍后再试"));
        }
        return Promise.reject(error);
    }
);

export { request };
