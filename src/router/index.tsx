import Login from "@/pages/Login";
import Home from "@/pages/Home";
import NotFound from "@/components/NotFound";
import { createBrowserRouter } from "react-router-dom";

const router = createBrowserRouter([
    {
        index: true,
        element: <Login />,
    },
    {
        path: "/home",
        element: <Home />
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

export default router;