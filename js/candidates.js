// 자동 후보(Auto Candidate) 로직 - Corner 메모 기준

// --- Auto Candidate Logic (Corner Only & User Manual Respect) ---
function getValidCandidates(index) {
    const candidates = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const row = Math.floor(index / 9); const col = index % 9; const boxRow = Math.floor(row / 3) * 3; const boxCol = Math.floor(col / 3) * 3;
    for (let c = 0; c < 9; c++) { const val = gridState[row * 9 + c].value; if (val && val !== 0) candidates.delete(val); }
    for (let r = 0; r < 9; r++) { const val = gridState[r * 9 + col].value; if (val && val !== 0) candidates.delete(val); }
    for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) { const val = gridState[(boxRow + r) * 9 + (boxCol + c)].value; if (val && val !== 0) candidates.delete(val); } }
    return Array.from(candidates);
}

function restoreCandidatesAround(index, restoredVal) {
    if (!restoredVal || restoredVal === 0) return;
    const row = Math.floor(index / 9); const col = index % 9; const boxRow = Math.floor(row / 3) * 3; const boxCol = Math.floor(col / 3) * 3;
    const peers = new Set();
    for (let c = 0; c < 9; c++) peers.add(row * 9 + c);
    for (let r = 0; r < 9; r++) peers.add(r * 9 + col);
    for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) peers.add((boxRow + r) * 9 + (boxCol + c)); }
    peers.delete(index);

    peers.forEach(peerIdx => {
        const cell = gridState[peerIdx];
        if (cell.value) return; 
        // Do not restore if user manually removed it
        if (cell.manuallyRemoved && cell.manuallyRemoved.includes(restoredVal)) return;

        if (isValidPlacement(peerIdx, restoredVal)) {
            if (!cell.corner.includes(restoredVal)) { 
                cell.corner.push(restoredVal); 
                cell.corner.sort((a,b)=>a-b); 
            }
        }
    });
}

function refillCurrentCell(index) {
    if (!isAutoCandidateOn) return;
    const cell = gridState[index];
    let possible = getValidCandidates(index);
    // Don't add back manually removed
    if (cell.manuallyRemoved) {
        possible = possible.filter(n => !cell.manuallyRemoved.includes(n));
    }
    cell.corner = possible;
}

function isValidPlacement(index, num) {
    const row = Math.floor(index / 9); const col = index % 9; const boxRow = Math.floor(row / 3) * 3; const boxCol = Math.floor(col / 3) * 3;
    for (let c = 0; c < 9; c++) { if ((row*9+c) !== index && gridState[row * 9 + c].value === num) return false; }
    for (let r = 0; r < 9; r++) { if ((r*9+col) !== index && gridState[r * 9 + col].value === num) return false; }
    for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) { const idx = (boxRow+r)*9+(boxCol+c); if (idx !== index && gridState[idx].value === num) return false; }}
    return true;
}

function removeCandidateFromPeers(index, val) {
    const row = Math.floor(index / 9); const col = index % 9; const boxRow = Math.floor(row / 3) * 3; const boxCol = Math.floor(col / 3) * 3;
    for (let c = 0; c < 9; c++) removeCandidate(row * 9 + c, val);
    for (let r = 0; r < 9; r++) removeCandidate(r * 9 + col, val);
    for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) removeCandidate((boxRow + r) * 9 + (boxCol + c), val); }
}

function removeCandidate(index, val) {
    const cell = gridState[index];
    if (cell.value) return; 
    if (cell.corner.includes(val)) cell.corner = cell.corner.filter(n => n !== val);
}

function toggleAutoCandidate() {
    if (!isAutoCandidateOn) {
        saveState();
        const hasCornerNotes = gridState.some(c => c.corner.length > 0);
        if (!hasCornerNotes) {
            for (let i = 0; i < 81; i++) {
                if (!gridState[i].value) gridState[i].corner = getValidCandidates(i);
            }
        }
    }
    isAutoCandidateOn = !isAutoCandidateOn;
    updateAutoCandidateBtn();
    if (isAutoCandidateOn) {
        for(let i=0; i<81; i++) { if(gridState[i].value) removeCandidateFromPeers(i, gridState[i].value); }
    }
    renderBoard();
}

function updateAutoCandidateBtn() {
    if (isAutoCandidateOn) { btnAuto.textContent = "Auto Candidate: ON"; btnAuto.classList.add('active-toggle'); }
    else { btnAuto.textContent = "Auto Candidate: OFF"; btnAuto.classList.remove('active-toggle'); }
}
