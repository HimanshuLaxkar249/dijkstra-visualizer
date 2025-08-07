const rows = 20;
const cols = 20;
const gridElement = document.getElementById("grid");
let grid = [];
let start = null, end = null;

// Create grid
function createGrid() {
  grid = [];
  gridElement.innerHTML = "";
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener("click", () => onCellClick(r, c));
      gridElement.appendChild(cell);
      row.push({ row: r, col: c, isWall: false, visited: false, prev: null, el: cell });
    }
    grid.push(row);
  }
}

// Click handler
function onCellClick(r, c) {
  const node = grid[r][c];
  if (!start) {
    start = node;
    node.el.classList.add("start");
  } else if (!end && node !== start) {
    end = node;
    node.el.classList.add("end");
  } else if (node !== start && node !== end) {
    node.isWall = !node.isWall;
    node.el.classList.toggle("wall");
  }
}

// Get neighbors
function getNeighbors(node) {
  const { row, col } = node;
  const neighbors = [];
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < rows - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < cols - 1) neighbors.push(grid[row][col + 1]);
  return neighbors;
}

// Dijkstra Algorithm
async function runDijkstra() {
  if (!start || !end) return;

  const dist = new Map();
  const pq = [];

  for (let row of grid) {
    for (let node of row) {
      const key = `${node.row}-${node.col}`;
      dist.set(key, Infinity);
    }
  }

  dist.set(`${start.row}-${start.col}`, 0);
  pq.push(start);

  while (pq.length > 0) {
    pq.sort((a, b) =>
      dist.get(`${a.row}-${a.col}`) - dist.get(`${b.row}-${b.col}`));
    const current = pq.shift();
    if (current.visited || current.isWall) continue;

    current.visited = true;
    if (current !== start && current !== end)
      current.el.classList.add("visited");

    if (current === end) break;

    const neighbors = getNeighbors(current);
    for (let neighbor of neighbors) {
      const key = `${neighbor.row}-${neighbor.col}`;
      if (!neighbor.visited && !neighbor.isWall) {
        const alt = dist.get(`${current.row}-${current.col}`) + 1;
        if (alt < dist.get(key)) {
          dist.set(key, alt);
          neighbor.prev = current;
          pq.push(neighbor);
        }
      }
    }

    await new Promise(res => setTimeout(res, 20));
  }

  showPath();
}

// Show shortest path
function showPath() {
  let curr = end.prev;
  while (curr && curr !== start) {
    curr.el.classList.add("path");
    curr = curr.prev;
  }
}

// Reset
function resetGrid() {
  start = null;
  end = null;
  createGrid();
}

// Initial setup
document.getElementById("visualizeBtn").addEventListener("click", runDijkstra);
document.getElementById("resetBtn").addEventListener("click", resetGrid);
createGrid();
