import { useNavigate, useLocation } from "react-router-dom";

const useMenuNavigate = () => {
    const navgate = useNavigate();
    const currentPath = useLocation().pathname;

    const handleMenuClick = (values: any) => {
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

    return {
        handleMenuClick,
        navs,
        currentPath
    }
}

export default useMenuNavigate;