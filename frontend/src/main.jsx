import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { registerAuthHandlers } from "./api/axios";
import { logout, setCredentials } from "./features/auth/authSlice";
import ErrorBoundary from "./components/ErrorBoundary";
import App from "./App";
import "./index.css";

registerAuthHandlers({
  onRefresh: (data) => store.dispatch(setCredentials(data)),
  onLogout: () => store.dispatch(logout()),
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <App />
      </Provider>
    </ErrorBoundary>
  </StrictMode>
);
