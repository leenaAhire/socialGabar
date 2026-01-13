import { Component } from '@angular/core';
import { Router, NavigationEnd, Event } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  currentUrl: string;

  constructor(private router: Router) {
    this.currentUrl = '';
  }

  ngOnInit(): void {
    this.router.events.pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentUrl = event.urlAfterRedirects;
    });
  }

  isActive(paths: string[]): boolean {
    // Remove the leading '/'
    const cleanedUrl = this.currentUrl.replace(/^\/+/, '');
    const segments = cleanedUrl.split('/');
    return paths.every(path => segments.includes(path));
  }

}
