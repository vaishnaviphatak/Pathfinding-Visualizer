const GRID_ROWS = 20;
const GRID_COLS = 40;

let grid = [];
let startNode = { r: 10, c: 5 };
let targetNode = { r: 10, c: 35 };
let isMouseDown = false;
let isMovingStart = false;
let isMovingTarget = false;

const gridContainer = document.getElementById('grid-container');
const visualizeBtn = document.getElementById('visualize-btn');
const clearBtn = document.getElementById('clear-btn');
const resetBtn = document.getElementById('reset-btn');

function initGrid() {
    gridContainer.innerHTML = '';
    gridContainer.style.gridTemplateColumns = `repeat(${GRID_COLS}, 1fr)`;
    grid = [];

    for (let r = 0; r < GRID_ROWS; r++) {
        const row = [];
        for (let c = 0; c < GRID_COLS; c++) {
            const nodeElement = document.createElement('div');
            nodeElement.className = 'node';
            nodeElement.id = `node-${r}-${c}`;

            const nodeObj = {
                r, c,
                isStart: r === startNode.r && c === startNode.c,
                isTarget: r === targetNode.r && c === targetNode.c,
                isWall: false,
                isVisited: false,
                distance: Infinity,
                previousNode: null,
                element: nodeElement
            };

            if (nodeObj.isStart) nodeElement.classList.add('start');
            if (nodeObj.isTarget) nodeElement.classList.add('target');

            nodeElement.addEventListener('mousedown', (e) => handleMouseDown(r, c, e));
            nodeElement.addEventListener('mouseenter', () => handleMouseEnter(r, c));

            gridContainer.appendChild(nodeElement);
            row.push(nodeObj);
        }
        grid.push(row);
    }
}

function handleMouseDown(r, c, e) {
    e.preventDefault();
    isMouseDown = true;
    if (grid[r][c].isStart) {
        isMovingStart = true;
    } else if (grid[r][c].isTarget) {
        isMovingTarget = true;
    } else {
        toggleWall(r, c);
    }
}

function handleMouseEnter(r, c) {
    if (!isMouseDown) return;
    if (isMovingStart) {
        moveStart(r, c);
    } else if (isMovingTarget) {
        moveTarget(r, c);
    } else {
        toggleWall(r, c);
    }
}

function handleMouseUp() {
    isMouseDown = false;
    isMovingStart = false;
    isMovingTarget = false;
}

function toggleWall(r, c) {
    const node = grid[r][c];
    if (node.isStart || node.isTarget) return;
    node.isWall = !node.isWall;
    node.element.classList.toggle('wall', node.isWall);
}

function moveStart(r, c) {
    const node = grid[r][c];
    if (node.isTarget || node.isWall) return;

    grid[startNode.r][startNode.c].isStart = false;
    grid[startNode.r][startNode.c].element.classList.remove('start');

    startNode = { r, c };
    node.isStart = true;
    node.element.classList.add('start');
}

function moveTarget(r, c) {
    const node = grid[r][c];
    if (node.isStart || node.isWall) return;

    grid[targetNode.r][targetNode.c].isTarget = false;
    grid[targetNode.r][targetNode.c].element.classList.remove('target');

    targetNode = { r, c };
    node.isTarget = true;
    node.element.classList.add('target');
}

function clearVisualization() {
    for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
            const node = grid[r][c];
            node.isVisited = false;
            node.distance = Infinity;
            node.previousNode = null;
            node.element.classList.remove('visited', 'path');
        }
    }
    updateStats(0, 0);
}

function clearBoard() {
    for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
            const node = grid[r][c];
            node.isWall = false;
            node.isVisited = false;
            node.distance = Infinity;
            node.previousNode = null;
            node.element.className = 'node';
            if (node.isStart) node.element.classList.add('start');
            if (node.isTarget) node.element.classList.add('target');
        }
    }
    updateStats(0, 0);
}

function resetPositions() {
    startNode = { r: 10, c: 5 };
    targetNode = { r: 10, c: 35 };
    initGrid();
    updateStats(0, 0);
}

function updateStats(nodes, length) {
    document.getElementById('nodes-count').innerText = nodes;
    document.getElementById('path-length').innerText = length;
}

// Event Listeners
visualizeBtn.addEventListener('click', async () => {
    visualizeBtn.disabled = true;
    clearVisualization();

    const startNodeObj = grid[startNode.r][startNode.c];
    const targetNodeObj = grid[targetNode.r][targetNode.c];
    const selectedAlgo = document.getElementById('algo-select').value;

    startNodeObj.distance = 0; // Ensure start node is identified for path reconstruction

    let visitedNodesInOrder = [];
    if (selectedAlgo === 'dijkstra') {
        visitedNodesInOrder = dijkstra(grid, startNodeObj, targetNodeObj);
    } else if (selectedAlgo === 'bfs') {
        visitedNodesInOrder = bfs(grid, startNodeObj, targetNodeObj);
    } else if (selectedAlgo === 'dfs') {
        visitedNodesInOrder = dfs(grid, startNodeObj, targetNodeObj);
    }

    const nodesInShortestPathOrder = getNodesInShortestPathOrder(targetNodeObj);
    await animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
    visualizeBtn.disabled = false;
});

clearBtn.addEventListener('click', clearBoard);
resetBtn.addEventListener('click', resetPositions);
window.addEventListener('mouseup', handleMouseUp);

// Initialization
document.addEventListener('DOMContentLoaded', initGrid);
