import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { AudioLines } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import SpaceTransition from "../components/SpaceTransition";

import nephixLogo from "../assets/videos/nephix-logo.mp4";

const Login = () => {
  const [error, setError] = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { googleLogin } = useAuth();
  const navigate = useNavigate();

  const googleButtonRef = useRef(null);
  const loginCardRef = useRef(null);
  const glowRef = useRef(null);
  const logoVideoRef = useRef(null);

  const handleTransitionComplete = useCallback(() => {
    navigate("/", { replace: true });
  }, [navigate]);

  // Login entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline();

      timeline
        .from(".login-glow", {
          opacity: 0,
          scale: 0.5,
          duration: 1.2,
          ease: "power3.out",
        })
        .from(
          loginCardRef.current,
          {
            opacity: 0,
            y: 45,
            scale: 0.96,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.7"
        )
        .from(
          ".login-brand > *",
          {
            opacity: 0,
            y: 15,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
          },
          "-=0.45"
        )
        .from(
          ".login-content > *",
          {
            opacity: 0,
            y: 15,
            duration: 0.45,
            stagger: 0.08,
            ease: "power2.out",
          },
          "-=0.3"
        );

      gsap.to(glowRef.current, {
        y: -20,
        x: 10,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });

    return () => ctx.revert();
  }, []);

  // Logo video playback
  useEffect(() => {
    const video = logoVideoRef.current;

    if (!video) return;

    video.play().catch((err) => {
      console.warn("Logo video autoplay failed:", err);
    });
  }, []);

  // Google authentication
  useEffect(() => {
    if (!window.google || !googleButtonRef.current) return;

    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,

      callback: async (response) => {
        try {
          setError("");

          await googleLogin(response.credential);

          // Start the cinematic transition after successful login
          setIsTransitioning(true);
        } catch (err) {
          console.error("Google login error:", err);
          setError("Google login failed. Please try again.");

          gsap.fromTo(
            ".login-error",
            { x: -8 },
            {
              x: 8,
              duration: 0.08,
              repeat: 5,
              yoyo: true,
            }
          );
        }
      },
    });

    window.google.accounts.id.renderButton(
      googleButtonRef.current,
      {
        theme: "outline",
        size: "large",
        width: 300,
      }
    );
  }, [googleLogin]);

  return (
    <main className="login-screen">

      {!isTransitioning && (
        <>
          {/* Ambient background */}
          <div ref={glowRef} className="login-glow" />

          <div className="login-orb login-orb-one" />
          <div className="login-orb login-orb-two" />

          {/* Login card */}
          <section ref={loginCardRef} className="login-card">

            {/* Brand */}
            <div className="login-brand">
              <div className="login-video-container">
                <video
                  ref={logoVideoRef}
                  src={nephixLogo}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className="login-logo-video"
                />
              </div>

              <p className="login-brand-name">
                NEPHIX MUSIC
              </p>

              <div className="login-line" />
            </div>

            {/* Login content */}
            <div className="login-content">

              <div className="login-icon">
                <AudioLines
                  size={50}
                  strokeWidth={1.5}
                  color="#1A1A1A"
                />
              </div>

              <p className="login-kicker">
                YOUR UNIVERSE OF SOUND
              </p>

              <h1>
                Beyond music. Into another universe.
              </h1>

              <p className="login-description">
                Explore timeless melodies, discover extraordinary
                sounds, and lose yourself in a universe where
                every rhythm tells a story.
              </p>

              {error && (
                <p className="error login-error">
                  {error}
                </p>
              )}

              <div
                ref={googleButtonRef}
                className="google-login"
              />

              <p className="login-footer-text">
                ONE UNIVERSE. INFINITE SOUNDS.
              </p>

            </div>
          </section>

          <p className="login-bottom">
            A universe where every rhythm tells a story.
          </p>
        </>
      )}

      {/* Cinematic transition */}
      {isTransitioning && (
        <SpaceTransition
          onComplete={handleTransitionComplete}
        />
      )}

    </main>
  );
};

export default Login;