import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "../3"
import "./styles.css"

if (import.meta.env.DEV && import.meta.env["VITE_DISABLE_REACT_DEVTOOLS"] !== "1") {
  void import("react-grab")
  void import("react-scan")
}

const rootElement = document.querySelector<HTMLDivElement>("#root")

if (rootElement === null) {
  throw new Error("웹페이지를 표시할 루트 요소를 찾지 못했습니다.")
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
