const TOPICS = [
  {
    title: 'Breadth-First Search (BFS)',
    summary:
      'Explores level by level using a queue. Great for shortest path in unweighted graphs.',
  },
  {
    title: 'Depth-First Search (DFS)',
    summary:
      'Explores deeply before backtracking. Uses recursion or explicit stack for traversal.',
  },
  {
    title: 'Dijkstra',
    summary:
      'Finds shortest paths in weighted graphs with non-negative edge weights using distance relaxations.',
  },
  {
    title: 'Tree Traversals',
    summary:
      'Inorder, preorder, and postorder provide different visitation orders for binary trees.',
  },
]

export default function TheoryPage() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200">
      <h2 className="text-xl font-semibold text-slate-800">Theory and Learning</h2>
      <p className="mt-2 text-sm text-slate-600">
        Use this page to understand when to use each algorithm and how their internal operations differ.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {TOPICS.map((topic) => (
          <article key={topic.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-base font-semibold text-slate-800">{topic.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{topic.summary}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
