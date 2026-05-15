import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import { ToastProvider } from "./components/Toast.jsx";

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  <ToastProvider>
    <App />
  </ToastProvider>
);


