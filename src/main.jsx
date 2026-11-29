import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { SettingsProvider } from "./Preferences.jsx";

createRoot(document.getElementById("root")).render(
  <SettingsProvider>
    <App />
  </SettingsProvider>,
);
