import axios, { AxiosError, AxiosResponse } from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;
  },
  (error: AxiosError) => {
    return Promise.reject(error.response);
  },
);

// بازنویسی متدهای post/get با تایپ صحیح چون اینترسپتور فقط .data رو برمیگردونه
interface ApiInstance {
  post<T = any>(url: string, data?: any, config?: any): Promise<T>;
  get<T = any>(url: string, config?: any): Promise<T>;
  put<T = any>(url: string, data?: any, config?: any): Promise<T>;
  delete<T = any>(url: string, config?: any): Promise<T>;
}

export default api as unknown as ApiInstance;

// import axios, { AxiosError, AxiosResponse } from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:3000/api/",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// api.interceptors.response.use(
//   (response: AxiosResponse) => {
//     return response.data;
//   },
//   (error: AxiosError) => {
//     return Promise.reject(error.response);
//   },
// );

// export default api;
