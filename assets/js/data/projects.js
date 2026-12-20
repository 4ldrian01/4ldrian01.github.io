/**
 * Single source for every project. The build renders the Work section from this file
 * and the detail dialog reads it in the browser. Set `live` or `code` to a URL to show that button.
 */
export const PROJECTS = {
    "campus-network": {
        "title": "Campus Network Design",
        "category": "Networking",
        "filter": "infra",
        "date": "September 2025",
        "duration": "6 weeks",
        "status": null,
        "image": null,
        "summary": "A campus-wide network design with VLAN segmentation and security controls.",
        "description": "A complete network design for a campus environment, covering LAN and WAN layout, security protocols and implementation with Cisco equipment, with room to scale.",
        "technologies": [
            "Cisco Packet Tracer",
            "VLAN",
            "Network design",
            "Security protocols"
        ],
        "features": [
            "Hierarchical network topology",
            "VLAN segmentation for departments",
            "Firewall and security implementation",
            "Wireless network integration",
            "Network documentation and diagrams",
            "Plan for future expansion"
        ],
        "live": null,
        "code": null
    },
    "personal-portfolio": {
        "title": "Personal Portfolio Website",
        "category": "Web development",
        "filter": "web",
        "date": "November 2025",
        "duration": "3 weeks",
        "status": null,
        "image": "assets/images/portfolio-preview.webp",
        "imageLight": "assets/images/portfolio-preview-light.webp",
        "summary": "This site: a responsive portfolio with light and dark themes, built without a framework.",
        "description": "My portfolio and coursework home. It started as a web development class project and is built with plain HTML, CSS and JavaScript, with a small esbuild step that assembles the page.",
        "technologies": [
            "HTML",
            "CSS",
            "JavaScript",
            "esbuild"
        ],
        "features": [
            "Layouts for phone, laptop and desktop",
            "Light and dark themes",
            "Project filtering and detail views",
            "Contact form with validation",
            "Strict Content Security Policy"
        ],
        "live": null,
        "code": null
    },
    "network-security-analysis": {
        "title": "Network Security Analysis Tool",
        "category": "Cybersecurity",
        "filter": "infra",
        "date": null,
        "duration": null,
        "status": "In progress",
        "image": null,
        "summary": "Network monitoring and vulnerability detection with packet analysis.",
        "description": "A tool that monitors network traffic, looks for vulnerabilities and reports on what it finds, using packet analysis and intrusion detection.",
        "technologies": [
            "Python",
            "Wireshark",
            "Scapy"
        ],
        "features": [
            "Live network traffic monitoring",
            "Vulnerability scanning",
            "Packet inspection",
            "Intrusion detection",
            "Security audit reports",
            "Network topology mapping"
        ],
        "live": null,
        "code": null
    },
    "penetration-testing-framework": {
        "title": "Penetration Testing Framework",
        "category": "Cybersecurity",
        "filter": "infra",
        "date": null,
        "duration": null,
        "status": "In progress",
        "image": null,
        "summary": "Automated security assessment for web applications.",
        "description": "A framework to automate security assessments of web applications, with vulnerability scanning, testing and reporting.",
        "technologies": [
            "Python",
            "Metasploit",
            "Nmap",
            "OWASP tools"
        ],
        "features": [
            "Automated vulnerability scanning",
            "SQL injection detection",
            "Cross-site scripting (XSS) testing",
            "Authentication bypass testing",
            "Security reports",
            "OWASP Top 10 coverage"
        ],
        "live": null,
        "code": null
    },
    "student-management": {
        "title": "Student Management System",
        "category": "Web development",
        "filter": "web",
        "date": "October 2025",
        "duration": "4 weeks",
        "status": null,
        "image": null,
        "summary": "Student records and grades, managed from an admin dashboard.",
        "description": "A web system for academic administration: administrators manage student records, track grades, generate reports and monitor progress.",
        "technologies": [
            "HTML",
            "CSS",
            "PHP",
            "MySQL",
            "Bootstrap"
        ],
        "features": [
            "Student registration and profiles",
            "Grade tracking and GPA calculation",
            "Admin dashboard",
            "Report generation and export",
            "Role-based access",
            "Search and filtering"
        ],
        "live": null,
        "code": null
    },
    "file-automation": {
        "title": "File Management Automation",
        "category": "Python",
        "filter": "code",
        "date": "August 2025",
        "duration": "2 weeks",
        "status": null,
        "image": null,
        "summary": "A desktop tool that sorts, renames and organises files automatically.",
        "description": "An automation tool written in Python with a Tkinter interface for sorting, renaming and organising files by rules you choose.",
        "technologies": [
            "Python",
            "Tkinter",
            "os",
            "shutil"
        ],
        "features": [
            "Sorting by type, date or size",
            "Batch renaming",
            "Duplicate detection and removal",
            "Graphical interface",
            "Custom sorting rules",
            "Undo"
        ],
        "live": null,
        "code": null
    },
    "library-system": {
        "title": "Library Management System",
        "category": "C++",
        "filter": "code",
        "date": "July 2025",
        "duration": "3 weeks",
        "status": null,
        "image": null,
        "summary": "A console application for book tracking and member management.",
        "description": "A console application in C++ that manages book inventory, member registration, borrowing, returns and reports, using object-oriented design and file storage.",
        "technologies": [
            "C++",
            "OOP",
            "File I/O",
            "Data structures"
        ],
        "features": [
            "Book inventory management",
            "Member registration",
            "Borrowing and returns",
            "Overdue fine calculation",
            "Search by title, author or ISBN",
            "Data saved to files"
        ],
        "live": null,
        "code": null
    },
    "ecommerce-platform": {
        "title": "E-commerce Platform",
        "category": "Web development",
        "filter": "web",
        "date": "June 2025",
        "duration": "5 weeks",
        "status": null,
        "image": null,
        "summary": "An online shop with product management and a shopping cart.",
        "description": "A shop where people browse products, add them to a cart and check out, with an admin panel for products, orders and stock.",
        "technologies": [
            "HTML",
            "CSS",
            "JavaScript",
            "PHP",
            "MySQL"
        ],
        "features": [
            "Product catalogue with categories",
            "Shopping cart",
            "User accounts",
            "Order management",
            "Inventory dashboard",
            "Mobile-friendly layout"
        ],
        "live": null,
        "code": null
    }
};
