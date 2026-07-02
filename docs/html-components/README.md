# HTML Components Library

This directory contains all separated HTML section components for the Personal Portfolio website. Each component is self-contained and documented with its dependencies.

## 📁 Component Files

### **00-shell-start.html**
- **Description**: Global skip link plus the opening `<main>` wrapper
- **Dependencies**: None
- **Features**:
  - Places "Skip to main content" anchor before everything else
  - Opens `<main id="main-content">` so every subsequent component slots inside the same document flow

### **01-header.html**
- **Description**: Main header with navigation, logo, theme toggle, and mobile menu
- **Dependencies**: 
  - JavaScript: `HamburgerMenu.js`, `ThemeManager.js`
  - CSS: `header.css`, `navigation.css`, `mobile-navigation.css`
- **Features**: 
  - Responsive desktop and mobile navigation
  - Theme toggle (mobile + desktop fixed position)
  - Hamburger menu animation

### **02-stats.html**
- **Description**: Animated statistics section with counters
- **Dependencies**: 
  - JavaScript: `StatsAnimation.js`
  - CSS: `sections.css`, `cards.css`
  - Icons: FontAwesome (fas fa-*)
- **Features**: 
  - Animated number counters
  - FontAwesome icons (fa-heart-broken, fa-coffee, fa-rocket, fa-smile)
  - IntersectionObserver-triggered animations

### **03-hero.html**
- **Description**: Hero section with introduction, CTA buttons, and profile image
- **Dependencies**: 
  - JavaScript: `TextAnimation.js`
  - CSS: `hero.css`
  - Images: `images/ALDRIAN-MAIN-IMG.png`
- **Features**: 
  - Typing animation effect
  - Social media links
  - Download CV button
  - Profile frame with image

### **05-about.html**
- **Description**: About Me section with expandable biography
- **Dependencies**: 
  - JavaScript: `ReadMoreToggle.js`
  - CSS: `sections.css`, `read-more.css`
  - Images: `images/ALDRIAN-ABOUTMESECTION.jpg`
- **Features**: 
  - Read More/Read Less toggle
  - Personal information display
  - Download Resume button
  - Interest overlay with icons
  - Flexible layout prevents image shift on expand

### **06-skills.html**
- **Description**: Skills showcase with technical and soft skills
- **Dependencies**: 
  - JavaScript: `main.js` (soft skills toggle)
  - CSS: `sections.css`, `desktop-skills.css`
  - Images: `ASSETS/icons/skills/*.svg`
- **Features**: 
  - Technical skills with proficiency levels
  - Soft skills with Show More/Less toggle
  - Skill cards with hover effects
  - Icon integration

### **07-portfolio.html**
- **Description**: Project portfolio with category filters
- **Dependencies**: 
  - JavaScript: `PortfolioFilter.js`, `ProjectModal.js`, `projects.js`
  - CSS: `sections.css`, `cards.css`, `modal.css`
  - Images: `images/*.jpg`
- **Features**: 
  - Category filtering (All, Web, Networking, Python, C++)
  - Project cards with images
  - Modal popup for project details
  - View More button (dynamic)

### **08-certifications.html**
- **Description**: Certificate carousel/slider
- **Dependencies**: 
  - JavaScript: `CertificationNav.js`
  - CSS: `sections.css`
  - Images: `images/certificates/*.jpg`
- **Features**: 
  - Multi-row carousel navigation
  - Verified badge indicator
  - Responsive card layout (6 desktop, 4 tablet, 2-4 mobile)
  - Previous/Next navigation buttons

### **09-contact.html**
- **Description**: Contact form with Web3Forms integration
- **Dependencies**: 
  - JavaScript: `FormManager.js`, `form-config.js`
  - CSS: `sections.css`, `forms.css`
- **Features**: 
  - Client-side validation
  - Web3Forms API integration
  - Honeypot spam protection
  - Rate limiting
  - Accessibility (ARIA labels, screen reader announcements)
  - Contact information display
  - Social media links

### **10-footer.html**
- **Description**: Copyright footer
- **Dependencies**: 
  - JavaScript: `main.js` (sets currentYear)
  - CSS: `footer.css`
- **Features**: 
  - Closes the global `<main>` wrapper
  - Dynamic year update
  - Copyright notice

---

## 🔧 How to Use These Components

### Option 1: Direct Copy-Paste
Copy the HTML from any component file and paste it into your main HTML file.

### Option 2: Dynamic Loading (Current Implementation)
`index.html` now streams each component directly from `docs/html-components/` in order, so no markup is duplicated. The loader below is the exact approach used in production:

```javascript
// Example loader for multiple components
async function loadComponents() {
    const components = [
      'docs/html-components/00-shell-start.html',
      'docs/html-components/01-header.html',
      'docs/html-components/03-hero.html',
      'docs/html-components/02-stats.html',
      'docs/html-components/05-about.html',
      'docs/html-components/06-skills.html',
      'docs/html-components/07-portfolio.html',
      'docs/html-components/08-certifications.html',
      'docs/html-components/09-contact.html',
      'docs/html-components/10-footer.html'
    ];

    const appRoot = document.getElementById('app-root');
    
    for (const componentPath of components) {
        const response = await fetch(componentPath);
        const html = await response.text();
        appRoot.insertAdjacentHTML('beforeend', html);
    }
    
    // Import main.js after all components loaded
    await import('./ASSETS/js/main.js');
}

loadComponents();
```

