import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { forgetOldPosition } from "./motion.js";
import Shell from "./Shell.jsx";
import Home from "./pages/Home.jsx";
import Finance from "./pages/Finance.jsx";
import Internship from "./pages/Internship.jsx";
import Legal from "./pages/Legal.jsx";
import Persona from "./pages/Persona.jsx";
import Retail from "./pages/Retail.jsx";
import Rainfall from "./pages/Rainfall.jsx";
import "./styles.css";

forgetOldPosition();
const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: "/finance", element: <Finance /> },
      { path: "/internship", element: <Internship /> },
      { path: "/retail", element: <Retail /> },
      { path: "/legal", element: <Legal /> },
      { path: "/rainfall", element: <Rainfall /> },
      { path: "/persona", element: <Persona /> },
      { path: "*", element: <Home /> },
    ],
  },
], { basename: import.meta.env.BASE_URL });

createRoot(document.getElementById("root")).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
