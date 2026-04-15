import { Avatar, Menu } from "antd";
import { Outlet } from "react-router-dom";
import {
    LockOutlined,
    UserOutlined,
} from "@ant-design/icons";
import useSettingsLayout from "@/hooks/useSettingsLayout";
import "./index.scss";

function Settings() {
    const {
        displayName,
        displayAccount,
        avatarSrc,
        selectedKey,
        menuItems,
        handleMenuChange,
    } = useSettingsLayout();

    const sideItems = menuItems.map((item) => {
        let icon;
        switch (item.key) {
            case "profile":
                icon = <UserOutlined />;
                break;
            case "security":
                icon = <LockOutlined />;
                break;
            default:
                break;
        }
        return {
            ...item,
            icon,
        };
    });

    return (
        <section className="settings-page">
            <aside className="settings-side-card">
                <div className="settings-side-cover">
                    <Avatar size={80} src={avatarSrc || undefined} />
                    <h3>{displayName}</h3>
                    <p>@{displayAccount}</p>
                </div>

                <Menu
                    mode="inline"
                    selectedKeys={[selectedKey]}
                    items={sideItems}
                    onClick={handleMenuChange}
                />
            </aside>

            <main className="settings-content-card">
                <Outlet />
            </main>
        </section>
    );
}

export default Settings;