// 이벤트 리스너 등록 및 시작

// --- Event Listeners ---
modeButtons.forEach(btn => btn.addEventListener('click', (e) => { modeButtons.forEach(b => b.classList.remove('active')); e.target.classList.add('active'); inputMode = e.target.dataset.mode; updateNumpad(); }));
document.getElementById('btn-branch-add').addEventListener('click', createBranch);
document.getElementById('btn-tree').addEventListener('click', openTreeModal);
closeModalBtn.addEventListener('click', closeTreeModal);
treeModal.addEventListener('click', (e) => { if (e.target === treeModal) closeTreeModal(); });

btnAuto.addEventListener('click', toggleAutoCandidate);
btnHighlight.addEventListener('click', toggleHighlight);
document.getElementById('btn-reset').addEventListener('click', resetBoardOnly);
document.getElementById('btn-new-game').addEventListener('click', newGame);
document.getElementById('btn-clear-notes').addEventListener('click', clearAnnotations);
btnUndo.addEventListener('click', undo);
btnRedo.addEventListener('click', redo);

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(); return; }
    
    const num = getNumberFromKey(e);
    if (num !== null) {
        e.preventDefault(); 
        if (e.shiftKey) handleInput(num, 'corner');
        else if (e.ctrlKey || e.metaKey) handleInput(num, 'corner');
        else handleInput(num);
        return;
    }

    if (e.key === 'Backspace' || e.key === 'Delete') handleDelete();
    
    else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        let idx = selectedCellIndex === null ? 0 : selectedCellIndex;
        if (e.key === 'ArrowRight') idx = (idx + 1) % 81;
        if (e.key === 'ArrowLeft') idx = (idx - 1 + 81) % 81;
        if (e.key === 'ArrowUp') idx = (idx - 9 + 81) % 81;
        if (e.key === 'ArrowDown') idx = (idx + 9) % 81;
        selectedCellIndex = idx; renderAll();
    }

    if (e.key.toLowerCase() === 'z' && !e.ctrlKey) document.querySelector('[data-mode="normal"]').click();
    if (e.key.toLowerCase() === 'x') document.querySelector('[data-mode="corner"]').click();
    if (e.key.toLowerCase() === 'v') document.querySelector('[data-mode="color"]').click();
});

buildBoard();
buildClues();
initGame();
