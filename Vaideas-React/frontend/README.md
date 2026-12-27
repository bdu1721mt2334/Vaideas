# Vaideas Works frontend

Paths below are relative to frontend/. Use the [root instructions](../README.md) to run the site with the backend.

## Scrolling and gallery controls

Lenis handles wheel input, links and chapter movement. Touch scrolling keeps native momentum. To tune desktop motion, edit `lerp` (0.12) and `wheelMultiplier` (0.94) in `src/motion/scroll.js`. The gallery tour and drag controls share the same scroll position. Opening a project or showreel pauses page scrolling.

Hover over a gallery image and choose **Open print**. In the close-up, hover to reveal **Open** or tap the poster to see the project. Use **Back to gallery**, Escape or the area around the print to leave the close-up.

## Make changes

- **src/App.jsx** controls section order and keeps the selected project and gallery filter in React state.
- **src/components/** contains the page sections, including Opening, Gallery, ProjectGrid, ProjectDialog, Recognition and Contact.
- **src/data/projects.js** holds the 52 project records, alternate images and extra film links. Keep the artwork numbers unique. The featured stories and tour refer to the first few entries by position, so append new projects at the end. Use the same category spelling as the existing records.
- **src/motion/** contains the animation timeline, scene controls, and Three.js gallery. The opening film is controlled by film.js and strip.js. Edit the frames array in film.js to change the artwork. The room module is loaded as the gallery approaches the viewport.
- **src/styles/** holds the stylesheets in the order imported by main.jsx.
- **public/** contains the artwork, logo, fonts, license files, score and showreel. To replace an image without changing the data, use the same filename.

The local reel and music are included. Individual films open on YouTube or Google Drive and depend on internet access and the owner's sharing settings. The contact form sends a brief through the Node.js endpoint or copies it to the clipboard. Edit src/data/contact.js to update the footer and the fallback email address. Configure the receiving inbox separately with CONTACT_TO. Blank social URLs display icons only. The third hero scene uses public/brand-*.svg and src/data/brands.js. No database is required.

