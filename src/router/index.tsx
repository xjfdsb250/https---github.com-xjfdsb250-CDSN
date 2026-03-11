import Home from "@/pages/Home";
import NotFound from "@/components/NotFound";
import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "@/pages/Login";
import Layout from "@/pages/Layout";


const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                index: true,
                element: <Home />
            },
        ]
    },
    {
        path: "/login",
        element: <Login />,
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

export default router;