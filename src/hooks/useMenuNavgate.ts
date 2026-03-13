import { _clearToken } from "@/utils";
import { useNavigate, useLocation } from "react-router-dom";
import type { MenuProps } from "antd";
import { clearUserInfo } from "@/store/modules/user";
import { useDispatch, useSelector } from "react-redux";

const useMenuNavigate = () => {
    const navgate = useNavigate();
    const currentPath = useLocation().pathname;
    const dispatch = useDispatch();
    const { userInfo } = useSelector((state: any) => state.user);


    const handleMenuClick = (values: any) => {
        if (values.key === "/logout") {
            dispatch(clearUserInfo());
            navgate("/");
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
            type: "divider",
        },
        {
            key: "/logout",
            label: "退出",
        }
    ];

    return {
        handleMenuClick,
        navgate,
        dispatch,
        navs,
        currentPath,
        menuItems,
        userInfo
    }
}

export default useMenuNavigate;