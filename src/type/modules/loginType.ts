type loginByPasswordType = {
    username: string;
    password: string;
}

type loginByEmailType = {
    email: string;
    code: string;
}

type emailType = {
    email: string;
}

export type { loginByPasswordType, loginByEmailType, emailType };