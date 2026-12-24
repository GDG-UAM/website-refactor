/**
 * Animation that sleeps when nothing moves. Calls `step` 60 times per second whatever the screen's refresh rate, and
 * `draw` once per frame, until both say there's nothing left to do.
 */
export function createLoop(step: () => boolean, draw: () => boolean | void) {
    let frame = 0;
    let last = 0;
    let pending = 0;

    const tick = (time: number) => {
        pending = Math.min(pending + (time - last) * 0.06, 4);
        last = time;
        let moving = true;
        for (; pending >= 1; pending--) moving = step();
        const changing = draw();
        frame = moving || changing ? requestAnimationFrame(tick) : 0;
    };

    return {
        wake() {
            if (frame) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        },
        stop() {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    };
}
