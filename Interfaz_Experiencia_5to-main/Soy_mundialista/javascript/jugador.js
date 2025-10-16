// Apariciones por scroll / load usando IntersectionObserver.
// Mantener ligero y compatible.
(function(){
    const onVisible = (entries, obs) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in-view');
                obs.unobserve(e.target);
            }
        });
    };

    const observer = ('IntersectionObserver' in window)
        ? new IntersectionObserver(onVisible, { threshold: 0.12 })
        : null;

    const animated = document.querySelectorAll('.animate');
    if (observer) {
        animated.forEach(el => observer.observe(el));
    } else {
        animated.forEach((el, i) => setTimeout(()=> el.classList.add('in-view'), 180 + i * 120));
    }

    window.addEventListener('load', () => {
        const photo = document.querySelector('.player-photo');
        if (photo) photo.classList.add('in-view');
    });
})();