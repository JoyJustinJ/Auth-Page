document.addEventListener("DOMContentLoaded", () => {
    // 1. Check if Mobile
    if (window.matchMedia("(max-width: 768px)").matches) return;

    // 2. Create DOM Elements
    const blob = document.createElement("div");
    blob.classList.add("jelly-blob");
    document.body.appendChild(blob);

    const dot = document.createElement("div");
    dot.classList.add("cursor-pointer-dot");
    document.body.appendChild(dot);

    // 3. State & Variables
    const pos = { x: 0, y: 0 }; // Current blob position
    const vel = { x: 0, y: 0 }; // Velocity
    let isHovering = false;

    // GSAP QuickSetters for performance
    const set = {
        x: gsap.quickSetter(blob, "x", "px"),
        y: gsap.quickSetter(blob, "y", "px"),
        r: gsap.quickSetter(blob, "rotate", "deg"),
        sx: gsap.quickSetter(blob, "scaleX"),
        sy: gsap.quickSetter(blob, "scaleY"),
        width: gsap.quickSetter(blob, "width", "px"),
    };

    // 4. Utils
    const getScale = (diffX, diffY) => {
        const distance = Math.sqrt(Math.pow(diffX, 2) + Math.pow(diffY, 2));
        return Math.min(distance / 735, 0.35); // Adjust constants for sensitivity
    };

    const getAngle = (diffX, diffY) => {
        return (Math.atan2(diffY, diffX) * 180) / Math.PI;
    };

    // 5. Animation Loop (runs every frame)
    gsap.ticker.add(() => {
        if (isHovering) {
            set.r(0); // No rotation when hovering an element
            set.sx(1);
            set.sy(1);
            return;
        }

        const rotation = getAngle(vel.x, vel.y);
        const scale = getScale(vel.x, vel.y);

        // Apply elastic deformation
        set.x(pos.x);
        set.y(pos.y);
        set.width(50 + scale * 300); // Stretch based on speed
        set.r(rotation);
        set.sx(1 + scale);
        set.sy(1 - scale * 2);
    });

    // 6. Mouse Move Handler
    window.addEventListener("mousemove", (e) => {
        const x = e.clientX;
        const y = e.clientY;

        // Move the small dot instantly
        gsap.to(dot, { x: x, y: y, duration: 0 });

        // Check availability of GSAP
        if (!gsap) {
            console.warn("GSAP not found is loaded?");
            return;
        }

        // Check for hover targets
        const target = e.target;
        // Check if the element OR its parents have the class 'cursor-can-hover'
        const hoverable = target.closest(".cursor-can-hover");

        if (hoverable) {
            if (!isHovering) {
                isHovering = true;
                // Add transparent class when hovering
                blob.classList.add('cursor-transparent');
            }

            const rect = hoverable.getBoundingClientRect();

            // Squash rect animation
            gsap.to(blob, {
                width: rect.width + 20, // Add padding
                height: rect.height + 20,
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                borderRadius: "10px", // Rounded corners for box
                duration: 0.4,
                ease: "power2.out",
                overwrite: true
            });
        } else {
            if (isHovering) {
                isHovering = false;
                // Remove transparent class when not hovering
                blob.classList.remove('cursor-transparent');
                // Return to blob shape
                gsap.to(blob, {
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    duration: 0.4,
                    ease: "elastic.out(1, 0.3)",
                    overwrite: true
                });
            }

            // Move blob with elasticity to mouse position
            gsap.to(pos, {
                x: x,
                y: y,
                duration: 1.5,
                ease: "elastic.out(1, 0.5)",
                onUpdate: () => {
                    // Calculate velocity for the loop to use
                    vel.x = (x - pos.x) * 1.2;
                    vel.y = (y - pos.y) * 1.2;
                }
            });
        }
    });
});
