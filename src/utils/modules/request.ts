import axios from "axios";
import { _clearToken, _getToken } from "./token";

const request = axios.create({
    baseURL: "http://120.24.150.190",
    timeout: 5000,
});

request.interceptors.request.use(
    (config) => {
        config.headers['Content-Type'] = 'application/json';
        const token = _getToken();
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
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
        // 对响应数据进行处理
        return response.data;
    },
    (error) => {
        // 处理响应错误
        if (error.response.status === 401) {
            _clearToken();
            window.dispatchEvent(new Event("open-login-modal"));
        }
        return Promise.reject(error);
    }
);

export { request };