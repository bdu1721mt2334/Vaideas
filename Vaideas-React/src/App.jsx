import { useLayoutEffect, useState } from "react";
import Header from "./components/Header";
import Opening from "./components/Opening";
import Gallery from "./components/Gallery";
import ProjectDialog from "./components/ProjectDialog";
import Impact from "./components/Impact";
import Recognition from "./components/Recognition";
import Music from "./components/Music";
import Studio from "./components/Studio";
import Capabilities from "./components/Capabilities";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Showreel from "./components/Showreel";
import { mountMotion } from "./motion/setup";

export default function App() {
  const [project, setProject] = useState(null);
  const [gridFilter, setGridFilter] = useState(null);
  useLayoutEffect(
    () => mountMotion({ openProject: setProject, renderGrid: setGridFilter }),
    [],
  );
  return (
    <>
      <Header />
      <main>
        <Opening />
        <Gallery filter={gridFilter} onSelect={setProject} />
        <Impact />
        <Recognition />
        <Music />
        <Studio />
        <Capabilities />
        <Contact />
      </main>
      <Footer />
      <Showreel />
      <ProjectDialog item={project} onClose={() => setProject(null)} />
    </>
  );
}
