import { logoutApi } from "@/apis";
import { COMMON_TEXT, FRIEND_REQUEST_BADGE_OVERFLOW_COUNT, LAYOUT_TEXT } from "@/constants";
import type { RootState, AppDispatch } from "@/store";
import { clearUserInfo } from "@/store/modules/user";
import type { MenuProps } from "antd";
import { Badge, message } from "antd";
import { createElement } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import useFriendRequestBadgeCount from "./useFriendRequestBadgeCount";

type ErrorWithResponse = {
    response?: {
        data?: {
            message?: string;
        };
    };
};

const useMenuNavigate = () => {
    const navgate = useNavigate();
    const currentPath = useLocation().pathname;
    const dispatch = useDispatch<AppDispatch>();
    const { userInfo, token } = useSelector((state: RootState) => state.user);
    const { friendRequestCount } = useFriendRequestBadgeCount();

    const handleMenuClick = (values: { key: string }) => {
        if (values.key === "/logout") {
            logoutApi()
                .then(() => {
                    message.success(LAYOUT_TEXT.logoutSuccess);
                    dispatch(clearUserInfo());
                    navgate("/");
                })
                .catch((error) => {
                    const responseError = error as ErrorWithResponse;
                    const errorMessage =
                        error instanceof Error
                            ? error.message
                            : responseError.response?.data?.message
                                ? responseError.response.data.message
                                : typeof error === "string"
                                    ? error
                                    : COMMON_TEXT.requestFailed;
                    message.error(errorMessage || LAYOUT_TEXT.logoutFailed);
                });
            return;
        }
        navgate(values.key);
    };

    const navs = [
        {
            key: "/",
            label: LAYOUT_TEXT.navHome,
        },
        {
            key: "/friends",
            label: createElement(
                Badge,
                {
                    className: "layout-friend-request-badge",
                    count: friendRequestCount,
                    offset: [8, -2],
                    overflowCount: FRIEND_REQUEST_BADGE_OVERFLOW_COUNT,
                    size: "small",
                },
                LAYOUT_TEXT.navFriends,
            ),
        }
    ];

    const menuItems: MenuProps["items"] = [
        {
            key: `/user/${userInfo?.userId}`,
            label: LAYOUT_TEXT.menuUserSpace,
        },
        {
            type: "divider",
        },
        {
            key: "/logout",
            label: LAYOUT_TEXT.menuLogout,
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
    };
};

export default useMenuNavigate;
