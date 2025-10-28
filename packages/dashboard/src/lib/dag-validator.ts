/**
 * DAG Validator - Directed Acyclic Graph Validation
 *
 * Provides validation for workflow DAGs:
 * - Cycle detection
 * - Topological sort
 * - Edge validation
 *
 * Used by FlowCanvas to prevent invalid workflow configurations
 */

export interface Edge {
  source: string;
  target: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  cycle?: string[]; // Node IDs in the cycle, if detected
  topologicalOrder?: string[]; // Valid execution order, if no cycles
}

/**
 * Detect cycles in a directed graph using DFS
 *
 * Algorithm: Depth-First Search with three states:
 * - WHITE (0): Not visited
 * - GRAY (1): Currently visiting (in the current DFS path)
 * - BLACK (2): Fully processed
 *
 * A cycle exists if we encounter a GRAY node during DFS
 */
export function detectCycle(edges: Edge[]): { hasCycle: boolean; cycle?: string[] } {
  // Build adjacency list
  const graph = new Map<string, string[]>();
  const allNodes = new Set<string>();

  for (const edge of edges) {
    allNodes.add(edge.source);
    allNodes.add(edge.target);

    if (!graph.has(edge.source)) {
      graph.set(edge.source, []);
    }
    graph.get(edge.source)!.push(edge.target);
  }

  // DFS state tracking
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;

  const color = new Map<string, number>();
  const parent = new Map<string, string | null>();

  // Initialize all nodes as WHITE
  for (const node of allNodes) {
    color.set(node, WHITE);
    parent.set(node, null);
  }

  // DFS visit function
  function dfsVisit(node: string): string[] | null {
    color.set(node, GRAY);

    const neighbors = graph.get(node) || [];
    for (const neighbor of neighbors) {
      if (color.get(neighbor) === WHITE) {
        parent.set(neighbor, node);
        const cycle = dfsVisit(neighbor);
        if (cycle) return cycle;
      } else if (color.get(neighbor) === GRAY) {
        // Cycle detected! Reconstruct the cycle path
        const cycle: string[] = [neighbor];
        let current = node;
        while (current !== neighbor) {
          cycle.unshift(current);
          current = parent.get(current)!;
        }
        cycle.unshift(neighbor); // Add the cycle start/end node again
        return cycle;
      }
    }

    color.set(node, BLACK);
    return null;
  }

  // Run DFS from each unvisited node
  for (const node of allNodes) {
    if (color.get(node) === WHITE) {
      const cycle = dfsVisit(node);
      if (cycle) {
        return { hasCycle: true, cycle };
      }
    }
  }

  return { hasCycle: false };
}

/**
 * Perform topological sort on a DAG
 *
 * Algorithm: Kahn's Algorithm (BFS-based)
 * 1. Calculate in-degree for each node
 * 2. Start with nodes that have in-degree 0
 * 3. Remove edges from sorted nodes and update in-degrees
 * 4. Repeat until all nodes are processed
 *
 * Returns null if graph has cycles
 */
export function topologicalSort(edges: Edge[]): string[] | null {
  // Build adjacency list and in-degree map
  const graph = new Map<string, string[]>();
  const inDegree = new Map<string, number>();
  const allNodes = new Set<string>();

  for (const edge of edges) {
    allNodes.add(edge.source);
    allNodes.add(edge.target);

    if (!graph.has(edge.source)) {
      graph.set(edge.source, []);
    }
    graph.get(edge.source)!.push(edge.target);

    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  }

  // Initialize in-degree for nodes with no incoming edges
  for (const node of allNodes) {
    if (!inDegree.has(node)) {
      inDegree.set(node, 0);
    }
  }

  // Queue for nodes with in-degree 0
  const queue: string[] = [];
  for (const [node, degree] of inDegree.entries()) {
    if (degree === 0) {
      queue.push(node);
    }
  }

  const sorted: string[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;
    sorted.push(node);

    const neighbors = graph.get(node) || [];
    for (const neighbor of neighbors) {
      const newDegree = inDegree.get(neighbor)! - 1;
      inDegree.set(neighbor, newDegree);

      if (newDegree === 0) {
        queue.push(neighbor);
      }
    }
  }

  // If not all nodes are sorted, there's a cycle
  if (sorted.length !== allNodes.size) {
    return null;
  }

  return sorted;
}

/**
 * Validate a workflow DAG
 *
 * Checks:
 * 1. No cycles (DAG property)
 * 2. All edges connect valid nodes
 * 3. Topological ordering exists
 */
export function validateWorkflowDAG(edges: Edge[], nodeIds: string[]): ValidationResult {
  const errors: string[] = [];
  const nodeIdSet = new Set(nodeIds);

  // Validate edge connections
  for (const edge of edges) {
    if (!nodeIdSet.has(edge.source)) {
      errors.push(`Invalid edge: source node "${edge.source}" does not exist`);
    }
    if (!nodeIdSet.has(edge.target)) {
      errors.push(`Invalid edge: target node "${edge.target}" does not exist`);
    }
  }

  if (errors.length > 0) {
    return { isValid: false, errors };
  }

  // Detect cycles
  const { hasCycle, cycle } = detectCycle(edges);

  if (hasCycle) {
    errors.push(
      `Cycle detected: ${cycle!.join(' → ')}\n` +
      'Workflows must be acyclic. Please remove the circular dependency.'
    );
    return { isValid: false, errors, cycle };
  }

  // Compute topological order
  const topologicalOrder = topologicalSort(edges);

  if (!topologicalOrder) {
    // This should not happen if cycle detection works correctly
    errors.push('Failed to compute topological order (unexpected error)');
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: [],
    topologicalOrder,
  };
}

/**
 * Check if adding a new edge would create a cycle
 *
 * @param existingEdges Current edges in the graph
 * @param newEdge Proposed new edge
 * @returns true if adding the edge would create a cycle
 */
export function wouldCreateCycle(existingEdges: Edge[], newEdge: Edge): boolean {
  const testEdges = [...existingEdges, newEdge];
  const { hasCycle } = detectCycle(testEdges);
  return hasCycle;
}
