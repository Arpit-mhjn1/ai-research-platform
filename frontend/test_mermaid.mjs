import mermaid from 'mermaid';
mermaid.initialize({startOnLoad: false});
const graph = \mindmap
  root(("Advanced"))
    id1("Learner Autonomy")
      id2("Empowerment")
\;
const graph2 = \mindmap
  root(("Advanced"))
    ("Learner Autonomy")
      ("Empowerment")
\;
async function test() {
  try {
    await mermaid.parse(graph);
    console.log("GRAPH 1 SUCCESS");
  } catch(e) {
    console.log("GRAPH 1 FAIL", e.message);
  }
  try {
    await mermaid.parse(graph2);
    console.log("GRAPH 2 SUCCESS");
  } catch(e) {
    console.log("GRAPH 2 FAIL", e.message);
  }
}
test();
