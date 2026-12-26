
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";

import scene1 from "../assets/videos/scene-1-awakening.mp4";
import scene2 from "../assets/videos/scene-2-energy.mp4";

const Intro = () => {
  const navigate = useNavigate();

  const scene1Ref = useRef(null);
  const scene2Ref = useRef(null);
  const logoRef = useRef(null);
  const buttonRef = useRef(null);

  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    const video1 = scene1Ref.current;
    const video2 = scene2Ref.current;

    if (!video1 || !video2) return;

    let cancelled = false;

    const playVideo = async (video) => {
      if (video.readyState < 2) {
        await new Promise((resolve) => {
          video.addEventListener("canplay", resolve, { once: true });
        });
      }

      if (!cancelled) {
        await video.play();
      }
    };

    const runIntro = async () => {
      try {
        gsap.set(video1, { opacity: 1, scale: 1.08 });
        gsap.set(video2, { opacity: 0, scale: 1.15 });
        gsap.set([logoRef.current, buttonRef.current], {
          opacity: 0,
          y: 35,
        });

        await playVideo(video1);

        if (cancelled) return;

        // Wait until Scene 1 is nearly finished.
        const waitUntil = Math.max(video1.duration - 1.5, 0);

        await new Promise((resolve) => {
          const checkTime = () => {
            if (cancelled || video1.currentTime >= waitUntil) {
              video1.removeEventListener("timeupdate", checkTime);
              resolve();
            }
          };

          video1.addEventListener("timeupdate", checkTime);
          checkTime();
        });

        if (cancelled) return;

        // Start Scene 2 underneath Scene 1.
        await playVideo(video2);

        if (cancelled) return;

        gsap.to(video2, {
          opacity: 1,
          scale: 1,
          duration: 2.5,
          ease: "power2.inOut",
        });

        gsap.to(video1, {
          opacity: 0,
          duration: 2.5,
          ease: "power2.inOut",
          onComplete: () => {
            video1.pause();
          },
        });

        // Wait for the transition to complete.
        await new Promise((resolve) => {
          gsap.delayedCall(2.6, resolve);
        });

        if (cancelled) return;

        // Reveal logo.
        gsap.to(logoRef.current, {
          opacity: 1,
          y: 0,
          duration: 1.5,
          ease: "power3.out",
        });

        // Reveal login button.
        gsap.to(buttonRef.current, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          delay: 1,
          ease: "power3.out",
          onComplete: () => setIntroComplete(true),
        });
      } catch (error) {
        console.error("Intro playback error:", error);
      }
    };

    runIntro();

    return () => {
      cancelled = true;
      video1.pause();
      video2.pause();
      gsap.killTweensOf([video1, video2, logoRef.current, buttonRef.current]);
    };
  }, []);

  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <main className="intro-screen">
      <video
        ref={scene1Ref}
        className="intro-video scene-one"
        src={scene1}
        muted
        playsInline
        preload="auto"
      />

      <video
        ref={scene2Ref}
        className="intro-video scene-two"
        src={scene2}
        muted
        playsInline
        preload="auto"
      />

      <div className="intro-overlay">
        <div ref={logoRef} className="intro-brand">
          <span className="intro-brand-name">NEPHIX</span>
          <span className="intro-brand-subtitle">M U S I C</span>
        </div>

        <button
          ref={buttonRef}
          className="intro-login-button"
          onClick={handleLogin}
          disabled={!introComplete}
        >
          ENTER THE UNIVERSE <span>→</span>
        </button>
      </div>
    </main>
  );
};

export default Intro;

