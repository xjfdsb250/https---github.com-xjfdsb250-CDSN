import { Avatar, Menu } from "antd";
import { Outlet } from "react-router-dom";
import {
    SecurityScanTwoTone,
    IdcardTwoTone,
    BellTwoTone,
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
                icon = <IdcardTwoTone />;
                break;
            case "security":
                icon = <SecurityScanTwoTone />;
                break;
            case "notifications":
                icon = <BellTwoTone />;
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
                    <Avatar size={64} src={avatarSrc || undefined} />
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