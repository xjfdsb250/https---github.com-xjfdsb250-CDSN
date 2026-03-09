import axios from "axios";

const request = axios.create({
    baseURL: "http://120.24.150.190",
    timeout: 5000,
});

request.interceptors.request.use(
    (config) => {
        // 在发送请求之前，可以在这里添加一些公共的请求头或者其他配置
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
        return Promise.reject(error);
    }
);

export { request };