import NotFound from "@/components/NotFound";
import AuthRoute from "@/components/AuthRoute";
import { createBrowserRouter } from "react-router-dom";
import Loading from "@/components/Loading";
import { lazy, Suspense } from "react";

const Home = lazy(() => import("@/pages/Home"));
const Layout = lazy(() => import("@/pages/Layout"));
const Friends = lazy(() => import("@/pages/Friends"));
const Profile = lazy(() => import("@/pages/Profile"));

const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                index: true,
                element: <Suspense fallback={<Loading />}><Home /></Suspense>
            },
            {
                path: "/friends",
                element: <Suspense fallback={<Loading />}><AuthRoute><Friends /></AuthRoute></Suspense>
            },

            {
                path: "/profile",
                element: <Suspense fallback={<Loading />}><AuthRoute><Profile /></AuthRoute></Suspense>
            },
        ]
    },
    {
        path: "/loading",
        element: <Loading />
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

export default router;