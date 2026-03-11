import { Outlet } from "react-router-dom";
import "./index.scss";
import { Layout as AntdLayout } from "antd";

function Layout() {
    const { Header, Content, Footer } = AntdLayout;

    return (<>
        <AntdLayout>
            <Header>
                <div className="logo">React Demo</div>
            </Header>
            <Content>
                <Outlet />
            </Content>
            <Footer style={{ textAlign: 'center' }}>React Demo ©2024 Created by Wt Sama</Footer>
        </AntdLayout>
    </>
    );
}

export default Layout;