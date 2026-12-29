
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import "./styles.css";
import "./styles/onboarding.css";
import "./styles/social.css";
import "./styles/trade.css";
import "./styles/chat.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "AFRINET could not start because the root HTML element is missing."
  );
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
