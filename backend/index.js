const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const USER_ID = "gourav18052006";
const EMAIL_ID = "gourav1207.be23@chitkarauniversity.edu.in"
const COLLEGE_ROLL_NUMBER = "2311981207";

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseInput(data) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();
  const validEdges = [];

  for (let raw of data) {
    const entry = typeof raw === "string" ? raw.trim() : String(raw).trim();

    if (!VALID_EDGE.test(entry)) {
      invalidEntries.push(entry === raw ? entry : raw);
      continue;
    }

    const [parent, child] = entry.split("->");
    if (parent === child) {
      invalidEntries.push(entry);
      continue;
    }
    if (seenEdges.has(entry)) {
      if (!duplicateEdges.includes(entry)) {
        duplicateEdges.push(entry);
      }
      continue;
    }

    seenEdges.add(entry);
    validEdges.push({ parent, child, raw: entry });
  }

  return { validEdges, invalidEntries, duplicateEdges };
}

function buildHierarchies(validEdges) {
  const children = {};
  const parentOf = {};
  const allNodes = new Set();

  for (const { parent, child } of validEdges) {
    allNodes.add(parent);
    allNodes.add(child);

    if (!children[parent]) children[parent] = [];
    if (parentOf[child] !== undefined) continue;

    parentOf[child] = parent;
    children[parent].push(child);
  }
  const roots = [];
  for (const node of allNodes) {
    if (parentOf[node] === undefined) {
      roots.push(node);
    }
  }

  function reachable(start) {
    const visited = new Set();
    const stack = [start];
    while (stack.length) {
      const n = stack.pop();
      if (visited.has(n)) continue;
      visited.add(n);
      for (const c of (children[n] || [])) stack.push(c);
    }
    return visited;
  }
  const assigned = new Set();
  const groups = [];

  roots.sort();

  for (const root of roots) {
    const nodes = reachable(root);
    nodes.forEach(n => assigned.add(n));
    groups.push({ root, nodes });
  }
  const unassigned = [...allNodes].filter(n => !assigned.has(n));
  if (unassigned.length) {
    const adj = {};
    for (const { parent, child } of validEdges) {
      if (!unassigned.includes(parent) || !unassigned.includes(child)) continue;
      if (!adj[parent]) adj[parent] = [];
      if (!adj[child]) adj[child] = [];
      adj[parent].push(child);
      adj[child].push(parent);
    }

    const visitedU = new Set();
    for (const node of unassigned.sort()) {
      if (visitedU.has(node)) continue;
      const component = new Set();
      const q = [node];
      while (q.length) {
        const n = q.shift();
        if (visitedU.has(n)) continue;
        visitedU.add(n);
        component.add(n);
        for (const nb of (adj[n] || [])) q.push(nb);
      }
      const cycleRoot = [...component].sort()[0];
      component.forEach(n => assigned.add(n));
      groups.push({ root: cycleRoot, nodes: component, isCycle: true });
    }
  }

  return { groups, children };
}

function buildTree(root, children, visited = new Set()) {
  if (visited.has(root)) return {};
  visited.add(root);
  const node = {};
  for (const child of (children[root] || [])) {
    node[child] = buildTree(child, children, visited);
  }
  return node;
}

function getDepth(root, children) {
  let max = 0;
  for (const child of (children[root] || [])) {
    max = Math.max(max, getDepth(child, children));
  }
  return 1 + max;
}

function hasCycle(nodes, children) {
  // DFS cycle detection within the node set
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = {};
  for (const n of nodes) color[n] = WHITE;

  function dfs(u) {
    color[u] = GRAY;
    for (const v of (children[u] || [])) {
      if (!nodes.has(v)) continue;
      if (color[v] === GRAY) return true;
      if (color[v] === WHITE && dfs(v)) return true;
    }
    color[u] = BLACK;
    return false;
  }

  for (const n of nodes) {
    if (color[n] === WHITE && dfs(n)) return true;
  }
  return false;
}

app.post("/bfhl", (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: "data must be an array" });
  }

  const { validEdges, invalidEntries, duplicateEdges } = parseInput(data);
  const { groups, children } = buildHierarchies(validEdges);

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let largestRoot = null;
  let largestDepth = -1;

  for (const group of groups) {
    const { root, nodes, isCycle } = group;
    const cyclic = isCycle || hasCycle(nodes, children);

    if (cyclic) {
      totalCycles++;
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const tree = buildTree(root, children);
      const depth = getDepth(root, children);
      totalTrees++;
      hierarchies.push({ root, tree: { [root]: tree }, depth });
      if (depth > largestDepth || (depth === largestDepth && root < largestRoot)) {
        largestDepth = depth;
        largestRoot = root;
      }
    }
  }

  res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestRoot || "",
    },
  });
});

app.get("/", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`BFHL API running on port ${PORT}`));
