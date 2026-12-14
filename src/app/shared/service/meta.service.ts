import { Inject, Injectable, DOCUMENT } from '@angular/core';
import { Meta, MetaDefinition, Title } from '@angular/platform-browser';
import { PageMetadata } from '../model/page-metadata.model';
import { Router } from '@angular/router';


const defaultMetadata: PageMetadata = {
  title: 'Rezappt',
  description: 'Rezappt is your tool for recipe management',
  author: 'Christian Hunziker',
  keywords: ['Rezappt', 'Recipe'],
  type: 'website',
}

@Injectable({
  providedIn: 'root'
})
export class MetaService {

  constructor(private metaTagService: Meta,
    @Inject(DOCUMENT) private document: Document,
    private router: Router,
    private titleService: Title) { }

  public updateMetadata(metadata: Partial<PageMetadata>, index: boolean = true): void {
    const pageMetadata: PageMetadata = { ...defaultMetadata, ...metadata };
    // the name and description of a recipe or collection are missing until it is loaded
    pageMetadata.title = metadata.title ? `Rezappt - ${metadata.title}` : defaultMetadata.title;
    pageMetadata.description = metadata.description || defaultMetadata.description;

    const tags: MetaDefinition[] = [
      ...this.generateMetaDefinitions(pageMetadata),
      { property: 'og:url', content: `${this.document.location.origin}${this.router.url}` },
      { name: 'robots', content: index ? 'index, follow' : 'noindex' },
    ];
    // replaces the tags of the previous page
    tags.forEach(tag => this.metaTagService.updateTag(tag));

    this.titleService.setTitle(pageMetadata.title);
  }

  private generateMetaDefinitions(metadata: PageMetadata): MetaDefinition[] {
    return [
      { name: 'title', content: metadata.title },
      { property: 'og:title', content: metadata.title },

      { name: 'description', content: metadata.description },
      { property: 'og:description', content: metadata.description },

      { name: 'author', content: metadata.author },
      { property: 'og:author', content: metadata.author },

      { name: 'keywords', content: metadata.keywords.join(', ') },

      { property: 'og:type', content: metadata.type },
    ];
  }
}
