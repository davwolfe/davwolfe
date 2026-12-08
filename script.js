// Email link: the address is put together here so it never sits in the page source as plain text.
document.querySelectorAll('.js-email').forEach(function (link) {
    var address = link.dataset.user + '@' + link.dataset.domain;
    link.href = 'mailto:' + address;
    if (link.classList.contains('js-email-text')) link.textContent = address;
});

// Projects: arrows, mouse drag and arrow keys slide the row. Touch screens and trackpads swipe on their own.
// The arrows only show when there are more projects than fit on screen.
document.querySelectorAll('.project-carousel').forEach(function (box) {
    var track = box.querySelector('.project-track');
    var cards = track.querySelectorAll('.project');
    var prev = box.querySelector('.prev');
    var next = box.querySelector('.next');

    function step() {
        return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    }

    function update() {
        var max = track.scrollWidth - track.clientWidth;
        var fits = max <= 2;
        box.classList.toggle('fits', fits);
        track.classList.toggle('can-slide', !fits);
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max - 2;
    }

    function slide(direction) {
        var i = Math.round(track.scrollLeft / step()) + direction;
        track.scrollTo({ left: Math.max(0, i) * step() });
    }

    var dragStartX = null;
    var dragStartScroll = 0;

    track.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !track.classList.contains('can-slide')) return;
        dragStartX = e.clientX;
        dragStartScroll = track.scrollLeft;
    });

    window.addEventListener('pointermove', function (e) {
        if (dragStartX === null) return;
        var moved = e.clientX - dragStartX;
        if (Math.abs(moved) > 5) track.classList.add('dragging');
        if (track.classList.contains('dragging')) track.scrollLeft = dragStartScroll - moved;
    });

    window.addEventListener('pointerup', function (e) {
        if (dragStartX === null) return;
        var moved = e.clientX - dragStartX;
        var wasDragging = track.classList.contains('dragging');
        var startIndex = Math.round(dragStartScroll / step());
        dragStartX = null;
        track.classList.remove('dragging');
        if (wasDragging) {
            var i = startIndex + (moved < -60 ? 1 : moved > 60 ? -1 : 0);
            track.scrollTo({ left: Math.max(0, i) * step() });
        }
    });

    track.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); slide(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1); }
    });

    prev.addEventListener('click', function () { slide(-1); });
    next.addEventListener('click', function () { slide(1); });
    track.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    update();
});

// Project videos: they play while you hover over or focus the project, and rewind when you leave.
// On touch screens (no hover) they play quietly while they are on screen. Nothing plays if reduced motion is on.
(function () {
    var videos = document.querySelectorAll('.project video');
    if (!videos.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var touchOnly = window.matchMedia('(hover: none)').matches;

    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function stop(v) { v.pause(); v.currentTime = 0; }

    videos.forEach(function (v) {
        var card = v.closest('.project');
        if (touchOnly) {
            if ('IntersectionObserver' in window) {
                new IntersectionObserver(function (entries) {
                    entries[0].isIntersecting ? play(v) : stop(v);
                }, { threshold: 0.6 }).observe(v);
            }
            return;
        }
        card.addEventListener('mouseenter', function () { play(v); });
        card.addEventListener('mouseleave', function () { stop(v); });
        card.addEventListener('focus', function () { play(v); });
        card.addEventListener('blur', function () { stop(v); });
    });
})();
