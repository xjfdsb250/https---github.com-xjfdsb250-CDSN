import JSEncrypt from "jsencrypt";

export function encryptWithPublicKey(text: string, publicKey: string): string {
    const encryptor = new JSEncrypt();
    encryptor.setPublicKey(publicKey);
    const encrypted = encryptor.encrypt(text);
    if (!encrypted) {
        throw new Error("加密失败，请稍后重试");
    }
    return encrypted;
}
