import { NOTIFICATION_TEXT } from "@/constants";
import useNotifications from "@/hooks/useNotifications";
import { Avatar, Button, Empty, List, Pagination, Spin, Tag } from "antd";
import "./notifications.scss";

function SettingsNotifications() {
    const {
        notifications,
        loading,
        page,
        pageSize,
        total,
        allReadLoading,
        deleteAllLoading,
        processLoadingMap,
        deleteLoadingMap,
        handlePageChange,
        handleProcessNotification,
        handleDeleteNotification,
        handleAllNotificationsRead,
        handleDeleteAllNotifications
    } = useNotifications();

    return (
        <section className="settings-notifications">
            <div className="settings-notifications-top">
                <div className="settings-tag">{NOTIFICATION_TEXT.title}</div>
                <div className="settings-notifications-top-actions">
                    <Button
                        onClick={handleAllNotificationsRead}
                        loading={allReadLoading}
                        disabled={!notifications.length}
                    >
                        {NOTIFICATION_TEXT.readAllButton}
                    </Button>
                    <Button
                        danger
                        onClick={handleDeleteAllNotifications}
                        loading={deleteAllLoading}
                        disabled={!notifications.length}
                    >
                        {NOTIFICATION_TEXT.deleteAllButton}
                    </Button>
                </div>
            </div>
            <div className="settings-title">
                <h2>{NOTIFICATION_TEXT.title}</h2>
                <p>{NOTIFICATION_TEXT.description}</p>
            </div>

            <div className="settings-notifications-block">
                <Spin spinning={loading}>
                    {notifications.length > 0 ? (
                        <>
                            <List
                                className="settings-notifications-list"
                                dataSource={notifications}
                                renderItem={(item) => (
                                    <List.Item
                                        className="settings-notifications-item"
                                        onClick={() => handleProcessNotification(item)}
                                    >
                                        <List.Item.Meta
                                            className="settings-notifications-item-meta"
                                            avatar={(
                                                <Avatar src={item.actorAvatar || undefined} size={48}>
                                                    {item.actorName.slice(0, 1)}
                                                </Avatar>
                                            )}
                                            title={(
                                                <div className="settings-notifications-item-title">
                                                    <span>{item.actorName}</span>
                                                    <Tag color={item.isRead ? "default" : "red"}>
                                                        {item.isRead ? NOTIFICATION_TEXT.readTag : NOTIFICATION_TEXT.unreadTag}
                                                    </Tag>
                                                </div>
                                            )}
                                            description={(
                                                <div className="settings-notifications-item-body">
                                                    <div className="settings-notifications-item-content">
                                                        <Tag color="blue">{item.typeLabel}</Tag>
                                                        <span>{item.content}</span>
                                                    </div>
                                                    <div className="settings-notifications-item-footer">
                                                        <span className="settings-notifications-item-time">
                                                            {item.createdAt}
                                                        </span>
                                                        <div className="settings-notifications-item-actions">
                                                            {
                                                                item.isRead ? null : (
                                                                    <Button
                                                                        key="process"
                                                                        type="link"
                                                                        loading={processLoadingMap[item.notificationId]}
                                                                        onClick={(event) => {
                                                                            event.stopPropagation();
                                                                            void handleProcessNotification(item);
                                                                        }}
                                                                    >
                                                                        {NOTIFICATION_TEXT.processButton}
                                                                    </Button>
                                                                )
                                                            }
                                                            <Button
                                                                key="delete"
                                                                type="link"
                                                                danger
                                                                loading={deleteLoadingMap[item.notificationId]}
                                                                onClick={(event) => {
                                                                    event.stopPropagation();
                                                                    void handleDeleteNotification(item.notificationId);
                                                                }}
                                                            >
                                                                {NOTIFICATION_TEXT.deleteButton}
                                                            </Button>
                                                        </div>
                                                    </div>

                                                </div>
                                            )}
                                        />
                                    </List.Item>
                                )}
                            />
                            {total > pageSize ? (
                                <Pagination
                                    className="settings-notifications-pagination"
                                    current={page}
                                    pageSize={pageSize}
                                    total={total}
                                    showSizeChanger={false}
                                    onChange={handlePageChange}
                                />
                            ) : null}
                        </>
                    ) : (
                        <Empty description={NOTIFICATION_TEXT.emptyDescription} />
                    )}
                </Spin>
            </div>
        </section>
    );
}

export default SettingsNotifications;
