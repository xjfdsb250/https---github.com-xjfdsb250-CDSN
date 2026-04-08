import { _clearToken } from "@/utils";
import { useNavigate, useLocation } from "react-router-dom";
import type { MenuProps } from "antd";
import { clearUserInfo } from "@/store/modules/user";
import { useDispatch, useSelector } from "react-redux";
import { logoutApi } from "@/apis";
import { message } from "antd";

const useMenuNavigate = () => {
    const navgate = useNavigate();
    const currentPath = useLocation().pathname;
    const dispatch = useDispatch();
    const { userInfo, token } = useSelector((state: any) => state.user);


    const handleMenuClick = (values: any) => {
        if (values.key === "/logout") {
            logoutApi().then(() => {
                message.success("登出成功");
                dispatch(clearUserInfo());
                navgate("/");
            }).catch((error) => {
                const errorMessage =
                    error instanceof Error
                        ? error.message
                        : (error as any)?.response?.data?.message
                            ? (error as any).response.data.message
                            : typeof error === "string"
                                ? error
                                : "请求失败，请稍后再试";
                message.error(errorMessage || "登出失败，请稍后再试");
            });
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
            key: `/user/${userInfo?.userId || "settings"}`,
            label: "个人空间",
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
        userInfo,
        token
    }
}

export default useMenuNavigate;