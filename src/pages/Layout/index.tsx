import { Outlet } from "react-router-dom";
import "./index.scss";
import { Layout as AntdLayout, Dropdown, Menu, ConfigProvider, theme as antdTheme } from "antd";
import { logo } from "@/assets";
import useMenuNavigate from "@/hooks/useMenuNavgate";
import { useEffect } from "react";
import { _getToken } from "@/utils";
import { fetchUserInfo } from "@/store/modules/user";
import LoginWindow from "@/components/loginComponents/LoginWindow";
import { useSelector } from "react-redux";
import { toggleTheme } from "@/store/modules/theme";

function Layout() {
    const { Header, Content, Footer } = AntdLayout;
    const { handleMenuClick, navgate, dispatch, navs, currentPath, menuItems, userInfo } = useMenuNavigate();
    const { theme } = useSelector((state: any) => state.theme);


    useEffect(() => {
        if (_getToken()) {
            fetchUserInfo()(dispatch);
        }
    }, [_getToken()]);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    return (<>
        <ConfigProvider
            theme={{
                algorithm: theme === "light" ? antdTheme.defaultAlgorithm : antdTheme.darkAlgorithm
            }}
        >
            <AntdLayout>
                <Header>
                    <div className="logo">
                        <img src={logo} alt="logo" onClick={() => navgate("/")} />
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
                                onClick={() => (dispatch as any)(toggleTheme())}
                                aria-label={theme === "light" ? "切换到暗色主题" : "切换到亮色主题"}
                            >
                                <span className="theme-icon theme-icon-sun">☀</span>
                                <span className="theme-icon theme-icon-moon">☾</span>
                            </button>
                        </div>
                        <LoginWindow trigger={<span className="user-login" style={{ display: userInfo ? "none" : "block" }}>登录</span>} />
                        <div className="user-info-box" style={{ display: userInfo ? "block" : "none" }}>
                            <div>
                                <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }}>
                                    <span className="user-name">{userInfo?.nickName || userInfo?.username}</span>
                                </Dropdown>
                            </div>
                        </div>
                    </div>
                </Header>
                <Content>
                    <Outlet />
                </Content>
                <Footer>React Demo ©2026 Created by Wt Sama</Footer>
            </AntdLayout>
        </ConfigProvider>
    </>
    );
}

export default Layout;