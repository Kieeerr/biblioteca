import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <div class="navbar-logo">
          <span>📚 Biblioteca Sistema</span>
        </div>
        <ul class="nav-links">
          <li>
            <a routerLink="/libros" routerLinkActive="active" class="nav-link">
              <span class="icon">📖</span> Libros
            </a>
          </li>
          <li>
            <a routerLink="/clientes" routerLinkActive="active" class="nav-link">
              <span class="icon">👥</span> Clientes
            </a>
          </li>
          <li>
            <a routerLink="/ventas" routerLinkActive="active" class="nav-link">
              <span class="icon">🛒</span> Ventas
            </a>
          </li>
          <li>
            <a routerLink="/detalleventas" routerLinkActive="active" class="nav-link">
              <span class="icon">📝</span> Detalles
            </a>
          </li>
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .navbar-logo {
      color: white;
      font-size: 1.5rem;
      font-weight: bold;
      white-space: nowrap;
    }

    .nav-links {
      display: flex;
      list-style: none;
      gap: 0;
      margin: 0;
      padding: 0;
    }

    .nav-link {
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      border-radius: 4px;
      font-weight: 500;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateY(-2px);
    }

    .nav-link.active {
      background: rgba(255, 255, 255, 0.3);
      border-bottom: 3px solid white;
    }

    .icon {
      font-size: 1.2rem;
    }

    @media (max-width: 768px) {
      .navbar-container {
        flex-direction: column;
        gap: 1rem;
      }

      .nav-links {
        width: 100%;
        justify-content: center;
        flex-wrap: wrap;
      }

      .nav-link {
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
      }
    }
  `]
})
export class NavbarComponent {}
