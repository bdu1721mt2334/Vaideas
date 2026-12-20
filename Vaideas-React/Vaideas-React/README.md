# Vaideas Works

An editable React + Vite frontend for the Vaideas Works portfolio. The curved 3D filmstrip and project room use Three.js. The intro and storytelling transitions use canvas, CSS and browser animation APIs.

## Run locally

1. Extract the ZIP and open the **Vaideas-React** folder in VS Code. Open the folder containing `package.json`.
2. Install Node.js 22.12 or newer if you don't have Node installed.
3. In the VS Code terminal, run the following commands.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite, normally http://localhost:5173/. Use Ctrl+C to stop the server. On Windows, if PowerShell blocks npm.ps1, use `npm.cmd install` and `npm.cmd run dev` or switch the terminal to Command Prompt.

Run the site through Vite. Opening index.html directly from a file manager won't compile JSX.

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

The local reel and music are included. Individual films open on YouTube or Google Drive and depend on internet access and the owner's sharing settings. The contact form prepares an email draft or copies the brief. Replace the sample details in src/data/contact.js and set demo to false to activate footer links and prefill the draft recipient. The third hero scene uses public/brand-*.svg and src/data/brands.js. There is no mail server or database.

## Build for hosting

```sh
npm run build
npm run preview
```

Use the URL printed by the preview server to check the production build. Publish the contents of the generated **dist** folder to a static host. The source ZIP omits generated builds and installed dependencies.
