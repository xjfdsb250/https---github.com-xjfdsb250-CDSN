import { _getToken } from "@/utils";
import { message } from "antd";
import { Navigate } from "react-router-dom";

function AuthRoute({ children }: { children: React.ReactNode }) {
    const token = _getToken();
    if (!token) {
        message.warning("请先登录");
        return <Navigate to="/login" />;
    }
    return <>{children}</>;
}

export default AuthRoute;