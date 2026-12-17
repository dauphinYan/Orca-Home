import { BackToTop } from './back-to-top';
import { CodeBlocks } from './code-blocks';
import { FooterClearance } from './footer-clearance';
import { ArticleOutline } from './outline/article-outline';
import { ReadingProgress } from './reading-progress';

/** Shared reader enhancements for long-form articles. */
export class ArticleReader {
  static mount(): void {
    BackToTop.mount();
    CodeBlocks.mount();
    ArticleOutline.mount();
    // FooterClearance queries [data-article-mobile-actions], which ArticleOutline's drawer creates.
    FooterClearance.mount();
    ReadingProgress.mount();
  }
}
