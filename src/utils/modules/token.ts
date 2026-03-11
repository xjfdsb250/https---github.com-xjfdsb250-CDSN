const TOKEN_KEY = "token_key";

function _getToken() {
    return localStorage.getItem(TOKEN_KEY) || "";
}

function _setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
}

function _clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

export { _getToken, _setToken, _clearToken };