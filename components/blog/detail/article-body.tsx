import { getTableOfContents } from "../../../lib/blog/logic/toc";
import type { ContentBlock } from "../../../lib/blog/types";
import styles from "./article-detail.module.css";

export interface ArticleBodyProps {
  content: readonly ContentBlock[];
}

// Renders structured content blocks as plain text. React escapes every string, so nothing
// is parsed as HTML or Markdown. Heading ids come from getTableOfContents, in document order.
export function ArticleBody({ content }: ArticleBodyProps) {
  const toc = getTableOfContents(content);
  let headingIndex = 0;

  return (
    <div className={styles.body}>
      {content.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const id = toc[headingIndex].id;
            headingIndex += 1;
            return block.level === 2 ? (
              <h2 key={index} id={id} className={styles.heading2}>{block.text}</h2>
            ) : (
              <h3 key={index} id={id} className={styles.heading3}>{block.text}</h3>
            );
          }
          case "paragraph":
            return <p key={index}>{block.text}</p>;
          case "list": {
            const items = block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>);
            return block.ordered ? (
              <ol key={index} className={styles.list}>{items}</ol>
            ) : (
              <ul key={index} className={styles.list}>{items}</ul>
            );
          }
          case "quote":
            return (
              <blockquote key={index} className={styles.quote}>
                <p>{block.text}</p>
                {block.attribution !== undefined && <footer>{block.attribution}</footer>}
              </blockquote>
            );
        }
      })}
    </div>
  );
}
