type loginByPasswordType = {
    username: string;
    password: string;
};

type loginByEmailType = {
    email: string;
    code: string;
    nickname?: string | null;
};

type emailType = {
    email: string;
};

type EncryptedLoginByPasswordType = {
    username: string;
    encryptedPassword: string;
};

export type { loginByPasswordType, loginByEmailType, emailType, EncryptedLoginByPasswordType };
