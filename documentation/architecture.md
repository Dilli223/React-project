# Student Dashboard Pro - Architectural Details (Phase 1)

This project features a decoupled, multi-tier full-stack application built for university portals.

```
+---------------------------------------+
|            React Frontend             |
|   (Vite, Context API, HSL Styling)    |
+------------------+--------------------+
                   |
             HTTP  |  Axios Requests
             JSON  |  (with JWT bearer)
                   v
+------------------+--------------------+
|             Flask Backend             |
|    (Blueprints, REST APIs, JWT)       |
+------------------+--------------------+
                   |
         SQLAlchemy|  ORM Mappings
                   v
+------------------+--------------------+
|           Database Layer              |
|      (MySQL, fallback to SQLite)      |
+---------------------------------------+
```

## 1. Directory Architecture

- `/frontend`: Responsive React 19 Vite application using custom global CSS variables for dark/light themes. State management is driven by React contexts (`AuthContext` and `ThemeContext`). Calls to the backend are routed through a central Axios client configured with JWT header injection and 401 expiration catch interceptors.
- `/backend`: Modular Flask REST application using Blueprint routes. Security is enforced via JWT decoding decorators. It supports MySQL servers and fallback to SQLite databases automatically on startup.
- `/database`: Houses standard schemas and seeder SQL files for migration references.
- `/documentation`: Architecture layout sheets and endpoint maps.

## 2. Dynamic Theme System
The UI utilizes CSS HSL tokens on the `:root` pseudo-selector. Toggling theme updates the `data-theme` attribute on the base HTML tag (`document.documentElement.setAttribute('data-theme', theme)`). The browser DOM updates variables such as `--bg-primary`, `--text-primary`, and `--primary-glow` dynamically with smooth CSS transitions.

## 3. Database Portability
The configuration class (`Config`) checks if a MySQL server is listening on the standard port (3306). If unreachable, it falls back to creating `instance/student_dashboard_pro.db` locally. SQLAlchemy routes CRUD commands transparently without SQL query adjustments.
