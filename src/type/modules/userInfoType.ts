export type userInfoType = {
    userId: number;
    username: string;
    nickname?: string;
    avatar?: string;
    email?: string;
    phone?: string;
    createTime?: string;
    visitCount?: number;
    originalCount?: number;
    fansCount?: number;
    followCount?: number;
    level?: number;
    token?: string;
    tokenType?: string;
}

export type updateProfileType = {
    username?: string;
    nickname?: string;
    email?: string;
}

export type updatePasswordType = {
    oldPassword: string;
    newPassword: string;
}