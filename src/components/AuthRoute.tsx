import { AUTH_TEXT } from "@/constants";
import { _getToken } from "@/utils";
import { message } from "antd";
import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";

function AuthRoute({ children }: { children: React.ReactNode }) {
    const token = _getToken();
    const hasTriggeredRef = useRef(false);

    useEffect(() => {
        if (token || hasTriggeredRef.current) {
            return;
        }

        hasTriggeredRef.current = true;
        message.warning(AUTH_TEXT.loginRequired);
        window.dispatchEvent(new Event("open-login-modal"));
    }, [token]);

    if (!token) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}

export default AuthRoute;
