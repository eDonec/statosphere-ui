# `speculation` can only fetch a linked page ahead, not draw it

Open in the local build 456d2973b of 0.10.0: a wish. `speculation` still knows `prefetch` alone.

StatoSphere 0.8.3. A wish, not a fault.

## What happens

`speculation: true` writes one rule with `prefetch` and eagerness `moderate`. After a click the browser has the HTML, but still has to parse it, style it, lay it out and paint it. A site whose pages are swapped in the browser does only a part of that work, so a site of documents stays behind it even on a fast line.

## Measured

From the page of Button to the page of Badge of this site, from the click until the frame that shows the new heading. Chromium 161, not attached to DevTools (which turns prerendering off), 8 clicks each, on a busy machine, so only the differences count.

| Rule | No delay | 150 ms for each answer |
| --- | --- | --- |
| none | 157 ms | 290 ms |
| `prefetch` | 126 ms | 115 ms |
| `prerender` | 81 ms | 73 ms |

The rule named the one page with eagerness `immediate`, and the page clicked its own link 2.5 s after it had loaded, because a browser that a test drives refuses to prerender. So this is the gain when the page is ready at the click; how often `moderate` has it ready after a real hover is not measured. All 8 clicks used the prerendered page. shadcn's site, which swaps the page in the browser, took 59 to 86 ms on the same machine.

## What is needed

`speculation: "prerender"`, which writes both rules, so that a browser that refuses to prerender still fetches ahead:

```json
{
  "prefetch": [{ "where": { "href_matches": "/*" }, "eagerness": "moderate" }],
  "prerender": [{ "where": { "href_matches": "/*" }, "eagerness": "moderate" }]
}
```

- `true` stays what it is. Prerendering runs the scripts of a page that the visitor may never open, so the author should ask for it.
- The scripts of a component start while `document.prerendering` is true. `load="idle"` and `load="visible"` should wait for `prerenderingchange`, and so should `$effect`, or the guide should say that they do not.
- A way to leave links out, such as `rel~="nofollow"` or a list of paths, for a page that counts a visit or signs a visitor out.
- The policy needs nothing new: the rules are an inline script with a hash today.

## What other browsers get

Safari and Firefox know no speculation rules and gain nothing from this. For them the way is to make the page itself cheap, which we do in the site.

## Until then

The site uses `speculation: true`. We write no rule of our own beside it.
