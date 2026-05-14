"use client";

import React, { useEffect, useRef, useCallback } from "react";

// --- Типы ---
interface Flare {
    angle: number;
    intensity: number;
    life: number;
}

interface StarParticle {
    x: number;
    y: number;
    baseX: number;
    baseY: number;
    radius: number;
    opacity: number;
}

// --- Конфигурация ---
const PHYSICS_CONFIG = {
    BLACK_HOLE_MASS: 4.1,
    GRAVITATIONAL_CONSTANT: 1.2,
    EINSTEIN_RING_INTENSITY: 0.8,
};

const BlackHoleBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null!);
    const animationFrameRef = useRef<number>(0);
    const timeRef = useRef<number>(0);
    const lastFlareTimeRef = useRef<number>(0);

    const flaresRef = useRef<Flare[]>([]);
    const starsRef = useRef<StarParticle[]>([]);
    const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
    const dimensionsRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

    // Инициализация звёздного неба по всему экрану
    const initializeStars = useCallback((w: number, h: number) => {
        const stars: StarParticle[] = [];
        // Увеличена плотность: делим на 2500 вместо 5000
        const starCount = Math.max(80, Math.floor((w * h) / 2500));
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

            const time = timeRef.current;
            const centerX = w / 2 + Math.sin(time * 0.14) * Math.min(w, h) * 0.015;
            const centerY = h / 2 + Math.cos(time * 0.18) * Math.min(w, h) * 0.02;
            centerRef.current = { x: centerX, y: centerY };

            const maxDist = Math.sqrt(w * w + h * h) / 2;
            const eventHorizonRadius = Math.min(w, h) * 0.3;
            const photonSphereRadius = eventHorizonRadius * 1.5;
            const accretionDiskInner = eventHorizonRadius * 1.7;
            const accretionDiskOuter = accretionDiskInner * 1.9;

            // ---- Слой 1: Белый аккреционный диск ----
            const ringCount = 18;
            for (let i = 0; i < ringCount; i++) {
                const progress = i / (ringCount - 1);
                const baseRadius = accretionDiskInner + (accretionDiskOuter - accretionDiskInner) * progress;
                const angularSpeed = (1 - progress * 0.7) * 1.5;
                const phaseShift = time * angularSpeed;
                const gravPulse = 1 + Math.sin(time * 3 + progress * 10) * 0.015;
                const radius = baseRadius * gravPulse;
                const opacity = 0.15 + Math.sin(progress * Math.PI) * 0.35; // немного приглушённый белый

                ctx.beginPath();
                ctx.ellipse(centerX, centerY, radius, radius * 0.88, phaseShift, 0, Math.PI * 2);
                // Белые линии вместо золотых
                ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.6})`;
                ctx.lineWidth = 1.2;
                ctx.stroke();
            }

            // ---- Слой 2: Звёзды с гравитационным линзированием ----
            starsRef.current.forEach(star => {
                const dx = star.baseX - centerX;
                const dy = star.baseY - centerY;
                const distToCenter = Math.sqrt(dx * dx + dy * dy);

                let renderX = star.baseX;
                let renderY = star.baseY;
                let brightness = star.opacity;

                if (distToCenter < accretionDiskOuter * 3.5 && distToCenter > eventHorizonRadius * 1.1) {
                    const lensStrength = PHYSICS_CONFIG.EINSTEIN_RING_INTENSITY *
                        (1 - (distToCenter - photonSphereRadius) / (accretionDiskOuter * 3));
                    const angle = Math.atan2(dy, dx);
                    const targetRadius = photonSphereRadius + Math.sin(distToCenter * 0.1 + time) * 20;
                    const newDist = distToCenter + (targetRadius - distToCenter) * Math.max(0, lensStrength);
                    renderX = centerX + Math.cos(angle) * newDist;
                    renderY = centerY + Math.sin(angle) * newDist;
                    const ringProximity = 1 - Math.min(1, Math.abs(newDist - photonSphereRadius) / 50);
                    brightness = Math.min(1, star.opacity + ringProximity * 0.9);
                } else if (distToCenter <= eventHorizonRadius) {
                    return; // за горизонтом не видны
                }

                ctx.beginPath();
                ctx.arc(renderX, renderY, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
                ctx.fill();
            });

            // ---- Слой 3: Чёрная дыра ----
            const gradient = ctx.createRadialGradient(
                centerX, centerY, eventHorizonRadius * 0.4,
                centerX, centerY, eventHorizonRadius
            );
            gradient.addColorStop(0, "#000000");
            gradient.addColorStop(0.85, "#050510");
            gradient.addColorStop(1, "rgba(5, 5, 20, 0.9)");

            ctx.beginPath();
            const holePath = new Path2D();
            holePath.ellipse(centerX, centerY, eventHorizonRadius, eventHorizonRadius * 0.92, 0, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill(holePath);

            // ---- Слой 4: Анимация всасывания внутри горизонта событий ----
            // ctx.save();
            // ctx.clip(holePath); // рисуем только внутри дыры

            // const spiralArms = 3;
            // const maxInnerRadius = eventHorizonRadius * 0.95;
            // for (let arm = 0; arm < spiralArms; arm++) {
            //     const baseAngle = (arm / spiralArms) * Math.PI * 2 + time * 0.5; // вращение
            //     ctx.beginPath();
            //     // Спираль от края горизонта к центру
            //     for (let r = maxInnerRadius; r > 2; r -= 2) {
            //         const angle = baseAngle + (maxInnerRadius - r) * 0.15; // закручивание
            //         const x = centerX + Math.cos(angle) * r;
            //         const y = centerY + Math.sin(angle) * r * 0.92; // учитываем сжатие эллипса
            //         if (r === maxInnerRadius) {
            //             ctx.moveTo(x, y);
            //         } else {
            //             ctx.lineTo(x, y);
            //         }
            //     }
            //     ctx.strokeStyle = `rgba(200, 200, 255, ${0.15 + 0.05 * Math.sin(time * 2 + arm)})`;
            //     ctx.lineWidth = 1.2;
            //     ctx.stroke();
            // }
            // ctx.restore();

            // ---- Слой 5: Фотонная сфера (яркое кольцо) ----
            ctx.beginPath();
            ctx.ellipse(centerX, centerY, photonSphereRadius, photonSphereRadius * 0.94, 0, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 255, 255, 0.35)`;
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(centerX, centerY, photonSphereRadius * 0.98, photonSphereRadius * 0.92, 0, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 255, 255, 0.7)`;
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // ---- Слой 6: Турбулентные протуберанцы (вспышки) ----
            if (time - lastFlareTimeRef.current > 1.8 + Math.random() * 2.0) {
                lastFlareTimeRef.current = time;
                flaresRef.current.push({
                    angle: Math.random() * Math.PI * 2,
                    intensity: 0.6 + Math.random() * 0.6,
                    life: 1.0,
                });
                if (flaresRef.current.length > 12) flaresRef.current.shift();
            }

            for (let f = 0; f < flaresRef.current.length; f++) {
                const flare = flaresRef.current[f];
                flare.life -= 0.015;
                if (flare.life <= 0) {
                    flaresRef.current.splice(f, 1);
                    f--;
                    continue;
                }

                const radius = photonSphereRadius * (1.1 + Math.sin(time * 8 + flare.angle) * 0.12);
                const x = centerX + radius * Math.cos(flare.angle);
                const y = centerY + radius * 0.98 * Math.sin(flare.angle);

                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(flare.angle + Math.PI / 2);
                const flareHeight = 25 * flare.intensity * flare.life;
                const flareGrad = ctx.createLinearGradient(0, 0, 0, -flareHeight);
                flareGrad.addColorStop(0, `rgba(255, 220, 180, ${0.9 * flare.life})`);
                flareGrad.addColorStop(1, `rgba(255, 100, 50, 0)`);
                ctx.fillStyle = flareGrad;
                ctx.beginPath();
                ctx.moveTo(-6, 0);
                ctx.quadraticCurveTo(0, -flareHeight * 0.6, 6, 0);
                ctx.fill();
                ctx.restore();

                ctx.beginPath();
                ctx.ellipse(x, y, 10 * flare.life, 5 * flare.life, 0, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 200, 150, ${0.25 * flare.life})`;
                ctx.fill();
            }

            timeRef.current += 0.016;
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

export default BlackHoleBackground;