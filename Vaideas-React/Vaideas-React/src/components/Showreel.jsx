export default function Showreel() {
  return (
    <>
      <dialog id="screen" aria-label="Vaideas Works showreel">
        <button className="close circle" aria-label="Close showreel"></button>
        <video
          src="reel.mp4"
          poster="camera.webp"
          controls
          playsInline
          preload="none"
          aria-label="A 24-second montage of Vaideas projects with instrumental music"
        ></video>
      </dialog>
      <audio id="score" src="score.mp3" preload="none" loop></audio>
    </>
  );
}
