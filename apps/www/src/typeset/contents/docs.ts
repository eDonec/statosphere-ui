export const DOCS_HTML = `
<h1>Keeping State Between Visits</h1>
<p>A <code>$store</code> holds state that several components share. It can also keep that state in the browser, so that a cart, a draft or a theme is still there on the next page and on the next visit.</p>
<p>To summarize, a store provides the following features:</p>
<ul>
<li><strong>Shared State</strong>: Components that have no parent in common read and change the same fields.</li>
<li><strong>Persistence</strong>: The fields can last for one tab or for good, in all tabs.</li>
<li><strong>No Flash</strong>: A field can be written to the page before the first paint, for a theme or a density.</li>
</ul>
<p>In this guide, you will learn how to use a <code>$store</code> to build a cart that lasts between visits. Check out our <a href="#">guide to shared state</a> to learn when a prop or a context is enough.</p>
<h2>Example</h2>
<p>The cart works like this:</p>
<ol>
<li>The build writes the first value of the store into the HTML.</li>
<li>In the browser, the stored value takes its place when the component starts.</li>
<li>Each assignment updates the page and is saved.</li>
</ol>
<pre><code>export interface Item {
  id: string;
  count: number;
}

export const cart = $store(
  { items: [] as Item[], note: "" },
  { persist: "local", key: "shop-cart", version: 1 },
);

export function add(id: string): void {
  cart.items = [...cart.items, { id, count: 1 }];
}</code></pre>
<pre><code>import { add, cart } from "../stores/cart";

export function CartButton() {
  const total = $derived(cart.items.length);

  return (
    &lt;button type="button" onClick={() =&gt; add("lamp")}&gt;
      {\`Add a lamp (\${total})\`}
    &lt;/button&gt;
  );
}</code></pre>
<blockquote><p>The page is updated when a field is assigned. A change inside an array or an object is not seen, so <code>cart.items.push(item)</code> is refused by the compiler. Make a new array and assign it: <code>cart.items = [...cart.items, item]</code>. The same is true for the fields of an object.</p></blockquote>
<p>In the <code>CartButton</code> component, the handler calls <code>add</code> whenever the visitor presses the button. Every component that reads <code>cart.items</code> then shows the new value, also in other tabs.</p>
<h2>Where it is kept</h2>
<p>Every link of a site loads a new page. State that must outlive one needs <code>persist</code>, and a <code>key</code> that no other store on the domain uses.</p>
<h3>Lifetime</h3>
<p>The <code>persist</code> option decides how long the fields last:</p>
<ul>
<li><code>"local"</code>: The fields stay for good and are the same in all tabs.</li>
<li><code>"session"</code>: The fields stay as long as the tab is open.</li>
<li>Without the option, the fields begin anew on every page.</li>
</ul>
<pre><code>export const draft = $store(
  { subject: "", body: "" },
  { persist: "session", key: "mail-draft" },
);</code></pre>
<h3>First value</h3>
<p>The build cannot see the storage of a visitor, so the HTML shows the first value of the store. Begin with something neutral, such as a badge that is hidden while the cart is empty:</p>
<blockquote><p>We recommend a first value that is right for a new visitor. This is a good practice, because it is also what the page shows without script.</p></blockquote>
<pre><code>export function CartBadge() {
  const total = $derived(cart.items.length);

  return &lt;span hidden={total === 0}&gt;{total}&lt;/span&gt;;
}</code></pre>
<h3>Changing the shape</h3>
<p>It's also a common case that a store gets other fields later. Raise the <code>version</code> and give a <code>migrate</code> function that makes the new fields from the old ones. Without it, older data is dropped.</p>
<pre><code>export const theme = $store(
  { mode: "light" },
  {
    persist: "local",
    key: "shop-theme",
    version: 2,
    migrate: (old) =&gt; ({ mode: (old as { night?: boolean }).night ? "dark" : "light" }),
  },
);</code></pre>
<hr>
<h2>API reference</h2>
<h3>$store(fields, options)</h3>
<p>Creates a store. It is declared at the top level of a module and exported. All options are optional; without them the state lasts as long as the page.</p>
<table>
  <thead>
    <tr><th>Option</th><th>Type</th><th>Description</th></tr>
  </thead>
  <tbody>
    <tr><td><code>persist</code></td><td><code>"local" | "session"</code></td><td>Where the fields are kept</td></tr>
    <tr><td><code>key</code></td><td><code>string</code></td><td>The name in the storage, needed with persist</td></tr>
    <tr><td><code>version</code></td><td><code>number</code></td><td>The version of the shape of the fields</td></tr>
    <tr><td><code>migrate</code></td><td><code>(old, version) =&gt; fields</code></td><td>Makes the new fields from stored ones</td></tr>
    <tr><td><code>reflect</code></td><td><code>Record&lt;string, string&gt;</code></td><td>Writes a field to an attribute of the page</td></tr>
  </tbody>
</table>
<h2>Theme Without a Flash</h2>
<p>With <code>reflect</code>, a small script writes a field to the root element before the first paint:</p>
<ul>
<li>Name the field and the attribute, as in <code>reflect: { mode: "data-theme" }</code>.</li>
<li>Write the colors for <code>[data-theme="dark"]</code> in your CSS.</li>
<li>Assign <code>theme.mode</code> in a handler to change it.</li>
</ul>
<p>The attribute is there before anything is painted, so a dark page does not begin in white.</p>
<pre><code>[data-theme="dark"] {
  color-scheme: dark;
  --background: oklch(0.145 0 0);
}</code></pre>
<hr>
<h2>Math</h2>
<p>Display math sits in the flow rhythm and scrolls when it runs long. Inline math like <math><msup><mi>e</mi><mrow><mi>i</mi><mi>π</mi></mrow></msup><mo>+</mo><mn>1</mn><mo>=</mo><mn>0</mn></math> rides the line without stretching it.</p>
<h3>Display</h3>
<p>The quadratic formula, as a block:</p>
<math display="block">
  <mi>x</mi><mo>=</mo>
  <mfrac>
    <mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><mrow><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></mrow></msqrt></mrow>
    <mrow><mn>2</mn><mi>a</mi></mrow>
  </mfrac>
</math>
<p>Prose continues after the block at the normal distance, so equations read as part of the argument, not decoration.</p>
<h3>Overflow</h3>
<p>A long expansion scrolls inside its own box instead of breaking the column:</p>
<math display="block">
  <msup><mrow><mo>(</mo><mi>a</mi><mo>+</mo><mi>b</mi><mo>)</mo></mrow><mn>4</mn></msup><mo>=</mo>
  <msup><mi>a</mi><mn>4</mn></msup><mo>+</mo>
  <mn>4</mn><msup><mi>a</mi><mn>3</mn></msup><mi>b</mi><mo>+</mo>
  <mn>6</mn><msup><mi>a</mi><mn>2</mn></msup><msup><mi>b</mi><mn>2</mn></msup><mo>+</mo>
  <mn>4</mn><mi>a</mi><msup><mi>b</mi><mn>3</mn></msup><mo>+</mo>
  <msup><mi>b</mi><mn>4</mn></msup>
</math>
`