### Option 3: Server-Side Includes (SSI)
If using a server that supports SSI (like Apache with mod_include):

```html
<!--#include virtual="docs/html-components/01-header.html" -->
<!--#include virtual="docs/html-components/03-hero.html" -->
<!--#include virtual="docs/html-components/02-stats.html" -->
<!-- etc... -->
```

---

## 📝 Component Template Format

Each component file follows this structure:

```html
<!-- ================================================
     COMPONENT NAME
     ================================================
     
     PURPOSE: What this component does
     
     JAVASCRIPT: Related modules
     - ModuleName.js
     
     CSS FILES: Related styles
     - component-name.css
     
     DEPENDENCIES: What it needs
     - Font Awesome icons
     - etc.
     
     ================================================ -->

<component-html>
    <!-- HTML structure here -->
</component-html>
```

---

## 🎯 Benefits of This Documentation

1. **Maintainability**: Clear structure for each section
2. **Reusability**: Easy to copy templates for new projects
3. **Documentation**: Self-documenting code structure
4. **Learning**: Great reference for HTML best practices
5. **Collaboration**: Team members can understand structure quickly

---

## 🚀 Making Changes

### To modify a section:
1. Find the component file (e.g., `05-about.html`)
2. Review the structure and dependencies
3. Make changes in `index.html`
4. Update the component file to match (for documentation)

### To add a new section:
1. Create a new component file (e.g., `11-testimonials.html`)
2. Document the structure
3. Add the HTML to `index.html`
4. Create corresponding CSS in `ASSETS/css/layout/` or `components/`
5. Create JavaScript module in `ASSETS/js/modules/` if needed

---

## ✅ Validation Checklist

### CSS Validation
- ✅ No syntax errors found
- ✅ All closing braces properly matched
- ✅ No duplicate selectors (responsive overrides are intentional)
- ✅ All CSS variables properly defined in `base/variables.css`

### JavaScript Validation
- ✅ All modules properly exported
- ✅ No duplicate function definitions
- ✅ All imports correctly referenced
- ✅ Module initialization order correct (Phase 1 → Phase 2 → Phase 3)
- ✅ No syntax errors

### HTML Validation
- ✅ All components valid HTML5
- ✅ Proper semantic markup
- ✅ ARIA labels for accessibility
- ✅ Image alt attributes present

---

## 📦 Component Dependencies Summary

| Component | JS Modules | CSS Files | External Assets |
|-----------|-----------|-----------|----------------|
| Header | HamburgerMenu, ThemeManager | header.css, navigation.css | Font Awesome |
| Stats | StatsAnimation | sections.css | SVG icons |
| Hero | TextAnimation | hero.css | Profile image |
| About | ReadMoreToggle | sections.css, read-more.css | About image |
| Skills | main.js | sections.css, desktop-skills.css | Skill icons |
| Portfolio | PortfolioFilter, ProjectModal | sections.css, cards.css | Project images |
| Certifications | CertificationNav | sections.css | Certificate images |
| Contact | FormManager | sections.css, forms.css | Web3Forms API |
| Footer | main.js | footer.css | - |

---

## 🛠️ Maintenance Notes

### Adding New Components
1. Create new HTML file with component number prefix (e.g., `11-testimonials.html`)
2. Add header comment with description and dependencies
3. Update this README with component details
4. Test component independently
5. Update loader if using dynamic loading

### Modifying Existing Components
1. Ensure changes don't break dependencies
2. Update documentation if dependencies change
3. Test across all breakpoints (mobile, tablet, desktop)
4. Run validation checks (CSS, JS, HTML)

### Testing Components
- Test each component in isolation
- Test component interactions (e.g., theme toggle affecting all sections)
- Test responsive behavior at breakpoints: 320px, 480px, 767px, 1024px, 1440px
- Test accessibility with screen readers
- Test keyboard navigation

---

## 📝 Notes
- All components follow mobile-first responsive design
- Components are designed to work independently but are styled to work together
- Theme system applies globally (light/dark mode)
- All animations respect `prefers-reduced-motion` media query
- Components use semantic HTML5 elements for accessibility

---

**Last Updated**: January 2025  
**Portfolio Version**: 2.0  
**Maintained by**: Aldrian Sahid

Each component has responsive styles in:

- **Mobile**: `ASSETS/css/mobile/mobile-*.css` (max-width: 767px)
- **Desktop**: `ASSETS/css/desktop/desktop-*.css` (min-width: 1024px)

---

## ✅ Component Checklist

When creating or modifying a component, ensure:

- [ ] HTML structure follows semantic standards
- [ ] Accessibility attributes (ARIA, alt, labels)
- [ ] Responsive across all breakpoints
- [ ] Works in both light and dark themes
- [ ] JavaScript module documented and initialized
- [ ] CSS organized in appropriate folder
- [ ] Component documented in this folder

---

## 📚 Additional Resources

- **Architecture**: See `ARCHITECTURE.md` (dev)
- **Components**: See `COMPONENT-GUIDE.md` (dev)
- **Quick Start**: See `QUICK-START-DEV-GUIDE.md` (dev)

---

**Last Updated**: December 14, 2025  
**Maintainer**: Aldrian Muksan Sahid
