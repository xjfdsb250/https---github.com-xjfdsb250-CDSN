import LoginWindow from "@/components/loginComponents/LoginWindow";
import { logo } from "@/assets";
import { COMMON_TEXT, LAYOUT_TEXT } from "@/constants";
import useMenuNavigate from "@/hooks/useMenuNavgate";
import type { RootState } from "@/store";
import { fetchUserInfo } from "@/store/modules/user";
import { toggleTheme } from "@/store/modules/theme";
import { ConfigProvider, Dropdown, Layout as AntdLayout, Menu, theme as antdTheme } from "antd";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import "./index.scss";

function Layout() {
    const { Header, Content, Footer } = AntdLayout;
    const { handleMenuClick, navgate, dispatch, navs, currentPath, menuItems, userInfo, token } = useMenuNavigate();
    const { theme } = useSelector((state: RootState) => state.theme);

    useEffect(() => {
        if (token && !userInfo) {
            fetchUserInfo()(dispatch);
        }
    }, [dispatch, token, userInfo]);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    return (
        <ConfigProvider
            theme={{
                algorithm: theme === "light" ? antdTheme.defaultAlgorithm : antdTheme.darkAlgorithm
            }}
        >
            <AntdLayout>
                <Header>
                    <div className="logo">
                        <img src={logo} alt={COMMON_TEXT.logoAlt} onClick={() => navgate("/")} />
                    </div>
                    <Menu
                        theme="dark"
                        mode="horizontal"
                        selectedKeys={[currentPath]}
                        items={navs}
                        onClick={handleMenuClick}
                    />
                    <div className="user-info">
                        <div className="theme-toggle">
                            <button
                                type="button"
                                className={`theme-toggle-btn ${theme}`}
                                onClick={() => dispatch(toggleTheme())}
                                aria-label={theme === "light" ? LAYOUT_TEXT.switchToDarkTheme : LAYOUT_TEXT.switchToLightTheme}
                            >
                                <span className="theme-icon theme-icon-sun">☀</span>
                                <span className="theme-icon theme-icon-moon">☾</span>
                            </button>
                        </div>
                        <LoginWindow trigger={<span className="user-login" style={{ display: userInfo ? "none" : "block" }}>{LAYOUT_TEXT.loginTrigger}</span>} />
                        <div className="user-info-box" style={{ display: userInfo ? "block" : "none" }}>
                            <div>
                                <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }}>
                                    <span className="user-name">{userInfo?.nickname || userInfo?.username}</span>
                                </Dropdown>
                            </div>
                        </div>
                    </div>
                </Header>
                <Content>
                    <Outlet />
                </Content>
                <Footer>{LAYOUT_TEXT.footer}</Footer>
            </AntdLayout>
        </ConfigProvider>
    );
}

export default Layout;
