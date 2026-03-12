import { Outlet } from "react-router-dom";
import "./index.scss";
import { Layout as AntdLayout, Dropdown, Menu } from "antd";
import { logo } from "@/assets";
import useMenuNavigate from "@/hooks/useMenuNavgate";
import { useEffect } from "react";
import { _getToken, fetchUserInfo } from "@/utils";
import { useDispatch, useSelector } from "react-redux";
import LoginWindow from "@/components/loginComponents/LoginWindow";

function Layout() {
    const { Header, Content, Footer } = AntdLayout;
    const dispatch = useDispatch();
    const { handleMenuClick, navs, currentPath, menuItems } = useMenuNavigate();

    const { userInfo } = useSelector((state: any) => state.user);

    useEffect(() => {
        if (_getToken()) {
            fetchUserInfo()(dispatch);
        }
    }, [_getToken()]);

    return (<>
        <AntdLayout>
            <Header>
                <div className="logo">
                    <img src={logo} alt="logo" />
                </div>
                <Menu
                    theme="dark"
                    mode="horizontal"
                    selectedKeys={[currentPath]}
                    items={navs}
                    onClick={handleMenuClick}
                />
                <div className="user-info">
                    <LoginWindow trigger={<span className="user-login" style={{ display: userInfo ? "none" : "block" }}>登录</span>} />
                    <div className="user-info-box" style={{ display: userInfo ? "block" : "none" }}>
                        <div>
                            <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }}>
                                <span className="user-name">{userInfo?.username}</span>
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
    </>
    );
}

export default Layout;