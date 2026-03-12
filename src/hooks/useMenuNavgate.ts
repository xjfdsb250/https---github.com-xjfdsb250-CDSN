import { _clearToken } from "@/utils";
import { useNavigate, useLocation } from "react-router-dom";
import type { MenuProps } from "antd";

const useMenuNavigate = () => {
    const navgate = useNavigate();
    const currentPath = useLocation().pathname;

    const handleMenuClick = (values: any) => {
        if (values.key === "/logout") {
            _clearToken();
            window.dispatchEvent(new Event("logout"));
            navgate("/");
            window.location.reload();
            return;
        }
        navgate(values.key);
    }

    const navs = [
        {
            key: "/",
            label: "首页",
        },
        {
            key: "/friends",
            label: "我的好友",
        }
    ];

    const menuItems: MenuProps["items"] = [
        {
            key: "/profile",
            label: "个人中心",
        },
        {
            key: "/settings",
            label: "设置",
        },
        {
            type: "divider",
        },
        {
            key: "/logout",
            label: "退出",
        }
    ];

    return {
        handleMenuClick,
        navs,
        currentPath,
        menuItems,
    }
}

export default useMenuNavigate;