import NotFound from "@/components/NotFound";
import AuthRoute from "@/components/AuthRoute";
import { Navigate, createBrowserRouter } from "react-router-dom";
import Loading from "@/components/Loading";
import { lazy, Suspense } from "react";

const Home = lazy(() => import("@/pages/Home"));
const Layout = lazy(() => import("@/pages/Layout"));
const Friends = lazy(() => import("@/pages/Friends"));
const User = lazy(() => import("@/pages/User"));
const Settings = lazy(() => import("@/pages/Settings"));
const SettingsProfile = lazy(() => import("@/pages/Settings/profile"));
const SettingsSecurity = lazy(() => import("@/pages/Settings/security"));
const GuestBook = lazy(() => import("@/pages/User/guestBook"));
const SettingsNotifications = lazy(() => import("@/pages/Settings/notifications"));
const Articles = lazy(() => import("@/pages/Articles"));
const ArticleDetail = lazy(() => import("@/pages/Articles/detail"));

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
                path: "/articles",
                element: <Suspense fallback={<Loading />}><AuthRoute><Articles /></AuthRoute></Suspense>
            },
            {
                path: "/articles/:articleId/update",
                element: <Suspense fallback={<Loading />}><AuthRoute><Articles /></AuthRoute></Suspense>
            },
            {
                path: "/articles/:articleId",
                element: <Suspense fallback={<Loading />}><ArticleDetail /></Suspense>
            },
            {
                path: "/user",
                element: <Navigate to="/user/settings/profile" replace />,
            },
            {
                path: "/user/settings",
                element: <Suspense fallback={<Loading />}><AuthRoute><Settings /></AuthRoute></Suspense>,
                children: [
                    {
                        index: true,
                        element: <Navigate to="/user/settings/profile" replace />,
                    },
                    {
                        path: "profile",
                        element: <Suspense fallback={<Loading />}><SettingsProfile /></Suspense>,
                    },
                    {
                        path: "security",
                        element: <Suspense fallback={<Loading />}><SettingsSecurity /></Suspense>,
                    },
                    {
                        path: "notifications",
                        element: <Suspense fallback={<Loading />}><SettingsNotifications /></Suspense>,
                    }
                ]
            },
            {
                path: "/user/:id",
                element: <Suspense fallback={<Loading />}><AuthRoute><User /></AuthRoute></Suspense>
            },
            {
                path: "/user/guestbook/:id",
                element: <Suspense fallback={<Loading />}><AuthRoute><GuestBook /></AuthRoute></Suspense>
            }
        ]
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

export default router;
