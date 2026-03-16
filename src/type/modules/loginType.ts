type loginByPasswordType = {
    username: string;
    password: string;
}

type loginByEmailType = {
    email: string;
    sms: string;
}

type emailType = {
    email: string;
}

export type { loginByPasswordType, loginByEmailType, emailType };