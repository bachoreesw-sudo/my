// กำหนดรหัสใช้งานของผู้เล่น (รหัสสำหรับผู้เล่นใหม่)
const PLAYER_PASSWORDS = {
    'บาฆอรี': '1234',
    'อัฟนาน': '1235',
    'ฟัรฮาน่า': '1236',
    'อาบีกีตอ': '1237'
};

// สถานะเกมปัจจุบัน
let gameState = {
    selectedPlayer: '',
    selectedDistance: '',
    currentRound: 1,
    maxRounds: 5, // กำหนดจำนวนครั้งที่ยิง
    scores: []
};

let playerToAuthenticate = '';

// ----------------- ตัวจัดการการแสดงผลหน้าต่าง (View) -----------------
function showView(viewId) {
    // ซ่อนทุก view โดยใช้คลาส 'hidden' (ตรงกับ HTML)
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
    });
    // แสดง view ที่ต้องการ
    document.getElementById(viewId).classList.remove('hidden');

    // อัพเดทข้อมูลในหน้าบันทึกคะแนน เมื่อเปลี่ยนมาหน้าคะแนน
    if (viewId === 'score-entry-view') {
        updateScoreEntryView();
    }
    
    // ตั้งค่ารหัสผ่านเมื่อกลับมาหน้าเลือกผู้เล่น
    if (viewId === 'player-select-view') {
        gameState.selectedPlayer = '';
        document.getElementById('password-input').value = '';
        document.getElementById('password-error').textContent = '';
    }
}

// ----------------- 1. การเลือกผู้เล่น -----------------
function selectPlayer(player) {
    playerToAuthenticate = player;
    // อัพเดทหัวข้อให้ตรงกับชื่อผู้เล่น
    document.getElementById('password-header').textContent = `รหัสใช้งานสำหรับ: ${player}`;
    // ไปยังหน้าป้อนรหัส
    showView('password-view');
}

// ----------------- 2. การป้อนรหัสใช้งาน -----------------
function checkPassword() {
    const inputPass = document.getElementById('password-input').value;
    const errorMsg = document.getElementById('password-error');
    
    // ตรวจสอบรหัสผ่าน
    if (PLAYER_PASSWORDS[playerToAuthenticate] === inputPass) {
        gameState.selectedPlayer = playerToAuthenticate;
        errorMsg.textContent = '';
        document.getElementById('password-input').value = ''; // ล้างรหัส
        showView('distance-select-view'); // รหัสถูก -> ไปหน้าเลือกระยะ
    } else {
        errorMsg.textContent = 'รหัสใช้งานไม่ถูกต้อง กรุณาลองอีกครั้ง';
        document.getElementById('password-input').value = '';
    }
}

// ----------------- 3. การเลือกระยะการยิง -----------------
function selectDistance(distance) {
    gameState.selectedDistance = distance;
    gameState.currentRound = 1; // เริ่มที่รอบแรกเสมอเมื่อเลือกระยะใหม่
    gameState.scores = []; // ล้างคะแนนเก่า
    showView('score-entry-view'); // เลือกแล้ว -> ไปหน้าบันทึกคะแนน
}

// ----------------- 4. การบันทึกคะแนน -----------------
function updateScoreEntryView() {
    const today = new Date();
    const dateStr = today.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
    
    // อัพเดทข้อมูลผู้เล่น/ระยะ/วันที่
    document.getElementById('info-player').textContent = gameState.selectedPlayer;
    document.getElementById('info-distance').textContent = gameState.selectedDistance;
    document.getElementById('current-date').textContent = `วันที่: ${dateStr}`;
    
    // อัพเดทหัวข้อรอบ
    document.getElementById('round-header').textContent = `บันทึกคะแนน ครั้งที่ ${gameState.currentRound}`;

    // แสดงคะแนนล่าสุดที่บันทึกไว้ในรอบนี้
    const lastScore = gameState.scores.find(s => s.round === gameState.currentRound);
    if (lastScore) {
        document.getElementById('last-score-msg').textContent = `คะแนนที่บันทึก: ${lastScore.score} (${lastScore.label})`;
        document.getElementById('next-btn').disabled = false;
    } else {
        document.getElementById('last-score-msg').textContent = `คะแนนที่บันทึก: -`;
        document.getElementById('next-btn').disabled = true;
    }

    // จัดการปุ่มถัดไป/ย้อนกลับ
    document.getElementById('back-btn').disabled = gameState.currentRound <= 1;
    document.getElementById('save-btn').disabled = gameState.scores.length === 0; 
    
    // ห้ามกด 'ถัดไป' ถ้าถึงรอบสุดท้ายแล้ว
    if (gameState.currentRound >= gameState.maxRounds) {
        document.getElementById('next-btn').disabled = true;
    }
}

function recordScore(score, label) {
    const existingIndex = gameState.scores.findIndex(s => s.round === gameState.currentRound);
    
    const newScoreEntry = {
        round: gameState.currentRound,
        score: score,
        label: label
    };

    if (existingIndex > -1) {
        gameState.scores[existingIndex] = newScoreEntry;
    } else {
        gameState.scores.push(newScoreEntry);
    }
    
    alert(`บันทึกคะแนน ${score} ในครั้งที่ ${gameState.currentRound} เรียบร้อย!`);
    updateScoreEntryView();
}

function nextRound() {
    if (gameState.currentRound < gameState.maxRounds) {
        gameState.currentRound++;
        updateScoreEntryView();
    } else {
        alert("ถึงรอบสุดท้ายแล้ว! กรุณากด 'บันทึก' เพื่อสิ้นสุด");
    }
}

function prevRound() {
    if (gameState.currentRound > 1) {
        gameState.currentRound--;
        updateScoreEntryView();
    }
}

function saveGame() {
    if (gameState.scores.length === 0) {
        alert("กรุณาบันทึกคะแนนอย่างน้อยหนึ่งครั้งก่อนบันทึกเกม");
        return;
    }
    
    const gameRecord = {
        player: gameState.selectedPlayer,
        distance: gameState.selectedDistance,
        totalScore: gameState.scores.reduce((sum, s) => sum + s.score, 0),
        rounds: gameState.scores,
        date: new Date().toLocaleDateString('th-TH'),
        time: new Date().toLocaleTimeString('th-TH')
    };

    // บันทึกข้อมูลลงใน Local Storage
    let history = JSON.parse(localStorage.getItem('scoreHistory') || '[]');
    history.push(gameRecord);
    localStorage.setItem('scoreHistory', JSON.stringify(history));

    alert(`บันทึกคะแนนทั้งหมดของ ${gameState.selectedPlayer} เรียบร้อย! คะแนนรวม: ${gameRecord.totalScore}`);

    // รีเซ็ตสถานะและกลับสู่หน้าแรก
    gameState.selectedPlayer = '';
    gameState.selectedDistance = '';
    gameState.currentRound = 1;
    gameState.scores = [];
    showView('player-select-view');
}

// เริ่มต้นแอป
document.addEventListener('DOMContentLoaded', () => {
    showView('player-select-view');
});