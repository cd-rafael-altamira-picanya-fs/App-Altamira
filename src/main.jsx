import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Error de renderizado de C.D. Rafael Altamira Picanya:", error, info);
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
              Esta pantalla no se ha podido mostrar correctamente. Tus datos guardados no se han borrado.
              Puedes volver a cargar la aplicación para intentarlo de nuevo.
            </p>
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
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
