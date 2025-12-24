// --- Animation Logic ---

async function animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder) {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
        if (i === visitedNodesInOrder.length) {
            await animateShortestPath(nodesInShortestPathOrder);
            return;
        }
        const node = visitedNodesInOrder[i];
        if (!node.isStart && !node.isTarget) {
            node.element.classList.add('visited');
        }
        document.getElementById('nodes-count').innerText = i + 1;
        await new Promise(resolve => setTimeout(resolve, 5));
    }
}

async function animateShortestPath(nodesInShortestPathOrder) {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
        const node = nodesInShortestPathOrder[i];
        if (!node.isStart && !node.isTarget) {
            node.element.classList.add('path');
        }
        document.getElementById('path-length').innerText = i + 1;
        await new Promise(resolve => setTimeout(resolve, 30));
    }
}

// --- Dijkstra's Algorithm ---

function dijkstra(grid, startNode, targetNode) {
    const visitedNodesInOrder = [];
    startNode.distance = 0;
    const unvisitedNodes = getAllNodes(grid);

    while (unvisitedNodes.length) {
        unvisitedNodes.sort((a, b) => a.distance - b.distance);
        const closestNode = unvisitedNodes.shift();

        if (closestNode.isWall) continue;
        if (closestNode.distance === Infinity) return visitedNodesInOrder;

        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);

        if (closestNode === targetNode) return visitedNodesInOrder;

        updateNeighbors(closestNode, grid);
    }
    return visitedNodesInOrder;
}

// --- BFS Algorithm ---

function bfs(grid, startNode, targetNode) {
    const visitedNodesInOrder = [];
    const queue = [startNode];
    startNode.isVisited = true;

    while (queue.length) {
        const currentNode = queue.shift();
        visitedNodesInOrder.push(currentNode);

        if (currentNode === targetNode) return visitedNodesInOrder;

        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for (const neighbor of neighbors) {
            if (!neighbor.isWall && !neighbor.isVisited) {
                neighbor.isVisited = true;
                neighbor.previousNode = currentNode;
                queue.push(neighbor);
            }
        }
    }
    return visitedNodesInOrder;
}

// --- DFS Algorithm ---

function dfs(grid, startNode, targetNode) {
    const visitedNodesInOrder = [];
    const stack = [startNode];

    while (stack.length) {
        const currentNode = stack.pop();

        if (currentNode.isWall || currentNode.isVisited) continue;

        currentNode.isVisited = true;
        visitedNodesInOrder.push(currentNode);

        if (currentNode === targetNode) return visitedNodesInOrder;

        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        // Reverse neighbors to keep standard DFS order (up, down, left, right)
        for (const neighbor of neighbors.reverse()) {
            if (!neighbor.isVisited && !neighbor.isWall) {
                neighbor.previousNode = currentNode;
                stack.push(neighbor);
            }
        }
    }
    return visitedNodesInOrder;
}

function updateNeighbors(node, grid) {
    const neighbors = getUnvisitedNeighbors(node, grid);
    for (const neighbor of neighbors) {
        const newDistance = node.distance + 1;
        if (newDistance < neighbor.distance) {
            neighbor.distance = newDistance;
            neighbor.previousNode = node;
        }
    }
}

function getUnvisitedNeighbors(node, grid) {
    const { r, c } = node;
    const neighbors = [];
    if (r > 0) neighbors.push(grid[r - 1][c]);
    if (r < grid.length - 1) neighbors.push(grid[r + 1][c]);
    if (c > 0) neighbors.push(grid[r][c - 1]);
    if (c < grid[0].length - 1) neighbors.push(grid[r][c + 1]);
    return neighbors.filter(n => !n.isVisited);
}

function getAllNodes(grid) {
    const nodes = [];
    for (const row of grid) {
        for (const node of row) {
            nodes.push(node);
        }
    }
    return nodes;
}

function getNodesInShortestPathOrder(targetNode) {
    const nodesInShortestPathOrder = [];
    let currentNode = targetNode;
    // Trace back from target to start using 'previousNode' pointers
    while (currentNode !== null) {
        nodesInShortestPathOrder.unshift(currentNode);
        currentNode = currentNode.previousNode;
    }
    // If we couldn't find a path to the start node, return empty
    if (nodesInShortestPathOrder[0].distance !== 0) return [];
    return nodesInShortestPathOrder;
}
