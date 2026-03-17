const TOKEN_KEY = "token_key";
const TOKEN_TYPE = "token_type";

function _getToken() {
    return localStorage.getItem(TOKEN_KEY) || "";
}

function _setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
}

function _clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

function _setTokenType(tokenType: string) {
    localStorage.setItem(TOKEN_TYPE, tokenType);
}

function _getTokenType() {
    return localStorage.getItem(TOKEN_TYPE) || "Bearer";
}

function _clearTokenType() {
    localStorage.removeItem(TOKEN_TYPE);
}

export { _getToken, _setToken, _clearToken, _setTokenType, _getTokenType, _clearTokenType };