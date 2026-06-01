import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token && config.url?.includes("/admin")) {
    config.headers["x-admin-token"] = token;
  }
  return config;
});

export const SUBJECT_LABELS = {
  matematicas: "Matemáticas",
  espanol: "Español",
  historia: "Historia",
  fisica: "Física",
  quimica: "Química",
  biologia: "Biología",
  geografia: "Geografía",
};
