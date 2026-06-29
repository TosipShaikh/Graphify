import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'

const STATIC_GRAPH = {
  nodes: [
    { id: '0', x: 70, y: 75 },
    { id: '1', x: 230, y: 55 },
    { id: '2', x: 230, y: 150 },
    { id: '3', x: 390, y: 55 },
    { id: '4', x: 390, y: 150 },
  ],
  edges: [
    { from: '0', to: '1', weight: 4 },
    { from: '0', to: '2', weight: 1 },
    { from: '2', to: '1', weight: 2 },
    { from: '1', to: '3', weight: 1 },
    { from: '2', to: '4', weight: 5 },
    { from: '3', to: '4', weight: 3 },
  ],
}

const STATIC_TREE = {
  nodes: [
    { id: '0', x: 220, y: 40 },
    { id: '1', x: 120, y: 115 },
    { id: '2', x: 320, y: 115 },
    { id: '3', x: 80, y: 190 },
    { id: '4', x: 160, y: 190 },
  ],
  edges: [
    ['0', '1'],
    ['0', '2'],
    ['1', '3'],
    ['1', '4'],
  ],
}

const ALGORITHM_DOCS = {
  BFS: {
    title: 'Breadth-First Search (BFS)',
    type: 'graph',
    overview:
      'BFS visits nodes level by level from a start node. It uses a queue, so the first discovered nodes are processed first.',
    exampleLabel: 'Static Graph Example (Start: 0)',
    graphNote: 'Adjacency: 0:[1,2], 1:[3], 2:[1,4], 3:[4], 4:[]',
    steps: [
      'Initialize queue with node 0, mark 0 visited.',
      'Dequeue 0. Visit 0. Enqueue unvisited neighbors 1 and 2.',
      'Dequeue 1. Visit 1. Enqueue 3.',
      'Dequeue 2. Visit 2. Skip 1 (already visited), enqueue 4.',
      'Dequeue 3, then 4. Final BFS order: 0 -> 1 -> 2 -> 3 -> 4.',
    ],
    complexity: {
      time: 'O(V + E)',
      space: 'O(V)',
    },
    code: {
      cpp: `#include <queue>
#include <unordered_map>
#include <unordered_set>
#include <vector>

void bfs(const std::unordered_map<int, std::vector<int>>& graph, int start) {
    std::queue<int> q;
    std::unordered_set<int> visited;

    visited.insert(start);
    q.push(start);

    while (!q.empty()) {
        int node = q.front();
        q.pop();

        for (int next : graph.at(node)) {
            if (!visited.count(next)) {
                visited.insert(next);
                q.push(next);
            }
        }
    }
}`,
      java: `import java.util.*;

public class BFS {
    public static void bfs(Map<Integer, List<Integer>> graph, int start) {
        Queue<Integer> queue = new ArrayDeque<>();
        Set<Integer> visited = new HashSet<>();

        visited.add(start);
        queue.offer(start);

        while (!queue.isEmpty()) {
            int node = queue.poll();

            for (int next : graph.getOrDefault(node, List.of())) {
                if (!visited.contains(next)) {
                    visited.add(next);
                    queue.offer(next);
                }
            }
        }
    }
}`,
      python: `from collections import deque

def bfs(graph, start):
    visited = {start}
    queue = deque([start])

    while queue:
        node = queue.popleft()

        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                queue.append(nxt)
`,
    },
  },
  DFS: {
    title: 'Depth-First Search (DFS)',
    type: 'graph',
    overview:
      'DFS goes as deep as possible along one branch before backtracking. It is usually implemented using recursion or an explicit stack.',
    exampleLabel: 'Static Graph Example (Start: 0)',
    graphNote: 'Adjacency: 0:[1,2], 1:[3], 2:[1,4], 3:[4], 4:[]',
    steps: [
      'Visit 0, then recursively go to 1.',
      'From 1, visit 3.',
      'From 3, visit 4. 4 has no unvisited neighbors.',
      'Backtrack to 3, then 1, then 0.',
      'From 0, go to 2. Final DFS order (one valid order): 0 -> 1 -> 3 -> 4 -> 2.',
    ],
    complexity: {
      time: 'O(V + E)',
      space: 'O(V)',
    },
    code: {
      cpp: `#include <unordered_map>
#include <unordered_set>
#include <vector>

void dfs(int node,
         const std::unordered_map<int, std::vector<int>>& graph,
         std::unordered_set<int>& visited) {
    visited.insert(node);

    for (int next : graph.at(node)) {
        if (!visited.count(next)) {
            dfs(next, graph, visited);
        }
    }
}`,
      java: `import java.util.*;

public class DFS {
    public static void dfs(int node, Map<Integer, List<Integer>> graph, Set<Integer> visited) {
        visited.add(node);

        for (int next : graph.getOrDefault(node, List.of())) {
            if (!visited.contains(next)) {
                dfs(next, graph, visited);
            }
        }
    }
}`,
      python: `def dfs(node, graph, visited):
    visited.add(node)

    for nxt in graph.get(node, []):
        if nxt not in visited:
            dfs(nxt, graph, visited)
`,
    },
  },
  Dijkstra: {
    title: 'Dijkstra Shortest Path',
    type: 'graph',
    overview:
      'Dijkstra computes shortest paths from one start node in a weighted graph with non-negative edge weights.',
    exampleLabel: 'Static Weighted Graph Example (Start: 0)',
    graphNote: 'Weighted edges are shown on links. Goal: shortest distances from node 0.',
    steps: [
      'Initialize distances: dist[0]=0, all others = infinity.',
      'Pop smallest node from priority queue: (0,0). Relax edges to 1 and 2.',
      'Pop smallest: (1,2). Relax 2->1 (improves dist[1] to 3) and 2->4.',
      'Pop smallest: (3,1). Relax 1->3 (dist[3]=4).',
      'Continue until queue is empty. Final shortest path to 4 goes through 0 -> 2 -> 1 -> 3 -> 4 in this example graph.',
    ],
    complexity: {
      time: 'O((V + E) log V) with priority queue',
      space: 'O(V + E)',
    },
    code: {
      cpp: `#include <queue>
#include <vector>
#include <limits>

using State = std::pair<int, int>; // (distance, node)

void dijkstra(const std::vector<std::vector<std::pair<int, int>>>& graph,
              int start,
              std::vector<int>& dist,
              std::vector<int>& parent) {
    std::priority_queue<State, std::vector<State>, std::greater<State>> pq;
    dist[start] = 0;
    pq.push({0, start});

    while (!pq.empty()) {
        auto [best, node] = pq.top();
        pq.pop();

        if (best > dist[node]) continue;

        for (auto [to, w] : graph[node]) {
            int cand = best + w;
            if (cand < dist[to]) {
                dist[to] = cand;
                parent[to] = node;
                pq.push({cand, to});
            }
        }
    }
}`,
      java: `import java.util.*;

public class Dijkstra {
    static class State {
        int dist;
        int node;
        State(int dist, int node) { this.dist = dist; this.node = node; }
    }

    public static void dijkstra(List<List<int[]>> graph, int start, int[] dist, int[] parent) {
        PriorityQueue<State> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a.dist));
        Arrays.fill(dist, Integer.MAX_VALUE);
        Arrays.fill(parent, -1);

        dist[start] = 0;
        pq.offer(new State(0, start));

        while (!pq.isEmpty()) {
            State cur = pq.poll();
            if (cur.dist > dist[cur.node]) continue;

            for (int[] edge : graph.get(cur.node)) {
                int to = edge[0], w = edge[1];
                int cand = cur.dist + w;
                if (cand < dist[to]) {
                    dist[to] = cand;
                    parent[to] = cur.node;
                    pq.offer(new State(cand, to));
                }
            }
        }
    }
}`,
      python: `import heapq

def dijkstra(graph, start):
    dist = {node: float('inf') for node in graph}
    parent = {node: None for node in graph}
    dist[start] = 0
    pq = [(0, start)]

    while pq:
      best, node = heapq.heappop(pq)
      if best > dist[node]:
          continue

      for to, weight in graph.get(node, []):
          cand = best + weight
          if cand < dist[to]:
              dist[to] = cand
              parent[to] = node
              heapq.heappush(pq, (cand, to))

    return dist, parent
`,
    },
  },
  Inorder: {
    title: 'Inorder Traversal',
    type: 'tree',
    overview: 'Inorder traversal visits Left -> Node -> Right.',
    exampleLabel: 'Static Binary Tree Example',
    graphNote: 'Tree: root 0, left 1, right 2, with 1 having children 3 and 4.',
    steps: [
      'Traverse left subtree of 0.',
      'Traverse left subtree of 1 and visit 3.',
      'Visit 1, then visit 4 from right subtree of 1.',
      'Visit 0, then traverse right subtree and visit 2.',
      'Final order: 3 -> 1 -> 4 -> 0 -> 2.',
    ],
    complexity: {
      time: 'O(n)',
      space: 'O(h) recursive stack',
    },
    code: {
      cpp: `struct Node { int value; Node* left; Node* right; };

void inorder(Node* node) {
    if (!node) return;
    inorder(node->left);
    // process node->value
    inorder(node->right);
}`,
      java: `class Node {
    int value;
    Node left, right;
}

void inorder(Node node) {
    if (node == null) return;
    inorder(node.left);
    // process node.value
    inorder(node.right);
}`,
      python: `def inorder(node):
    if not node:
        return
    inorder(node.left)
    # process node.value
    inorder(node.right)
`,
    },
  },
  Preorder: {
    title: 'Preorder Traversal',
    type: 'tree',
    overview: 'Preorder traversal visits Node -> Left -> Right.',
    exampleLabel: 'Static Binary Tree Example',
    graphNote: 'Tree: root 0, left 1, right 2, with 1 having children 3 and 4.',
    steps: [
      'Visit root 0 first.',
      'Traverse left subtree and visit 1, then 3 and 4.',
      'Traverse right subtree and visit 2.',
      'Final order: 0 -> 1 -> 3 -> 4 -> 2.',
    ],
    complexity: {
      time: 'O(n)',
      space: 'O(h) recursive stack',
    },
    code: {
      cpp: `void preorder(Node* node) {
    if (!node) return;
    // process node->value
    preorder(node->left);
    preorder(node->right);
}`,
      java: `void preorder(Node node) {
    if (node == null) return;
    // process node.value
    preorder(node.left);
    preorder(node.right);
}`,
      python: `def preorder(node):
    if not node:
        return
    # process node.value
    preorder(node.left)
    preorder(node.right)
`,
    },
  },
  Postorder: {
    title: 'Postorder Traversal',
    type: 'tree',
    overview: 'Postorder traversal visits Left -> Right -> Node.',
    exampleLabel: 'Static Binary Tree Example',
    graphNote: 'Tree: root 0, left 1, right 2, with 1 having children 3 and 4.',
    steps: [
      'Traverse left subtree of 0 fully: 3, 4, then 1.',
      'Traverse right subtree of 0 and visit 2.',
      'Visit root 0 at the end.',
      'Final order: 3 -> 4 -> 1 -> 2 -> 0.',
    ],
    complexity: {
      time: 'O(n)',
      space: 'O(h) recursive stack',
    },
    code: {
      cpp: `void postorder(Node* node) {
    if (!node) return;
    postorder(node->left);
    postorder(node->right);
    // process node->value
}`,
      java: `void postorder(Node node) {
    if (node == null) return;
    postorder(node.left);
    postorder(node.right);
    // process node.value
}`,
      python: `def postorder(node):
    if not node:
        return
    postorder(node.left)
    postorder(node.right)
    # process node.value
`,
    },
  },
}

