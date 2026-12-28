import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import {AplicarPreferenciasAltamira} from "./components/PersonalizacionGlobalAltamira.jsx";
import "./index.css";
import "./altamira-diseno.css";
import "./altamira-presentacion.css";
import "./altamira-premium.css";
import "./altamira-bloque-visual.css";
import './altamira-bloque-tecnico.css';
import './altamira-bloque-final.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if(import.meta.env.DEV) console.error("Error de renderizado de C.D. Rafael Altamira Picanya:", error, info);
    else console.error("ALTAMIRA_ERROR_RENDER");
    // Recover at most once per minute from stale chunks after a deployment.
    if (/Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|error loading dynamically imported module/i.test(String(error?.message || error))) {
      try {
        const key = "cdra_chunk_reload_at";
        const last = Number(sessionStorage.getItem(key) || 0);
        if (navigator.onLine !== false && (!Number.isFinite(last) || last > Date.now() || Date.now() - last > 60000)) {
          sessionStorage.setItem(key, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // Keep the manual reload button available if storage is blocked.
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          style={{
            minHeight: "100vh",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            background: "#0f294a",
            color: "#ffffff",
            fontFamily: "Arial, sans-serif",
            textAlign: "center"
          }}
        >
          <section style={{ width: "100%", maxWidth: 440 }}>
            <div style={{ color: "#f4d36a", fontSize: 13, fontWeight: 800, letterSpacing: 1.2 }}>
              C.D. RAFAEL ALTAMIRA PICANYA
            </div>
            <h1 style={{ color: "#f4d36a", fontSize: 24, margin: "18px 0 10px" }}>
              Hemos detectado un problema
            </h1>
            <p style={{ lineHeight: 1.6, margin: "0 0 22px" }}>
              Esta pantalla no se ha podido mostrar correctamente. Este aviso no implica que se hayan borrado tus datos guardados.
              Puedes intentar recuperar la pantalla sin recargar la página o volver a cargar la aplicación.
            </p>
            <details style={{ textAlign: "left", margin: "0 0 18px" }}>
              <summary style={{ cursor: "pointer", minHeight: 44, padding: "10px 0", color: "#f4d36a", boxSizing: "border-box" }}>Ver detalles técnicos</summary>
            <pre
              style={{
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                textAlign: "left",
                fontSize: 12,
                lineHeight: 1.45,
                color: "#ffe3a3",
                background: "rgba(0,0,0,.22)",
                border: "1px solid rgba(244,211,106,.35)",
                borderRadius: 8,
                padding: 10,
                margin: "0 0 18px"
              }}
            >
              ALTAMIRA_ERROR_RENDER · No se muestran datos internos en este aviso.
            </pre>
            </details>
            <button type="button" onClick={() => this.setState({ hasError: false, error: null })} style={{ border: "1px solid #f4d36a", borderRadius: 10, background: "transparent", color: "#f4d36a", padding: "12px 20px", minHeight: 46, margin: "0 8px 8px 0", cursor: "pointer" }}>
              Reintentar pantalla
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                border: "1px solid #f4d36a",
                borderRadius: 10,
                background: "#f4d36a",
                color: "#0f294a",
                fontWeight: 800,
                padding: "12px 20px",
                minHeight: 46,
                cursor: "pointer"
              }}
            >
              Volver a cargar
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

if ("serviceWorker" in navigator) {
  const registrarSW = () => {
    navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(registration=>registration.update()).catch(() => {});
  };
  if(document.readyState==="complete") registrarSW();
  else window.addEventListener("load", registrarSW, {once:true});
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <AplicarPreferenciasAltamira><App /></AplicarPreferenciasAltamira>
    </AppErrorBoundary>
  </React.StrictMode>
);

