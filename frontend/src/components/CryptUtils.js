import { auth } from "../firebase";
import CryptoJS from "crypto-js";

const generateKey = (uid, email) => {
    if (!uid || !email) throw new Error("Invalid UID or Email for encryption");
    return CryptoJS.SHA256(uid + email).toString();
};

const encryptData = (data, uid, email) => {
    const key = generateKey(uid, email);
    const encrypted = CryptoJS.AES.encrypt(data, key);
    return encrypted.toString();
};

const decryptData = (encryptedData, uid, email) => {
    const key = generateKey(uid, email);
    const bytes = CryptoJS.AES.decrypt(encryptedData, key);
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    return decryptedText;
};

export function encrypt(data) {
    return encryptData(data, auth.currentUser.uid, auth.currentUser.email);
}

export function decrypt(encryptedData) {
    return decryptData(encryptedData, auth.currentUser.uid, auth.currentUser.email);
}