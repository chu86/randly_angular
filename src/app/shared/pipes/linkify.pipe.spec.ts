import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SharedModule } from '../shared.module';

@Component({
    template: '<pre [innerHTML]="text | linkify"></pre>',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class HostComponent {
  text = '';
}

describe('LinkifyPipe', () => {
  function render(text: string): HTMLElement {
    TestBed.configureTestingModule({ imports: [SharedModule], declarations: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.text = text;
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('pre');
  }

  it('turns urls into links that open in a new tab', () => {
    const link = render('Vo https://example.com/a?b=1&c=2 kopiert').querySelector('a');
    expect(link?.getAttribute('href')).toBe('https://example.com/a?b=1&c=2');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('shows html as text instead of rendering it', () => {
    const text = '<img src=x onerror="alert(1)"> 1 < 2 & 3';
    const pre = render(text);
    expect(pre.children.length).toBe(0);
    expect(pre.textContent).toBe(text);
  });

  it('does not let a url break out of the link', () => {
    const link = render('https://example.com/"onmouseover="alert(1)').querySelector('a');
    expect(link?.hasAttribute('onmouseover')).toBeFalse();
  });
});
