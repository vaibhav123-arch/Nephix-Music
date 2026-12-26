import { useEffect, useRef } from "react";
import gsap from "gsap";

const SpaceTransition = ({ onComplete }) => {
  const transitionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        onComplete,
      });

      timeline
        .fromTo(
          ".space-transition",
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.6,
            ease: "power2.inOut",
          }
        )

        // Reveal the distant galaxy
        .fromTo(
          ".space-nebula",
          {
            scale: 0.7,
            opacity: 0,
          },
          {
            scale: 1.2,
            opacity: 1,
            duration: 1.5,
            ease: "power2.out",
          },
          "-=0.2"
        )

        // Reveal the title
        .fromTo(
          ".space-title",
          {
            opacity: 0,
            scale: 0.6,
            z: -300,
          },
          {
            opacity: 1,
            scale: 1,
            z: 0,
            duration: 1,
            ease: "power3.out",
          },
          "-=0.8"
        )

        // Hold the title briefly
        .to(".space-title", {
          opacity: 0,
          scale: 1.5,
          duration: 0.6,
          ease: "power2.in",
        }, "+=0.5")

        // Start the forward journey
        .to(
          ".space-stars-back",
          {
            scale: 4,
            rotation: 20,
            opacity: 0,
            duration: 2.4,
            ease: "power4.in",
          },
          "-=0.2"
        )

        .to(
          ".space-stars-mid",
          {
            scale: 8,
            rotation: -15,
            opacity: 0,
            duration: 2.2,
            ease: "power4.in",
          },
          "<"
        )

        .to(
          ".space-stars-front",
          {
            scale: 14,
            opacity: 0,
            duration: 1.8,
            ease: "power4.in",
          },
          "<"
        )

        // Portal expands toward the camera
        .fromTo(
          ".space-portal",
          {
            scale: 0.05,
            rotation: -30,
            opacity: 0,
          },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 1.1,
            ease: "power3.out",
          },
          "-=1.5"
        )

        .to(
          ".space-portal",
          {
            scale: 18,
            opacity: 0,
            duration: 1.2,
            ease: "power4.in",
          },
          "-=0.1"
        )

        .to(
          ".space-transition",
          {
            opacity: 0,
            duration: 0.5,
            ease: "power2.in",
          },
          "-=0.2"
        );
    }, transitionRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div ref={transitionRef} className="space-transition">
      <div className="space-nebula" />

      <div className="space-stars space-stars-back" />
      <div className="space-stars space-stars-mid" />
      <div className="space-stars space-stars-front" />

      <div className="space-portal">
        <div className="space-portal-ring" />
        <div className="space-portal-core" />
      </div>

      <div className="space-title">
        <h1>ENTERING A NEW UNIVERSE</h1>
        <p>NEPHIX MUSIC</p>
      </div>
    </div>
  );
};

export default SpaceTransition;