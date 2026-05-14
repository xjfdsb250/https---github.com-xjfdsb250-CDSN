export type TokenType = "Bearer";

export type UserInfoData = {
    userId: number;
    username: string;
    nickname: string | null;
    email: string | null;
    phone: string | null;
    avatar: string;
    createTime: string;
    visitCount: number;
    originalCount: number;
    fansCount: number;
    followCount: number;
    level: number;
};

export type LoginUserData = UserInfoData & {
    token: string;
    tokenType: TokenType;
};

export type UserSearchRecordData = {
    user: UserInfoData;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};

export type UserInfoPageData = {
    records: UserSearchRecordData[];
    total: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type SendEmailCodeData = {
    expireSeconds: number;
    debugCode: string;
};

export type userInfoType = LoginUserData | UserInfoData;

export type updateProfileType = {
    username?: string | null;
    nickname?: string | null;
    email?: string | null;
};

export type updatePasswordType = {
    oldPassword?: string | null;
    newPassword: string;
};

export type EncryptedUpdatePasswordType = {
    encryptedOldPassword?: string | null;
    encryptedNewPassword: string;
};

export type AvatarTabKey = "default" | "history";

export type AvatarSelection =
    | { source: "default" | "history"; path: string; previewUrl: string }
    | { source: "upload"; file: File; previewUrl: string };
