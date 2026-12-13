// 하이라이트 및 화면 렌더링
// 보드/클루 칸은 처음에 한 번만 만들고, 이후에는 바뀐 칸만 갱신한다.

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

// --- DOM 생성 (최초 1회) ---
const cellEls = [];      // { root, bg, value, corner, cornerNums[9], key }
const clueEls = { top: [], bottom: [], left: [], right: [] };

function buildBoard() {
    const frag = document.createDocumentFragment();
    for (let index = 0; index < 81; index++) {
        const root = document.createElement('div'); root.className = 'cell'; root.dataset.index = index;
        const bg = document.createElement('div'); bg.className = 'cell-bg-layer'; bg.hidden = true;
        const value = document.createElement('span'); value.className = 'cell-value';
        const corner = document.createElement('div'); corner.className = 'candidates corner'; corner.hidden = true;
        const cornerNums = [];
        for (let i = 1; i <= 9; i++) {
            const span = document.createElement('span'); span.className = 'corner-num';
            corner.appendChild(span); cornerNums.push(span);
        }
        root.append(bg, value, corner);
        frag.appendChild(root);
        cellEls.push({ root, bg, value, corner, cornerNums, key: null });
    }
    boardElement.appendChild(frag);

    // 이벤트 위임: 칸마다 핸들러를 달지 않고 보드에 하나만 단다.
    boardElement.addEventListener('mousedown', (e) => {
        const cellDiv = e.target.closest('.cell');
        if (!cellDiv) return;
        e.preventDefault(); // 텍스트 선택/포커스 이동 방지
        const index = Number(cellDiv.dataset.index);
        if (selectedCellIndex === index && selectedClue === null) return;
        selectedCellIndex = index;
        selectedClue = null;
        renderAll();
    });
}

function buildClues() {
    ['top', 'bottom', 'left', 'right'].forEach(side => {
        const container = document.getElementById(`clues-${side}`);
        for (let index = 0; index < 9; index++) {
            const div = document.createElement('div'); div.className = 'clue-cell';
            div.dataset.side = side; div.dataset.index = index;
            container.appendChild(div); clueEls[side].push(div);
        }
        container.addEventListener('mousedown', (e) => {
            const div = e.target.closest('.clue-cell');
            if (!div) return;
            e.preventDefault();
            selectedCellIndex = null;
            selectedClue = { side, index: Number(div.dataset.index) };
            renderAll();
        });
    });
}

// --- Rendering (변경된 칸만 갱신) ---
function renderBoard() {
    const conflictIndices = getConflictIndices();

    for (let index = 0; index < 81; index++) {
        const cell = gridState[index];
        const el = cellEls[index];
        const selected = index === selectedCellIndex;
        const error = conflictIndices.has(index);
        const highlighted = highlightTarget !== null && cell.value === highlightTarget;
        const corner = cell.value ? '' : cell.corner.join('');

        // 상태가 이전과 같으면 DOM을 건드리지 않는다.
        const key = `${cell.value || ''}|${corner}|${cell.colorIndex}|${+selected}${+error}${+highlighted}`;
        if (key === el.key) continue;
        el.key = key;

        el.root.classList.toggle('selected', selected);
        el.root.classList.toggle('error', error);
        el.root.classList.toggle('highlighted-num', highlighted);

        if (cell.colorIndex > 0) {
            el.bg.hidden = false;
            el.bg.style.backgroundColor = colorPalette[cell.colorIndex];
        } else {
            el.bg.hidden = true;
        }

        el.value.textContent = cell.value || '';

        if (corner) {
            el.corner.hidden = false;
            for (let i = 1; i <= 9; i++) el.cornerNums[i - 1].textContent = cell.corner.includes(i) ? i : '';
        } else {
            el.corner.hidden = true;
        }
    }
}

// --- Helpers ---
function renderAll() { renderBoard(); renderClues('top'); renderClues('bottom'); renderClues('left'); renderClues('right'); }
function renderClues(side) {
    clueState[side].forEach((val, index) => {
        const div = clueEls[side][index];
        if (div.textContent !== val) div.textContent = val;
        div.classList.toggle('selected', !!selectedClue && selectedClue.side === side && selectedClue.index === index);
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