const LANGUAGE_LABELS = {
  cpp: 'C++',
  java: 'Java',
  python: 'Python',
}

const KEYWORDS = [
  'class',
  'public',
  'private',
  'static',
  'void',
  'int',
  'float',
  'double',
  'boolean',
  'if',
  'else',
  'for',
  'while',
  'return',
  'import',
  'new',
  'null',
  'def',
  'in',
  'None',
  'continue',
  'struct',
  'include',
  'using',
  'auto',
]

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function highlightCode(source) {
  let html = escapeHtml(source)
  html = html.replace(/(".*?"|'.*?')/g, '<span class="token-string">$1</span>')
  html = html.replace(/\b(\d+)\b/g, '<span class="token-number">$1</span>')
  html = html.replace(/(\/\/.*$|#.*$)/gm, '<span class="token-comment">$1</span>')

  const keywordPattern = new RegExp(`\\b(${KEYWORDS.join('|')})\\b`, 'g')
  html = html.replace(keywordPattern, '<span class="token-keyword">$1</span>')
  return html
}

function GraphExampleVisual() {
  const lookup = Object.fromEntries(STATIC_GRAPH.nodes.map((node) => [node.id, node]))

  return (
    <svg
      width="100%"
      viewBox="0 0 470 220"
      className="mx-auto max-w-[360px] rounded-lg border border-cyan-200 bg-white p-1.5"
    >
      {STATIC_GRAPH.edges.map((edge) => {
        const from = lookup[edge.from]
        const to = lookup[edge.to]
        return (
          <g key={`${edge.from}-${edge.to}`}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#94a3b8" strokeWidth="2.4" />
            <text
              x={(from.x + to.x) / 2}
              y={(from.y + to.y) / 2 - 6}
              textAnchor="middle"
              fill="#0f172a"
              fontSize="11"
              fontWeight="600"
            >
              {edge.weight}
            </text>
          </g>
        )
      })}

      {STATIC_GRAPH.nodes.map((node) => (
        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
          <circle r="18" fill={node.id === '0' ? '#0ea5e9' : '#14b8a6'} stroke="#ffffff" strokeWidth="3" />
          <text y="5" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
            {node.id}
          </text>
        </g>
      ))}
    </svg>
  )
}

function TreeExampleVisual() {
  const lookup = Object.fromEntries(STATIC_TREE.nodes.map((node) => [node.id, node]))
  return (
    <svg
      width="100%"
      viewBox="0 0 440 240"
      className="mx-auto max-w-[330px] rounded-lg border border-cyan-200 bg-white p-1.5"
    >
      {STATIC_TREE.edges.map(([fromId, toId]) => {
        const from = lookup[fromId]
        const to = lookup[toId]
        return (
          <line
            key={`${fromId}-${toId}`}
            x1={from.x}
            y1={from.y + 16}
            x2={to.x}
            y2={to.y - 16}
            stroke="#94a3b8"
            strokeWidth="2.4"
          />
        )
      })}

      {STATIC_TREE.nodes.map((node) => (
        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
          <circle r="16" fill="#14b8a6" stroke="#ffffff" strokeWidth="3" />
          <text y="5" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
            {node.id}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default function CodeSnippetPage({ initialAlgorithm = 'BFS', currentStepDescription = '' }) {
  const [algorithm, setAlgorithm] = useState(initialAlgorithm)
  const [language, setLanguage] = useState('cpp')
  const [copied, setCopied] = useState(false)

  const algorithmNames = Object.keys(ALGORITHM_DOCS)
  const doc = ALGORITHM_DOCS[algorithm]
  const snippet = doc?.code?.[language] || ''

  const highlighted = useMemo(() => highlightCode(snippet), [snippet])

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200">
      <div className="flex flex-wrap items-center gap-2">
        <label className="field">
          <span>Algorithm</span>
          <select value={algorithm} onChange={(evt) => setAlgorithm(evt.target.value)}>
            {algorithmNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <article className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-4">
        <h2 className="text-lg font-semibold text-slate-900">{doc.title}</h2>
        <p className="mt-2 text-sm text-slate-700">{doc.overview}</p>

        <div className="mt-4 rounded-xl border border-cyan-200 bg-white p-3">
          <p className="text-xs uppercase tracking-wide text-cyan-700">{doc.exampleLabel}</p>
          <div className="mt-2">{doc.type === 'graph' ? <GraphExampleVisual /> : <TreeExampleVisual />}</div>
          <p className="mt-2 text-sm text-slate-700">{doc.graphNote}</p>
        </div>

        <div className="mt-4 rounded-xl border border-cyan-200 bg-white p-3">
          <p className="text-xs uppercase tracking-wide text-cyan-700">Step-by-Step Understanding</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-700">
            {doc.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="mt-4 grid gap-2 md:grid-cols-2">
          <div className="rounded-lg border border-cyan-200 bg-white p-3">
            <p className="text-xs uppercase tracking-wide text-cyan-700">Time Complexity</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{doc.complexity.time}</p>
          </div>
          <div className="rounded-lg border border-cyan-200 bg-white p-3">
            <p className="text-xs uppercase tracking-wide text-cyan-700">Space Complexity</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{doc.complexity.space}</p>
          </div>
        </div>
      </article>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-xs uppercase tracking-wide text-cyan-700">Current Operation</p>
        <p className="mt-1 text-sm text-slate-700">
          {currentStepDescription || 'Run an algorithm in Visualization to see live operation text.'}
        </p>
      </div>

      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cyan-700">
            <span>Language</span>
            <select
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none ring-cyan-400 transition focus:ring-2"
              value={language}
              onChange={(evt) => setLanguage(evt.target.value)}
            >
              {Object.entries(LANGUAGE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button
            className="chip inline-flex h-8 w-8 items-center justify-center p-0"
            onClick={copySnippet}
            aria-label={copied ? 'Code copied' : 'Copy code'}
            title={copied ? 'Copied' : 'Copy code'}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>

        <pre className="code-block m-0 border-0 rounded-none">
          <code dangerouslySetInnerHTML={{ __html: highlighted }} />
        </pre>
      </div>
    </section>
  )
}
