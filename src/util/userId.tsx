// userId.js
import { v4 as uuidv4 } from 'uuid';
import { getCookie, setCookie } from "./cookieUtil";

export function getUserID() {
  // Try localStorage first
  let userID = localStorage.getItem('userID');

  // Fallback to cookie
  if (!userID) {
    userID = getCookie('userID');
  }

  // Generate new UUID if none found
  if (!userID) {
    userID = uuidv4();
    localStorage.setItem('userID', userID);
    setCookie('userID', userID, 365); // 1 year expiration
  }

  return userID;
}
