export function write(into: Element, next: readonly Node[]): void {
  const old = [...into.childNodes];
  for (const [at, node] of next.entries()) {
    const was = old[at];
    if (!was) into.append(node);
    else if (was.nodeName !== node.nodeName) was.replaceWith(node);
    else if (was instanceof Element && node instanceof Element) {
      for (const { name } of [...was.attributes]) if (!node.hasAttribute(name)) was.removeAttribute(name);
      for (const { name, value } of node.attributes) if (was.getAttribute(name) !== value) was.setAttribute(name, value);
      write(was, [...node.childNodes]);
    } else if (was.nodeValue !== node.nodeValue) was.nodeValue = node.nodeValue;
  }
  for (const rest of old.slice(next.length)) rest.remove();
}
