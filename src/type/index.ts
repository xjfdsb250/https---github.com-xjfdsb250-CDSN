import type { loginByPasswordType, loginByEmailType, emailType } from "./modules/loginType";
import type {
	cardItemType,
	HomeCardKey,
	HomeCardLayoutConfig,
	MyCardProps,
	HomeCardColumn,
	HomeCardComponentType,
} from "./modules/cardItemType";
import type { userInfoType, updateProfileType, updatePasswordType, AvatarTabKey, AvatarSelection } from "./modules/userInfoType";

import type { ApiResponse } from "./modules/apiType";
import type {
	ArticleCategoryData,
	ArticleCommentData,
	ArticleCommentPageData,
	ArticleData,
	ArticleEditableStatus,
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
} from "./modules/articleType";

import type { GuestBookMessage, GuestBookPageResult, GuestBookReply, publishGuestBookMessage } from "./modules/guestBookType";
import type {
	FriendRecord,
	FriendRequestItemData,
	FriendRequestSummaryData,
	FriendsPageData,
	FriendsSocialUserRecord,
	FriendTabKey,
	FriendTabPageState,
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

export type { ApiResponse };
export type {
	ArticleCategoryData,
	ArticleCommentData,
	ArticleCommentPageData,
	ArticleData,
	ArticleEditableStatus,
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
};
export type { AvatarTabKey, AvatarSelection };
export type { userInfoType, updateProfileType, updatePasswordType };

export type { cardItemType, HomeCardKey, HomeCardLayoutConfig, MyCardProps, HomeCardColumn, HomeCardComponentType };

export type { loginByPasswordType, loginByEmailType, emailType };

export type { GuestBookMessage, GuestBookPageResult, GuestBookReply, publishGuestBookMessage };
export type {
	FriendRecord,
	FriendRequestItemData,
	FriendRequestSummaryData,
	FriendsPageData,
	FriendsSocialUserRecord,
	FriendTabKey,
	FriendTabPageState,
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
