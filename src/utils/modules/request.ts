import { API_BASE_URL, COMMON_TEXT } from "@/constants";
import { _clearToken, _getToken, _getTokenType } from "./token";
import axios from "axios";

const request = axios.create({
    baseURL: API_BASE_URL,
    timeout: 5000,
});

request.interceptors.request.use(
    (config) => {
        if (!(config.data instanceof FormData)) {
            config.headers["Content-Type"] = "application/json";
        }
        const token = _getToken();
        const tokenType = _getTokenType();
        if (token) {
            config.headers["Authorization"] = `${tokenType} ${token}`;
        }
        return config;
    },
    (error) => {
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
            return Promise.reject(new Error(COMMON_TEXT.serverError));
        }
        return Promise.reject(error);
    }
);

export { request };
