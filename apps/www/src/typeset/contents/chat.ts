export const CHAT_QUESTION =
  "One page of my StatoSphere site loads more script than I expected. How do I find out what it is?"

export const CHAT_HTML = `
<p>Script on a StatoSphere page almost always comes from one of three things: a component with state, a package that client code imports, or data that a handler reads. Here's how to narrow it down fast.</p>
<h3>1. Get a baseline</h3>
<p>Build the site and note the two numbers it prints for each page:</p>
<pre><code>npx statosphere build</code></pre>
<ul>
<li><strong>HTML</strong>: the whole document. Data that the script needs is written here.</li>
<li><strong>Script</strong>: what the components of the page need in the browser. A page without live components shows 0.</li>
</ul>
<h3>2. Check the usual suspects</h3>
<table>
<thead>
<tr><th>Symptom</th><th>Likely cause</th></tr>
</thead>
<tbody>
<tr><td>One large component</td><td>A package or a <code>.json</code> file imported by a handler or an effect</td></tr>
<tr><td>Large HTML</td><td>A whole array read in the browser where one field would do</td></tr>
<tr><td>Many scripts at once</td><td>Components far down the page without <code>load</code></td></tr>
</tbody>
</table>
<p>The last one is the classic. A component below the fold can wait until it comes near the screen. Fix it with:</p>
<pre><code>// src/pages/index.tsx
&lt;Comments
  load="visible"
  thread={thread.id}
/&gt;</code></pre>
<h3>3. Measure, don't guess</h3>
<p>If neither jumps out, ask the compiler what a component ships and which data it holds:</p>
<pre><code>npx statosphere explain Comments
# the same numbers for every page, as JSON:
npx statosphere build --report json > report.json</code></pre>
<blockquote><p>Look for <code>SS2060</code> in the output of the build first. It warns when the script of one component is larger than 2 kB after gzip, and it names the component.</p></blockquote>
<p>Want to paste what <code>explain</code> prints? I can point at the exact part that adds the weight.</p>
`
