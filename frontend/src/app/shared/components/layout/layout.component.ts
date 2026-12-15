import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent],
  template: `
    <div class="d-flex min-vh-100 position-relative">
      <!-- Backdrop for mobile when sidebar is open -->
      <div 
        class="sidebar-backdrop" 
        *ngIf="isMobileSidebarOpen()" 
        (click)="toggleSidebar()">
      </div>

      <!-- Sidebar Container -->
      <aside class="sidebar-wrapper" [class.mobile-open]="isMobileSidebarOpen()">
        <app-sidebar (closeSidebar)="isMobileSidebarOpen.set(false)"></app-sidebar>
      </aside>

      <!-- Main Content Area -->
      <div class="main-content-wrapper flex-grow-1 d-flex flex-column min-vh-100">
        <app-navbar (toggleSidebar)="toggleSidebar()"></app-navbar>

        <main class="flex-grow-1 p-3 p-md-4">
          <router-outlet></router-outlet>
        </main>

        <footer class="bg-white border-top py-3 px-4 text-center text-muted small">
          CareConnect Patient-Provider EHR &copy; 2026 &bull; Spring Boot REST API Connected
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .sidebar-wrapper {
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      z-index: 1030;
      transition: transform 0.3s ease-in-out;
    }

    @media (max-width: 767.98px) {
      .sidebar-wrapper {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        transform: translateX(-100%);
      }
      .sidebar-wrapper.mobile-open {
        transform: translateX(0);
      }
      .sidebar-backdrop {
        position: fixed;
        inset: 0;
        background-color: rgba(15, 23, 42, 0.6);
        z-index: 1025;
        backdrop-filter: blur(2px);
      }
    }

    .main-content-wrapper {
      min-width: 0; /* Prevents overflow in flex child */
      background-color: var(--content-bg);
    }
  `]
})
export class LayoutComponent {
  isMobileSidebarOpen = signal(false);

  toggleSidebar(): void {
    this.isMobileSidebarOpen.update(val => !val);
  }
}
