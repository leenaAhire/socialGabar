import { Component,OnInit,Renderer2 } from '@angular/core';

@Component({
  selector: 'app-page-loader',
  templateUrl: './page-loader.component.html',
  styleUrls: ['./page-loader.component.css']
})
export class PageLoaderComponent {

  showPreloader: boolean = true;

  constructor(private renderer: Renderer2) {}

  ngOnInit(): void {
    // Wait for window load event
    this.renderer.listen('window', 'load', () => {
      this.hidePreloader();
    });
  }

  hidePreloader(): void {
    this.showPreloader = false;
  }
}
