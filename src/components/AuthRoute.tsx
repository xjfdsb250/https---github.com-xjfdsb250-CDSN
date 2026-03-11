import { _getToken } from "@/utils";
import { message } from "antd";
import { Navigate } from "react-router-dom";
import { useEffect, useRef } from "react";

function AuthRoute({ children }: { children: React.ReactNode }) {
    const token = _getToken();
    const hasTriggeredRef = useRef(false);

    useEffect(() => {
        if (token || hasTriggeredRef.current) {
            return;
        }

        hasTriggeredRef.current = true;
        message.warning("请先登录");
        window.dispatchEvent(new Event("open-login-modal"));
    }, [token]);

    if (!token) {
        return <Navigate to="/" replace />;
    }
    return <>{children}</>;
}

export default AuthRoute;