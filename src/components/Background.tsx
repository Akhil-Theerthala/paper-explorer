import { useEffect, useRef } from 'react';

export const Background = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let time = 0;

        // Cube properties
        const points: { x: number; y: number; z: number }[] = [];
        const size = 200; // Size of the cube
        const density = 6; // Dots per edge

        // Generate points for a cube
        const step = (size * 2) / (density - 1);
        for (let x = -size; x <= size; x += step) {
            for (let y = -size; y <= size; y += step) {
                for (let z = -size; z <= size; z += step) {
                    // Only add points on the surface
                    if (Math.abs(x) >= size - 1 || Math.abs(y) >= size - 1 || Math.abs(z) >= size - 1) {
                        points.push({ x, y, z });
                    }
                }
            }
        }

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        const project = (x: number, y: number, z: number) => {
            const fov = 600;
            const scale = fov / (fov + z);
            return {
                x: x * scale + canvas.width / 2,
                y: y * scale + canvas.height / 2,
                scale: scale
            };
        };

        const rotate = (x: number, y: number, z: number, angleX: number, angleY: number) => {
            // Rotate around Y
            let cos = Math.cos(angleY);
            let sin = Math.sin(angleY);
            let x1 = x * cos - z * sin;
            let z1 = z * cos + x * sin;

            // Rotate around X
            cos = Math.cos(angleX);
            sin = Math.sin(angleX);
            let y1 = y * cos - z1 * sin;
            let z2 = z1 * cos + y * sin;

            return { x: x1, y: y1, z: z2 };
        };

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            time += 0.005;

            // Subtle background gradient
            const gradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width);
            gradient.addColorStop(0, 'rgba(59, 130, 246, 0.05)'); // Blue tint center
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw cube points
            points.forEach(p => {
                const rotated = rotate(p.x, p.y, p.z, time * 0.5, time * 0.8);
                const projected = project(rotated.x, rotated.y, rotated.z + 400); // Push back a bit

                const alpha = Math.max(0, (projected.scale - 0.5) * 2); // Fade out distant points

                ctx.beginPath();
                ctx.arc(projected.x, projected.y, 2 * projected.scale, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(100, 116, 139, ${alpha * 0.4})`; // Slate-500 with alpha
                ctx.fill();
            });

            animationFrameId = requestAnimationFrame(draw);
        };

        window.addEventListener('resize', resize);
        resize();
        draw();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 -z-10 h-full w-full bg-gray-50 dark:bg-neutral-950 transition-colors duration-500"
        />
    );
};
