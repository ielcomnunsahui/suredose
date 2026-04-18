import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./lib/i18n";
import { unregisterPreviewServiceWorkers } from "./lib/notifications";

// Clean up any leftover SW from a prior session in preview environments
unregisterPreviewServiceWorkers();

createRoot(document.getElementById("root")!).render(<App />);
