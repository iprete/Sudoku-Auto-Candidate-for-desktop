// 하이라이트 및 화면 렌더링

// --- Selection & Highlight ---
function toggleHighlight() {
    isHighlightMode = !isHighlightMode;
    if (!isHighlightMode) highlightTarget = null;
    updateHighlightBtn();
    renderAll();
}
function updateHighlightBtn() {
    if (isHighlightMode) btnHighlight.classList.add('active-highlight');
    else btnHighlight.classList.remove('active-highlight');
}

// --- Rendering ---
function renderBoard() {
    boardElement.innerHTML = '';
    const conflictIndices = getConflictIndices();

    gridState.forEach((cell, index) => {
        const cellDiv = document.createElement('div'); cellDiv.className = 'cell';
        if (cell.colorIndex > 0) {
            const bgDiv = document.createElement('div'); bgDiv.className = 'cell-bg-layer';
            bgDiv.style.backgroundColor = colorPalette[cell.colorIndex]; cellDiv.appendChild(bgDiv);
        }
        
        if (index === selectedCellIndex) cellDiv.classList.add('selected');
        
        if (conflictIndices.has(index)) cellDiv.classList.add('error');
        if (highlightTarget !== null && cell.value === highlightTarget) cellDiv.classList.add('highlighted-num');

        if (cell.value) {
            const valSpan = document.createElement('span'); valSpan.textContent = cell.value; cellDiv.appendChild(valSpan);
        } else {
            if (cell.corner.length > 0) {
                const cornerDiv = document.createElement('div'); cornerDiv.className = 'candidates corner';
                for(let i=1; i<=9; i++) {
                    const span = document.createElement('span'); span.className = 'corner-num';
                    span.textContent = cell.corner.includes(i) ? i : ''; cornerDiv.appendChild(span);
                }
                cellDiv.appendChild(cornerDiv);
            }
        }

        cellDiv.onmousedown = (e) => {
            selectedCellIndex = index;
            selectedClue = null;
            renderAll();
        };
        
        boardElement.appendChild(cellDiv);
    });
}

// --- Helpers ---
function renderAll() { renderBoard(); renderClues('top'); renderClues('bottom'); renderClues('left'); renderClues('right'); }
function renderClues(side) {
    const container = document.getElementById(`clues-${side}`); container.innerHTML = '';
    clueState[side].forEach((val, index) => {
        const div = document.createElement('div'); div.className = 'clue-cell'; div.textContent = val;
        if (selectedClue && selectedClue.side === side && selectedClue.index === index) div.classList.add('selected');
        div.onclick = () => { selectedCellIndex = null; selectedClue = { side, index }; renderAll(); };
        container.appendChild(div);
    });
}
function getConflictIndices() {
    const conflicts = new Set();
    for (let i = 0; i < 81; i++) {
        if (!gridState[i].value) continue;
        const val = gridState[i].value;
        const row = Math.floor(i / 9); const col = i % 9; const boxRow = Math.floor(row / 3) * 3; const boxCol = Math.floor(col / 3) * 3;
        for (let c = 0; c < 9; c++) { const idx = row * 9 + c; if (idx !== i && gridState[idx].value === val) { conflicts.add(i); conflicts.add(idx); } }
        for (let r = 0; r < 9; r++) { const idx = r * 9 + col; if (idx !== i && gridState[idx].value === val) { conflicts.add(i); conflicts.add(idx); } }
        for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) { const idx = (boxRow + r) * 9 + (boxCol + c); if (idx !== i && gridState[idx].value === val) { conflicts.add(i); conflicts.add(idx); } } }
    }
    return conflicts;
}
