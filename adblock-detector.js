(function () {
    'use strict';

    var fetchSignal = false;
    var baitSignal  = false;
    var done        = false;

    function showModal() {
        if (done) return;
        done = true;

        var modal = document.getElementById('adblock-modal');
        if (!modal) return;

        modal.style.display = 'flex';
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                modal.classList.add('show');
            });
        });
        document.body.style.overflow = 'hidden';

        var container = document.querySelector('.container');
        if (container) {
            container.style.pointerEvents = 'none';
            container.style.filter        = 'blur(5px)';
            container.style.userSelect    = 'none';
        }
    }

    function evaluate() {
        if (fetchSignal && baitSignal && !done) {
            showModal();
        }
    }

    function testFetch() {
        var ctrl  = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 4500) : null;

        var opts = { method: 'GET', mode: 'no-cors', cache: 'no-store' };
        if (ctrl) opts.signal = ctrl.signal;

        fetch('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', opts)
            .then(function () {
                if (timer) clearTimeout(timer);
            })
            .catch(function (err) {
                if (timer) clearTimeout(timer);
                if (err && err.name === 'AbortError') return;
                fetchSignal = true;
                evaluate();
            });
    }

    function testBait() {
        var el = document.createElement('div');
        el.className = 'adsbox pub_300x250 pub_728x90 text-ad advertisement doubleclick ad-banner';
        el.setAttribute('aria-hidden', 'true');
        el.style.cssText = [
            'position: absolute',
            'top: -9000px',
            'left: -9000px',
            'width: 1px',
            'height: 1px',
            'margin: 0',
            'padding: 0',
            'border: 0',
            'outline: 0',
            'pointer-events: none',
        ].join('; ');

        el.innerHTML = '&nbsp;';
        document.body.appendChild(el);

        setTimeout(function () {
            var blocked = false;
            try {
                var cs = window.getComputedStyle(el);
                blocked = (
                    !document.body.contains(el) ||
                    el.offsetHeight === 0 ||
                    el.offsetWidth  === 0 ||
                    cs.display      === 'none' ||
                    cs.visibility   === 'hidden' ||
                    cs.maxHeight    === '0px'
                );
            } catch (e) {
                blocked = true;
            }

            if (blocked) {
                baitSignal = true;
                evaluate();
            }

            try { el.remove(); } catch (e) { }
        }, 600);
    }

    function runDetection() {
        testFetch();
        testBait();

        setTimeout(function () {
            if (!done) {
                if (!fetchSignal) testFetch();
                if (!baitSignal)  testBait();
            }
        }, 3000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runDetection);
    } else {
        runDetection();
    }

})();
