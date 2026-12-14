import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'linkify',
    standalone: false
})
export class LinkifyPipe implements PipeTransform {
    /** Returns a plain string on purpose, so that Angular still sanitizes it when bound to innerHTML. */
    transform(value: string | null | undefined): string {
        if (!value) {
            return '';
        }

        const urlRegex = /(\b(https?|ftp):\/\/[^\s]+)/gi;
        return this.escapeHtml(value).replace(urlRegex, (url: string) => {
            return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
        });
    }

    private escapeHtml(value: string): string {
        return value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
}
