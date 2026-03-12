import Home from "@/pages/Home";
import NotFound from "@/components/NotFound";
import AuthRoute from "@/components/AuthRoute";
import { createBrowserRouter } from "react-router-dom";
import Layout from "@/pages/Layout";
import Friends from "@/pages/Friends";
import Profile from "@/pages/Profile";


const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                index: true,
                element: <Home />
            },
            {
                path: "/friends",
                element: <AuthRoute><Friends /></AuthRoute>
            },

            {
                path: "/profile",
                element: <AuthRoute><Profile /></AuthRoute>
            },
        ]
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

export default router;