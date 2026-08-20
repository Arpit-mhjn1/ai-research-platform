import mermaid from 'mermaid';
mermaid.initialize({startOnLoad: false});
const graph = \mindmap
  root(("Advanced"))
    id1("Learner Autonomy")
      id2("Empowerment")
\;
mermaid.parse(graph).then(console.log).catch(console.error);
