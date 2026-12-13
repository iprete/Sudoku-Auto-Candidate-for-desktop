// 브랜치, 실행 취소/다시 실행(History), 브랜치 트리 모달

// --- Branch & History ---
function saveCurrentBranchData() { branches[currentBranchId].grid = JSON.parse(JSON.stringify(gridState)); branches[currentBranchId].clues = JSON.parse(JSON.stringify(clueState)); branches[currentBranchId].history = JSON.parse(JSON.stringify(historyStack)); branches[currentBranchId].redo = JSON.parse(JSON.stringify(redoStack)); }
function loadBranchData(branchId) { const branch = branches[branchId]; gridState = JSON.parse(JSON.stringify(branch.grid)); clueState = JSON.parse(JSON.stringify(branch.clues)); historyStack = JSON.parse(JSON.stringify(branch.history)); redoStack = JSON.parse(JSON.stringify(branch.redo)); currentBranchId = branchId; }
function createBranch() {
    saveCurrentBranchData();
    const parentName = branches[currentBranchId].name; const branchName = prompt(`'${parentName}'에서 새로운 분기를 생성합니다.\n이름을 입력하세요:`, `Branch ${Object.keys(branches).length}`); if (!branchName) return;
    const newId = 'branch_' + Date.now(); branches[newId] = { id: newId, name: branchName, parentId: currentBranchId, isRed: branches[currentBranchId].isRed, grid: JSON.parse(JSON.stringify(gridState)), clues: JSON.parse(JSON.stringify(clueState)), history: JSON.parse(JSON.stringify(historyStack)), redo: [] };
    currentBranchId = newId; updateBranchUI(); renderAll(); openTreeModal();
}
function switchBranch(newId) { if (newId === currentBranchId) return; saveCurrentBranchData(); loadBranchData(newId); updateBranchUI(); renderAll(); updateUndoRedoUI(); closeTreeModal(); }
function updateBranchUI() { currentBranchInfo.textContent = `Current: ${branches[currentBranchId].name}`; if (branches[currentBranchId].isRed) currentBranchInfo.classList.add('red-warning'); else currentBranchInfo.classList.remove('red-warning'); }
function toggleBranchRed(branchId) { const newState = !branches[branchId].isRed; applyRedRecursive(branchId, newState); openTreeModal(); updateBranchUI(); }
function applyRedRecursive(parentId, state) { branches[parentId].isRed = state; Object.values(branches).forEach(branch => { if (branch.parentId === parentId) applyRedRecursive(branch.id, state); }); }
function saveState() { const state = { grid: JSON.parse(JSON.stringify(gridState)), clues: JSON.parse(JSON.stringify(clueState)) }; historyStack.push(state); redoStack = []; updateUndoRedoUI(); }
function restoreState(state) { gridState = state.grid; clueState = state.clues; renderAll(); updateUndoRedoUI(); }
function undo() { if (historyStack.length === 0) return; redoStack.push({ grid: JSON.parse(JSON.stringify(gridState)), clues: JSON.parse(JSON.stringify(clueState)) }); restoreState(historyStack.pop()); }
function redo() { if (redoStack.length === 0) return; historyStack.push({ grid: JSON.parse(JSON.stringify(gridState)), clues: JSON.parse(JSON.stringify(clueState)) }); restoreState(redoStack.pop()); }
function updateUndoRedoUI() { btnUndo.disabled = historyStack.length === 0; btnRedo.disabled = redoStack.length === 0; }

function buildTreeData() { const tree = {}; Object.keys(branches).forEach(id => { tree[id] = { ...branches[id], children: [] }; }); const rootNodes = []; Object.keys(tree).forEach(id => { const node = tree[id]; if (node.parentId && tree[node.parentId]) tree[node.parentId].children.push(node); else rootNodes.push(node); }); return rootNodes; }
function renderTreeNode(node) {
    const isCurrent = node.id === currentBranchId; const li = document.createElement('li');
    const wrapper = document.createElement('div'); wrapper.className = `tree-node-wrapper ${isCurrent ? 'current' : ''} ${node.isRed ? 'red-branch' : ''}`;
    const content = document.createElement('div'); content.className = 'tree-node-content'; content.innerHTML = `<div class="tree-node-name">${node.name}</div><div class="tree-node-tag">${node.id === 'main' ? 'ROOT' : 'Sub'}</div>`;
    content.onclick = () => switchBranch(node.id);
    const footer = document.createElement('div'); footer.className = 'tree-node-footer';
    const toggleBtn = document.createElement('button'); toggleBtn.className = 'btn-toggle-red'; toggleBtn.textContent = node.isRed ? 'Invalid' : 'Mark Invalid';
    toggleBtn.onclick = (e) => { e.stopPropagation(); toggleBranchRed(node.id); };
    footer.appendChild(toggleBtn); wrapper.appendChild(content); wrapper.appendChild(footer); li.appendChild(wrapper);
    if (node.children.length > 0) { const ul = document.createElement('ul'); node.children.forEach(child => ul.appendChild(renderTreeNode(child))); li.appendChild(ul); } return li;
}
function openTreeModal() { saveCurrentBranchData(); const roots = buildTreeData(); treeRoot.innerHTML = ''; const ul = document.createElement('ul'); roots.forEach(root => ul.appendChild(renderTreeNode(root))); treeRoot.appendChild(ul); treeModal.classList.add('open'); }
function closeTreeModal() { treeModal.classList.remove('open'); }
