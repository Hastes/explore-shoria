import MarkdownIt from 'markdown-it'
import { asset } from '../lib/site'

const markdown = new MarkdownIt({ html: false })
for (const [rule, attr] of [['link_open', 'href'], ['image', 'src']]) {
  const render = markdown.renderer.rules[rule] ??
    ((tokens, index, options, env, renderer) => renderer.renderToken(tokens, index, options))
  markdown.renderer.rules[rule] = (tokens, index, options, env, renderer) => {
    const path = tokens[index].attrGet(attr)
    if (path) tokens[index].attrSet(attr, asset(path))
    return render(tokens, index, options, env, renderer)
  }
}

export function Markdown({ body }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: markdown.render(body) }} />
}
