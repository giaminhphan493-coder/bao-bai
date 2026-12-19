self.BB_CONFIG = {
  // Địa chỉ Apps Script (giữ nguyên nếu không triển khai lại)
  appsUrl: 'https://script.google.com/macros/s/AKfycbz31bHchC0uqzn7NQXO2YIja1hOfnwSOwrqDiYu4t84SpdtnYka5b9wRN_5eq2SPV_t/exec',
  // Thay các giá trị THAY_... bằng số lấy từ Firebase (xem HUONG-DAN-WEB.txt)
  vapidKey: 'THAY_VAPID_KEY',
  firebase: {
    apiKey: 'THAY_API_KEY',
    authDomain: 'THAY_PROJECT_ID.firebaseapp.com',
    projectId: 'THAY_PROJECT_ID',
    storageBucket: 'THAY_PROJECT_ID.firebasestorage.app',
    messagingSenderId: 'THAY_SENDER_ID',
    appId: 'THAY_APP_ID'
  }
};
