import type { loginByPasswordType, loginByEmailType, emailType, EncryptedLoginByPasswordType } from "./modules/loginType";
import type {
	cardItemType,
	HomeCardKey,
	HomeCardLayoutConfig,
	MyCardProps,
	HomeCardColumn,
	HomeCardComponentType,
} from "./modules/cardItemType";
import type {
	AvatarSelection,
	AvatarTabKey,
	LoginUserData,
	SendEmailCodeData,
	TokenType,
	updatePasswordType,
	EncryptedUpdatePasswordType,
	updateProfileType,
	UserInfoData,
	UserInfoPageData,
	UserSearchRecordData,
	userInfoType,
} from "./modules/userInfoType";

import type { ApiResponse } from "./modules/apiType";
import type {
	AgentChatContext,
	AgentChatData,
	AgentChatMessage,
	AgentChatProps,
	AgentChatRequest,
	AgentChatRole,
	AgentArticleAssistAction,
	AgentArticleAssistRequest,
	AgentStreamEvent,
	AgentStreamEventName,
} from "./modules/agentType";
import type {
	ArticleCategoryData,
	ArticleCommentData,
	ArticleCommentPageData,
	ArticleData,
	ArticleDetailViewData,
	ArticleEditorFormValues,
	ArticleEditorPreviewItem,
	ArticleEditorSubmissionAction,
	ArticleEditorSubmissionResult,
	ArticleEditableStatus,
	ArticleImageUploadData,
	ArticleImageUploadType,
	ArticleMediaData,
	ArticleMediaType,
	ArticlePageData,
	ArticleStatus,
	ArticleTagData,
	ArticleType,
	ArticleVisibility,
	CreateArticleMediaRequest,
	CreateArticleRequest,
	GetArticleCommentsByPageParams,
	GetArticlesByPageParams,
	GetMyArticlesByPageParams,
	PublishArticleCommentRequest,
	ReportArticleCommentRequest,
	ReportArticleRequest,
	UpdateArticleRequest,
	UserSpaceArticleCardItem,
	UserSpaceArticleListProps,
	UserSpaceArticleMode,
} from "./modules/articleType";

import type {
	BoardMessageData,
	BoardMessagePageData,
	GuestBookMessageItem,
	GuestBookPageResult,
	GuestBookReplyItem,
	PublishGuestBookMessageRequest,
} from "./modules/guestBookType";
import type {
	DeleteAllNotificationsData,
	FriendRecord,
	FriendRequestItemData,
	FriendRequestSummaryData,
	FriendTabKey,
	FriendTabPageState,
	ReadAllNotificationsData,
	RelationCountsData,
	SocialRelationData,
	SocialUserData,
	SocialUserPageData,
} from "./modules/friendsType";
import type {
	FriendsSpaceActionType,
	FriendsSpaceRelation,
	FriendsSpaceSearchPageData,
	FriendsSpaceSearchRecord,
	FriendsSpaceUserItem,
} from "./modules/friendsSpaceType";
import type {
	NotificationPageData,
	NotificationPageState,
	NotificationRecord,
	NotificationRecordData,
	NotificationType,
} from "./modules/notificationType";
import type { RichTextEditorProps, RichTextPendingImage } from "./modules/richTextEditorType";
import type { HomeArticleCardItem, HomeArticleMetricItem } from "./modules/homeType";

export type { ApiResponse };
export type {
	AgentChatContext,
	AgentChatData,
	AgentChatMessage,
	AgentChatProps,
	AgentChatRequest,
	AgentChatRole,
	AgentArticleAssistAction,
	AgentArticleAssistRequest,
	AgentStreamEvent,
	AgentStreamEventName,
};
export type {
	ArticleCategoryData,
	ArticleCommentData,
	ArticleCommentPageData,
	ArticleData,
	ArticleDetailViewData,
	ArticleEditorFormValues,
	ArticleEditorPreviewItem,
	ArticleEditorSubmissionAction,
	ArticleEditorSubmissionResult,
	ArticleEditableStatus,
	ArticleImageUploadData,
	ArticleImageUploadType,
	ArticleMediaData,
	ArticleMediaType,
	ArticlePageData,
	ArticleStatus,
	ArticleTagData,
	ArticleType,
	ArticleVisibility,
	CreateArticleMediaRequest,
	CreateArticleRequest,
	GetArticleCommentsByPageParams,
	GetArticlesByPageParams,
	GetMyArticlesByPageParams,
	PublishArticleCommentRequest,
	ReportArticleCommentRequest,
	ReportArticleRequest,
	UpdateArticleRequest,
	UserSpaceArticleCardItem,
	UserSpaceArticleListProps,
	UserSpaceArticleMode,
};
export type {
	AvatarSelection,
	AvatarTabKey,
	LoginUserData,
	SendEmailCodeData,
	TokenType,
	updatePasswordType,
	EncryptedUpdatePasswordType,
	updateProfileType,
	UserInfoData,
	UserInfoPageData,
	UserSearchRecordData,
	userInfoType,
};

export type { cardItemType, HomeCardKey, HomeCardLayoutConfig, MyCardProps, HomeCardColumn, HomeCardComponentType };

export type { loginByPasswordType, loginByEmailType, emailType, EncryptedLoginByPasswordType };

export type {
	BoardMessageData,
	BoardMessagePageData,
	GuestBookMessageItem,
	GuestBookPageResult,
	GuestBookReplyItem,
	PublishGuestBookMessageRequest,
};
export type {
	DeleteAllNotificationsData,
	FriendRecord,
	FriendRequestItemData,
	FriendRequestSummaryData,
	FriendTabKey,
	FriendTabPageState,
	ReadAllNotificationsData,
	RelationCountsData,
	SocialRelationData,
	SocialUserData,
	SocialUserPageData,
};
export type {
	FriendsSpaceActionType,
	FriendsSpaceRelation,
	FriendsSpaceSearchPageData,
	FriendsSpaceSearchRecord,
	FriendsSpaceUserItem,
};

export type {
	NotificationPageData,
	NotificationPageState,
	NotificationRecord,
	NotificationRecordData,
	NotificationType,
};

export type { RichTextEditorProps, RichTextPendingImage };

export type { HomeArticleCardItem, HomeArticleMetricItem };
