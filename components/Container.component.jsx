import { useEffect } from "react";

// Pages that open with a hash (e.g. #floor-plans from an ad sitelink) can land
// in the wrong spot: images, AOS animations and popups shift the layout after
// the browser's initial jump. Re-align once the page has loaded, unless the
// visitor has already started scrolling on their own.
const useHashScroll = () => {
    useEffect(() => {
        const hash = window.location.hash;
        if (!hash || hash.length < 2) return;

        let cancelled = false;
        const timers = [];
        const cancel = () => { cancelled = true; };
        const userEvents = ['wheel', 'touchstart', 'keydown', 'mousedown'];
        userEvents.forEach((e) => window.addEventListener(e, cancel, { passive: true, once: true }));

        const align = () => {
            if (cancelled) return;
            const target = document.getElementById(decodeURIComponent(hash.slice(1)));
            target && target.scrollIntoView({ behavior: 'instant', block: 'start' });
        };

        const run = () => {
            align();
            timers.push(setTimeout(align, 700));
        };

        if (document.readyState === 'complete') {
            run();
        } else {
            window.addEventListener('load', run, { once: true });
        }

        return () => {
            cancel();
            timers.forEach(clearTimeout);
            window.removeEventListener('load', run);
            userEvents.forEach((e) => window.removeEventListener(e, cancel));
        };
    }, []);
};

const Container = ({ children, page, theme, cssClass, brand }) => {
    const classes = ['container'];
    cssClass && classes.push(cssClass)

    useHashScroll();

    return (
        <div className={classes.join(' ')} data-page={page} data-theme={theme} data-brand={brand ? brand : 'lepine'}>
            {children}
        </div>
    );
}

export default Container;
