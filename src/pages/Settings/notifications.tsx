import { NOTIFICATION_TEXT } from "@/constants";
import "./notifications.scss";

function SettingsNotifications() {
    return (
        <section className="settings-security">
            <div className="settings-security-top">
                <div className="settings-tag">{NOTIFICATION_TEXT.title}</div>
            </div>
            <div className="settings-title">
                <h2>{NOTIFICATION_TEXT.title}</h2>
                <p>{NOTIFICATION_TEXT.description}</p>
            </div>

            <div className="settings-notifications-block">
            </div>
        </section>
    );
}

export default SettingsNotifications;