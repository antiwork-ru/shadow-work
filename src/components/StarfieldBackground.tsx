"use client";

import React, { useEffect, useRef, useCallback } from "react";

interface StarParticle {
    x: number;
    y: number;
    baseX: number;
    baseY: number;
    radius: number;
    opacity: number;
}

const StarfieldBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null!);
    const animationFrameRef = useRef<number>(0);
    const starsRef = useRef<StarParticle[]>([]);
    const dimensionsRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

    const initializeStars = useCallback((w: number, h: number) => {
        const stars: StarParticle[] = [];
        const starCount = Math.max(95, Math.floor((w * h) / 2500));
        for (let i = 0; i < starCount; i++) {
            const baseX = Math.random() * w;
            const baseY = Math.random() * h;
            stars.push({
                x: baseX,
                y: baseY,
                baseX,
                baseY,
                radius: Math.random() * 1.8 + 0.2,
                opacity: Math.random() * 0.7 + 0.3,
            });
        }
        starsRef.current = stars;
    }, []);

    const handleResize = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        dimensionsRef.current = { w: canvas.width, h: canvas.height };
        initializeStars(canvas.width, canvas.height);
    }, [initializeStars]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return;

        handleResize();
        window.addEventListener("resize", handleResize);

        const draw = () => {
            const { w, h } = dimensionsRef.current;
            ctx.fillStyle = "#030308";
            ctx.fillRect(0, 0, w, h);

            starsRef.current.forEach(star => {
                // Лёгкое мерцание (меняем прозрачность в небольших пределах)
                const twinkle = 0.85 + 0.15 * Math.sin(Date.now() * 0.003 + star.baseX);
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity * twinkle})`;
                ctx.fill();
            });

            animationFrameRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            cancelAnimationFrame(animationFrameRef.current);
            window.removeEventListener("resize", handleResize);
        };
    }, [handleResize]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                zIndex: -10,
                width: "100vw",
                height: "100vh",
                background: "#030308",
            }}
        />
    );
};

export default StarfieldBackground;