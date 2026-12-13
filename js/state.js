// 전역 상수, 게임 상태, DOM 참조

const colorPalette = [null, '#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#dcdcdc'];

let gridState = []; 
let clueState = { top: [], bottom: [], left: [], right: [] };
let historyStack = []; let redoStack = [];    

// Single Selection State
let selectedCellIndex = null;
let selectedClue = null;

let inputMode = 'normal'; 
let isAutoCandidateOn = false;
let isHighlightMode = false;
let highlightTarget = null;

let branches = {}; let currentBranchId = 'main';

const boardElement = document.getElementById('sudoku-board');
const numpadElement = document.getElementById('numpad');
const modeButtons = document.querySelectorAll('.mode-btn');
const btnAuto = document.getElementById('btn-auto');
const btnHighlight = document.getElementById('btn-highlight');
const btnUndo = document.getElementById('btn-undo');
const btnRedo = document.getElementById('btn-redo');
const currentBranchInfo = document.getElementById('current-branch-info');
const treeModal = document.getElementById('tree-modal');
const treeRoot = document.getElementById('tree-root');
const closeModalBtn = document.getElementById('close-modal');
