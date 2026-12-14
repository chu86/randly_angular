import { TestBed } from '@angular/core/testing';

import { MetaService } from './meta.service';

describe('MetaService', () => {
  let service: MetaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MetaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('replaces the metadata of the previous page', () => {
    service.updateMetadata({ title: 'Suppe', description: 'Mit Rüebli' });
    service.updateMetadata({ title: 'Profile' });

    const descriptions = document.querySelectorAll('meta[name="description"]');
    expect(descriptions.length).toBe(1);
    expect(descriptions[0].getAttribute('content')).not.toContain('Rüebli');
    expect(document.querySelectorAll('meta[property="og:title"]').length).toBe(1);
    expect(document.title).toBe('Rezappt - Profile');
  });

  it('falls back to the name of the app until a recipe is loaded', () => {
    service.updateMetadata({ title: undefined, description: undefined });
    expect(document.title).toBe('Rezappt');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).not.toContain('undefined');
  });
});
