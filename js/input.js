// 숫자/삭제 입력 처리 및 넘버패드

function getNumberFromKey(e) {
    if (e.code.startsWith('Digit')) { const num = parseInt(e.code.replace('Digit', '')); if (!isNaN(num)) return num; }
    if (e.code.startsWith('Numpad')) { const num = parseInt(e.code.replace('Numpad', '')); if (!isNaN(num)) return num; }
    if (e.key >= '0' && e.key <= '9') return parseInt(e.key);
    return null;
}

// --- Input Handling ---
function handleInput(inputVal, forceMode = null) {
    if (isHighlightMode && inputVal !== 0) {
        if (highlightTarget === inputVal) highlightTarget = null;
        else highlightTarget = inputVal;
        renderAll(); return;
    }
    if (selectedClue) {
        saveState();
        const currentVal = clueState[selectedClue.side][selectedClue.index];
        if (currentVal.length < 3) clueState[selectedClue.side][selectedClue.index] = currentVal + inputVal.toString();
        renderAll(); return;
    }
    if (selectedCellIndex === null) return;
    saveState();

    const cell = gridState[selectedCellIndex];
    let effectiveMode = forceMode || inputMode;

    if (effectiveMode === 'color') {
        if (inputVal !== 0) { 
            if (cell.colorIndex === inputVal) cell.colorIndex = 0; else cell.colorIndex = inputVal; 
        }
    } else if (effectiveMode === 'normal') {
        const oldVal = cell.value;
        const newVal = (inputVal === 0) ? null : inputVal;
        
        // Toggle check
        if (oldVal === newVal && newVal !== null) {
            cell.value = null;
            if (isAutoCandidateOn) {
                restoreCandidatesAround(selectedCellIndex, oldVal);
                refillCurrentCell(selectedCellIndex);
            }
        } else {
            cell.value = newVal;
            cell.corner = [];
            if (isAutoCandidateOn) {
                if (oldVal) restoreCandidatesAround(selectedCellIndex, oldVal);
                if (newVal) removeCandidateFromPeers(selectedCellIndex, newVal);
                if (newVal === null) refillCurrentCell(selectedCellIndex);
            }
        }

    } else if (effectiveMode === 'corner') {
        if (inputVal !== 0 && (cell.value === null || cell.value === 0)) {
            if (cell.corner.includes(inputVal)) {
                cell.corner = cell.corner.filter(n => n !== inputVal);
                if(!cell.manuallyRemoved) cell.manuallyRemoved = [];
                if(!cell.manuallyRemoved.includes(inputVal)) cell.manuallyRemoved.push(inputVal);
            } else {
                cell.corner.push(inputVal);
                cell.corner.sort((a,b)=>a-b);
                if(cell.manuallyRemoved) cell.manuallyRemoved = cell.manuallyRemoved.filter(n => n !== inputVal);
            }
        }
    }
    renderBoard();
}

function handleDelete() {
    saveState();
    if (selectedClue) {
        const currentVal = clueState[selectedClue.side][selectedClue.index];
        if (currentVal.length > 0) clueState[selectedClue.side][selectedClue.index] = currentVal.slice(0, -1);
        renderAll(); return;
    }
    if (selectedCellIndex === null) return;

    const cell = gridState[selectedCellIndex];
    if (inputMode === 'color') { cell.colorIndex = 0; }
    else {
        if (cell.value !== null && cell.value !== 0) {
            const oldVal = cell.value;
            cell.value = null; 
            if (isAutoCandidateOn) {
                if (oldVal) restoreCandidatesAround(selectedCellIndex, oldVal);
                refillCurrentCell(selectedCellIndex);
            }
        } else if (inputMode === 'normal') { 
            cell.corner = []; 
        }
    }
    renderBoard();
}

function updateNumpad() {
    numpadElement.innerHTML = '';
    for (let i = 1; i <= 9; i++) createNumBtn(i);
    createNumBtn(0, 'btn-num-0');
    const delBtn = document.createElement('button'); delBtn.className = 'action-btn btn-delete'; delBtn.textContent = 'X'; delBtn.onclick = handleDelete;
    numpadElement.appendChild(delBtn);
}
function createNumBtn(num, extraClass = '') {
    const btn = document.createElement('button'); btn.className = `action-btn ${extraClass}`;
    if (inputMode === 'color' && num !== 0) { btn.style.backgroundColor = colorPalette[num]; btn.classList.add('color-swatch'); btn.onclick = () => handleInput(num); }
    else { btn.style.backgroundColor = 'white'; btn.textContent = num; btn.onclick = () => handleInput(num); }
    numpadElement.appendChild(btn);
}
