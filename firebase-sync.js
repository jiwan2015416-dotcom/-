// index.html에 아래 두 줄을 먼저 추가하세요 (app.js 보다 위에):
// 
// 

const firebaseConfig = {
apiKey: "AIzaSyCE39EedNixEMrsfsd6KdssVjzz4QcXUIM",
authDomain: "kumrok-841b8.firebaseapp.com",
projectId: "kumrok-841b8",
storageBucket: "kumrok-841b8.firebasestorage.app",
messagingSenderId: "922794435281",
appId: "1:922794435281:web:37f9a27606ef0596fddbf0",
measurementId: "G-YCCRXCFENV"
};

// 중복 초기화 방지
if (!firebase.apps.length) {
firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();

/*

실시간 동기화 도우미 (window.kumrokDB 로 어디서든 호출 가능)

save(docId, data): 데이터를 Firestore에 저장 (모든 기기에 즉시 반영)

load(docId): 데이터 한 번 불러오기

watch(docId, callback): 데이터가 바뀔 때마다 callback 자동 실행
*/
window.kumrokDB = {
async save(docId, data) {
try {
await db.collection('kumrok_data').doc(docId).set({
payload: data,
updatedAt: firebase.firestore.FieldValue.serverTimestamp()
});
return true;
} catch (err) {
console.error('[kumrokDB save 오류]', err);
return false;
}
},

async load(docId) {
try {
const snap = await db.collection('kumrok_data').doc(docId).get();
return snap.exists ? snap.data().payload : null;
} catch (err) {
console.error('[kumrokDB load 오류]', err);
return null;
}
},

watch(docId, callback) {
return db.collection('kumrok_data').doc(docId).onSnapshot(
(snap) => {
if (snap.exists) callback(snap.data().payload);
},
(err) => console.error('[kumrokDB watch 오류]', err)
);
}
};
