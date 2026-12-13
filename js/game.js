// 게임 초기화, 메모 삭제, 보드 리셋, 새 게임

function initGame() {
    const initialGrid = Array(81).fill(null).map(() => ({ 
        value: null, corner: [], colorIndex: 0, 
        manuallyRemoved: [] 
    }));
    const initialClues = { top: Array(9).fill(""), bottom: Array(9).fill(""), left: Array(9).fill(""), right: Array(9).fill("") };

    branches = {
        'main': {
            id: 'main', name: 'Main Branch', parentId: null, isRed: false,
            grid: JSON.parse(JSON.stringify(initialGrid)), clues: JSON.parse(JSON.stringify(initialClues)),
            history: [], redo: []
        }
    };
    currentBranchId = 'main';
    loadBranchData('main');

    selectedCellIndex = null;
    selectedClue = null;
    isAutoCandidateOn = false;
    isHighlightMode = false;
    highlightTarget = null;
    
    updateBranchUI(); updateUndoRedoUI(); updateAutoCandidateBtn(); updateHighlightBtn();
    renderAll(); updateNumpad();
}

function clearAnnotations() { if (!confirm("모든 메모를 삭제하시겠습니까?")) return; saveState(); gridState.forEach(cell => { cell.corner = []; cell.manuallyRemoved = []; }); renderBoard(); }
function resetBoardOnly() { if (confirm("보드 안쪽 내용을 지우시겠습니까?")) { saveState(); gridState = Array(81).fill(null).map(() => ({ value: null, corner: [], colorIndex: 0, manuallyRemoved: [] })); selectedCellIndex = null; renderBoard(); } }
function newGame() { if (confirm("새 게임을 시작하시겠습니까?")) { saveState(); initGame(); } }
