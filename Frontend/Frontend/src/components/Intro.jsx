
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
    let transitionTimer;

    const waitForVideo = (video) =>
      new Promise((resolve, reject) => {
        if (video.readyState >= 2) {
          resolve();
          return;
        }

        const onReady = () => {
          cleanup();
          resolve();
        };

        const onError = () => {
          cleanup();
          reject(new Error("Video failed to load"));
        };

        const cleanup = () => {
          video.removeEventListener("canplay", onReady);
          video.removeEventListener("error", onError);
        };

        video.addEventListener("canplay", onReady, { once: true });
        video.addEventListener("error", onError, { once: true });
        video.load();
      });

    const runIntro = async () => {
      try {
        gsap.set(video1, { opacity: 1, scale: 1.08 });
        gsap.set(video2, { opacity: 0, scale: 1.15 });

        gsap.set([logoRef.current, buttonRef.current], {
          opacity: 0,
          y: 35,
        });

        await waitForVideo(video1);
        if (cancelled) return;

        await video1.play();

        // Wait until Scene 1 is nearly finished.
        await new Promise((resolve) => {
          const checkTime = () => {
            if (
              cancelled ||
              (Number.isFinite(video1.duration) &&
                video1.currentTime >= Math.max(video1.duration - 1.5, 0))
            ) {
              video1.removeEventListener("timeupdate", checkTime);
              resolve();
            }
          };

          video1.addEventListener("timeupdate", checkTime);
          checkTime();
        });

        if (cancelled) return;

        await waitForVideo(video2);
        if (cancelled) return;

        await video2.play();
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
          onComplete: () => video1.pause(),
        });

        await new Promise((resolve) => {
          transitionTimer = gsap.delayedCall(2.6, resolve);
        });

        if (cancelled) return;

        gsap.to(logoRef.current, {
          opacity: 1,
          y: 0,
          duration: 1.5,
          ease: "power3.out",
        });

        gsap.to(buttonRef.current, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          delay: 1,
          ease: "power3.out",
          onComplete: () => setIntroComplete(true),
        });
      } catch (error) {
        if (!cancelled) {
          console.error("Intro playback error:", error);
        }
      }
    };

    runIntro();

    return () => {
      cancelled = true;
      transitionTimer?.kill();

      video1.pause();
      video2.pause();

      gsap.killTweensOf([
        video1,
        video2,
        logoRef.current,
        buttonRef.current,
      ]);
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

