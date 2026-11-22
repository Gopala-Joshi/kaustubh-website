
"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const firstLine = "Hey, I'm";
const secondLine = "Kaustubh Chourey.";

const totalCharacters = firstLine.length + secondLine.length;

export default function Hero() {
  const [started, setStarted] = useState(false);
  const [lineOne, setLineOne] = useState("");
  const [lineTwo, setLineTwo] = useState("");
  const [finished, setFinished] = useState(false);
  const [portraitX, setPortraitX] = useState(-110);

  const reduceMotion = useReducedMotion();
  const router = useRouter();

  const adminHoldTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const clearAdminHold = useCallback(() => {
    if (adminHoldTimer.current) {
      clearTimeout(adminHoldTimer.current);
      adminHoldTimer.current = null;
    }
  }, []);

  const startAdminHold = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    // Only accept a primary mouse button or touch.
    if (event.pointerType === "mouse" && event.button !== 0) return;

    clearAdminHold();

    adminHoldTimer.current = setTimeout(() => {
      adminHoldTimer.current = null;
      router.push("/admin");
    }, 3000);
  };

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    let index = 0;

    const type = () => {
      if (index < firstLine.length) {
        setLineOne(firstLine.slice(0, index + 1));
      } else {
        const secondIndex = index - firstLine.length;
        setLineTwo(secondLine.slice(0, secondIndex + 1));
      }

      index++;

      // Portrait follows the text gradually.
      const progress = index / totalCharacters;
      setPortraitX(reduceMotion ? 0 : -110 + progress * 110);

      if (index < totalCharacters) {
        timer = setTimeout(type, 125);
      } else {
        setFinished(true);
      }
    };

    const startTimer = setTimeout(() => {
      setStarted(true);
      timer = setTimeout(type, 250);
    }, reduceMotion ? 0 : 1800);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(timer);
    };
  }, [reduceMotion]);

  useEffect(() => {
    return () => clearAdminHold();
  }, [clearAdminHold]);

  return (
    <section className="hero-section">
      <div className="hero-stage">

        {/* INTRODUCTION */}
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0 }}
          animate={{ opacity: started ? 1 : 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="hero-copy-inner">
            <span className="section-label">
              Corporate Lawyer · India
            </span>

            <h1 className="hero-title display-text">
              <span className="hero-line">{lineOne}</span>

              <span className="hero-line">
                {lineTwo}
                {!finished && started && (
                  <span className="typing-cursor">|</span>
                )}
              </span>
            </h1>

            <motion.p
              className="hero-role"
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: finished ? 1 : 0,
                y: finished ? 0 : 10,
              }}
              transition={{ duration: 0.7 }}
            >
              Corporate Lawyer.
            </motion.p>
          </div>
        </motion.div>

        {/* PORTRAIT — HOLD FOR 3 SECONDS FOR ADMIN ACCESS */}
        <motion.div
          className="hero-portrait"
          onPointerDown={startAdminHold}
          onPointerUp={clearAdminHold}
          onPointerLeave={clearAdminHold}
          onPointerCancel={clearAdminHold}
          onContextMenu={(event) => event.preventDefault()}
          initial={{
            y: reduceMotion ? 0 : 180,
            x: -110,
            opacity: 0,
          }}
          animate={{
            y: 0,
            x: started ? portraitX : -110,
            opacity: 1,
          }}
          transition={{
            y: {
              duration: reduceMotion ? 0 : 1.5,
              ease: [0.22, 1, 0.36, 1],
            },
            x: {
              duration: 0.16,
              ease: "easeOut",
            },
            opacity: { duration: 0.9 },
          }}
        >
          <Image
            src="/images/kaustubh-portrait.jpg"
            alt="Kaustubh Chourey"
            fill
            priority
            sizes="(max-width: 768px) 80vw, 40vw"
            className="portrait-image"
            draggable={false}
          />
        </motion.div>

      </div>

      <div className="hero-bottom">
        <span>INDEPENDENT LEGAL PRACTICE</span>
        <span>SCROLL TO EXPLORE ↓</span>
      </div>
    </section>
  );
}
